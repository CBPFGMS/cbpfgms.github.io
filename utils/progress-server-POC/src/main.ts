import { apiList } from "./apislist.ts";
import { ApiFetchError, fetchData } from "./fetchdata.ts";
import makeLists, { List } from "./makelists.ts";
import processRawData, {
	Data,
	InDataLists,
	TotalBeneficiariesByBeneficiaryTypeData,
	TotalBeneficiariesByPartnerData,
	TotalBeneficiariesBySectorData,
	TotalBeneficiariesData,
} from "./processrawdata.ts";
import type {
	AllocationSourcesMasterObject,
	AllocationTypesMasterObject,
	BeneficiaryTypesMasterObject,
	OrganizationMasterObject,
	OrganizationTypesMasterObject,
	PooledFundsMasterObject,
	ProjectSummaryObject,
	SectorBeneficiaryObject,
	SectorsMasterObject,
	GlobalIndicatorsMasterObject,
	GlobalIndicatorsObject,
	EmergenciesMasterObject,
	EmergenciesObject,
	CvaObject,
	CvaMasterObject,
	TotalBeneficiariesObject,
	TotalBeneficiariesByPartnerObject,
	TotalBeneficiariesBySectorObject,
	TotalBeneficiariesByBeneficiaryTypeObject,
} from "./schemas.ts";
import { saveFile } from "./savedata.ts";

export type CompleteData = {
	data: Data;
	dataIndicators: GlobalIndicatorsObject[];
	lists: List;
	inDataLists: InDataLists;
	totalBeneficiariesData: TotalBeneficiariesData;
	totalBeneficiariesByPartnerData: TotalBeneficiariesByPartnerData;
	totalBeneficiariesBySectorData: TotalBeneficiariesBySectorData;
	totalBeneficiariesByBeneficiaryTypeData: TotalBeneficiariesByBeneficiaryTypeData;
	totalBeneficiariesByDisabilityData: TotalBeneficiariesData;
	totalBeneficiariesWithAllocTypeData: TotalBeneficiariesData;
	totalBeneficiariesByPartnerWithAllocTypeData: TotalBeneficiariesByPartnerData;
	totalBeneficiariesBySectorWithAllocTypeData: TotalBeneficiariesBySectorData;
	totalBeneficiariesByBeneficiaryTypeWithAllocTypeData: TotalBeneficiariesByBeneficiaryTypeData;
	totalBeneficiariesByDisabilityWithAllocTypeData: TotalBeneficiariesData;
};

type ReceiveDataArgs = [
	ProjectSummaryObject[],
	SectorBeneficiaryObject[],
	GlobalIndicatorsObject[],
	EmergenciesObject[],
	CvaObject[],
	AllocationTypesMasterObject[],
	OrganizationMasterObject[],
	BeneficiaryTypesMasterObject[],
	PooledFundsMasterObject[],
	AllocationSourcesMasterObject[],
	OrganizationTypesMasterObject[],
	SectorsMasterObject[],
	GlobalIndicatorsMasterObject[],
	EmergenciesMasterObject[],
	CvaMasterObject[],
	TotalBeneficiariesObject[],
	TotalBeneficiariesByPartnerObject[],
	TotalBeneficiariesBySectorObject[],
	TotalBeneficiariesByBeneficiaryTypeObject[],
	TotalBeneficiariesObject[],
	TotalBeneficiariesObject[],
	TotalBeneficiariesByPartnerObject[],
	TotalBeneficiariesBySectorObject[],
	TotalBeneficiariesByBeneficiaryTypeObject[],
	TotalBeneficiariesObject[],
];

export const fileName = "progress-server.json";

const fetchPromises = [
	fetchData<ProjectSummaryObject[]>("projectSummary", apiList.projectSummary),
	fetchData<SectorBeneficiaryObject[]>("sectorsData", apiList.sectorsData),
	fetchData<GlobalIndicatorsObject[]>(
		"globalIndicatorsData",
		apiList.globalIndicatorsData,
	),
	fetchData<EmergenciesObject[]>("emergenciesData", apiList.emergenciesData),
	fetchData<CvaObject[]>("CVAData", apiList.CVAData),
	fetchData<AllocationTypesMasterObject[]>(
		"allocationsTypesMaster",
		apiList.allocationsTypesMaster,
	),
	fetchData<OrganizationMasterObject[]>(
		"organizationsMaster",
		apiList.organizationsMaster,
	),
	fetchData<BeneficiaryTypesMasterObject[]>(
		"beneficiaryTypesMaster",
		apiList.beneficiaryTypesMaster,
	),
	fetchData<PooledFundsMasterObject[]>(
		"pooledFundsMaster",
		apiList.pooledFundsMaster,
	),
	fetchData<AllocationSourcesMasterObject[]>(
		"allocationSourcesMaster",
		apiList.allocationSourcesMaster,
	),
	fetchData<OrganizationTypesMasterObject[]>(
		"organizationTypesMaster",
		apiList.organizationTypesMaster,
	),
	fetchData<SectorsMasterObject[]>("sectorsMaster", apiList.sectorsMaster),
	fetchData<GlobalIndicatorsMasterObject[]>(
		"globalIndicatorsMaster",
		apiList.globalIndicatorsMaster,
	),
	fetchData<EmergenciesMasterObject[]>(
		"emergenciesMaster",
		apiList.emergenciesMaster,
	),
	fetchData<CvaMasterObject[]>("CVAMaster", apiList.CVAMaster),
	fetchData<TotalBeneficiariesObject[]>(
		"totalBeneficiaries",
		apiList.totalBeneficiaries,
	),
	fetchData<TotalBeneficiariesByPartnerObject[]>(
		"totalBeneficiariesByPartner",
		apiList.totalBeneficiariesByPartner,
	),
	fetchData<TotalBeneficiariesBySectorObject[]>(
		"totalBeneficiariesBySector",
		apiList.totalBeneficiariesBySector,
	),
	fetchData<TotalBeneficiariesByBeneficiaryTypeObject[]>(
		"totalBeneficiariesByBenType",
		apiList.totalBeneficiariesByBenType,
	),
	fetchData<TotalBeneficiariesObject[]>(
		"totalBeneficiariesByDisability",
		apiList.totalBeneficiariesByDisability,
	),
	fetchData<TotalBeneficiariesObject[]>(
		"totalBeneficiariesWithAllocType",
		apiList.totalBeneficiariesWithAllocType,
	),
	fetchData<TotalBeneficiariesByPartnerObject[]>(
		"totalBeneficiariesByPartnerWithAllocType",
		apiList.totalBeneficiariesByPartnerWithAllocType,
	),
	fetchData<TotalBeneficiariesBySectorObject[]>(
		"totalBeneficiariesBySectorWithAllocType",
		apiList.totalBeneficiariesBySectorWithAllocType,
	),
	fetchData<TotalBeneficiariesByBeneficiaryTypeObject[]>(
		"totalBeneficiariesByBenTypeWithAllocType",
		apiList.totalBeneficiariesByBenTypeWithAllocType,
	),
	fetchData<TotalBeneficiariesObject[]>(
		"totalBeneficiariesByDisabilityWithAllocType",
		apiList.totalBeneficiariesByDisabilityWithAllocType,
	),
] as const;

