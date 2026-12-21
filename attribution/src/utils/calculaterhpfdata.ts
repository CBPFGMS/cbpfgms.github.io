import type { Attributions } from "./calculateattributions";
import type { List } from "./makelists";
import { simpleWarn } from "./warninvalid";

export type RhpfDatum = {
	total: number;
	donor: number;
	retained: number;
	transferred: number;
	envelopes: {
		fundId: number;
		value: number;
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
			retained: foundAttribution.donor,
			transferred:
				(foundAttribution.rhpfTotal || 0) - foundAttribution.donor,
			envelopes: [],
		};
		const envelopes = lists.fundsPerRegionalFund.get(rf);

		if (envelopes) {
			envelopes.forEach(envelope => {
				const foundEnvelope = attributions[envelope];
				if (foundEnvelope) {
					rhpfDatum.envelopes.push({
						fundId: envelope,
						value: foundEnvelope.total,
					});
				}
			});
		}

		rhpfData.set(rf, rhpfDatum);
	});
	return rhpfData;
}

export default calculateRhpfData;
