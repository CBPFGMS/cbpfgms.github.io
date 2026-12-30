import { type ContributionsJson, contributionsObjectSchema } from "./schemas";
import warnInvalidSchema from "./warninvalid";

type ProcessContributionsDataParams = {
	dynamicContributionsResults: ContributionsJson[];
};

type donorDatum = {
	fund: number;
	year: number;
	contribution: number;
	totalContribution: number;
	percentage: number;
	hasUS: boolean;
	isRHPF: boolean;
	attributedAmount: number;
	pooledFundTotal: number;
	passedOnward: number;
	viaTransfer: number;
};

export type ContributionsData = donorDatum[];

export type InContributionsDataLists = {
	years: Set<number>;
	fundsPerYear: { [year: number]: Set<number> };
	regularFundsPerYear: { [year: number]: Set<number> };
	regionalFundsPerYear: { [year: number]: Set<number> };
};

type SetType<T> = {
	[P in keyof T]: T[P] extends Set<infer U> ? U : never;
};

type InContributionsDataListsValues = SetType<InContributionsDataLists>;

function processContributionsData({
	dynamicContributionsResults,
}: ProcessContributionsDataParams): {
	contributionsData: ContributionsData;
	inContributionsDataLists: InContributionsDataLists;
} {
	const contributionsData: ContributionsData = [];

	const yearsSet: Set<InContributionsDataListsValues["years"]> = new Set();
	const fundsPerYear: InContributionsDataLists["fundsPerYear"] = {};
	const regularFundsPerYear: InContributionsDataLists["regularFundsPerYear"] =
		{};
	const regionalFundsPerYear: InContributionsDataLists["regionalFundsPerYear"] =
		{};

	dynamicContributionsResults.forEach(contribution => {
		const thisYear = contribution.meta.fiscalYear;

		if (contribution.donors[0] === undefined) {
			console.warn(
				`No contribution found for donor ${contribution.filters.donorId} in year ${thisYear}`,
			);
			return;
		}

		yearsSet.add(thisYear);

		contribution.donors[0].pooledFunds.forEach(row => {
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

			const isPassThrough = row.isPassThrough;

			//this filters out RHPFs
			// if (row.isPassThrough) {
			// 	return;
			// }

			//this old snippet keeps all funds in the same set
			// if (!fundsPerYear[thisYear]) {
			// 	fundsPerYear[thisYear] = new Set([row.pooledFundId]);
			// } else {
			// 	fundsPerYear[thisYear].add(row.pooledFundId);
			// }

			(fundsPerYear[thisYear] ??= new Set()).add(row.pooledFundId);

			if (isPassThrough) {
				(regionalFundsPerYear[thisYear] ??= new Set()).add(
					row.pooledFundId,
				);
			} else {
				(regularFundsPerYear[thisYear] ??= new Set()).add(
					row.pooledFundId,
				);
			}

			contributionsData.push({
				fund: row.pooledFundId,
				year: thisYear,
				contribution: !isPassThrough
					? row.attributedAmount
					: row.retainedAmount || 0,
				totalContribution: !isPassThrough
					? row.pooledFundTotal
					: (row.retainedAmount || 0) /
						(row.shareOfFundPercent / 100),
				percentage: row.shareOfFundPercent,
				hasUS: !contribution.meta.excludesUsa,
				isRHPF: isPassThrough,
				attributedAmount: row.attributedAmount,
				pooledFundTotal: row.pooledFundTotal,
				passedOnward: row.passedOnwardAmount || 0,
				viaTransfer: row.viaTransferAmount || 0,
			});
		});
	});

	const inContributionsDataLists: InContributionsDataLists = {
		years: yearsSet,
		fundsPerYear,
		regularFundsPerYear,
		regionalFundsPerYear,
	};

	return {
		contributionsData,
		inContributionsDataLists,
	};
}

export default processContributionsData;
