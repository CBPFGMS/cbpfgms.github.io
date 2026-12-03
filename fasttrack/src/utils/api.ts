import { useEffect, useState } from "react";
import fetchFileDB from "./fetchfiledb";
import trackProgress from "./trackprogress";
import makeLists, { type List } from "./makelists";
import processRawData, {
	type Data,
	type InDataLists,
	type TotalBeneficiariesData,
} from "./processrawdata";
import type {
	AllocationSourcesMasterObject,
	AllocationTypesMasterObject,
	BeneficiaryTypesMasterObject,
	OrganizationMasterObject,
	OrganizationTypesMasterObject,
	PooledFundsMasterObject,
	PooledFundsWithRegionMasterObject,
	ProjectSummaryObject,
	SectorBeneficiaryObject,
	SectorsMasterObject,
	GlobalIndicatorsMasterObject,
	GlobalIndicatorsObject,
	TotalBeneficiariesObject,
	OrganizationIdsMapObject,
	TemplatesMasterJson,
	AllocationsLollipopObject,
} from "./schemas";

type ReceiveDataArgs = [
	ProjectSummaryObject[],
	SectorBeneficiaryObject[],
	GlobalIndicatorsObject[],
	AllocationTypesMasterObject[],
	OrganizationMasterObject[],
	AllocationsLollipopObject[],
	BeneficiaryTypesMasterObject[],
	PooledFundsMasterObject[],
	AllocationSourcesMasterObject[],
	OrganizationTypesMasterObject[],
	SectorsMasterObject[],
	GlobalIndicatorsMasterObject[],
	PooledFundsWithRegionMasterObject[],
	TotalBeneficiariesObject[],
	TotalBeneficiariesObject[],
	TotalBeneficiariesObject[],
	OrganizationIdsMapObject[],
	TemplatesMasterJson,
];

const baseUrl =
	"https://raw.githubusercontent.com/CBPFGMS/cbpfgms-data/master/utils/NSFT/data/";

const beneficiaryTypesMasterUrl = baseUrl + "MstBeneficiaryTypes.csv",
	pooledFundsMasterUrl = baseUrl + "MstPooledFund.csv",
	allocationSourcesMasterUrl = baseUrl + "MstAllocationSource.csv",
	organizationTypesMasterUrl = baseUrl + "MstOrgType.csv",
	sectorsMasterUrl = baseUrl + "MstClusters.csv",
	globalIndicatorsMasterUrl = baseUrl + "MstGlobalIndicators.csv",
	pooledFundWithRegionMasterUrl = baseUrl + "MstRegions.json",
	totalBeneficiariesUrl = baseUrl + "TotalBeneficiaries.csv",
	totalBeneficiariesTranche1Url = baseUrl + "TotalBeneficiariesTranche1.csv",
	totalBeneficiariesTranche2Url = baseUrl + "TotalBeneficiariesTranche2.csv",
	organizationIdsMapUrl = baseUrl + "OrganizationIdMap.json",
	templatesMasterUrl = baseUrl + "TemplateMst.json",
	projectSummaryUrl = baseUrl + "ProjectSummary.csv",
	sectorsDataUrl = baseUrl + "SectorsData.csv",
	globalIndicatorsUrl = baseUrl + "GlobalIndicators.csv",
	allocationTypesMasterUrl = baseUrl + "MstAllocationsTypes.csv",
	organizationMasterUrl = baseUrl + "MstOrganizations.csv",
	allocationsLollipopUrl = baseUrl + "AllocationsLollipop.csv";

//fake data path on staging site: ./assets/stg-data/

