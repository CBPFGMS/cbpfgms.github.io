import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import colors from "../utils/colors";
import toLocaleFixed from "../utils/localefixed";

const highlightedColor = colors.fundColor;
const cardBackgroundColor = `color-mix(in srgb, ${highlightedColor} 4%, white)`;

type ContributionPercentageProps = {
	percentage: number;
	fundName: string;
};

function ContributionPercentage({
	percentage,
	fundName,
}: ContributionPercentageProps) {
	return (
		<Card
			component="section"
			variant="outlined"
			aria-labelledby="contribution-percentage-title"
			sx={{
				mb: 3,
				mt: 5,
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
					"&:last-child": { pb: 2 },
				}}
			>
				<Box
					sx={{
						display: "flex",
						alignItems: "center",
						flexWrap: "wrap",
						gap: 0.7,
					}}
				>
					<Typography
						variant="body1"
						color="text.secondary"
					>
						The selected donors represent
					</Typography>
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
						{toLocaleFixed(percentage * 100, 0, 1)}%
					</Box>
					<Typography
						variant="body1"
						color="text.secondary"
					>
						of {fundName} contributions. All allocation figures
						below are based on the current selection of {fundName}
						&apos;s donors.
					</Typography>
				</Box>
			</CardContent>
		</Card>
	);
}

export default ContributionPercentage;
