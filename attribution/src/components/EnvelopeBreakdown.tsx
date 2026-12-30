import Typography from "@mui/material/Typography";
import type { Attributions } from "../utils/calculateattributions";
import Box from "@mui/material/Box";
import colors from "../utils/colors";

type EnvelopeBreakdownProps = {
	attribution: Attributions[number];
};

function EnvelopeBreakdown({ attribution }: EnvelopeBreakdownProps) {
	const viaRhpf = Math.floor(attribution.viaTransfer || 0);
	const directContribution = Math.floor(attribution.donor - viaRhpf);
	const totalContribution = directContribution + viaRhpf;
	const showBreakdown =
		directContribution > 0 && viaRhpf > 0 && totalContribution > 0;
	const directPercentage = showBreakdown
		? (directContribution / totalContribution) * 100
		: 0;
	const viaPercentage = showBreakdown
		? (viaRhpf / totalContribution) * 100
		: 0;

	return (
		<Box
			sx={{
				display: "flex",
				flexDirection: "column",
			}}
		>
			<Box
				sx={{
					display: "flex",
					flexDirection: "row",
					columnGap: "1em",
				}}
			>
				<Box
					sx={{
						display: "flex",
						flexDirection: "column",
						rowGap: "0",
					}}
				>
					<Box
						sx={{
							display: "flex",
							flexDirection: "row",
							alignItems: "center",
							justifyContent: "flex-end",
							columnGap: "0.4em",
						}}
					>
						{showBreakdown && (
							<Box
								sx={{
									width: "8px",
									height: "8px",
									borderRadius: "50%",
									backgroundColor: colors.donorColor,
									flexShrink: 0,
								}}
							/>
						)}
						<Typography
							sx={{
								fontSize: "15px",
								fontWeight: 400,
								color: "#444",
								whiteSpace: "nowrap",
								textAlign: "right",
							}}
						>
							Direct contributions:
						</Typography>
					</Box>
					<Box
						sx={{
							display: "flex",
							flexDirection: "row",
							alignItems: "center",
							justifyContent: "flex-end",
							columnGap: "0.4em",
						}}
					>
						{showBreakdown && (
							<Box
								sx={{
									width: "8px",
									height: "8px",
									borderRadius: "50%",
									backgroundColor: colors.unColor,
									flexShrink: 0,
								}}
							/>
						)}
						<Typography
							sx={{
								fontSize: "15px",
								fontWeight: 400,
								color: "#444",
								whiteSpace: "nowrap",
								textAlign: "right",
							}}
						>
							Via RHPF transfer:
						</Typography>
					</Box>
				</Box>
				<Box
					sx={{
						display: "flex",
						flexDirection: "column",
						alignItems: "flex-end",
					}}
				>
					<Typography
						sx={{
							fontSize: "15px",
							fontWeight: 600,
							color: "#444",
							whiteSpace: "nowrap",
						}}
					>
						${directContribution.toLocaleString()}
					</Typography>
					<Typography
						sx={{
							fontSize: "15px",
							fontWeight: 600,
							color: "#444",
							whiteSpace: "nowrap",
						}}
					>
						${viaRhpf.toLocaleString()}
					</Typography>
				</Box>
			</Box>
			{showBreakdown && (
				<Box
					sx={{
						display: "flex",
						flexDirection: "row",
						alignItems: "center",
						columnGap: "0.35em",
						mt: "1.5em",
					}}
				>
					<Typography
						sx={{
							fontSize: "12px",
							fontWeight: 600,
							color: colors.donorColor,
							whiteSpace: "nowrap",
							lineHeight: 1,
						}}
					>
						{`${Math.round(directPercentage)}%`}
					</Typography>
					<Box
						sx={{
							display: "flex",
							flexDirection: "row",
							flexGrow: 1,
							height: "12px",
							borderRadius: "999px",
							overflow: "hidden",
						}}
					>
						<Box
							sx={{
								width: `${directPercentage}%`,
								backgroundColor: colors.donorColor,
								borderRight: "1px solid #fff",
							}}
						/>
						<Box
							sx={{
								width: `${viaPercentage}%`,
								backgroundColor: colors.unColor,
								borderLeft: "1px solid #fff",
							}}
						/>
					</Box>
					<Typography
						sx={{
							fontSize: "12px",
							fontWeight: 600,
							color: colors.unColor,
							whiteSpace: "nowrap",
							lineHeight: 1,
						}}
					>
						{`${Math.round(viaPercentage)}%`}
					</Typography>
				</Box>
			)}
		</Box>
	);
}

export default EnvelopeBreakdown;
