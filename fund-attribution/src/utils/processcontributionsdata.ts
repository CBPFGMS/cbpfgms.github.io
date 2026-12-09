import { type ContributionsJson, contributionsObjectSchema } from "./schemas";
import warnInvalidSchema, { simpleWarn } from "./warninvalid";
import { constants } from "./constants";
import type { List } from "./makelists";

const { firstNSFTYear, USCode } = constants;

type ProcessContributionsDataParams = {
	dynamicContributionsResults: ContributionsJson[];
	lists: List;
};

type fundDatum = {
	donor: number;
	year: number;
	contribution: number;
	totalContribution: number;
	percentage: number;
	fundPercentage: number;
	hasUS: boolean;
};

export type ContributionsData = fundDatum[];

export type InContributionsDataLists = {
	years: Set<number>;
	donorsPerYear: { [year: number]: Set<number> };
};

type SetType<T> = {
	[P in keyof T]: T[P] extends Set<infer U> ? U : never;
};

type InContributionsDataListsValues = SetType<InContributionsDataLists>;

function processContributionsData({
	dynamicContributionsResults,
	lists,
}: ProcessContributionsDataParams): {
	contributionsData: ContributionsData;
	inContributionsDataLists: InContributionsDataLists;
	dataHasNSFT: boolean;
} {
	const contributionsData: ContributionsData = [];

	const yearsSet: Set<InContributionsDataListsValues["years"]> = new Set();
	const donorsPerYear: InContributionsDataLists["donorsPerYear"] = {};

	let dataHasNSFT = false;

	dynamicContributionsResults.forEach(contribution => {
		const thisYear = contribution.meta.fiscalYear;

		if (contribution.pooledFunds[0] === undefined) {
			console.warn(
				`No contribution found for fund ${contribution.filters.pooledFundId} in year ${thisYear}`,
			);
			return;
		}

		yearsSet.add(thisYear);

		contribution.pooledFunds[0].donors.forEach(row => {
			const parsedContributions =
				contributionsObjectSchema.safeParse(row);

			if (!parsedContributions.success) {
				warnInvalidSchema(
					`contributions-${thisYear}-withUS:${contribution.meta.excludesUsa}`,
					row,
					parsedContributions.error.message,
				);
				return;
			}

			if (!lists.donorISO2Codes[row.donorId]) {
				simpleWarn(
					`No donor code found for ID ${row.donorId}. This donor will be skipped in the contributions data.`,
				);
				return;
			}

			if (row.donorId === USCode && thisYear >= firstNSFTYear) {
				dataHasNSFT = true;
			}

			if (!donorsPerYear[thisYear]) {
				donorsPerYear[thisYear] = new Set([row.donorId]);
			} else {
				donorsPerYear[thisYear].add(row.donorId);
			}

			contributionsData.push({
				donor: row.donorId,
				year: thisYear,
				contribution: row.attributedAmount,
				totalContribution: row.donorTotal,
				percentage: row.shareOfDonorPercent,
				fundPercentage: row.shareOfFundPercent,
				hasUS: !contribution.meta.excludesUsa,
			});
		});
	});

	const inContributionsDataLists: InContributionsDataLists = {
		years: yearsSet,
		donorsPerYear: donorsPerYear,
	};

	return {
		contributionsData,
		inContributionsDataLists,
		dataHasNSFT,
	};
}

export default processContributionsData;
