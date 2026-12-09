import { fundMapSchema, type FundMapData } from "./types";

const FUND_MAPS_URL =
	"https://cbpfgms.github.io/pf-onebi-stag/assets/fund_maps/";
const fundMapCache = new Map<string, Promise<FundMapData>>();

export function fetchFundMap(iso2: string): Promise<FundMapData> {
	const code = iso2.toUpperCase();
	const cachedMap = fundMapCache.get(code);
	if (cachedMap) return cachedMap;

	const mapRequest = fetch(`${FUND_MAPS_URL}${encodeURIComponent(code)}.json`)
		.then(response => {
			if (!response.ok) {
				throw new Error(`Could not load map for ${code}: ${response.status}`);
			}
			return response.json();
		})
		.then(data => fundMapSchema.parse(data))
		.catch((error: unknown) => {
			fundMapCache.delete(code);
			throw error;
		});

	fundMapCache.set(code, mapRequest);
	return mapRequest;
}
