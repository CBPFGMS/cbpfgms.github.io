import React from "react";
import Grid from "@mui/material/Grid";
import NumberAnimator, { type NumberAnimatorProps } from "./NumberAnimator";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import formatSIFloat from "../utils/formatsi";
import PercentageIcon from "./PercentageIcon";
import type { DataKeyFigures } from "../utils/processdatakeyfigures";
import toLocaleFixed, { toLocaleFixedPercentage } from "../utils/localefixed";
import DisabilityIcon from "../assets/DisabilityIcon";
import GbvIcon from "../assets/GbvIcon";
import LocalizationIcon from "../assets/LocalizationIcon";
import EqualityIcon from "../assets/EqualityIcon";
import ProtectionIcon from "../assets/ProtectionIcon";
import WloIcon from "../assets/WloIcon";
import SvgIcon from "@mui/material/SvgIcon";
import colors from "../utils/colors";
import Divider from "@mui/material/Divider";

type KeyFiguresProps = {
	data: DataKeyFigures;
	attribution: number;
	fundName: string;
	showPercentageIcons: boolean;
};

type CardsDatum = {
	label:
		| "Localization"
		| "Disability"
		| "Gender-based Violence (GBV)"
		| "Gender Equality"
		| "Women-led Organizations (WLO)"
		| "Protection";
	value: number;
	total: number;
	type: NumberAnimatorProps["type"];
	subTitle: string;
	icon: typeof SvgIcon;
};

const ink = "#444";
const inkMuted = "#575e6e";
const accent = colors.fundColor;
const lightAccent = `color-mix(in srgb, ${accent} 30%, white)`;
const cardBackground = "#f6f6f6";
const ringTrack = `color-mix(in srgb, ${accent} 20%, white)`;

const RING_SIZE = 60;
const RING_STROKE = 7;
const RING_STROKE_THIN = 5;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const placement = {
	top: -20,
	left: -6,
	disc: "#ffffff",
	outline: `0 0 0 6px #ffffff`,
};
// Space the card must reserve so the title clears the icon.
const CONTENT_TOP_PADDING = RING_SIZE + placement.top + 4;

type ShareRingProps = {
	share: number;
	icon: typeof SvgIcon;
	tooltipText: string;
	showRingPercentage: boolean;
};

/** Icon inside a ring that fills to the attributed share of the total. */
function ShareRing({
	share,
	icon: IconComponent,
	tooltipText,
	showRingPercentage,
}: ShareRingProps) {
	const capLimit = RING_STROKE / RING_CIRCUMFERENCE;
	const clamped = Math.min(Math.max(share - capLimit, capLimit / 2), 1);
	const offset = RING_CIRCUMFERENCE * (1 - clamped);

	return (
		<Box
			className="card-icon"
			sx={{
				position: "relative",
				width: RING_SIZE,
				height: RING_SIZE,
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
			}}
			data-tooltip-id="tooltip"
			data-tooltip-content={tooltipText}
			data-tooltip-place="top"
		>
			<svg
				width={RING_SIZE}
				height={RING_SIZE}
				viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
				style={{ position: "absolute", inset: 0 }}
				aria-hidden="true"
			>
				{showRingPercentage && (
					<circle
						cx={RING_SIZE / 2}
						cy={RING_SIZE / 2}
						r={RING_RADIUS}
						fill="none"
						stroke={ringTrack}
						strokeWidth={RING_STROKE}
					/>
				)}
				<circle
					cx={RING_SIZE / 2}
					cy={RING_SIZE / 2}
					r={RING_RADIUS}
					fill="none"
					stroke={showRingPercentage ? accent : lightAccent}
					strokeWidth={
						showRingPercentage ? RING_STROKE : RING_STROKE_THIN
					}
					transform={`rotate(-90 ${RING_SIZE / 2} ${RING_SIZE / 2})`}
					style={{
						transition:
							"stroke-dashoffset 1.2s cubic-bezier(0.22, 1, 0.36, 1)",
					}}
					{...(showRingPercentage && {
						strokeLinecap: "round",
						strokeDasharray: RING_CIRCUMFERENCE,
						strokeDashoffset: offset,
					})}
				/>
			</svg>
			<IconComponent sx={{ fontSize: "32px", color: accent }} />
		</Box>
	);
}

