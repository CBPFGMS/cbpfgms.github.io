import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import colors from "../utils/colors";
import toLocaleFixed from "../utils/localefixed";
import IconsLegend from "./IconsLegend";

const highlightedColor = colors.fundColor;
const cardBackgroundColor = `color-mix(in srgb, ${highlightedColor} 4%, white)`;

type ContributionPercentageProps = {
	percentage: number;
	fundName: string;
	allDonors: number[];
	setDonors: React.Dispatch<React.SetStateAction<number[]>>;
};

function ContributionPercentage({
	percentage,
	fundName,
	allDonors,
	setDonors,
}: ContributionPercentageProps) {
	function handleSelectAll() {
		setDonors(allDonors);
	}

	const percentageValue =
		percentage > 0.999
			? ">99.9"
			: percentage < 0.001
				? "<0.1"
				: toLocaleFixed(percentage * 100, 0, 1);

	return (
		<Card
			component="section"
			variant="outlined"
			aria-labelledby="contribution-percentage-title"
			sx={{
				mb: 3,
				mt: 8,
				position: "relative",
				borderRadius: 2,
				borderColor: `color-mix(in srgb, ${highlightedColor} 35%, white)`,
				backgroundColor: cardBackgroundColor,
				overflow: "visible",
			}}
		>
			<Typography
				id="contribution-percentage-title"
				variant="h6"
				component="h2"
				sx={{
					position: "absolute",
					top: 0,
					left: 16,
					transform: "translateY(-50%)",
					px: 1,
					color: highlightedColor,
					fontWeight: 700,
					lineHeight: 1.25,
					isolation: "isolate",
					"&::before": {
						content: '""',
						position: "absolute",
						top: "50%",
						right: 0,
						left: 0,
						height: 3,
						transform: "translateY(-50%)",
						backgroundColor: cardBackgroundColor,
						zIndex: -1,
					},
				}}
			>
				Contributions Percentage
			</Typography>
			<CardContent
				sx={{
					display: "flex",
					flexDirection: "column",
					gap: 1,
					pt: 4,
					marginLeft: "8px",
				}}
			>
				<Box
					sx={{
						display: "flex",
						alignItems: "center",
					}}
				>
					<Typography
						variant="body1"
						color="text.secondary"
					>
						<span style={{ fontWeight: 700 }}>Attention:</span> all
						allocation figures below are based on {fundName}&apos;s{" "}
						<span style={{ fontWeight: 700 }}>contributions</span>,
						not the attribution value. The currently selected donors
						sum up to{" "}
						<Box
							component="span"
							sx={{
								display: "inline-flex",
								alignItems: "center",
								justifyContent: "center",
								px: 1.5,
								py: 0.4,
								borderRadius: 999,
								backgroundColor: highlightedColor,
								color: "#fff",
								fontSize: "1rem",
								fontWeight: 700,
								lineHeight: 1,
								fontVariantNumeric: "tabular-nums",
							}}
						>
							{percentageValue}%
						</Box>{" "}
						of {fundName}&apos;s contributions. For showing the
						actual allocation figures for {fundName}, please{" "}
						<Button
							variant="text"
							onClick={handleSelectAll}
							sx={{
								py: 0.25,
								minWidth: 0,
								verticalAlign: "baseline",
								color: highlightedColor,
								border: "1px solid transparent",
								"&:hover": {
									borderColor: "currentColor",
								},
							}}
						>
							select all donors
						</Button>
						.
					</Typography>
				</Box>
				<IconsLegend fundName={fundName} />
			</CardContent>
		</Card>
	);
}

export default ContributionPercentage;
