// scripts/build-maps.ts
// All countries:  npx tsx scripts/build-maps.ts
// Just a few:     ONLY=BEL,FRA,LUX npx tsx scripts/build-maps.ts
import { mkdir, readFile, writeFile } from "node:fs/promises";
import {
	geoArea,
	geoAzimuthalEqualArea,
	geoCentroid,
	geoDistance,
	geoPath,
	geoStream,
} from "d3-geo";
import type { GeoPermissibleObjects, GeoProjection, GeoStream } from "d3-geo";
import type {
	Feature,
	FeatureCollection,
	Geometry,
	LineString,
	MultiLineString,
	MultiPolygon,
	Polygon,
	Position,
} from "geojson";
import type { LineClass, MapData } from "./types";

interface CountryProps {
	iso2cd: string;
	nam_en: string;
}
type CountryFeature = Feature<Polygon | MultiPolygon, CountryProps>;

interface LineProps {
	bdytyp?: number;
	BDYTYP?: number;
}
type LineFeature = Feature<LineString | MultiLineString, LineProps>;

interface Override {
	minShare?: number;
}

type Pt = [number, number];

const INCLUDE_LINES = true;

const LINE_CLASS: Partial<Record<number, LineClass>> = {
	1: "boundary",
	2: "boundary",
	3: "dashed",
	4: "dashed",
};

const W = 400;
const H = 400;
const PAD = 10;
const CLIP_MARGIN = 4; // output is clipped slightly outside the viewBox
const WIDE_MARGIN = 100; // the country's outline is measured on a larger area than the lines
const NEAR_PX = 5; // a line counts as "on the border" if within this many pixels of the outline

const COUNTRIES_SRC = "./BNDA_simplified.json";
const LINES_SRC = "./BNDL_simplified.json";
const OVERRIDES = "./overrides.json";
const OUT_DIR = "./maps";

const NOOP: GeoStream = {
	point() {},
	lineStart() {},
	lineEnd() {},
	polygonStart() {},
	polygonEnd() {},
};

const readJson = async <T>(file: string): Promise<T> =>
	JSON.parse(await readFile(file, "utf8"));

// ---------- input checks and fixes ----------

/**
 * Wraps longitudes into [-180, 180] and clamps latitudes, modifying the data in place.
 * Throws only if the coordinates look projected (metres instead of degrees).
 */
function normalizeLonLat(data: FeatureCollection, label: string): void {
	let fixed = 0;
	let projected = 0;

	const visit = (node: unknown): void => {
		if (!Array.isArray(node)) return;
		if (typeof node[0] === "number") {
			const p = node as number[];
			if (Math.abs(p[0]) > 1000 || Math.abs(p[1]) > 1000) {
				projected++;
				return;
			}
			let x = p[0];
			let y = p[1];
			while (x > 180) x -= 360;
			while (x < -180) x += 360;
			y = Math.max(-90, Math.min(90, y));
			if (x !== p[0] || y !== p[1]) fixed++;
			p[0] = x;
			p[1] = y;
			return;
		}
		for (const child of node) visit(child);
	};

	for (const f of data.features) {
		const g = f.geometry as { coordinates?: unknown } | null;
		if (g?.coordinates) visit(g.coordinates);
	}

	if (projected > 0) {
		throw new Error(
			`${label}: ${projected} coordinates look like projected values (metres), not degrees. ` +
				`The file needs to be reprojected to WGS84.`,
		);
	}
	if (fixed > 0)
		console.log(`${label}: normalized ${fixed} out-of-range coordinates`);
}

let reversedCount = 0;

/** d3 expects clockwise outer rings. An inverted ring covers "everything but the country" (> a hemisphere). */
function fixPolygon(rings: Position[][]): Position[][] {
	const polygon: Polygon = { type: "Polygon", coordinates: rings };
	if (geoArea(polygon) <= 2 * Math.PI) return rings;
	reversedCount++;
	return rings.map(ring => [...ring].reverse());
}