function useData(): {
	data: Data;
	dataIndicators: GlobalIndicatorsObject[];
	lists: List;
	inDataLists: InDataLists;
	totalBeneficiariesData: TotalBeneficiariesData;
	totalBeneficiariesTranche1Data: TotalBeneficiariesData;
	totalBeneficiariesTranche2Data: TotalBeneficiariesData;
	allocationsLollipopData: AllocationsLollipopObject[];
	loading: boolean;
	error: string | null;
	progress: number;
	totalFiles: number;
} {
	const [data, setData] = useState<Data>([] as Data),
		[dataIndicators, setDataIndicators] = useState<
			GlobalIndicatorsObject[]
		>([] as GlobalIndicatorsObject[]),
		[totalBeneficiariesData, setTotalBeneficiariesData] =
			useState<TotalBeneficiariesData>({} as TotalBeneficiariesData),
		[totalBeneficiariesTranche1Data, setTotalBeneficiariesTranche1Data] =
			useState<TotalBeneficiariesData>({} as TotalBeneficiariesData),
		[totalBeneficiariesTranche2Data, setTotalBeneficiariesTranche2Data] =
			useState<TotalBeneficiariesData>({} as TotalBeneficiariesData),
		[lists, setLists] = useState<List>({} as List),
		[inDataLists, setInDataLists] = useState<InDataLists>(
			{} as InDataLists,
		),
		[allocationsLollipopData, setAllocationsLollipopData] = useState<
			AllocationsLollipopObject[]
		>([] as AllocationsLollipopObject[]);

	const [loading, setLoading] = useState<boolean>(true),
		[error, setError] = useState<string | null>(null);

	const [progress, setProgress] = useState<number>(0);
	const totalFiles = 18; //IMPORTANT: Update this number if you add or remove files to fetch

	useEffect(() => {
		const fetchPromises = [
			trackProgress(
				fetchFileDB<ProjectSummaryObject[]>(
					"projectSummary",
					projectSummaryUrl,
					"csv",
				),
				setProgress,
			),
			trackProgress(
				fetchFileDB<SectorBeneficiaryObject[]>(
					"sectorsData",
					sectorsDataUrl,
					"csv",
				),
				setProgress,
			),
			trackProgress(
				fetchFileDB<GlobalIndicatorsObject[]>(
					"globalIndicators",
					globalIndicatorsUrl,
					"csv",
				),
				setProgress,
			),
			trackProgress(
				fetchFileDB<AllocationTypesMasterObject[]>(
					"allocationTypesMaster",
					allocationTypesMasterUrl,
					"csv",
				),
				setProgress,
			),
			trackProgress(
				fetchFileDB<OrganizationMasterObject[]>(
					"organizationMaster",
					organizationMasterUrl,
					"csv",
				),
				setProgress,
			),
			trackProgress(
				fetchFileDB<AllocationsLollipopObject[]>(
					"allocationsLollipop",
					allocationsLollipopUrl,
					"csv",
				),
				setProgress,
			),
			trackProgress(
				fetchFileDB<BeneficiaryTypesMasterObject[]>(
					"beneficiaryTypesMaster",
					beneficiaryTypesMasterUrl,
					"csv",
				),
				setProgress,
			),
			trackProgress(
				fetchFileDB<PooledFundsMasterObject[]>(
					"pooledFundsMaster",
					pooledFundsMasterUrl,
					"csv",
				),
				setProgress,
			),
			trackProgress(
				fetchFileDB<AllocationSourcesMasterObject[]>(
					"allocationSourcesMaster",
					allocationSourcesMasterUrl,
					"csv",
				),
				setProgress,
			),
			trackProgress(
				fetchFileDB<OrganizationTypesMasterObject[]>(
					"organizationTypesMaster",
					organizationTypesMasterUrl,
					"csv",
				),
				setProgress,
			),
			trackProgress(
				fetchFileDB<SectorsMasterObject[]>(
					"sectorsMaster",
					sectorsMasterUrl,
					"csv",
				),
				setProgress,
			),
			trackProgress(
				fetchFileDB<GlobalIndicatorsMasterObject[]>(
					"globalIndicatorsMaster",
					globalIndicatorsMasterUrl,
					"csv",
				),
				setProgress,
			),
			trackProgress(
				fetchFileDB<PooledFundsWithRegionMasterObject[]>(
					"pooledFundsWithRegionMaster",
					pooledFundWithRegionMasterUrl,
					"json",
				),
				setProgress,
			),
			trackProgress(
				fetchFileDB<TotalBeneficiariesObject[]>(
					"totalBeneficiaries",
					totalBeneficiariesUrl,
					"csv",
				),
				setProgress,
			),
			trackProgress(
				fetchFileDB<TotalBeneficiariesObject[]>(
					"totalBeneficiariesTranche1",
					totalBeneficiariesTranche1Url,
					"csv",
				),
				setProgress,
			),
			trackProgress(
				fetchFileDB<TotalBeneficiariesObject[]>(
					"totalBeneficiariesTranche2",
					totalBeneficiariesTranche2Url,
					"csv",
				),
				setProgress,
			),
			trackProgress(
				fetchFileDB<OrganizationIdsMapObject[]>(
					"organizationIdsMap",
					organizationIdsMapUrl,
					"json",
				),
				setProgress,
			),
			trackProgress(
				fetchFileDB<TemplatesMasterJson>(
					"templatesMaster",
					templatesMasterUrl,
					"json",
				),
				setProgress,
			),
		] as const;

		Promise.all(fetchPromises)
			.then(receiveData)
			.catch((error: unknown) => {
				if (error instanceof Error) {
					setError(error.message);
				} else {
					setError("An unknown error occurred");
				}
				setLoading(false);
			});

		function receiveData([
			projectSummary,
			sectorsData,
			globalIndicatorsData,
			allocationTypesMaster,
			organizationMaster,
			allocationsLollipopData,
			beneficiaryTypesMaster,
			pooledFundsMaster,
			allocationSourcesMaster,
			organizationTypesMaster,
			sectorsMaster,
			globalIndicatorsMaster,
			pooledFundsWithRegionMaster,
			totalBeneficiaries,
			totalBeneficiariesTranche1,
			totalBeneficiariesTranche2,
			organizationIdsMap,
			templatesMaster,
		]: ReceiveDataArgs): void {
			const listsObj: List = makeLists({
				allocationTypesMaster,
				organizationMaster,
				beneficiaryTypesMaster,
				pooledFundsMaster,
				allocationSourcesMaster,
				organizationTypesMaster,
				sectorsMaster,
				globalIndicatorsMaster,
				pooledFundsWithRegionMaster,
			});

			const {
				data,
				totalBeneficiariesData,
				totalBeneficiariesTranche1Data,
				totalBeneficiariesTranche2Data,
			} = processRawData({
				projectSummary,
				sectorsData,
				listsObj,
				setInDataLists,
				totalBeneficiaries,
				totalBeneficiariesTranche1,
				totalBeneficiariesTranche2,
				organizationIdsMap,
				templatesMaster,
			});

			setData(data);
			setDataIndicators(globalIndicatorsData);
			setTotalBeneficiariesData(totalBeneficiariesData);
			setTotalBeneficiariesTranche1Data(totalBeneficiariesTranche1Data);
			setTotalBeneficiariesTranche2Data(totalBeneficiariesTranche2Data);
			setLists(listsObj);
			setLoading(false);
			setAllocationsLollipopData(allocationsLollipopData);
		}
		//eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return {
		data,
		dataIndicators,
		lists,
		inDataLists,
		totalBeneficiariesData,
		totalBeneficiariesTranche1Data,
		totalBeneficiariesTranche2Data,
		loading,
		error,
		progress,
		totalFiles,
		allocationsLollipopData,
	};
}

export default useData;