function KeyFigures({
	data,
	attribution,
	fundName,
	showPercentageIcons,
}: KeyFiguresProps) {
	const cardsData: CardsDatum[] = [
		{
			label: "Localization",
			value: data.localization,
			total: data.totalLocalization,
			type: "decimal",
			subTitle:
				(showPercentageIcons
					? `out of a total of $${Math.floor(data.totalLocalization).toLocaleString()}`
					: "is the total") +
				` granted to local partners is attributed to ${fundName}`,
			icon: LocalizationIcon,
		},
		{
			label: "Disability",
			value: data.disability,
			total: data.totalDisability,
			type: "decimal",
			subTitle:
				(showPercentageIcons
					? `out of a total of $${Math.floor(data.totalDisability).toLocaleString()}`
					: "is the total") +
				` granted to projects with a disability component is attributed to ${fundName}`,
			icon: DisabilityIcon,
		},
		{
			label: "Gender-based Violence (GBV)",
			value: data.gbv,
			total: data.totalGbv,
			type: "decimal",
			subTitle:
				(showPercentageIcons
					? `out of a total of $${Math.floor(data.totalGbv).toLocaleString()}`
					: "is the total") +
				` provided for projects with GBV component or focus is attributed to ${fundName}`,
			icon: GbvIcon,
		},
		{
			label: "Gender Equality",
			value: data.genderEquality,
			total: data.totalGenderEquality,
			type: "decimal",
			subTitle:
				(showPercentageIcons
					? `out of a total of $${Math.floor(data.totalGenderEquality).toLocaleString()}`
					: "is the total") +
				` granted towards gender equality is attributed to ${fundName}`,
			icon: EqualityIcon,
		},
		{
			label: "Women-led Organizations (WLO)",
			value: data.wlo,
			total: data.totalWlo,
			type: "decimal",
			subTitle:
				(showPercentageIcons
					? `out of a total of $${Math.floor(data.totalWlo).toLocaleString()}`
					: "is the total") +
				` provided to WLO is attributed to ${fundName}`,
			icon: WloIcon,
		},
		{
			label: "Protection",
			value: data.protection,
			total: data.totalProtection,
			type: "decimal",
			subTitle:
				(showPercentageIcons
					? `out of a total of $${Math.floor(data.totalProtection).toLocaleString()}`
					: "is the total") +
				` granted to protection activities is attributed to ${fundName}`,
			icon: ProtectionIcon,
		},
	];

	return (
		<Grid
			container
			sx={{
				alignItems: "stretch",
				marginTop: "3em",
				marginBottom: "3em",
			}}
			spacing={2.5}
		>
			{cardsData.map((card, index) => {
				const formatted = formatSIFloat(card.value);
				const formattedValue = parseFloat(formatted);
				const suffix = isNaN(+formatted.slice(-1))
					? formatted.slice(-1)
					: "";

				return (
					<Grid
						key={index}
						className="keyfigures-card"
						size={{ xs: 6, md: 4, lg: 2 }}
						sx={{
							zIndex: 10,
							display: "flex",
						}}
					>
						<Box
							sx={{
								position: "relative",
								display: "flex",
								flexDirection: "column",
								alignItems: "center",
								width: "100%",
								padding: `${CONTENT_TOP_PADDING}px 12px 22px`,
								textAlign: "center",
								background: cardBackground,
								borderRadius: "16px",
							}}
							data-tooltip-id="tooltip"
							data-tooltip-content={`$${toLocaleFixed(card.value, 0, 2)}`}
							data-tooltip-place="bottom"
						>
							<Box
								sx={{
									position: "absolute",
									top: placement.top,
									left: placement.left,
									borderRadius: "50%",
									background: placement.disc,
									boxShadow: placement.outline,
								}}
							>
								<ShareRing
									share={attribution}
									icon={card.icon}
									tooltipText={`Contributions to ${fundName}: ${toLocaleFixedPercentage(attribution, 0, 1)}%`}
									showRingPercentage={showPercentageIcons}
								/>
							</Box>
							<Typography
								sx={{
									fontSize: "18px",
									fontWeight: 500,
									color: ink,
									lineHeight: 1.2,
									minHeight: "2.4em",
									display: "flex",
									alignItems: "center",
								}}
							>
								{card.label}
							</Typography>
							<Divider
								sx={{
									mt: 2,
									mb: 2.5,
								}}
								flexItem
								variant="fullWidth"
							/>
							<Box
								sx={{
									display: "flex",
									alignItems: "center",
									gap: "8px",
									marginTop: "6px",
								}}
							>
								{showPercentageIcons && (
									<PercentageIcon
										size={24}
										showTooltip={true}
										fundName={fundName}
										attribution={attribution}
									/>
								)}
								<Typography
									sx={{
										fontSize: "2rem",
										fontWeight: 600,
										color: `color-mix(in srgb, ${colors.fundColor} 85%, black)`,
										lineHeight: 1,
										letterSpacing: "-0.02em",
										fontVariantNumeric: "tabular-nums",
									}}
								>
									{"$"}
									<NumberAnimator
										number={formattedValue}
										type={card.type}
									/>
									{suffix}
								</Typography>
							</Box>
							<Typography
								sx={{
									fontSize: "0.8rem",
									color: inkMuted,
									lineHeight: 1.5,
									marginTop: "8px",
								}}
							>
								{card.subTitle}
							</Typography>
						</Box>
					</Grid>
				);
			})}
		</Grid>
	);
}

const MemoizedKeyFigures = React.memo(KeyFigures);
export default MemoizedKeyFigures;
