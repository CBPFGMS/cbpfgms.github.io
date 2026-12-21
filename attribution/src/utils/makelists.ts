import {
	type AllocationSourcesMasterObject,
	type AllocationTypesMasterObject,
	type OrganizationMasterObject,
	type OrganizationTypesMasterObject,
	type PooledFundsMasterObject,
	type SectorsMasterObject,
	type PooledFundsWithRegionMasterObject,
	type DonorsMasterObject,
	pooledFundsMasterObjectSchema,
	allocationTypesMasterObjectSchema,
	allocationSourcesMasterObjectSchema,
	organizationTypesMasterObjectSchema,
	sectorsMasterObjectSchema,
	organizationMasterObjectSchema,
	pooledFundsWithRegionMasterObjectSchema,
	donorsMasterObjectSchema,
} from "./schemas";
import warnInvalidSchema from "./warninvalid";
import { makeAllocTypeId } from "./makealloctypeid";

//FIX: VERY IMPORTANT! This has to come from an API
import { regionalFundsMaster } from "../assets/regionalfundsmaster";

type MakeListParams = {
	allocationTypesMaster: AllocationTypesMasterObject[];
	organizationMaster: OrganizationMasterObject[];
	pooledFundsMaster: PooledFundsMasterObject[];
	allocationSourcesMaster: AllocationSourcesMasterObject[];
	organizationTypesMaster: OrganizationTypesMasterObject[];
	sectorsMaster: SectorsMasterObject[];
	pooledFundsWithRegionMaster: PooledFundsWithRegionMasterObject[];
	donorsMaster: DonorsMasterObject[];
};

export type ListObj = {
	[key: number]: string;
};

export type AllocationTypeListObj = {
	[key: number]: AllocationTypesMasterObject;
};

type OrganizationListObj = {
	[key: number]: OrganizationMasterObject;
};

export type Regions = {
	regionName: string;
	funds: Set<number>;
};

export type ProjectDetails = {
	year: number;
	fund: number;
	allocationSource: number;
	allocationType: number;
	endDate: Date;
	projectName: string;
};

type NullableListObj = {
	[key: number]: string | null;
};

export type List = {
	fundNames: ListObj;
	fundAbbreviatedNames: ListObj;
	fundIsoCodes: ListObj;
	beneficiaryTypes: ListObj;
	allocationTypes: ListObj;
	allocationTypesCompleteList: AllocationTypeListObj;
	allocationSources: ListObj;
	organizationTypes: ListObj;
	organizations: ListObj;
	organizationsCompleteList: OrganizationListObj;
	sectors: ListObj;
	globalIndicators: ListObj;
	projectDetails: Map<number, ProjectDetails>;
	regions: Regions[];
	donorGMSNames: ListObj;
	donorISO2Codes: NullableListObj;
	donorISO3Codes: NullableListObj;
	fundIdsByName: { [key: string]: number };
	validDonors: Set<number>;
	regionalFunds: Set<number>;
	fundsPerRegionalFund: Map<number, Set<number>>;
};

