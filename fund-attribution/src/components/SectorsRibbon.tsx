import React from "react";
import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { SectorsData } from "../utils/processdatasectors";
import { clustersIconsData } from "../assets/clustericons";
import type { List } from "../utils/makelists";
import formatSIFloat from "../utils/formatsi";
import PercentageIcon from "./PercentageIcon";

type SectorsRibbonProps = {
	dataSectors: SectorsData;
	sector: number[];
	setSector: React.Dispatch<React.SetStateAction<number[]>>;
	lists: List;
	attribution: number;
	fundName: string;
	showPercentageIcons: boolean;
};

function SectorsRibbon({
	dataSectors,
	sector,
	setSector,
	lists,
	attribution,
	fundName,
	showPercentageIcons,
}: SectorsRibbonProps) {
	function handleClick(d: number) {
		if (sector.includes(d)) {
			setSector(sector.filter(s => s !== d));
		} else {
			setSector([...sector, d]);
		}
	}

	return (
		<Grid
			container
			spacing={2}
			sx={{
				alignItems: "stretch",
				justifyContent: "flex-start",
				marginBottom: 4,
				width: "100%",
			}}
		>
			{dataSectors.sectors.map((datum, index) => {
				const tooltipSectorsText = sector.includes(datum.sector)
					? `Click for removing`
					: `Click for adding`;
				return (
					<Grid
						key={index}
						style={{
							display: "flex",
							alignItems: "flex-start",
							padding: "8px",
							background: "#f8f9fa",
							borderRadius: "5px",
							flexDirection: "column",
							justifyContent: "space-between",
							cursor: "pointer",
							border: "1px solid var(--fund-color)",
							filter: sector.includes(datum.sector)
								? "none"
								: "grayscale(1) opacity(0.4)",
						}}
						data-tooltip-id="tooltip"
						data-tooltip-content={tooltipSectorsText}
						data-tooltip-place="top"
						size={2}
						onClick={() => handleClick(datum.sector)}
					>
						<Box>
							<Box
								sx={{
									width: "26px",
									height: "26px",
									background: "#146eb4",
									borderRadius: "50%",
									display: "flex",
									alignItems: "center",
									justifyContent: "center",
									color: "white",
									fontSize: "1.5rem",
									marginRight: "20px",
									flexShrink: "0",
									marginBottom: 0.5,
								}}
							>
								<img
									src={clustersIconsData[datum.sector]}
									width={"50%"}
									height={"50%"}
									style={{
										filter: "brightness(0) invert(1)",
									}}
								/>
							</Box>
							<Typography
								style={{
									color: "#444",
									fontWeight: 600,
									fontSize: "0.9rem",
									fontFamily: "Montserrat",
									lineHeight: 1.2,
									marginBottom: 1,
								}}
							>
								{lists.sectors[datum.sector]}
							</Typography>
						</Box>
						<Box sx={{ width: "100%" }}>
							<Box
								sx={{
									display: "flex",
									alignItems: "center",
									flexDirection: "row",
									marginBottom: 0.75,
									marginTop: 0.75,
									gap: "6px",
								}}
							>
								{showPercentageIcons && (
									<PercentageIcon
										size={18}
										showTooltip={true}
										fundName={fundName}
										attribution={
											Math.round(attribution * 1000) / 10
										}
									/>
								)}
								<Typography
									sx={{
										fontSize: "0.8rem",
										color: `color-mix(in srgb, var(--fund-color) 85%, black)`,
										fontWeight: 900,
										fontFamily: "Montserrat",
									}}
								>
									${formatSIFloat(datum.budget)}
									{" ("}
									{!Math.round(datum.percentage * 100) && "<"}
									{Math.round(datum.percentage * 100) || 1}
									{"%)"}
								</Typography>
							</Box>
							<Box
								sx={{
									width: "100%",
									height: "6px",
									background: "#ddd",
									borderRadius: "3px",
								}}
							>
								<Box
									sx={{
										width: `${Math.round(
											datum.percentage * 100,
										)}%`,
										height: "100%",
										borderRadius: "inherit",
										background: "var(--fund-color)",
									}}
								/>
							</Box>
						</Box>
					</Grid>
				);
			})}
		</Grid>
	);
}

const MemoisedSectorsRibbon = React.memo(SectorsRibbon);

export default MemoisedSectorsRibbon;
