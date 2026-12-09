import type { ContributionData, FundMasterData } from "./types";

export type PooledFundRow = {
	pooledFundId: number;
	pooledFundName: string;
	iso2Code: string;
	years: number[];
};

export function getPooledFundsByYear(
	contributions: readonly ContributionData[],
	fundMaster: FundMasterData,
): PooledFundRow[] {
	const iso2CodesById = new Map(
		fundMaster.value.map(({ PFId, PFCountryCode }) => [
			PFId,
			PFCountryCode,
		]),
	);
	const fundsById = new Map<
		number,
		{
			pooledFundId: number;
			pooledFundName: string;
			iso2Code: string;
			years: Set<number>;
		}
	>();

	for (const contribution of contributions) {
		const year = contribution.meta.fiscalYear;

		for (const pooledFund of contribution.pooledFunds) {
			const fund = fundsById.get(pooledFund.pooledFundId);

			if (fund) {
				fund.years.add(year);
			} else {
				const iso2Code = iso2CodesById.get(pooledFund.pooledFundId);
				if (iso2Code === undefined) {
					throw new Error(
						`Missing ISO2 code for pooled fund ID ${pooledFund.pooledFundId}`,
					);
				}

				fundsById.set(pooledFund.pooledFundId, {
					pooledFundId: pooledFund.pooledFundId,
					pooledFundName: pooledFund.pooledFundName,
					iso2Code,
					years: new Set([year]),
				});
			}
		}
	}

	return Array.from(fundsById.values())
		.map(fund => ({
			pooledFundId: fund.pooledFundId,
			pooledFundName: fund.pooledFundName,
			iso2Code: fund.iso2Code,
			years: Array.from(fund.years).sort((a, b) => a - b),
		}))
		.sort(
			(a, b) =>
				a.pooledFundName.localeCompare(b.pooledFundName, undefined, {
					sensitivity: "base",
				}) || a.pooledFundId - b.pooledFundId,
		);
}
