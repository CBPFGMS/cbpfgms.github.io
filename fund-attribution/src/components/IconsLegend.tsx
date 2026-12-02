import Box from "@mui/material/Box";
import AbsoluteIcon from "./AbsoluteIcon";
import PercentageIcon from "./PercentageIcon";
import Typography from "@mui/material/Typography";

const boxStyle: React.CSSProperties = {
	flexDirection: "row",
	display: "flex",
	justifyContent: "center",
	alignItems: "center",
};

const textStyle: React.CSSProperties = {
	fontWeight: 400,
	color: "#323437",
	lineHeight: "1.5",
	marginBottom: "0",
	fontSize: "0.875em",
};

function IconsLegend({ fundName }: { fundName: string }) {
	return (
		<Box
			sx={{
				width: "100%",
				display: "flex",
				flexDirection: "column",
				alignItems: "flex-start",
				marginTop: "1em",
				gap: "0.25em",
			}}
		>
			<Typography
				component="span"
				sx={textStyle}
			>
				In the following sections, numbers can indicate either:
			</Typography>
			<Box sx={boxStyle}>
				<AbsoluteIcon />
				<Typography
					component="span"
					sx={{ ...textStyle, marginLeft: "0.5em" }}
				>
					Absolute values, independent of the percentage of
					contributions from the selected donors.
				</Typography>
			</Box>
			<Box sx={boxStyle}>
				<PercentageIcon />
				<Typography
					component="span"
					sx={{ ...textStyle, marginLeft: "0.5em" }}
				>
					Values calculated based on the percentage of contributions
					from {fundName}&apos;s selected donors.
				</Typography>
			</Box>
		</Box>
	);
}

export default IconsLegend;