function loadCountries(
	raw: FeatureCollection<Geometry, Partial<CountryProps>>,
): CountryFeature[] {
	if (raw.type !== "FeatureCollection") {
		throw new Error(
			`${COUNTRIES_SRC} is a ${raw.type}, not a FeatureCollection. Load the .shp AND .dbf in mapshaper.`,
		);
	}
	const sample = raw.features[0]?.properties ?? {};
	if (!("iso2cd" in sample)) {
		throw new Error(
			`No "iso2cd" property found. Available: ${Object.keys(sample).join(", ") || "(none)"}`,
		);
	}

	const countries: CountryFeature[] = [];
	for (const f of raw.features) {
		const g = f.geometry;
		if (!f.properties?.iso2cd || !g) continue;
		if (g.type !== "Polygon" && g.type !== "MultiPolygon") continue;
		const geometry =
			g.type === "Polygon"
				? { ...g, coordinates: fixPolygon(g.coordinates) }
				: { ...g, coordinates: g.coordinates.map(fixPolygon) };
		countries.push({
			type: "Feature",
			properties: f.properties as CountryProps,
			geometry,
		});
	}
	return countries;
}

function mainParts(f: CountryFeature, minShare = 0.02): CountryFeature {
	if (f.geometry.type !== "MultiPolygon") return f;
	const areas = f.geometry.coordinates.map(coordinates =>
		geoArea({ type: "Polygon", coordinates }),
	);
	const max = Math.max(...areas);
	const kept = f.geometry.coordinates.filter(
		(_, i) => areas[i] >= max * minShare,
	);
	return { ...f, geometry: { type: "MultiPolygon", coordinates: kept } };
}

// ---------- geometry helpers (all in pixel space) ----------

/** Runs a geometry through the projection (including clipping) and collects the resulting polylines. */
function collectPolylines(
	projection: GeoProjection,
	object: GeoPermissibleObjects,
): Pt[][] {
	const out: Pt[][] = [];
	let current: Pt[] = [];
	geoStream(
		object,
		projection.stream({
			...NOOP,
			point: (x, y) => {
				current.push([x, y]);
			},
			lineStart: () => {
				current = [];
			},
			lineEnd: () => {
				if (current.length > 1) out.push(current);
				current = [];
			},
		}),
	);
	return out;
}

