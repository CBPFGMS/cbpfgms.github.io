export type ApiConfig = {
	url: string;
	extension: "csv" | "json";
};

//true: production API, false: staging API
const isProdApi = true;

const startYear = 2023,
	lastYear = new Date().getFullYear(),
	yearsRange = `${startYear}_${lastYear}`;

const prodApiUrl = "https://pfbi-eastus2-api-site.azurewebsites.net/",
	stagingApiUrl = "https://pfbi-eastus2-api-site-api-dev.azurewebsites.net/",
	bdtApiBaseUrl = isProdApi ? prodApiUrl : stagingApiUrl;

export const apiList = {
	beneficiaryTypesMaster: {
		url: "https://cbpfapi.unocha.org/vo3/odata/GlobalGenericDataExtract?SPCode=BENEF_TYPE_MST",
		extension: "json",
	},
	pooledFundsMaster: {
		url: "https://cbpfapi.unocha.org/vo2/odata/MstPooledFund?$format=csv",
		extension: "csv",
	},
	allocationSourcesMaster: {
		url: "https://cbpfapi.unocha.org/vo2/odata/MstAllocationSource?$format=csv",
		extension: "csv",
	},
	organizationTypesMaster: {
		url: "https://cbpfapi.unocha.org/vo2/odata/MstOrgType?$format=csv",
		extension: "csv",
	},
	sectorsMaster: {
		url: "https://cbpfapi.unocha.org/vo2/odata/MstClusters?$format=csv",
		extension: "csv",
	},
	globalIndicatorsMaster: {
		url: "https://cbpfapi.unocha.org/vo3/odata/GlobalGenericDataExtract?SPCode=GLB_INDIC_MST&GlobalIndicatorType=&$format=csv",
		extension: "csv",
	},
	emergenciesMaster: {
		url: "https://cbpfapi.unocha.org/vo3/odata/GlobalGenericDataExtract?SPCode=EMERG_TYPE_MST&$format=csv",
		extension: "csv",
	},
	CVAMaster: {
		url: "https://cbpfapi.unocha.org/vo3/odata/GlobalGenericDataExtract?SPCode=MstCVAType",
		extension: "json",
	},
	totalBeneficiaries: {
		url: `${bdtApiBaseUrl}bdt2/api/public/v1/beneficiary/?$format=csv`,
		extension: "csv",
	},
	totalBeneficiariesByPartner: {
		url: `${bdtApiBaseUrl}bdt2/api/public/v1/beneficiaryByPartnerType/?$format=csv`,
		extension: "csv",
	},
	totalBeneficiariesBySector: {
		url: `${bdtApiBaseUrl}bdt2/api/public/v1/beneficiaryByCluster/?$format=csv`,
		extension: "csv",
	},
	totalBeneficiariesByBenType: {
		url: `${bdtApiBaseUrl}bdt2/api/public/v1/beneficiaryByBenType/?$format=csv`,
		extension: "csv",
	},
	totalBeneficiariesByDisability: {
		url: `${bdtApiBaseUrl}bdt2/api/public/v1/beneficiaryByDisabilities/?$format=csv`,
		extension: "csv",
	},
	totalBeneficiariesWithAllocType: {
		url: `${bdtApiBaseUrl}bdt2/api/public/v1/beneficiary/?only_allocation=1&$format=csv`,
		extension: "csv",
	},
	totalBeneficiariesByPartnerWithAllocType: {
		url: `${bdtApiBaseUrl}bdt2/api/public/v1/beneficiaryByPartnerType/?only_allocation=1&$format=csv`,
		extension: "csv",
	},
	totalBeneficiariesBySectorWithAllocType: {
		url: `${bdtApiBaseUrl}bdt2/api/public/v1/beneficiaryByCluster/?only_allocation=1&$format=csv`,
		extension: "csv",
	},
	totalBeneficiariesByBenTypeWithAllocType: {
		url: `${bdtApiBaseUrl}bdt2/api/public/v1/beneficiaryByBenType/?only_allocation=1&$format=csv`,
		extension: "csv",
	},
	totalBeneficiariesByDisabilityWithAllocType: {
		url: `${bdtApiBaseUrl}bdt2/api/public/v1/beneficiaryByDisabilities/?only_allocation=1&$format=csv`,
		extension: "csv",
	},
	projectSummary: {
		url:
			"https://cbpfapi.unocha.org/vo3/odata/GlobalGenericDataExtract?SPCode=PF_PROJ_SUMMARY_V4&PoolfundCodeAbbrv=&ShowAllPooledFunds=&FundTypeId=1&AllocationYears=" +
			yearsRange +
			"&$format=csv",
		extension: "csv",
	},
	sectorsData: {
		url:
			"https://cbpfapi.unocha.org/vo3/odata/GlobalGenericDataExtract?SPCode=PF_RPT_CLST_BENEF&PoolfundCodeAbbrv=&ShowAllPooledFunds=&FundTypeId=1&AllocationYears=" +
			yearsRange +
			"&$format=csv",
		extension: "csv",
	},
	globalIndicatorsData: {
		url: "https://cbpfapi.unocha.org/vo3/odata/GlobalGenericDataExtract?SPCode=PF_GLB_INDIC&PoolfundCodeAbbrv=&ShowAllPooledFunds=&AllocationYears=&IndicatorTypeId=&FundTypeId=1&$format=csv",
		extension: "csv",
	},
	emergenciesData: {
		url: "https://cbpfapi.unocha.org/vo3/odata/GlobalGenericDataExtract?SPCode=PROJECT_EMERGENCY_OneGMS&PoolfundCodeAbbrv=&AllocationYear=&FundTypeId=1&$format=csv",
		extension: "csv",
	},
	allocationsTypesMaster: {
		url:
			"https://cbpfapi.unocha.org/vo2/odata/AllocationTypes?PoolfundCodeAbbrv=&AllocationYears=" +
			yearsRange +
			"&$format=csv",
		extension: "csv",
	},
	organizationsMaster: {
		url: "https://cbpfapi.unocha.org/vo3/odata/GlobalGenericDataExtract?SPCode=PF_ORG_SUMMARY&PoolfundCodeAbbrv=&FundTypeId=1&$format=csv",
		extension: "csv",
	},
	CVAData: {
		url: "https://cbpfapi.unocha.org/vo3/odata/GlobalGenericDataExtract?SPCode=APIDAT_CVA&PoolfundCodeAbbrv=&AllocationYear=&FundTypeId=1&$format=csv",
		extension: "csv",
	},
} as const satisfies Record<string, ApiConfig>;

export type ApiNames = keyof typeof apiList;
