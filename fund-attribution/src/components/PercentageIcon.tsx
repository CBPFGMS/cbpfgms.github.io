import Box from "@mui/material/Box";
import PercentIcon from "@mui/icons-material/Percent";
import { toLocaleFixedPercentage } from "../utils/localefixed";

type TooltipProps =
	| {
			showTooltip: true;
			fundName: string;
			attribution: number;
			plural?: boolean;
	  }
	| {
			showTooltip?: false;
			fundName?: never;
			attribution?: never;
			plural?: never;
	  };

type PercentageIconProps = {
	size?: number;
} & TooltipProps;

function PercentageIcon({
	size = 22,
	showTooltip = false,
	fundName,
	attribution,
	plural = false,
}: PercentageIconProps) {
	const iconSize = Math.round(size * 0.72);
	const borderRadius = Math.round(size * 0.36);

	const valuesText = plural ? "These values are" : "This value is";

	return (
		<Box
			{...(showTooltip && {
				"data-tooltip-id": "tooltip",
				"data-tooltip-content": `${valuesText} ${toLocaleFixedPercentage(attribution || 0, 0, 1)}% (which is the percentage of contributions to ${fundName}) of the actual value${plural ? "s" : ""}.`,
				"data-tooltip-place": "top",
			})}
			sx={{
				display: "inline-flex",
				alignItems: "center",
				justifyContent: "center",
				width: size,
				height: size,
				borderRadius: `${borderRadius}px`,
				backgroundColor: "#b9f1cf",
				color: "#085041",
			}}
		>
			<PercentIcon
				sx={{
					fontSize: `${iconSize}px`,
					fontWeight: 400,
				}}
				aria-hidden="true"
			/>
		</Box>
	);
}

export default PercentageIcon;
