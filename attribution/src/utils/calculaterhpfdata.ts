import type { Attributions } from "./calculateattributions";
import type { List } from "./makelists";
import { simpleWarn } from "./warninvalid";

export type RhpfDatum = {
	total: number;
	donor: number;
	retained: number;
	transferred: number;
	passedOnward: number;
	envelopes: {
		fundId: number;
		value: number;
		totalValue: number;
	}[];
};

type RhpfData = Map<number, RhpfDatum>;

type CalculateRhpfDataParams = {
	attributions: Attributions;
	regionalFunds: number[];
	lists: List;
};

function calculateRhpfData({
	attributions,
	regionalFunds,
	lists,
}: CalculateRhpfDataParams): RhpfData {
	const rhpfData: RhpfData = new Map();
	regionalFunds.forEach(rf => {
		const foundAttribution = attributions[rf];
		if (!foundAttribution) {
			simpleWarn(`Attribution data not found for RHPF ${rf}`);
		}

		const rhpfDatum: RhpfDatum = {
			total: foundAttribution.rhpfTotal || 0,
			donor: foundAttribution.rhpfAttributed || 0,
			retained: foundAttribution.donor / foundAttribution.percentage,
			transferred:
				(foundAttribution.rhpfTotal || 0) -
				foundAttribution.donor / foundAttribution.percentage,
			passedOnward: foundAttribution.rhpfPassedOnward || 0,
			envelopes: [],
		};
		const envelopes = lists.fundsPerRegionalFund.get(rf);

		if (envelopes) {
			envelopes.forEach(envelope => {
				const foundEnvelope = attributions[envelope];
				if (foundEnvelope) {
					rhpfDatum.envelopes.push({
						fundId: envelope,
						value: foundEnvelope.viaTransfer || 0,
						totalValue:
							foundAttribution.percentage &&
							foundEnvelope.viaTransfer
								? foundEnvelope.viaTransfer /
									foundAttribution.percentage
								: 0,
					});
				}
			});
		}

		rhpfDatum.envelopes.sort((a, b) => b.value - a.value);

		rhpfData.set(rf, rhpfDatum);
	});

	return rhpfData;
}

export default calculateRhpfData;
