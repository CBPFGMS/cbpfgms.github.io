import TableCell from "@mui/material/TableCell";
import TableSortLabel from "@mui/material/TableSortLabel";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import { constants } from "../utils/constants";
import Box from "@mui/material/Box";
import type { SortingCriterion } from "./Partners";
import colors from "../utils/colors";
import InfoIcon from "@mui/icons-material/Info";
import PercentageIcon from "./PercentageIcon";
import AbsoluteIcon from "./AbsoluteIcon";

type PartnersTableHeadProps = {
	sortingCriterion: SortingCriterion;
	setSortingCriterion: React.Dispatch<React.SetStateAction<SortingCriterion>>;
	sortingOrder: SortingOrder;
	setSortingOrder: React.Dispatch<React.SetStateAction<SortingOrder>>;
	attribution: number;
	fundName: string;
	showPercentageIcons: boolean;
};

type Titles = {
	[K in (typeof partnersHeader)[number]]: string;
};

type SortingOrder = "asc" | "desc";

const { partnersHeader, columnWidthsPartners } = constants;

function PartnersTableHead({
	setSortingCriterion,
	setSortingOrder,
	sortingCriterion,
	sortingOrder,
	attribution,
	fundName,
	showPercentageIcons,
}: PartnersTableHeadProps) {
	const titles: Titles = {
		partner: "Organization Name",
		sector: "Sectors",
		budget: "Approved Amount, in USD",
		projects: "# of Projects",
	};

	function handleClick(header: SortingCriterion) {
		if (sortingCriterion === header) {
			setSortingOrder(sortingOrder === "asc" ? "desc" : "asc");
		} else {
			setSortingCriterion(header);
			setSortingOrder(sortingCriterion === "partner" ? "asc" : "desc");
		}
	}

	return (
		<TableHead>
			<TableRow>
				{partnersHeader.map((header, index) => {
					const Icon = (
						<Box
							sx={{
								marginRight: "0.5em",
							}}
						>
							{header === "budget" ? (
								<PercentageIcon
									size={22}
									showTooltip={true}
									fundName={fundName}
									attribution={
										Math.round(attribution * 1000) / 10
									}
								/>
							) : (
								<AbsoluteIcon
									size={22}
									showTooltip={true}
									fundName={fundName}
								/>
							)}
						</Box>
					);
					const showIcon =
						showPercentageIcons &&
						(header === "budget" || header === "projects");
					return (
						<TableCell
							key={header}
							style={{
								width: columnWidthsPartners[index],
								fontSize: "1em",
							}}
							sx={{ backgroundColor: "#f3f3f3" }}
							onClick={() => handleClick(header)}
							sortDirection={
								sortingCriterion === header
									? sortingOrder
									: "desc"
							}
						>
							<Box
								sx={{
									display: "flex",
									height: "100%",
									alignItems: "center",
									justifyContent:
										header === "partner" ||
										header === "budget"
											? "flex-start"
											: "center",
								}}
							>
								<TableSortLabel
									active={sortingCriterion === header}
									direction={
										sortingCriterion === header
											? sortingOrder
											: "desc"
									}
									sx={{
										"&.Mui-active": {
											color:
												header === sortingCriterion
													? `color-mix(in srgb, ${colors.fundColor} 75%, black)`
													: null,
											fontWeight:
												header === sortingCriterion
													? 900
													: null,
										},
									}}
								>
									{showIcon && Icon}
									{titles[header]}
									{header === "projects" && (
										<InfoIcon
											data-tooltip-id="tooltip"
											data-tooltip-content="Click on the # of projects for a detailed projects information"
											data-tooltip-place="top"
											style={{
												color: "#666",
												fontSize: "16px",
												alignSelf: "flex-start",
												marginTop: "1em",
											}}
										/>
									)}
								</TableSortLabel>
							</Box>
						</TableCell>
					);
				})}
			</TableRow>
		</TableHead>
	);
}

export default PartnersTableHead;
