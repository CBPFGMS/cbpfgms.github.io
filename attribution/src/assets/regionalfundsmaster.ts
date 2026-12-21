export type RegionalFundsMaster = {
	count: number;
	funds: Array<{
		CBPFId: number;
		FundLevel: number;
		ProgrammeCBPFId: number | null;
		ProgrammeParentAbbrv: string | null;
		RFundAbbrv: string;
		RFundName: string;
		RFundTitle: string;
		StartYearDate: string;
	}>;
	programmes: Array<{
		abbrv: string;
		cbpfId: number | null;
		cbpfName: string | null;
		fundCount: number;
		level: number;
		parentAbbrv: string | null;
		title: string;
	}>;
};

export const regionalFundsMaster: RegionalFundsMaster = {
	count: 24,
	funds: [
		{
			CBPFId: 501,
			FundLevel: 1,
			ProgrammeCBPFId: 501,
			ProgrammeParentAbbrv: null,
			RFundAbbrv: "AP-RF",
			RFundName: "Asia Pacific Regional Fund",
			RFundTitle: "Asia Pacific Regional Fund",
			StartYearDate: "01-2025",
		},
		{
			CBPFId: 99,
			FundLevel: 2,
			ProgrammeCBPFId: 501,
			ProgrammeParentAbbrv: null,
			RFundAbbrv: "AP-RF",
			RFundName: "Bangladesh (AP-RHPF)",
			RFundTitle: "Asia Pacific Regional Fund",
			StartYearDate: "02-2026",
		},
		{
			CBPFId: 503,
			FundLevel: 2,
			ProgrammeCBPFId: 501,
			ProgrammeParentAbbrv: null,
			RFundAbbrv: "AP-RF",
			RFundName: "Lao PDR (AP-RHPF)",
			RFundTitle: "Asia Pacific Regional Fund",
			StartYearDate: "02-2026",
		},
		{
			CBPFId: 504,
			FundLevel: 2,
			ProgrammeCBPFId: 501,
			ProgrammeParentAbbrv: null,
			RFundAbbrv: "AP-RF",
			RFundName: "Nepal (AP-RHPF)",
			RFundTitle: "Asia Pacific Regional Fund",
			StartYearDate: "02-2026",
		},
		{
			CBPFId: 97,
			FundLevel: 2,
			ProgrammeCBPFId: 501,
			ProgrammeParentAbbrv: null,
			RFundAbbrv: "AP-RF",
			RFundName: "Pakistan (AP-RHPF)",
			RFundTitle: "Asia Pacific Regional Fund",
			StartYearDate: "01-2025",
		},
		{
			CBPFId: 98,
			FundLevel: 2,
			ProgrammeCBPFId: 501,
			ProgrammeParentAbbrv: null,
			RFundAbbrv: "AP-RF",
			RFundName: "Philippines (AP-RHPF)",
			RFundTitle: "Asia Pacific Regional Fund",
			StartYearDate: "02-2026",
		},
		{
			CBPFId: 511,
			FundLevel: 1,
			ProgrammeCBPFId: null,
			ProgrammeParentAbbrv: null,
			RFundAbbrv: "ESAHF",
			RFundName: "Kenya (ESAHF)",
			RFundTitle:
				"Regionally-hosted Pooled Fund for Eastern and Southern Africa",
			StartYearDate: "02-2026",
		},
		{
			CBPFId: 89,
			FundLevel: 1,
			ProgrammeCBPFId: null,
			ProgrammeParentAbbrv: null,
			RFundAbbrv: "ESAHF",
			RFundName: "Mozambique (RhPF)",
			RFundTitle:
				"Regionally-hosted Pooled Fund for Eastern and Southern Africa",
			StartYearDate: "09-2024",
		},
		{
			CBPFId: 512,
			FundLevel: 1,
			ProgrammeCBPFId: null,
			ProgrammeParentAbbrv: null,
			RFundAbbrv: "ESAHF",
			RFundName: "Uganda (ESAHF)",
			RFundTitle:
				"Regionally-hosted Pooled Fund for Eastern and Southern Africa",
			StartYearDate: "02-2026",
		},
		{
			CBPFId: 94,
			FundLevel: 3,
			ProgrammeCBPFId: 507,
			ProgrammeParentAbbrv: "AP-RF",
			RFundAbbrv: "PF-AP",
			RFundName: "Fiji (AP-RHPF)",
			RFundTitle: "South Pacific Envelope",
			StartYearDate: "01-2025",
		},
		{
			CBPFId: 502,
			FundLevel: 3,
			ProgrammeCBPFId: 507,
			ProgrammeParentAbbrv: "AP-RF",
			RFundAbbrv: "PF-AP",
			RFundName: "Papua New Guinea (AP-RHPF)",
			RFundTitle: "South Pacific Envelope",
			StartYearDate: "02-2026",
		},
		{
			CBPFId: 505,
			FundLevel: 3,
			ProgrammeCBPFId: 507,
			ProgrammeParentAbbrv: "AP-RF",
			RFundAbbrv: "PF-AP",
			RFundName: "Solomon Islands (AP-RHPF)",
			RFundTitle: "South Pacific Envelope",
			StartYearDate: "02-2026",
		},
		{
			CBPFId: 507,
			FundLevel: 2,
			ProgrammeCBPFId: 507,
			ProgrammeParentAbbrv: "AP-RF",
			RFundAbbrv: "PF-AP",
			RFundName: "South Pacific Envelope (RHPF-AP)",
			RFundTitle: "South Pacific Envelope",
			StartYearDate: "02-2026",
		},
		{
			CBPFId: 96,
			FundLevel: 3,
			ProgrammeCBPFId: 507,
			ProgrammeParentAbbrv: "AP-RF",
			RFundAbbrv: "PF-AP",
			RFundName: "Tonga (AP-RHPF)",
			RFundTitle: "South Pacific Envelope",
			StartYearDate: "01-2025",
		},
		{
			CBPFId: 95,
			FundLevel: 3,
			ProgrammeCBPFId: 507,
			ProgrammeParentAbbrv: "AP-RF",
			RFundAbbrv: "PF-AP",
			RFundName: "Vanuatu (AP-RHPF)",
			RFundTitle: "South Pacific Envelope",
			StartYearDate: "01-2025",
		},
		{
			CBPFId: 87,
			FundLevel: 1,
			ProgrammeCBPFId: null,
			ProgrammeParentAbbrv: null,
			RFundAbbrv: "RhPF-LAC",
			RFundName: "Colombia (RhPF-LAC)",
			RFundTitle:
				"Regionally-hosted Pooled Fund for Latin America and the Caribbean",
			StartYearDate: "01-2024",
		},
		{
			CBPFId: 509,
			FundLevel: 1,
			ProgrammeCBPFId: null,
			ProgrammeParentAbbrv: null,
			RFundAbbrv: "RhPF-LAC",
			RFundName: "El Salvador (RhPF-LAC)",
			RFundTitle:
				"Regionally-hosted Pooled Fund for Latin America and the Caribbean",
			StartYearDate: "02-2026",
		},
		{
			CBPFId: 508,
			FundLevel: 1,
			ProgrammeCBPFId: null,
			ProgrammeParentAbbrv: null,
			RFundAbbrv: "RhPF-LAC",
			RFundName: "Guatemala (RhPF-LAC)",
			RFundTitle:
				"Regionally-hosted Pooled Fund for Latin America and the Caribbean",
			StartYearDate: "02-2026",
		},
		{
			CBPFId: 88,
			FundLevel: 1,
			ProgrammeCBPFId: null,
			ProgrammeParentAbbrv: null,
			RFundAbbrv: "RhPF-LAC",
			RFundName: "Haiti (RhPF-LAC)",
			RFundTitle:
				"Regionally-hosted Pooled Fund for Latin America and the Caribbean",
			StartYearDate: "01-2024",
		},
		{
			CBPFId: 510,
			FundLevel: 1,
			ProgrammeCBPFId: null,
			ProgrammeParentAbbrv: null,
			RFundAbbrv: "RhPF-LAC",
			RFundName: "Honduras (RhPF-LAC)",
			RFundTitle:
				"Regionally-hosted Pooled Fund for Latin America and the Caribbean",
			StartYearDate: "02-2026",
		},
		{
			CBPFId: 85,
			FundLevel: 1,
			ProgrammeCBPFId: null,
			ProgrammeParentAbbrv: null,
			RFundAbbrv: "RhPF-WCA",
			RFundName: "Burkina Faso (RhPF-WCA)",
			RFundTitle:
				"Regionally-hosted Pooled Fund for West and Central Africa",
			StartYearDate: "09-2022",
		},
		{
			CBPFId: 90,
			FundLevel: 1,
			ProgrammeCBPFId: null,
			ProgrammeParentAbbrv: null,
			RFundAbbrv: "RhPF-WCA",
			RFundName: "Chad (RhPF-WCA)",
			RFundTitle:
				"Regionally-hosted Pooled Fund for West and Central Africa",
			StartYearDate: "12-2024",
		},
		{
			CBPFId: 86,
			FundLevel: 1,
			ProgrammeCBPFId: null,
			ProgrammeParentAbbrv: null,
			RFundAbbrv: "RhPF-WCA",
			RFundName: "Mali (RhPF-WCA)",
			RFundTitle:
				"Regionally-hosted Pooled Fund for West and Central Africa",
			StartYearDate: "03-2023",
		},
		{
			CBPFId: 84,
			FundLevel: 1,
			ProgrammeCBPFId: null,
			ProgrammeParentAbbrv: null,
			RFundAbbrv: "RhPF-WCA",
			RFundName: "Niger (RhPF-WCA)",
			RFundTitle:
				"Regionally-hosted Pooled Fund for West and Central Africa",
			StartYearDate: "08-2022",
		},
	],
	programmes: [
		{
			abbrv: "AP-RF",
			cbpfId: 501,
			cbpfName: "Asia Pacific Regional Fund",
			fundCount: 6,
			level: 1,
			parentAbbrv: null,
			title: "Asia Pacific Regional Fund",
		},
		{
			abbrv: "ESAHF",
			cbpfId: null,
			cbpfName: null,
			fundCount: 3,
			level: 1,
			parentAbbrv: null,
			title: "Regionally-hosted Pooled Fund for Eastern and Southern Africa",
		},
		{
			abbrv: "PF-AP",
			cbpfId: 507,
			cbpfName: "South Pacific Envelope (RHPF-AP)",
			fundCount: 6,
			level: 2,
			parentAbbrv: "AP-RF",
			title: "South Pacific Envelope",
		},
		{
			abbrv: "RhPF-LAC",
			cbpfId: null,
			cbpfName: null,
			fundCount: 5,
			level: 1,
			parentAbbrv: null,
			title: "Regionally-hosted Pooled Fund for Latin America and the Caribbean",
		},
		{
			abbrv: "RhPF-WCA",
			cbpfId: null,
			cbpfName: null,
			fundCount: 4,
			level: 1,
			parentAbbrv: null,
			title: "Regionally-hosted Pooled Fund for West and Central Africa",
		},
	],
};