function makeLists({
	allocationTypesMaster,
	organizationMaster,
	pooledFundsMaster,
	allocationSourcesMaster,
	organizationTypesMaster,
	sectorsMaster,
	pooledFundsWithRegionMaster,
	donorsMaster,
}: MakeListParams): List {
	const lists: List = {
		fundNames: {},
		fundAbbreviatedNames: {},
		fundIsoCodes: {},
		beneficiaryTypes: {},
		allocationTypes: {},
		allocationTypesCompleteList: {},
		allocationSources: {},
		organizationTypes: {},
		organizations: {},
		organizationsCompleteList: {},
		sectors: {},
		globalIndicators: {},
		projectDetails: new Map(),
		regions: [],
		donorGMSNames: {},
		donorISO2Codes: {},
		donorISO3Codes: {},
		fundIdsByName: {},
		validDonors: new Set(),
		regionalFunds: new Set(),
		fundsPerRegionalFund: new Map(),
	};

	pooledFundsMaster.forEach(d => {
		const parsedFundMaster = pooledFundsMasterObjectSchema.safeParse(d);
		if (parsedFundMaster.success) {
			lists.fundNames[d.PFId] = d.PFName;
			lists.fundAbbreviatedNames[d.PFId] = d.PFAbbrv;
			lists.fundIsoCodes[d.PFId] = d.PFCountryCode;
			lists.fundIdsByName[d.PFName] = d.PFId;
		} else {
			warnInvalidSchema(
				"PooledFundsMaster",
				d,
				parsedFundMaster.error.message,
			);
		}
	});

	pooledFundsWithRegionMaster.forEach(d => {
		const parsedPooledFundsWithRegionMaster =
			pooledFundsWithRegionMasterObjectSchema.safeParse(d);
		if (parsedPooledFundsWithRegionMaster.success) {
			if (typeof d.CBPFId === "number") {
				const foundRegion = lists.regions.find(
					e => e.regionName === d.RegionNameArr,
				);
				if (foundRegion) {
					foundRegion.funds.add(d.CBPFId);
				} else {
					lists.regions.push({
						regionName: d.RegionNameArr,
						funds: new Set([d.CBPFId]),
					});
				}
			}
		} else {
			warnInvalidSchema(
				"PooledFundsWithRegionMaster",
				d,
				parsedPooledFundsWithRegionMaster.error.message,
			);
		}
	});

	allocationTypesMaster.forEach(d => {
		const parsedAllocationTypeMaster =
			allocationTypesMasterObjectSchema.safeParse(d);
		if (parsedAllocationTypeMaster.success) {
			const allocTypeId = makeAllocTypeId(
				d.PooledFundId,
				d.AllocationTypeId,
			);
			lists.allocationTypes[allocTypeId] = d.AllocationTitle;
			lists.allocationTypesCompleteList[allocTypeId] = d;
		} else {
			warnInvalidSchema(
				"AllocationTypeMaster",
				d,
				parsedAllocationTypeMaster.error.message,
			);
		}
	});

	allocationSourcesMaster.forEach(d => {
		const parsedAllocationSourcesMaster =
			allocationSourcesMasterObjectSchema.safeParse(d);
		if (parsedAllocationSourcesMaster.success) {
			lists.allocationSources[d.AllSrcId] = d.AllNm;
		} else {
			warnInvalidSchema(
				"AllocationSourcesMaster",
				d,
				parsedAllocationSourcesMaster.error.message,
			);
		}
	});

	organizationTypesMaster.forEach(d => {
		const parsedOrganizationTypesMaster =
			organizationTypesMasterObjectSchema.safeParse(d);
		if (parsedOrganizationTypesMaster.success) {
			lists.organizationTypes[d.OrgTypeId] = d.OrgTypeNm;
		} else {
			warnInvalidSchema(
				"OrganizationTypesMaster",
				d,
				parsedOrganizationTypesMaster.error.message,
			);
		}
	});

	sectorsMaster.forEach(d => {
		const parsedSectorsMaster = sectorsMasterObjectSchema.safeParse(d);
		if (parsedSectorsMaster.success) {
			lists.sectors[d.ClustId] = d.ClustNm;
		} else {
			warnInvalidSchema(
				"SectorsMaster",
				d,
				parsedSectorsMaster.error.message,
			);
		}
	});

	organizationMaster.forEach(d => {
		const parsedOrganizationMaster =
			organizationMasterObjectSchema.safeParse(d);
		if (parsedOrganizationMaster.success) {
			lists.organizations[d.GlobalOrgId] = d.GlobalOrgName;
			lists.organizationsCompleteList[d.GlobalOrgId] = d;
		} else {
			warnInvalidSchema(
				"OrganizationMaster",
				d,
				parsedOrganizationMaster.error.message,
			);
		}
	});

	donorsMaster.forEach(d => {
		const parsedDonorsMaster = donorsMasterObjectSchema.safeParse(d);
		if (parsedDonorsMaster.success) {
			lists.donorGMSNames[d.DonorID] = d.DonorName;
			lists.donorISO2Codes[d.DonorID] = d.CountryISO2;
			lists.donorISO3Codes[d.DonorID] = d.CountryISO3;
			lists.validDonors.add(d.DonorID);
		} else {
			warnInvalidSchema(
				"DonorsMaster",
				d,
				parsedDonorsMaster.error.message,
			);
		}
	});

	regionalFundsMaster.programmes.forEach(program => {
		const thisRhpfId = program.cbpfId;
		const funds = new Set<number>();
		if (thisRhpfId) {
			lists.regionalFunds.add(thisRhpfId);
			regionalFundsMaster.funds.forEach(pf => {
				if (
					pf.ProgrammeCBPFId === thisRhpfId &&
					pf.CBPFId !== thisRhpfId
				) {
					funds.add(pf.CBPFId);
				}
			});
			lists.fundsPerRegionalFund.set(thisRhpfId, funds);
		}
	});

	return lists;
}

export default makeLists;
