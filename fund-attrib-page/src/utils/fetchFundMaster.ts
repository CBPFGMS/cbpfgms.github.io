import { fundMasterSchema, type FundMasterData } from "./types";

const FUND_MASTER_URL =
	"https://cbpfapi.unocha.org/vo2/odata/MstPooledFund";

export async function fetchFundMaster(
	signal?: AbortSignal,
): Promise<FundMasterData> {
	const response = await fetch(FUND_MASTER_URL, { signal });
	if (!response.ok) {
		throw new Error(
			`Failed to fetch pooled fund master data: ${response.status} ${response.statusText}`,
		);
	}

	return fundMasterSchema.parse(await response.json());
}
