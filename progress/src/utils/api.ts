import { useEffect, useState } from "react"; //REMOVE LATER
import fetchFileDB from "./fetchfiledb";
import makeLists, { List } from "./makelists";
import processRawData, {
	Data,
	InDataLists,
	TotalBeneficiariesByPartnerData,
	TotalBeneficiariesBySectorData,
	TotalBeneficiariesData,
	TotalBeneficiariesByBeneficiaryTypeData,
} from "./processrawdata";
import {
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
} from "./schemas";
import trackProgress from "./trackprogress";

export type UseDataReturn = {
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
	loading: boolean;
	error: string | null;
	progress: number;
	totalFiles: number;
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

const baseUrl =
	"https://raw.githubusercontent.com/CBPFGMS/cbpfgms-data/master/utils/progress/data/";

const beneficiaryTypesMasterUrl = baseUrl + "MstBeneficiaryTypes.json",
	pooledFundsMasterUrl = baseUrl + "MstPooledFund.csv",
	allocationSourcesMasterUrl = baseUrl + "MstAllocationSource.csv",
	organizationTypesMasterUrl = baseUrl + "MstOrgType.csv",
	sectorsMasterUrl = baseUrl + "MstClusters.csv",
	cvaMasterUrl = baseUrl + "MstCVA.json",
	globalIndicatorsMasterUrl = baseUrl + "MstGlobalIndicators.csv",
	emergenciesMasterUrl = baseUrl + "MstEmergencies.csv",
	totalBeneficiariesUrl = baseUrl + "TotalBeneficiaries.csv",
	totalBeneficiariesByPartnerUrl =
		baseUrl + "TotalBeneficiariesByPartner.csv",
	totalBeneficiariesBySectorUrl = baseUrl + "TotalBeneficiariesBySector.csv",
	totalBeneficiariesByBeneficiaryTypeUrl =
		baseUrl + "TotalBeneficiariesByBenType.csv",
	totalBeneficiariesByDisabilityUrl =
		baseUrl + "TotalBeneficiariesByDisability.csv",
	totalBeneficiariesWithAllocTypeUrl =
		baseUrl + "TotalBeneficiariesWithAllocType.csv",
	totalBeneficiariesByPartnerWithAllocTypeUrl =
		baseUrl + "TotalBeneficiariesByPartnerWithAllocType.csv",
	totalBeneficiariesBySectorWithAllocTypeUrl =
		baseUrl + "TotalBeneficiariesBySectorWithAllocType.csv",
	totalBeneficiariesByBeneficiaryTypeWithAllocTypeUrl =
		baseUrl + "TotalBeneficiariesByBenTypeWithAllocType.csv",
	totalBeneficiariesByDisabilityWithAllocTypeUrl =
		baseUrl + "TotalBeneficiariesByDisabilityWithAllocType.csv",
	projectSummaryUrl = baseUrl + "ProjectSummary.csv",
	sectorsDataUrl = baseUrl + "SectorsData.csv",
	globalIndicatorsUrl = baseUrl + "GlobalIndicatorsData.csv",
	emergenciesDataUrl = baseUrl + "EmergenciesData.csv",
	allocationTypesMasterUrl = baseUrl + "MstAllocationsTypes.csv",
	organizationMasterUrl = baseUrl + "MstOrganizations.csv",
	cvaDataUrl = baseUrl + "CVAData.csv";

function useData(): UseDataReturn {
	const [data, setData] = useState<Data>([] as Data),
		[dataIndicators, setDataIndicators] = useState<
			GlobalIndicatorsObject[]
		>([] as GlobalIndicatorsObject[]),
		[lists, setLists] = useState<List>({} as List),
		[inDataLists, setInDataLists] = useState<InDataLists>(
			{} as InDataLists,
		);
	const [loading, setLoading] = useState<boolean>(true),
		[error, setError] = useState<string | null>(null);

	const [totalBeneficiariesData, setTotalBeneficiariesData] =
		useState<TotalBeneficiariesData>([] as TotalBeneficiariesData);
	const [
		totalBeneficiariesByPartnerData,
		setTotalBeneficiariesByPartnerData,
	] = useState<TotalBeneficiariesByPartnerData>(
		[] as TotalBeneficiariesByPartnerData,
	);
	const [totalBeneficiariesBySectorData, setTotalBeneficiariesBySectorData] =
		useState<TotalBeneficiariesBySectorData>(
			[] as TotalBeneficiariesBySectorData,
		);
	const [
		totalBeneficiariesByBeneficiaryTypeData,
		setTotalBeneficiariesByBeneficiaryTypeData,
	] = useState<TotalBeneficiariesByBeneficiaryTypeData>(
		[] as TotalBeneficiariesByBeneficiaryTypeData,
	);
	const [
		totalBeneficiariesByDisabilityData,
		setTotalBeneficiariesByDisabilityData,
	] = useState<TotalBeneficiariesData>([] as TotalBeneficiariesData);
	const [
		totalBeneficiariesWithAllocTypeData,
		setTotalBeneficiariesWithAllocTypeData,
	] = useState<TotalBeneficiariesData>([] as TotalBeneficiariesData);
	const [
		totalBeneficiariesByPartnerWithAllocTypeData,
		setTotalBeneficiariesByPartnerWithAllocTypeData,
	] = useState<TotalBeneficiariesByPartnerData>(
		[] as TotalBeneficiariesByPartnerData,
	);
	const [
		totalBeneficiariesBySectorWithAllocTypeData,
		setTotalBeneficiariesBySectorWithAllocTypeData,
	] = useState<TotalBeneficiariesBySectorData>(
		[] as TotalBeneficiariesBySectorData,
	);
	const [
		totalBeneficiariesByBeneficiaryTypeWithAllocTypeData,
		setTotalBeneficiariesByBeneficiaryTypeWithAllocTypeData,
	] = useState<TotalBeneficiariesByBeneficiaryTypeData>(
		[] as TotalBeneficiariesByBeneficiaryTypeData,
	);
	const [
		totalBeneficiariesByDisabilityWithAllocTypeData,
		setTotalBeneficiariesByDisabilityWithAllocTypeData,
	] = useState<TotalBeneficiariesData>([] as TotalBeneficiariesData);

	const [progress, setProgress] = useState<number>(0);
	const [totalFiles, setTotalFiles] = useState<number>(0);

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
				fetchFileDB<EmergenciesObject[]>(
					"emergenciesData",
					emergenciesDataUrl,
					"csv",
				),
				setProgress,
			),
			trackProgress(
				fetchFileDB<CvaObject[]>("CVAData", cvaDataUrl, "csv"),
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
				fetchFileDB<BeneficiaryTypesMasterObject[]>(
					"beneficiaryTypesMaster",
					beneficiaryTypesMasterUrl,
					"json",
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
				fetchFileDB<EmergenciesMasterObject[]>(
					"emergenciesMaster",
					emergenciesMasterUrl,
					"csv",
				),
				setProgress,
			),
			trackProgress(
				fetchFileDB<CvaMasterObject[]>(
					"cvaMaster",
					cvaMasterUrl,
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
				fetchFileDB<TotalBeneficiariesByPartnerObject[]>(
					"totalBeneficiariesByPartner",
					totalBeneficiariesByPartnerUrl,
					"csv",
				),
				setProgress,
			),
			trackProgress(
				fetchFileDB<TotalBeneficiariesBySectorObject[]>(
					"totalBeneficiariesBySector",
					totalBeneficiariesBySectorUrl,
					"csv",
				),
				setProgress,
			),
			trackProgress(
				fetchFileDB<TotalBeneficiariesByBeneficiaryTypeObject[]>(
					"totalBeneficiariesByBeneficiaryType",
					totalBeneficiariesByBeneficiaryTypeUrl,
					"csv",
				),
				setProgress,
			),
			trackProgress(
				fetchFileDB<TotalBeneficiariesObject[]>(
					"totalBeneficiariesByDisability",
					totalBeneficiariesByDisabilityUrl,
					"csv",
				),
				setProgress,
			),
			trackProgress(
				fetchFileDB<TotalBeneficiariesObject[]>(
					"totalBeneficiariesWithAllocType",
					totalBeneficiariesWithAllocTypeUrl,
					"csv",
				),
				setProgress,
			),
			trackProgress(
				fetchFileDB<TotalBeneficiariesByPartnerObject[]>(
					"totalBeneficiariesByPartnerWithAllocType",
					totalBeneficiariesByPartnerWithAllocTypeUrl,
					"csv",
				),
				setProgress,
			),
			trackProgress(
				fetchFileDB<TotalBeneficiariesBySectorObject[]>(
					"totalBeneficiariesBySectorWithAllocType",
					totalBeneficiariesBySectorWithAllocTypeUrl,
					"csv",
				),
				setProgress,
			),
			trackProgress(
				fetchFileDB<TotalBeneficiariesByBeneficiaryTypeObject[]>(
					"totalBeneficiariesByBeneficiaryTypeWithAllocType",
					totalBeneficiariesByBeneficiaryTypeWithAllocTypeUrl,
					"csv",
				),
				setProgress,
			),
			trackProgress(
				fetchFileDB<TotalBeneficiariesObject[]>(
					"totalBeneficiariesByDisabilityWithAllocType",
					totalBeneficiariesByDisabilityWithAllocTypeUrl,
					"csv",
				),
				setProgress,
			),
		] as const;

		setTotalFiles(fetchPromises.length);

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
			} = processRawData({
				projectSummary,
				sectorsData,
				emergenciesData,
				cvaData,
				listsObj,
				setInDataLists,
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

			setData(data);
			setDataIndicators(globalIndicatorsData);
			setLists(listsObj);
			setLoading(false);
			setTotalBeneficiariesData(totalBeneficiariesData);
			setTotalBeneficiariesByPartnerData(totalBeneficiariesByPartnerData);
			setTotalBeneficiariesBySectorData(totalBeneficiariesBySectorData);
			setTotalBeneficiariesByBeneficiaryTypeData(
				totalBeneficiariesByBeneficiaryTypeData,
			);
			setTotalBeneficiariesByDisabilityData(
				totalBeneficiariesByDisabilityData,
			);
			setTotalBeneficiariesWithAllocTypeData(
				totalBeneficiariesWithAllocTypeData,
			);
			setTotalBeneficiariesByPartnerWithAllocTypeData(
				totalBeneficiariesByPartnerWithAllocTypeData,
			);
			setTotalBeneficiariesBySectorWithAllocTypeData(
				totalBeneficiariesBySectorWithAllocTypeData,
			);
			setTotalBeneficiariesByBeneficiaryTypeWithAllocTypeData(
				totalBeneficiariesByBeneficiaryTypeWithAllocTypeData,
			);
			setTotalBeneficiariesByDisabilityWithAllocTypeData(
				totalBeneficiariesByDisabilityWithAllocTypeData,
			);
		}
		//eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return {
		data,
		dataIndicators,
		lists,
		inDataLists,
		loading,
		error,
		progress,
		totalFiles,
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
	};
}

export default useData;
