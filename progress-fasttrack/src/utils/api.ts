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
	CvaObject,
	CvaMasterObject,
	TotalBeneficiariesObject,
	TotalBeneficiariesByPartnerObject,
	TotalBeneficiariesBySectorObject,
	TotalBeneficiariesByBeneficiaryTypeObject,
	TemplatesMasterJson,
} from "./schemas";
import trackProgress from "./trackprogress";

type ReceiveDataArgs = [
	ProjectSummaryObject[],
	SectorBeneficiaryObject[],
	CvaObject[],
	AllocationTypesMasterObject[],
	OrganizationMasterObject[],
	BeneficiaryTypesMasterObject[],
	PooledFundsMasterObject[],
	AllocationSourcesMasterObject[],
	OrganizationTypesMasterObject[],
	SectorsMasterObject[],
	CvaMasterObject[],
	TotalBeneficiariesObject[],
	TotalBeneficiariesObject[],
	TotalBeneficiariesObject[],
	TotalBeneficiariesByPartnerObject[],
	TotalBeneficiariesByPartnerObject[],
	TotalBeneficiariesByPartnerObject[],
	TotalBeneficiariesBySectorObject[],
	TotalBeneficiariesBySectorObject[],
	TotalBeneficiariesBySectorObject[],
	TotalBeneficiariesByBeneficiaryTypeObject[],
	TotalBeneficiariesByBeneficiaryTypeObject[],
	TotalBeneficiariesByBeneficiaryTypeObject[],
	TemplatesMasterJson,
];

const baseUrl =
	"https://raw.githubusercontent.com/CBPFGMS/cbpfgms-data/master/utils/FT_progress/data/";

const beneficiaryTypesMasterUrl = baseUrl + "MstBeneficiaryTypes.json",
	pooledFundsMasterUrl = baseUrl + "MstPooledFund.csv",
	allocationSourcesMasterUrl = baseUrl + "MstAllocationSource.csv",
	organizationTypesMasterUrl = baseUrl + "MstOrgType.csv",
	sectorsMasterUrl = baseUrl + "MstClusters.csv",
	cvaMasterUrl = baseUrl + "MstCVA.json",
	totalBeneficiariesUrl = baseUrl + "TotalBeneficiaries.csv",
	totalBeneficiariesTranche1Url = baseUrl + "TotalBeneficiariesTranche1.csv",
	totalBeneficiariesTranche2Url = baseUrl + "TotalBeneficiariesTranche2.csv",
	totalBeneficiariesByPartnerUrl =
		baseUrl + "TotalBeneficiariesByPartner.csv",
	totalBeneficiariesByPartnerTranche1Url =
		baseUrl + "TotalBeneficiariesByPartnerTranche1.csv",
	totalBeneficiariesByPartnerTranche2Url =
		baseUrl + "TotalBeneficiariesByPartnerTranche2.csv",
	totalBeneficiariesBySectorUrl = baseUrl + "TotalBeneficiariesBySector.csv",
	totalBeneficiariesBySectorTranche1Url =
		baseUrl + "TotalBeneficiariesBySectorTranche1.csv",
	totalBeneficiariesBySectorTranche2Url =
		baseUrl + "TotalBeneficiariesBySectorTranche2.csv",
	totalBeneficiariesByBeneficiaryTypeUrl =
		baseUrl + "TotalBeneficiariesByBenType.csv",
	totalBeneficiariesByBeneficiaryTypeTranche1Url =
		baseUrl + "TotalBeneficiariesByBenTypeTranche1.csv",
	totalBeneficiariesByBeneficiaryTypeTranche2Url =
		baseUrl + "TotalBeneficiariesByBenTypeTranche2.csv",
	templatesMasterUrl = baseUrl + "TemplateMst.json",
	projectSummaryUrl = baseUrl + "ProjectSummary.csv",
	sectorsDataUrl = baseUrl + "SectorsData.csv",
	allocationTypesMasterUrl = baseUrl + "MstAllocationsTypes.csv",
	organizationMasterUrl = baseUrl + "MstOrganizations.csv",
	cvaDataUrl = baseUrl + "CVAData.csv";