async function run() {
	const receivedData = await Promise.all(fetchPromises);
	receiveData(receivedData);
}

run().catch((error: unknown) => {
	if (error instanceof ApiFetchError) {
		console.error(
			`API "${error.apiName}" failed: ${error.message}`,
			`URL: ${error.url}`,
			error.cause ?? "",
		);
	} else {
		console.error("Unexpected server error:", error);
	}
	process.exitCode = 1;
});

async function receiveData([
	projectSummary,
	sectorsData,
	globalIndicatorsData,
	emergenciesData,
	cvaData,
	allocationTypesMaster,
	organizationMaster,
	beneficiaryTypesMaster,
	pooledFundsMaster,
	allocationSourcesMaster,
	organizationTypesMaster,
	sectorsMaster,
	globalIndicatorsMaster,
	emergenciesMaster,
	cvaMaster,
	totalBeneficiaries,
	totalBeneficiariesByPartner,
	totalBeneficiariesBySector,
	totalBeneficiariesByBeneficiaryType,
	totalBeneficiariesByDisability,
	totalBeneficiariesWithAllocType,
	totalBeneficiariesByPartnerWithAllocType,
	totalBeneficiariesBySectorWithAllocType,
	totalBeneficiariesByBeneficiaryTypeWithAllocType,
	totalBeneficiariesByDisabilityWithAllocType,
]: ReceiveDataArgs) {
	const lists: List = makeLists({
		allocationTypesMaster,
		organizationMaster,
		beneficiaryTypesMaster,
		pooledFundsMaster,
		allocationSourcesMaster,
		organizationTypesMaster,
		sectorsMaster,
		globalIndicatorsMaster,
		emergenciesMaster,
		cvaMaster,
	});

	const {
		data,
		totalBeneficiariesData,
		totalBeneficiariesByPartnerData,
		totalBeneficiariesBySectorData,
		totalBeneficiariesByBeneficiaryTypeData,
		totalBeneficiariesByDisabilityData,
		totalBeneficiariesWithAllocTypeData,
		totalBeneficiariesByPartnerWithAllocTypeData,
		totalBeneficiariesBySectorWithAllocTypeData,
		totalBeneficiariesByBeneficiaryTypeWithAllocTypeData,
		totalBeneficiariesByDisabilityWithAllocTypeData,
		inDataLists,
	} = processRawData({
		projectSummary,
		sectorsData,
		emergenciesData,
		cvaData,
		lists,
		totalBeneficiaries,
		totalBeneficiariesByPartner,
		totalBeneficiariesBySector,
		totalBeneficiariesByBeneficiaryType,
		totalBeneficiariesByDisability,
		totalBeneficiariesWithAllocType,
		totalBeneficiariesByPartnerWithAllocType,
		totalBeneficiariesBySectorWithAllocType,
		totalBeneficiariesByBeneficiaryTypeWithAllocType,
		totalBeneficiariesByDisabilityWithAllocType,
	});

	await saveFile(
		{
			data,
			dataIndicators: globalIndicatorsData,
			inDataLists,
			lists,
			totalBeneficiariesByBeneficiaryTypeData,
			totalBeneficiariesByBeneficiaryTypeWithAllocTypeData,
			totalBeneficiariesByDisabilityData,
			totalBeneficiariesByDisabilityWithAllocTypeData,
			totalBeneficiariesByPartnerData,
			totalBeneficiariesByPartnerWithAllocTypeData,
			totalBeneficiariesBySectorData,
			totalBeneficiariesBySectorWithAllocTypeData,
			totalBeneficiariesData,
			totalBeneficiariesWithAllocTypeData,
		},
		fileName,
	);
}
