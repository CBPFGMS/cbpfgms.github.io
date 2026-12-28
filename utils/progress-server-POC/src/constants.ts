const constants = {
	// closedStatusNames: ["PRJ_PRJ_CLR", "PRJ_UND_CLSR"],
	// implementationStatuses: [
	// 	"Under Implementation",
	// 	"Programmatically Closed",
	// 	"Financially Closed",
	// ],
	implementationStatuses: [
		"Submission of Proposal",
		"Under Review",
		"Under Final Approval",
		"Under Implementation",
		"Final Reporting",
		"Project Closure",
	],
	excludedProjectStatusCodes: [
		"PRJ_DRFT",
		"PRJ_REJECTED",
		"PRJ_TO_BE_DELETED",
		"PRJ_WITHDRAWN",
		"PRJ_TR_NON_RECOMM",
		"PRJ_CANCELLED",
	],
	beneficiariesSplitOrder: [3, 5, 6, 2, 4], //IDP|Refugees|Returnees|Host Communities|Others
	beneficiaryCategories: ["women", "girls", "men", "boys"],
	reportTypes: [0, 1, 2],
} as const;

export const projectStatusMaster = {
	1: "Submission of Proposal",
	2: "Under Review",
	3: "Under Final Approval",
	4: "Under Implementation",
	5: "Final Reporting",
	6: "Project Closure",
};

export const projectStatusMapping: Record<number, number> = {
	1: 1,
	2: 1,
	3: 2,
	4: 3,
	5: 4,
	6: 4,
	7: 5,
	8: 6,
};

export const projectStatusMappingProjSumV4: Record<number, number> = {
	1: 1,
	2: 1,
	3: 2,
	4: 3,
	5: 4,
	6: 4,
	7: 5,
	8: 6,
	13: 4,
	14: 4,
	15: 5,
	16: 6,
};

export default constants;
