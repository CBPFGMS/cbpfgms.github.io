import Grid from "@mui/material/Grid2";
import Typography from "@mui/material/Typography";
import InfoIcon from "@mui/icons-material/Info";
import colors from "../utils/colors";
import { RefIds, Tranche } from "./MainContainer";
import ScrollSpy from "./ScrollSpy";
import { InSelectionData } from "../utils/processdatasummary";
import { ImplementationStatuses } from "./MainContainer";
import QuickSelectors from "./QuickSelectors";
import React from "react";

type TopPanelProps = {
	titleRef: (node?: Element | null | undefined) => void;
	inViewTitle: boolean;
	inViewMenus: boolean;
	inViewSummary: boolean;
	inViewPictogram: boolean;
	inViewBeneficiaryTypes: boolean;
	inViewOrganizations: boolean;
	inViewSectors: boolean;
	// inViewDisability: boolean;
	inViewGBV: boolean;
	inViewCash: boolean;
	refIds: RefIds;
	// year: number[];
	// setYear: React.Dispatch<React.SetStateAction<number[]>>;
	fund: number[];
	setFund: React.Dispatch<React.SetStateAction<number[]>>;
	// allocationSource: number[];
	// setAllocationSource: React.Dispatch<React.SetStateAction<number[]>>;
	// allocationType: number[];
	// setAllocationType: React.Dispatch<React.SetStateAction<number[]>>;
	implementationStatus: ImplementationStatuses[];
	setImplementationStatus: React.Dispatch<
		React.SetStateAction<ImplementationStatuses[]>
	>;
	inSelectionData: InSelectionData;
	tranche: Tranche;
	setTranche: React.Dispatch<React.SetStateAction<Tranche>>;
};

function TopPanel({
	titleRef,
	inViewTitle,
	inViewMenus,
	inViewSummary,
	inViewPictogram,
	inViewBeneficiaryTypes,
	inViewOrganizations,
	inViewSectors,
	// inViewDisability,
	inViewGBV,
	inViewCash,
	refIds,
	// year,
	// setYear,
	fund,
	setFund,
	// allocationSource,
	// setAllocationSource,
	// allocationType,
	// setAllocationType,
	implementationStatus,
	setImplementationStatus,
	inSelectionData,
	tranche,
	setTranche,
}: TopPanelProps) {
	return (
		<Grid
			container
			spacing={2}
			justifyContent={"center"}
			position={"sticky"}
			top={-1}
			ref={titleRef}
			mb={2}
			pt={1}
			style={{
				backgroundColor: "rgba(255,255,255,0.95)",
				zIndex: 1600,
				borderBottom: inViewTitle ? "none" : "1px solid #ccc",
				boxShadow: inViewTitle
					? "none"
					: "0px 10px 10px -10px rgba(0,0,0,0.2)",
				borderRight: inViewTitle ? "none" : "5px solid white",
				marginRight: inViewTitle ? "0px" : "-5px",
				borderLeft: inViewTitle ? "none" : "5px solid white",
				marginLeft: inViewTitle ? "0px" : "-5px",
			}}
		>
			<Grid
				pb={3}
				pt={2}
				size={12}
				display={"flex"}
				alignItems={"center"}
				justifyContent={"center"}
			>
				<Typography
					variant={"h4"}
					style={{
						fontFamily: "Montserrat",
						fontSize: inViewMenus ? "40px" : "24px",
						// fontSize: "40px",
						fontWeight: 700,
						marginLeft: inViewMenus ? "1em" : "2em",
						// marginLeft: "1em",
					}}
				>
					{inViewMenus
						? "Allocation Progress Dashboard"
						: "Allocation Progress"}
				</Typography>
				<InfoIcon
					data-tooltip-id="tooltip"
					data-tooltip-content={
						"The Allocation Progress dashboard provides visual representation of both under implementation and implemented projects"
					}
					data-tooltip-place="top"
					style={{
						color: colors.unColor,
						fontSize: inViewMenus ? "26px" : "18px",
						// fontSize: "26px",
						marginLeft: "0.1em",
						alignSelf: "flex-start",
					}}
				/>
				{!inViewMenus && (
					<QuickSelectors
						// year={year}
						// setYear={setYear}
						fund={fund}
						setFund={setFund}
						// allocationSource={allocationSource}
						// setAllocationSource={setAllocationSource}
						// allocationType={allocationType}
						// setAllocationType={setAllocationType}
						implementationStatus={implementationStatus}
						setImplementationStatus={setImplementationStatus}
						inSelectionData={inSelectionData}
						tranche={tranche}
						setTranche={setTranche}
					/>
				)}
			</Grid>
			<ScrollSpy
				inViewSummary={inViewSummary}
				inViewPictogram={inViewPictogram}
				inViewBeneficiaryTypes={inViewBeneficiaryTypes}
				inViewOrganizations={inViewOrganizations}
				inViewSectors={inViewSectors}
				// inViewDisability={inViewDisability}
				inViewGBV={inViewGBV}
				inViewCash={inViewCash}
				refIds={refIds}
			/>
		</Grid>
	);
}

const MemoizedTopPanel = React.memo(TopPanel);

export default MemoizedTopPanel;
