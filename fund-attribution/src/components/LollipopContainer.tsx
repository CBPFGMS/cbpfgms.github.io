import React, { useRef, useEffect } from "react";
import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import PercentageIcon from "./PercentageIcon";
import { d3Chart } from "../charts/d3chartpbialp_attribution";
import type { AllocationsLollipopObject } from "../utils/schemas";
import { select } from "d3";

type LollipopContainerProps = {
	fundName: string;
	attribution: number;
	lollipopData: AllocationsLollipopObject[];
	showPercentageIcons: boolean;
};

function LollipopContainer({
	fundName,
	attribution,
	lollipopData,
	showPercentageIcons,
}: LollipopContainerProps) {
	const containerRef = useRef<HTMLDivElement>(null);
	const drawRef = useRef<
		((rawData: AllocationsLollipopObject[]) => void) | null
	>(null);

	useEffect(() => {
		const node = containerRef.current;
		if (!node) return;

		drawRef.current = d3Chart(node);

		return () => {
			const allNodes = select(node).selectAll("*");
			allNodes.interrupt();
			allNodes.remove();
		};
	}, []);

	useEffect(() => {
		if (!drawRef.current) return;
		drawRef.current(lollipopData);
	}, [lollipopData]);

	return (
		<Box>
			<Grid
				container
				spacing={2}
				sx={{
					position: "relative",
				}}
			>
				<Grid
					size={12}
					sx={{
						mb: 3,
					}}
				>
					<Box
						sx={{
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							flexDirection: "row",
						}}
					>
						{showPercentageIcons && (
							<PercentageIcon
								size={30}
								showTooltip={true}
								fundName={fundName}
								attribution={attribution}
								plural={true}
							/>
						)}
						<Typography
							style={{
								color: "#444",
								fontWeight: 700,
								textAlign: "center",
								fontSize: "1.8rem",
								fontFamily: "Montserrat",
								marginLeft: "16px",
							}}
						>
							Allocations by Organization Type
						</Typography>
					</Box>
				</Grid>
			</Grid>
			<Grid
				container
				spacing={2}
				sx={{
					position: "relative",
					pb: 2,
				}}
			>
				<Grid
					size={12}
					sx={{ margin: "0 auto" }}
				>
					<div
						ref={containerRef}
						id="d3chartcontainerpbialp_attribution"
					></div>
				</Grid>
			</Grid>
		</Box>
	);
}

const MemoisedFlowContainer = React.memo(LollipopContainer);

export default MemoisedFlowContainer;
