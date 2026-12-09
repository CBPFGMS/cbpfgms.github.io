import Box from "@mui/material/Box";
import { useEffect, useState } from "react";
import colors from "../utils/colors";

// Vite turns this into one lazy loader per file; nothing is fetched until a loader is called
const loaders = import.meta.glob<{ default: MapData }>(
	"../../scripts/maps/*.json",
);

type FundMapProps = {
	iso2: string;
	name: string;
};

type LineClass = "boundary" | "dashed";

type MapData = {
	viewBox: string;
	country: string;
	lines: Record<LineClass, string>;
};

function FundMap({ iso2, name }: FundMapProps) {
	const code = iso2.toUpperCase();
	const [loaded, setLoaded] = useState<{
		code: string;
		data: MapData;
	} | null>(null);

	useEffect(() => {
		const load = loaders[`../../scripts/maps/${code}.json`];
		if (!load) return;

		let cancelled = false;
		load()
			.then(module => {
				if (!cancelled) setLoaded({ code, data: module.default });
			})
			.catch(() => {});
		return () => {
			cancelled = true; // ignore a slow response if the prop changed in the meantime
		};
	}, [code]);

	// Not found, still loading, or showing a previous country's data
	if (loaded?.code !== code) return null;
	const { viewBox, country, lines } = loaded.data;

	return (
		<Box
			component="svg"
			viewBox={viewBox}
			role="img"
			aria-label={name ? `Map of ${name}` : "Country map"}
			sx={{
				display: "block",
				width: "100%",
				height: "auto",
			}}
		>
			<path
				d={country}
				fill={`color-mix(in srgb, ${colors.fundColor} 10%, white)`}
				stroke={`color-mix(in srgb, ${colors.fundColor} 40%, white)`}
				strokeWidth={3}
				strokeLinejoin="round"
			/>
			{lines.boundary && (
				<path
					d={lines.boundary}
					fill="none"
					stroke={`color-mix(in srgb, ${colors.fundColor} 90%, black)`}
					strokeWidth={3}
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
			)}
			{lines.dashed && (
				<path
					d={lines.dashed}
					fill="none"
					stroke={`color-mix(in srgb, ${colors.fundColor} 90%, black)`}
					strokeWidth={3}
					strokeDasharray="3 3"
				/>
			)}
		</Box>
	);
}

export default FundMap;