function useData(): {
	data: Data;
	lists: List;
	inDataLists: InDataLists;
	totalBeneficiariesData: TotalBeneficiariesData;
	totalBeneficiariesTranche1Data: TotalBeneficiariesData;
	totalBeneficiariesTranche2Data: TotalBeneficiariesData;
	totalBeneficiariesByPartnerData: TotalBeneficiariesByPartnerData;
	totalBeneficiariesByPartnerTranche1Data: TotalBeneficiariesByPartnerData;
	totalBeneficiariesByPartnerTranche2Data: TotalBeneficiariesByPartnerData;
	totalBeneficiariesBySectorData: TotalBeneficiariesBySectorData;
	totalBeneficiariesBySectorTranche1Data: TotalBeneficiariesBySectorData;
	totalBeneficiariesBySectorTranche2Data: TotalBeneficiariesBySectorData;
	totalBeneficiariesByBeneficiaryTypeData: TotalBeneficiariesByBeneficiaryTypeData;
	totalBeneficiariesByBeneficiaryTypeTranche1Data: TotalBeneficiariesByBeneficiaryTypeData;
	totalBeneficiariesByBeneficiaryTypeTranche2Data: TotalBeneficiariesByBeneficiaryTypeData;
	loading: boolean;
	error: string | null;
	progress: number;
	totalFiles: number;
} {
	const [data, setData] = useState<Data>([] as Data),
		[lists, setLists] = useState<List>({} as List),
		[inDataLists, setInDataLists] = useState<InDataLists>(
			{} as InDataLists,
		),
		[totalBeneficiariesData, setTotalBeneficiariesData] =
			useState<TotalBeneficiariesData>({} as TotalBeneficiariesData),
		[totalBeneficiariesTranche1Data, setTotalBeneficiariesTranche1Data] =
			useState<TotalBeneficiariesData>({} as TotalBeneficiariesData),
		[totalBeneficiariesTranche2Data, setTotalBeneficiariesTranche2Data] =
			useState<TotalBeneficiariesData>({} as TotalBeneficiariesData),
		[totalBeneficiariesByPartnerData, setTotalBeneficiariesByPartnerData] =
			useState<TotalBeneficiariesByPartnerData>(
				{} as TotalBeneficiariesByPartnerData,
			),
		[
			totalBeneficiariesByPartnerTranche1Data,
			setTotalBeneficiariesByPartnerTranche1Data,
		] = useState<TotalBeneficiariesByPartnerData>(
			{} as TotalBeneficiariesByPartnerData,
		),
		[
			totalBeneficiariesByPartnerTranche2Data,
			setTotalBeneficiariesByPartnerTranche2Data,
		] = useState<TotalBeneficiariesByPartnerData>(
			{} as TotalBeneficiariesByPartnerData,
		),
		[totalBeneficiariesBySectorData, setTotalBeneficiariesBySectorData] =
			useState<TotalBeneficiariesBySectorData>(
				{} as TotalBeneficiariesBySectorData,
			),
		[
			totalBeneficiariesBySectorTranche1Data,
			setTotalBeneficiariesBySectorTranche1Data,
		] = useState<TotalBeneficiariesBySectorData>(
			{} as TotalBeneficiariesBySectorData,
		),
		[
			totalBeneficiariesBySectorTranche2Data,
			setTotalBeneficiariesBySectorTranche2Data,
		] = useState<TotalBeneficiariesBySectorData>(
			{} as TotalBeneficiariesBySectorData,
		),
		[
			totalBeneficiariesByBeneficiaryTypeData,
			setTotalBeneficiariesByBeneficiaryTypeData,
		] = useState<TotalBeneficiariesByBeneficiaryTypeData>(
			{} as TotalBeneficiariesByBeneficiaryTypeData,
		),
		[
			totalBeneficiariesByBeneficiaryTypeTranche1Data,
			setTotalBeneficiariesByBeneficiaryTypeTranche1Data,
		] = useState<TotalBeneficiariesByBeneficiaryTypeData>(
			{} as TotalBeneficiariesByBeneficiaryTypeData,
		),
		[
			totalBeneficiariesByBeneficiaryTypeTranche2Data,
			setTotalBeneficiariesByBeneficiaryTypeTranche2Data,
		] = useState<TotalBeneficiariesByBeneficiaryTypeData>(
			{} as TotalBeneficiariesByBeneficiaryTypeData,
		);

	const [loading, setLoading] = useState<boolean>(true),
		[error, setError] = useState<string | null>(null);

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
				fetchFileDB<TotalBeneficiariesByPartnerObject[]>(
					"totalBeneficiariesByPartner",
					totalBeneficiariesByPartnerUrl,
					"csv",
				),
				setProgress,
			),
			trackProgress(
				fetchFileDB<TotalBeneficiariesByPartnerObject[]>(
					"totalBeneficiariesByPartnerTranche1",
					totalBeneficiariesByPartnerTranche1Url,
					"csv",
				),
				setProgress,
			),
			trackProgress(
				fetchFileDB<TotalBeneficiariesByPartnerObject[]>(
					"totalBeneficiariesByPartnerTranche2",
					totalBeneficiariesByPartnerTranche2Url,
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
				fetchFileDB<TotalBeneficiariesBySectorObject[]>(
					"totalBeneficiariesBySectorTranche1",
					totalBeneficiariesBySectorTranche1Url,
					"csv",
				),
				setProgress,
			),
			trackProgress(
				fetchFileDB<TotalBeneficiariesBySectorObject[]>(
					"totalBeneficiariesBySectorTranche2",
					totalBeneficiariesBySectorTranche2Url,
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
				fetchFileDB<TotalBeneficiariesByBeneficiaryTypeObject[]>(
					"totalBeneficiariesByBeneficiaryTypeTranche1",
					totalBeneficiariesByBeneficiaryTypeTranche1Url,
					"csv",
				),
				setProgress,
			),
			trackProgress(
				fetchFileDB<TotalBeneficiariesByBeneficiaryTypeObject[]>(
					"totalBeneficiariesByBeneficiaryTypeTranche2",
					totalBeneficiariesByBeneficiaryTypeTranche2Url,
					"csv",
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
			cvaData,
			allocationTypesMaster,
			organizationMaster,
			beneficiaryTypesMaster,
			pooledFundsMaster,
			allocationSourcesMaster,
			organizationTypesMaster,
			sectorsMaster,
			cvaMaster,
			totalBeneficiaries,
			totalBeneficiariesTranche1,
			totalBeneficiariesTranche2,
			totalBeneficiariesByPartner,
			totalBeneficiariesByPartnerTranche1,
			totalBeneficiariesByPartnerTranche2,
			totalBeneficiariesBySector,
			totalBeneficiariesBySectorTranche1,
			totalBeneficiariesBySectorTranche2,
			totalBeneficiariesByBeneficiaryType,
			totalBeneficiariesByBeneficiaryTypeTranche1,
			totalBeneficiariesByBeneficiaryTypeTranche2,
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
				cvaMaster,
			});

			const {
				data,
				totalBeneficiariesData,
				totalBeneficiariesTranche1Data,
				totalBeneficiariesTranche2Data,
				totalBeneficiariesByPartnerData,
				totalBeneficiariesByPartnerTranche1Data,
				totalBeneficiariesByPartnerTranche2Data,
				totalBeneficiariesBySectorData,
				totalBeneficiariesBySectorTranche1Data,
				totalBeneficiariesBySectorTranche2Data,
				totalBeneficiariesByBeneficiaryTypeData,
				totalBeneficiariesByBeneficiaryTypeTranche1Data,
				totalBeneficiariesByBeneficiaryTypeTranche2Data,
			} = processRawData({
				projectSummary,
				sectorsData,
				cvaData,
				listsObj,
				setInDataLists,
				totalBeneficiaries,
				totalBeneficiariesTranche1,
				totalBeneficiariesTranche2,
				totalBeneficiariesByPartner,
				totalBeneficiariesByPartnerTranche1,
				totalBeneficiariesByPartnerTranche2,
				totalBeneficiariesBySector,
				totalBeneficiariesBySectorTranche1,
				totalBeneficiariesBySectorTranche2,
				totalBeneficiariesByBeneficiaryType,
				totalBeneficiariesByBeneficiaryTypeTranche1,
				totalBeneficiariesByBeneficiaryTypeTranche2,
				templatesMaster,
			});

			setData(data);
			setLists(listsObj);
			setTotalBeneficiariesData(totalBeneficiariesData);
			setTotalBeneficiariesTranche1Data(totalBeneficiariesTranche1Data);
			setTotalBeneficiariesTranche2Data(totalBeneficiariesTranche2Data);
			setTotalBeneficiariesByPartnerData(totalBeneficiariesByPartnerData);
			setTotalBeneficiariesByPartnerTranche1Data(
				totalBeneficiariesByPartnerTranche1Data,
			);
			setTotalBeneficiariesByPartnerTranche2Data(
				totalBeneficiariesByPartnerTranche2Data,
			);
			setTotalBeneficiariesBySectorData(totalBeneficiariesBySectorData);
			setTotalBeneficiariesBySectorTranche1Data(
				totalBeneficiariesBySectorTranche1Data,
			);
			setTotalBeneficiariesBySectorTranche2Data(
				totalBeneficiariesBySectorTranche2Data,
			);
			setTotalBeneficiariesByBeneficiaryTypeData(
				totalBeneficiariesByBeneficiaryTypeData,
			);
			setTotalBeneficiariesByBeneficiaryTypeTranche1Data(
				totalBeneficiariesByBeneficiaryTypeTranche1Data,
			);
			setTotalBeneficiariesByBeneficiaryTypeTranche2Data(
				totalBeneficiariesByBeneficiaryTypeTranche2Data,
			);
			setLoading(false);
		}
		//eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return {
		data,
		lists,
		inDataLists,
		totalBeneficiariesData,
		totalBeneficiariesTranche1Data,
		totalBeneficiariesTranche2Data,
		totalBeneficiariesByPartnerData,
		totalBeneficiariesByPartnerTranche1Data,
		totalBeneficiariesByPartnerTranche2Data,
		totalBeneficiariesBySectorData,
		totalBeneficiariesBySectorTranche1Data,
		totalBeneficiariesBySectorTranche2Data,
		totalBeneficiariesByBeneficiaryTypeData,
		totalBeneficiariesByBeneficiaryTypeTranche1Data,
		totalBeneficiariesByBeneficiaryTypeTranche2Data,
		loading,
		error,
		progress,
		totalFiles,
	};
}

export default useData;
