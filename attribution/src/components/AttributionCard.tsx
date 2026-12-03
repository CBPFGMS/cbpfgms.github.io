import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import NumberAnimator from "./NumberAnimator";
import formatSIFloat from "../utils/formatsi";
import toLocaleFixed from "../utils/localefixed";
import { constants } from "../utils/constants";
import truncatePercentage from "../utils/truncatepercentage";
import LaunchIcon from "@mui/icons-material/Launch";
import colors from "../utils/colors";

type AttributionCardsProps = {
	donorValue: number;
	totalValue: number;
	percentage: number;
	fund: number;
	fundName: string;
	donorName: string;
	funds: number[];
	handleClick: (thisFund: number) => void;
	handleClickKeepOnly: (thisFund: number) => void;
	isTheOnlyCard: boolean;
};

const { cardOpacity } = constants;

function AttributionCards({
	donorValue,
	totalValue,
	percentage,
	fund,
	fundName,
	donorName,
	funds,
	handleClick,
	handleClickKeepOnly,
	isTheOnlyCard,
}: AttributionCardsProps) {
	const fundSelected = funds.includes(fund);
	const isTheOnlySelectedFund = fundSelected && funds.length === 1;
	const {
		truncatedPercentage,
		truncatedPercentageForDisplay,
		lessThanMinimum,
	} = truncatePercentage(percentage);

	return (
		<Box
			sx={{
				width: "100%",
				display: "flex",
				justifyContent: "center",
				alignItems: "center",
				height: "100%",
				flexDirection: "column",
			}}
		>
			<Card
				variant="outlined"
				sx={{
					width: "100%",
					display: "flex",
					height: "100%",
					borderRadius: "8px",
					background: fundSelected
						? `color-mix(in srgb, ${colors.donorColor} 2%, white)`
						: "#fdfdfd",
					border: fundSelected
						? `1px solid color-mix(in srgb, ${colors.donorColor} 50%, white)`
						: "1px solid #e1e1e1",
					boxShadow: fundSelected
						? "0 0 6px rgba(0, 0, 0, 0.2)"
						: "none",
				}}
			>
				<CardContent
					sx={{
						display: "flex",
						flexGrow: 1,
						"&:last-child": {
							paddingBottom: "16px",
						},
					}}
				>
					<Box
						style={{
							width: "100%",
							height: "100%",
							display: "flex",
							flexDirection: "column",
							justifyContent: "space-between",
						}}
					>
						<Box
							style={{
								display: "flex",
								width: "100%",
								flexDirection: "row",
								alignItems: "center",
								marginBottom: "1em",
								gap: "0.5em",
							}}
						>
							<Box
								className={`attrib-remove-btn attrib-rb-donor`}
								onClick={() => handleClick(fund)}
								sx={{
									display: "flex",
									flex: 1,
									justifyContent: "center",
									opacity: isTheOnlySelectedFund ? 0.5 : 1,
									filter: isTheOnlySelectedFund
										? "grayscale(100%)"
										: "none",
									pointerEvents: isTheOnlySelectedFund
										? "none"
										: "auto",
								}}
							>
								{fundSelected ? "Remove" : "Add"}
							</Box>
							<Box
								className={`attrib-remove-btn attrib-rb-donor`}
								onClick={() => handleClickKeepOnly(fund)}
								sx={{
									display: "flex",
									flex: 1,
									justifyContent: "center",
									opacity: isTheOnlyCard ? 0.5 : 1,
									filter: isTheOnlyCard
										? "grayscale(100%)"
										: "none",
									pointerEvents: isTheOnlyCard
										? "none"
										: "auto",
								}}
							>
								{isTheOnlySelectedFund && !isTheOnlyCard
									? "Add all"
									: "Keep Only"}
							</Box>
							<Box
								component={"a"}
								href={`fundattribution.html?fund=${fund}`}
								data-tooltip-id="tooltip"
								data-tooltip-content={`Click to navigate to ${fundName} attribution page`}
								data-tooltip-place="bottom"
								className={`attrib-remove-btn attrib-rb-fund`}
								sx={{
									display: "flex",
									justifyContent: "center",
									opacity: isTheOnlyCard ? 0.5 : 1,
									filter: isTheOnlyCard
										? "grayscale(100%)"
										: "none",
									pointerEvents: isTheOnlyCard
										? "none"
										: "auto",
									padding: "3px",
								}}
							>
								<LaunchIcon fontSize="small" />
							</Box>
						</Box>
						<Box
							style={{
								marginBottom: "1.3em",
								opacity: fundSelected ? 1 : cardOpacity,
								filter: fundSelected
									? "none"
									: "grayscale(100%)",
							}}
						>
							<Typography
								variant="h6"
								sx={{
									fontSize: "18px",
									lineHeight: "1.2em",
									color: "#444",
								}}
							>
								{fundName}
							</Typography>
						</Box>
						<Box
							sx={{
								display: "flex",
								flexDirection: "row",
								alignItems: "center",
								opacity: fundSelected ? 1 : cardOpacity,
								filter: fundSelected
									? "none"
									: "grayscale(100%)",
							}}
						>
							<Typography
								sx={{
									fontSize: "20px",
									fontWeight: 500,
								}}
								data-tooltip-id="tooltip"
								data-tooltip-content={`${donorName} attribution for ${fundName}: ${lessThanMinimum || truncatedPercentage}%`}
								data-tooltip-place="top"
								className={`attrib-cv-donor`}
							>
								<NumberAnimator
									number={truncatedPercentageForDisplay}
									type="decimal"
								/>
								{"%"}
							</Typography>
							<Typography
								sx={{
									fontSize: "18px",
									fontWeight: 400,
									paddingLeft: "0.5em",
								}}
								data-tooltip-id="tooltip"
								data-tooltip-content={`Total donated to ${fundName}: $${toLocaleFixed(donorValue, 0, 2)}`}
								data-tooltip-place="top"
								className={`attrib-cv-donor`}
							>
								{"($"}
								{donorValue < 1e3 ? (
									<NumberAnimator
										number={Math.floor(donorValue)}
										type="integer"
									/>
								) : (
									<span>
										<NumberAnimator
											number={parseFloat(
												formatSIFloat(donorValue),
											)}
											type="decimal"
										/>
										{formatSIFloat(donorValue).slice(-1)}
									</span>
								)}
								{")"}
							</Typography>
						</Box>
						<Box
							sx={{
								marginTop: "0.4em",
								opacity: fundSelected ? 1 : cardOpacity,
								filter: fundSelected
									? "none"
									: "grayscale(100%)",
							}}
							className="attrib-card-footer"
							data-tooltip-id="tooltip"
							data-tooltip-content={`Total received from all donors, including ${donorName}: $${toLocaleFixed(totalValue, 0, 2)}`}
							data-tooltip-place="top"
						>
							<Box
								className={`attrib-prog-track attrib-pt-donor`}
							>
								<Box
									className={`attrib-prog-fill attrib-pf-donor`}
									style={{
										width: percentage * 100 + "%",
										transitionProperty: "width",
										transitionDuration: "0.75s",
									}}
								></Box>
							</Box>
							<Box className={`attrib-pct attrib-pct-donor`}>
								<Typography
									sx={{ fontWeight: 500, fontSize: "14px" }}
								>
									{"$"}
									{totalValue < 1e3 ? (
										<NumberAnimator
											number={Math.floor(totalValue)}
											type="integer"
										/>
									) : (
										<span>
											<NumberAnimator
												number={parseFloat(
													formatSIFloat(totalValue),
												)}
												type="decimal"
											/>
											{formatSIFloat(totalValue).slice(
												-1,
											)}
										</span>
									)}
								</Typography>
							</Box>
						</Box>
					</Box>
				</CardContent>
			</Card>
		</Box>
	);
}

export default AttributionCards;
