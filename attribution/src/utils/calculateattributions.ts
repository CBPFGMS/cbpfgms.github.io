import type { ContributionsData } from "./processcontributionsdata";

type AttributionObject = {
	total: number;
	donor: number;
	percentage: number;
	viaTransfer?: number;
	rhpfTotal?: number;
	rhpfAttributed?: number;
	rhpfPassedOnward?: number;
};

export type Attributions = {
	[key: number]: AttributionObject;
} & { global: AttributionObject };

type CalculateAttributionsParams = {
	contributionsData: ContributionsData;
	year: number;
	hasUS: boolean;
	funds: number[];
	allFunds: number[];
};

export function roundWithEpsilon(num: number, decimals: number): number {
	const factor = 10 ** decimals;
	return Math.round((num + Number.EPSILON) * factor) / factor;
}

function calculateAttributions({
	contributionsData,
	year,
	hasUS,
	funds,
	allFunds,
}: CalculateAttributionsParams): Attributions {
	const attributions: Attributions = {
		global: { total: 0, donor: 0, percentage: 0 },
	};

	contributionsData.forEach(datum => {
		if ((!hasUS && datum.hasUS) || (hasUS && !datum.hasUS)) {
			return;
		}
		if (year === datum.year) {
			if (funds.includes(datum.fund)) {
				attributions.global.total += datum.totalContribution;
				attributions.global.donor += datum.contribution;
			}

			if (allFunds.includes(datum.fund)) {
				attributions[datum.fund] = {
					total: datum.totalContribution,
					donor: datum.contribution,
					viaTransfer: datum.viaTransfer,
					percentage: roundWithEpsilon(datum.percentage / 100, 4),
				};
				if (datum.isRHPF) {
					attributions[datum.fund].rhpfTotal = datum.pooledFundTotal;
					attributions[datum.fund].rhpfAttributed =
						datum.attributedAmount;
					attributions[datum.fund].rhpfPassedOnward =
						datum.passedOnward;
				}
			}
		}
	});

	attributions.global.percentage = attributions.global.total
		? roundWithEpsilon(
				attributions.global.donor / attributions.global.total,
				4,
			)
		: 0;

	return attributions;
}

export default calculateAttributions;