function distToSegment(p: Pt, a: Pt, b: Pt): number {
	const dx = b[0] - a[0];
	const dy = b[1] - a[1];
	const lenSq = dx * dx + dy * dy;
	const t =
		lenSq === 0
			? 0
			: Math.max(
					0,
					Math.min(
						1,
						((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / lenSq,
					),
				);
	return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}

/** Spatial hash so "is this point near the outline?" doesn't scan every segment. */
class SegmentIndex {
	private static readonly CELL = 12; // must be >= NEAR_PX
	private static readonly OFFSET = 200; // keeps cell indices positive
	private cells = new Map<number, [Pt, Pt][]>();

	private cellOf(v: number): number {
		return Math.floor((v + SegmentIndex.OFFSET) / SegmentIndex.CELL);
	}
	private key(ix: number, iy: number): number {
		return ix * 4096 + iy;
	}

	add(a: Pt, b: Pt): void {
		const x0 = this.cellOf(Math.min(a[0], b[0]));
		const x1 = this.cellOf(Math.max(a[0], b[0]));
		const y0 = this.cellOf(Math.min(a[1], b[1]));
		const y1 = this.cellOf(Math.max(a[1], b[1]));
		for (let ix = x0; ix <= x1; ix++) {
			for (let iy = y0; iy <= y1; iy++) {
				const k = this.key(ix, iy);
				const list = this.cells.get(k);
				if (list) list.push([a, b]);
				else this.cells.set(k, [[a, b]]);
			}
		}
	}

	near(p: Pt, radius: number): boolean {
		const ix = this.cellOf(p[0]);
		const iy = this.cellOf(p[1]);
		for (let dx = -1; dx <= 1; dx++) {
			for (let dy = -1; dy <= 1; dy++) {
				const list = this.cells.get(this.key(ix + dx, iy + dy));
				if (!list) continue;
				for (const [a, b] of list)
					if (distToSegment(p, a, b) <= radius) return true;
			}
		}
		return false;
	}
}

/** A line segment is kept if at least half of it runs along the country's outline. */
function segmentIsNear(a: Pt, b: Pt, index: SegmentIndex): boolean {
	const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
	const samples = Math.min(200, Math.max(3, Math.ceil(length / NEAR_PX) + 1));
	let hits = 0;
	for (let k = 0; k < samples; k++) {
		const t = k / (samples - 1);
		if (
			index.near(
				[a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
				NEAR_PX,
			)
		)
			hits++;
	}
	return hits / samples >= 0.5;
}

/** Splits a polyline into the stretches that run along the outline. */
function nearRuns(line: Pt[], index: SegmentIndex): Pt[][] {
	const runs: Pt[][] = [];
	let run: Pt[] = [];
	for (let i = 1; i < line.length; i++) {
		if (segmentIsNear(line[i - 1], line[i], index)) {
			if (run.length === 0) run.push(line[i - 1]);
			run.push(line[i]);
		} else if (run.length > 0) {
			runs.push(run);
			run = [];
		}
	}
	if (run.length > 0) runs.push(run);
	return runs;
}

const fmt = (n: number): string => String(Math.round(n * 10) / 10);
const toPath = (runs: Pt[][]): string =>
	runs
		.map(run => "M" + run.map(([x, y]) => `${fmt(x)} ${fmt(y)}`).join("L"))
		.join("");

/** Largest angular distance (radians) from the country's centre to any corner of the viewBox. */
function visibleRadius(projection: GeoProjection, center: Pt): number {
	let radius = 0;
	for (const corner of [
		[0, 0],
		[W, 0],
		[0, H],
		[W, H],
	] as Pt[]) {
		const p = projection.invert?.(corner);
		if (!p || !Number.isFinite(p[0]) || !Number.isFinite(p[1]))
			return Math.PI; // can't tell: no pre-filtering
		radius = Math.max(radius, geoDistance(center, p));
	}
	return Math.min(Math.PI, radius * 1.05 + 0.01);
}

// ---------- main ----------

async function main() {
	const rawCountries =
		await readJson<FeatureCollection<Geometry, Partial<CountryProps>>>(
			COUNTRIES_SRC,
		);
	normalizeLonLat(rawCountries as FeatureCollection, COUNTRIES_SRC);
	const countries = loadCountries(rawCountries);
	console.log(
		`Countries: ${countries.length} (reversed winding on ${reversedCount} polygons)`,
	);

	const overrides = await readJson<Record<string, Override>>(OVERRIDES).catch(
		(): Record<string, Override> => ({}),
	);
	const only = process.env.ONLY?.split(",").map(s => s.trim().toUpperCase());

	// Lines, classified once, with a bounding circle each so far-away lines can be skipped quickly
	const lines: {
		feature: LineFeature;
		cls: LineClass;
		center: Pt;
		radius: number;
	}[] = [];
	if (INCLUDE_LINES) {
		const rawLines =
			await readJson<FeatureCollection<Geometry, LineProps>>(LINES_SRC);
		normalizeLonLat(rawLines as FeatureCollection, LINES_SRC);
		const unknown = new Set<number>();
		for (const f of rawLines.features) {
			const g = f.geometry;
			if (!g || (g.type !== "LineString" && g.type !== "MultiLineString"))
				continue;
			const type = f.properties?.bdytyp ?? f.properties?.BDYTYP;
			if (type === undefined) continue;
			const cls = LINE_CLASS[type];
			if (!cls) {
				unknown.add(type);
				continue;
			}
			const feature = f as LineFeature;
			const center = geoCentroid(feature) as Pt;
			let radius = 0;
			geoStream(feature, {
				...NOOP,
				point: (x, y) => {
					radius = Math.max(radius, geoDistance(center, [x, y]));
				},
			});
			lines.push({ feature, cls, center, radius });
		}
		console.log(
			`Lines kept: ${lines.length}. Skipped line types: ${[...unknown].sort().join(", ") || "none"}`,
		);
	}

	await mkdir(OUT_DIR, { recursive: true });
	const sizes: { code: string; bytes: number }[] = [];

	for (const feature of countries) {
		const code = feature.properties.iso2cd;
		if (only && !only.includes(code)) continue;

		const focus = mainParts(feature, overrides[code]?.minShare);
		const [lon, lat] = geoCentroid(focus);
		if (!Number.isFinite(lon) || !Number.isFinite(lat)) {
			console.warn(`Skipping ${code}: no valid centroid`);
			continue;
		}

		const projection = geoAzimuthalEqualArea()
			.rotate([-lon, -lat])
			.fitExtent(
				[
					[PAD, PAD],
					[W - PAD, H - PAD],
				],
				focus,
			);
		const path = geoPath(projection).digits(1);
		const viewClip: [Pt, Pt] = [
			[-CLIP_MARGIN, -CLIP_MARGIN],
			[W + CLIP_MARGIN, H + CLIP_MARGIN],
		];
		const wideClip: [Pt, Pt] = [
			[-WIDE_MARGIN, -WIDE_MARGIN],
			[W + WIDE_MARGIN, H + WIDE_MARGIN],
		];

		// 1. The country itself, clipped to the viewBox
		projection.clipExtent(viewClip);
		const country = path(feature);
		if (!country) {
			console.warn(`Skipping ${code}: empty path`);
			continue;
		}

		// 2. Only the stretches of boundary line that run along this country's outline
		const lineRuns: Record<LineClass, Pt[][]> = {
			boundary: [],
			dashed: [],
		};
		if (INCLUDE_LINES) {
			const center: Pt = [lon, lat];
			const reach = visibleRadius(projection, center);

			projection.clipExtent(wideClip);
			const index = new SegmentIndex();
			for (const ring of collectPolylines(projection, feature)) {
				for (let i = 1; i < ring.length; i++)
					index.add(ring[i - 1], ring[i]);
				index.add(ring[ring.length - 1], ring[0]); // rings are closed
			}

			projection.clipExtent(viewClip);
			for (const { feature: line, cls, center: c, radius } of lines) {
				if (geoDistance(center, c) - radius > reach) continue; // entirely out of view
				for (const polyline of collectPolylines(projection, line)) {
					lineRuns[cls].push(...nearRuns(polyline, index));
				}
			}
		}

		const out: MapData = {
			viewBox: `0 0 ${W} ${H}`,
			country,
			lines: {
				boundary: toPath(lineRuns.boundary),
				dashed: toPath(lineRuns.dashed),
			},
		};
		const json = JSON.stringify(out);
		await writeFile(`${OUT_DIR}/${code}.json`, json);
		sizes.push({ code, bytes: Buffer.byteLength(json) });
	}

	const total = sizes.reduce((sum, s) => sum + s.bytes, 0);
	const largest = [...sizes].sort((a, b) => b.bytes - a.bytes).slice(0, 5);
	console.log(
		`Built ${sizes.length} maps, ${(total / 1e6).toFixed(1)} MB total`,
	);
	console.log(
		"Largest:",
		largest
			.map(s => `${s.code} ${(s.bytes / 1e3).toFixed(0)} KB`)
			.join(", "),
	);
}

main().catch(err => {
	console.error(err);
	process.exit(1);
});
