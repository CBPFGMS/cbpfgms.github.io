import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import colors from "../utils/colors";
import type { RhpfDatum } from "../utils/calculaterhpfdata";
import DialogContent from "@mui/material/DialogContent";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import PublicOutlinedIcon from "@mui/icons-material/PublicOutlined";
import Chip from "@mui/material/Chip";
import formatSIFloat from "../utils/formatsi";
import toLocaleFixed from "../utils/localefixed";
import type { List } from "../utils/makelists";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

const LABEL_COLUMN_WIDTH = "25%";
const CHART_COLUMN_WIDTH = "75%";
const CHART_VALUE_WIDTH = "60px";
const TRANSFERRED_STATUS_COLOR = "#418fde";
const RETAINED_STATUS_COLOR = "#a8b4bf";

function getPercentage(value: number, total: number): number {
	if (total <= 0) return 0;
	return Math.min(Math.max((value / total) * 100, 0), 100);
}

function formatTooltipMoney(value: number): string {
	return `$${toLocaleFixed(value, 0, 2)}`;
}

function createBarTooltip(
	actualValue: number,
	donorValue: number,
	donorName: string,
): string {
	return `Actual value: ${formatTooltipMoney(actualValue)}\n${donorName} attribution: ${formatTooltipMoney(donorValue)}`;
}

type SummaryCardProps = {
	title: string;
	value: number;
	totalValue?: number;
	valueColor: string;
	borderColor: string;
	background: string;
};

function SummaryCard({
	title,
	value,
	totalValue,
	valueColor,
	borderColor,
	background,
}: SummaryCardProps) {
	const percentage =
		totalValue === undefined ? undefined : getPercentage(value, totalValue);

	return (
		<Box
			sx={{
				padding: "12px",
				border: "1px solid",
				borderColor,
				borderRadius: "10px",
				background,
				display: "flex",
				flexDirection: "column",
				justifyContent: "space-between",
			}}
			data-tooltip-id="tooltip"
			data-tooltip-content={formatTooltipMoney(value)}
			data-tooltip-place="bottom"
		>
			<Typography
				sx={{
					color: "#66727d",
					fontSize: "13px",
					fontWeight: 500,
					lineHeight: 1.25,
				}}
			>
				{title}
			</Typography>
			<Typography
				sx={{
					marginTop: "7px",
					color: valueColor,
					fontSize: "18px",
					fontWeight: 800,
					lineHeight: 1,
				}}
			>
				${formatSIFloat(value)}
				{percentage !== undefined && (
					<Box
						component="span"
						sx={{
							marginLeft: "4px",
							color: valueColor,
							fontSize: "12px",
							fontWeight: 600,
						}}
					>
						({toLocaleFixed(percentage, 0, 2)}%)
					</Box>
				)}
			</Typography>
		</Box>
	);
}

type RegionaFundFlowProps = {
	open: boolean;
	onClose: () => void;
	regionalFundDatum: RhpfDatum | undefined;
	percentage: number;
	truncatedPercentageForDisplay: number;
	fundName: string;
	donorName: string;
	lessThanMinimum: string;
	lists: List;
};

function RegionaFundFlow({
	open,
	onClose,
	regionalFundDatum,
	donorName,
	fundName,
	lessThanMinimum,
	truncatedPercentageForDisplay,
	lists,
}: RegionaFundFlowProps) {
	const percentageLabel = lessThanMinimum
		? lessThanMinimum
		: `${truncatedPercentageForDisplay}%`;
	const totalValue = regionalFundDatum?.total ?? 0;
	const donorValue = regionalFundDatum?.donor ?? 0;
	const donorBarPercentage = getPercentage(donorValue, totalValue);
	const transferredValue = regionalFundDatum?.transferred ?? 0;
	const retainedValue = regionalFundDatum?.retained ?? 0;
	const transferredBarPercentage = getPercentage(
		transferredValue,
		totalValue,
	);
	const passedOnwardValue = regionalFundDatum?.passedOnward ?? 0;
	const passedOnwardBarPercentage = getPercentage(
		passedOnwardValue,
		totalValue,
	);
	const donorLabelTransform =
		donorBarPercentage >= 95
			? "translateX(-100%)"
			: donorBarPercentage <= 5
				? "translateX(0)"
				: "translateX(-50%)";

	const envelopePlural = (regionalFundDatum?.envelopes?.length ?? 0) > 1;

	return (
		<Dialog
			open={open}
			onClose={onClose}
			fullWidth
			maxWidth="lg"
			aria-labelledby="regional-fund-flow"
			scroll="paper"
			slotProps={{
				paper: {
					sx: {
						borderRadius: "16px",
						overflow: "hidden",
					},
				},
			}}
		>
			<DialogTitle
				id="regional-fund-flow"
				component="div"
				sx={{
					position: "relative",
					padding: {
						xs: "22px 64px 20px 24px",
						sm: "28px 72px 24px 32px",
					},
					background: `linear-gradient(135deg, color-mix(in srgb, ${colors.unColor} 9%, white), white 68%)`,
					borderTop: `4px solid ${colors.unColor}`,
					borderBottom: "1px solid",
					borderBottomColor: `color-mix(in srgb, ${colors.unColor} 18%, #e6edf3)`,
				}}
			>
				<Box
					sx={{
						display: "inline-flex",
						alignItems: "center",
						gap: "6px",
						marginBottom: "8px",
						padding: "4px 9px",
						borderRadius: "999px",
						color: colors.unColorChip,
						backgroundColor: `color-mix(in srgb, ${colors.unColor} 12%, white)`,
						fontSize: "11px",
						fontWeight: 800,
						lineHeight: 1,
						letterSpacing: "0.08em",
						textTransform: "uppercase",
					}}
				>
					<PublicOutlinedIcon sx={{ fontSize: "14px" }} />
					Regional fund
				</Box>
				<Typography
					component="h2"
					sx={{
						color: "#202a33",
						fontSize: { xs: "24px", sm: "30px" },
						fontWeight: 750,
						lineHeight: 1.12,
						letterSpacing: "-0.02em",
					}}
				>
					{fundName}
				</Typography>
				<Typography
					variant="body2"
					sx={{
						marginTop: "7px",
						color: "#66727d",
						fontSize: "14px",
					}}
				>
					Attribution flow for {donorName}
				</Typography>
				<IconButton
					aria-label="Close diagram"
					onClick={onClose}
					sx={{
						position: "absolute",
						right: { xs: 12, sm: 16 },
						top: { xs: 12, sm: 16 },
						width: 40,
						height: 40,
						color: "#66727d",
						backgroundColor: "rgba(255, 255, 255, 0.82)",
						border: "1px solid",
						borderColor: `color-mix(in srgb, ${colors.unColor} 14%, #dfe7ed)`,
						boxShadow: "0 2px 8px rgba(20, 67, 114, 0.08)",
						"&:hover": {
							color: colors.unColorChip,
							backgroundColor: "white",
						},
					}}
				>
					<CloseIcon />
				</IconButton>
			</DialogTitle>
			<DialogContent
				sx={{
					padding: { xs: "20px 24px", sm: "24px 32px" },
				}}
			>
				<Box
					sx={{
						display: "flex",
						alignItems: "center",
						flexWrap: "wrap",
						gap: "6px",
						margin: 0,
						marginTop: "1em",
						color: "#46525e",
						fontSize: { xs: "15px", sm: "16px" },
						lineHeight: 1.7,
					}}
				>
					<Box
						component="strong"
						sx={{ color: colors.unColorChip }}
					>
						Note:
					</Box>
					<span>
						{fundName} and all its envelopes share the same
						attribution for {donorName}, which is
					</span>
					<Chip
						label={percentageLabel}
						size="small"
						sx={{
							height: "28px",
							color: "#fff",
							backgroundColor: colors.donorColor,
							fontWeight: 700,
							fontSize: "14px",
							"& .MuiChip-label": {
								paddingLeft: "9px",
								paddingRight: "9px",
							},
						}}
					/>
				</Box>
				{regionalFundDatum && (
					<Box
						sx={{
							display: "flex",
							width: "100%",
							alignItems: "center",
							marginTop: "28px",
							marginBottom: "48px",
						}}
					>
						<Box
							sx={{ width: LABEL_COLUMN_WIDTH, flexShrink: 0 }}
						/>
						<Box sx={{ width: CHART_COLUMN_WIDTH, minWidth: 0 }}>
							<Box
								sx={{
									display: "grid",
									gridTemplateColumns:
										"repeat(4, minmax(0, 1fr))",
									gap: "12px",
								}}
							>
								<SummaryCard
									title="Total Contributions"
									value={totalValue}
									valueColor="#46525e"
									borderColor="#e5eaee"
									background="linear-gradient(145deg, #fafbfc, #fff)"
								/>
								<SummaryCard
									title={`${donorName} attributed amount`}
									value={donorValue}
									valueColor={`color-mix(in srgb, ${colors.donorColor} 75%, black)`}
									borderColor={`color-mix(in srgb, ${colors.donorColor} 18%, #e5eaee)`}
									background={`linear-gradient(145deg, color-mix(in srgb, ${colors.donorColor} 7%, white), #fff)`}
								/>
								<SummaryCard
									title="Transferred amount"
									value={transferredValue}
									totalValue={totalValue}
									valueColor={TRANSFERRED_STATUS_COLOR}
									borderColor={`color-mix(in srgb, ${TRANSFERRED_STATUS_COLOR} 24%, #e5eaee)`}
									background={`linear-gradient(145deg, color-mix(in srgb, ${TRANSFERRED_STATUS_COLOR} 8%, white), #fff)`}
								/>
								<SummaryCard
									title="Retained amount"
									value={retainedValue}
									totalValue={totalValue}
									valueColor="#5d6973"
									borderColor={`color-mix(in srgb, ${RETAINED_STATUS_COLOR} 35%, #e5eaee)`}
									background={`linear-gradient(145deg, color-mix(in srgb, ${RETAINED_STATUS_COLOR} 12%, white), #fff)`}
								/>
							</Box>
						</Box>
					</Box>
				)}
				{regionalFundDatum && (
					<Box
						sx={{
							display: "flex",
							width: "100%",
							alignItems: "center",
							marginTop: "38px",
						}}
					>
						<Typography
							component="h3"
							sx={{
								width: LABEL_COLUMN_WIDTH,
								padding: "0 16px 0 0",
								color: "#46525e",
								fontSize: "17px",
								fontWeight: 500,
								lineHeight: 1.3,
								textAlign: "right",
								margin: 0,
								border: 0,
							}}
						>
							Total Contributions
						</Typography>
						<Box sx={{ width: CHART_COLUMN_WIDTH, minWidth: 0 }}>
							<Box
								sx={{
									display: "flex",
									alignItems: "center",
									width: "100%",
								}}
							>
								<Box
									sx={{
										position: "relative",
										flex: 1,
										minWidth: 0,
									}}
								>
									<Box
										sx={{
											position: "absolute",
											left: `${donorBarPercentage}%`,
											top: "-22px",
											width: 0,
											height: 0,
											zIndex: 2,
											pointerEvents: "none",
										}}
									>
										<Typography
											component="span"
											sx={{
												display: "inline-block",
												transform: donorLabelTransform,
												color: `color-mix(in srgb, ${colors.donorColor} 75%, black)`,
												fontSize: "17px",
												fontWeight: 700,
												lineHeight: 1,
												whiteSpace: "nowrap",
											}}
										>
											${formatSIFloat(donorValue)}
										</Typography>
									</Box>
									<Box
										className="attrib-prog-track attrib-pt-donor"
										sx={{ width: "100%", minWidth: 0 }}
										data-tooltip-id="tooltip"
										data-tooltip-content={createBarTooltip(
											totalValue,
											donorValue,
											donorName,
										)}
										data-tooltip-place="bottom"
									>
										<Box
											className="attrib-prog-fill"
											sx={{
												width: `${donorBarPercentage}%`,
												backgroundColor:
													colors.donorColor,
												transition: "width 750ms ease",
											}}
										/>
									</Box>
								</Box>
								<Typography
									sx={{
										marginLeft: "10px",
										width: CHART_VALUE_WIDTH,
										flex: `0 0 ${CHART_VALUE_WIDTH}`,
										color: "#888",
										fontSize: "14px",
										fontWeight: 700,
										lineHeight: 1,
										whiteSpace: "nowrap",
										textAlign: "left",
									}}
								>
									${formatSIFloat(totalValue)}
								</Typography>
							</Box>
						</Box>
					</Box>
				)}
				{regionalFundDatum && (
					<Box
						sx={{
							display: "flex",
							width: "100%",
							alignItems: "center",
							marginTop: "26px",
						}}
					>
						<Typography
							component="h3"
							sx={{
								width: LABEL_COLUMN_WIDTH,
								padding: "0 16px 0 0",
								color: "#46525e",
								fontSize: "17px",
								fontWeight: 500,
								lineHeight: 1.3,
								textAlign: "right",
								margin: 0,
								border: 0,
							}}
						>
							Transferred to envelopes
						</Typography>
						<Box sx={{ width: CHART_COLUMN_WIDTH, minWidth: 0 }}>
							<Box
								sx={{
									display: "flex",
									alignItems: "center",
									width: "100%",
								}}
							>
								<Box
									sx={{
										position: "relative",
										flex: 1,
										minWidth: 0,
									}}
								>
									<Box
										sx={{
											position: "absolute",
											left: `${passedOnwardBarPercentage}%`,
											top: "-22px",
											width: 0,
											height: 0,
											zIndex: 2,
											pointerEvents: "none",
										}}
									>
										<Typography
											component="span"
											sx={{
												display: "inline-block",
												transform:
													passedOnwardBarPercentage >=
													95
														? "translateX(-100%)"
														: passedOnwardBarPercentage <=
															  5
															? "translateX(0)"
															: "translateX(-50%)",
												color:
													"color-mix(in srgb, " +
													colors.unColor +
													" 75%, black)",
												fontSize: "17px",
												fontWeight: 700,
												lineHeight: 1,
												whiteSpace: "nowrap",
											}}
										>
											${formatSIFloat(passedOnwardValue)}
										</Typography>
									</Box>
									<Box
										sx={{
											width: `${transferredBarPercentage}%`,
											height: "10px",
											backgroundColor: "#ddd",
											borderRadius: "5px",
											overflow: "visible",
											transition: "width 750ms ease",
										}}
										data-tooltip-id="tooltip"
										data-tooltip-content={createBarTooltip(
											transferredValue,
											passedOnwardValue,
											donorName,
										)}
										data-tooltip-place="bottom"
									>
										<Box
											sx={{
												width: `${
													transferredBarPercentage > 0
														? (passedOnwardBarPercentage /
																transferredBarPercentage) *
															100
														: 0
												}%`,
												height: "100%",
												backgroundColor: colors.unColor,
												borderRadius: "5px",
												transition: "width 750ms ease",
											}}
										/>
									</Box>
									<Typography
										sx={{
											position: "absolute",
											left: `${transferredBarPercentage}%`,
											top: "50%",
											marginLeft: "10px",
											transform: "translateY(-50%)",
											color: "#888",
											fontSize: "14px",
											fontWeight: 700,
											lineHeight: 1,
											whiteSpace: "nowrap",
										}}
									>
										${formatSIFloat(transferredValue)}
									</Typography>
								</Box>
								<Box
									aria-hidden="true"
									sx={{
										marginLeft: "10px",
										width: CHART_VALUE_WIDTH,
										flex: `0 0 ${CHART_VALUE_WIDTH}`,
									}}
								/>
							</Box>
						</Box>
					</Box>
				)}
				{regionalFundDatum && (
					<Box
						aria-hidden="true"
						sx={{
							position: "relative",
							width: "3px",
							height: "36px",
							margin: "12px auto 8px",
							backgroundColor: "#bbb",
							"&::after": {
								content: '""',
								position: "absolute",
								left: "-3px",
								bottom: "-1px",
								width: "7px",
								height: "7px",
								borderRight: "2px solid #bbb",
								borderBottom: "2px solid #bbb",
								transform: "rotate(45deg)",
							},
						}}
					/>
				)}
				{regionalFundDatum && (
					<Box
						component="fieldset"
						sx={{
							width: "100%",
							margin: "12px 0 12px 0",
							padding: "8px 16px 20px",
							border: "1px solid",
							borderColor: `color-mix(in srgb, ${colors.unColor} 28%, #dfe7ed)`,
							borderRadius: "12px",
							background: `linear-gradient(135deg, color-mix(in srgb, ${colors.unColor} 5%, white), white 72%)`,
							boxSizing: "border-box",
							minInlineSize: 0,
						}}
					>
						<Typography
							component="legend"
							sx={{
								padding: "0 8px",
								color: colors.unColorChip,
								fontSize: "14px",
								fontWeight: 500,
								lineHeight: 1,
								width: "fit-content",
								maxWidth: "calc(100% - 16px)",
								float: "none",
								margin: 0,
								border: 0,
							}}
						>
							Envelope{envelopePlural ? "s" : ""}
							<WarningAmberIcon
								sx={{
									fontSize: 16,
									paddingLeft: 0.5,
									color: "orange",
								}}
							/>
						</Typography>
						{regionalFundDatum.envelopes.map(envelope => {
							const envelopeName =
								lists.fundNames[envelope.fundId] ??
								`Fund ${envelope.fundId}`;
							const envelopeTotalPercentage = getPercentage(
								envelope.totalValue,
								totalValue,
							);
							const envelopeValuePercentage = getPercentage(
								envelope.value,
								totalValue,
							);
							return (
								<Box
									key={envelope.fundId}
									sx={{
										display: "flex",
										width: "100%",
										alignItems: "center",
										marginTop: "18px",
									}}
								>
									<Typography
										component="h3"
										sx={{
											width: LABEL_COLUMN_WIDTH,
											padding: "0 16px 0 0",
											color: "#46525e",
											fontSize: "16px",
											fontWeight: 400,
											lineHeight: 1.3,
											textAlign: "right",
											marginLeft: "-12px",
											marginTop: 0,
											marginRight: 0,
											marginBottom: 0,
											border: 0,
										}}
									>
										{envelopeName}
									</Typography>
									<Box
										sx={{
											width: CHART_COLUMN_WIDTH,
											minWidth: 0,
										}}
									>
										<Box
											sx={{
												display: "flex",
												alignItems: "center",
												width: "100%",
											}}
										>
											<Box
												sx={{
													position: "relative",
													flex: 1,
													minWidth: 0,
												}}
											>
												<Box
													sx={{
														width: `${envelopeTotalPercentage}%`,
														height: "10px",
														backgroundColor: "#ddd",
														borderRadius: "5px",
														overflow: "visible",
														transition:
															"width 750ms ease",
													}}
													data-tooltip-id="tooltip"
													data-tooltip-content={createBarTooltip(
														envelope.totalValue,
														envelope.value,
														donorName,
													)}
													data-tooltip-place="bottom"
												>
													<Box
														sx={{
															width: `${
																envelopeTotalPercentage >
																0
																	? (envelopeValuePercentage /
																			envelopeTotalPercentage) *
																		100
																	: 0
															}%`,
															height: "100%",
															backgroundColor:
																colors.unColor,
															borderRadius: "5px",
															transition:
																"width 750ms ease",
														}}
													/>
												</Box>
												<Typography
													sx={{
														position: "absolute",
														left: `${envelopeTotalPercentage}%`,
														top: "50%",
														marginLeft: "10px",
														transform:
															"translateY(-50%)",
														color:
															"color-mix(in srgb, " +
															colors.unColor +
															" 75%, black)",
														fontSize: "17px",
														fontWeight: 600,
														lineHeight: 1,
														whiteSpace: "nowrap",
													}}
												>
													$
													{formatSIFloat(
														envelope.value,
													)}{" "}
													<Box
														component="span"
														sx={{
															color: "#888",
															fontSize: "14px",
															fontWeight: 400,
														}}
													>
														(of $
														{formatSIFloat(
															envelope.totalValue,
														)}
														)
													</Box>
												</Typography>
											</Box>
											<Box
												aria-hidden="true"
												sx={{
													marginLeft: "10px",
													width: CHART_VALUE_WIDTH,
													flex: `0 0 ${CHART_VALUE_WIDTH}`,
												}}
											/>
										</Box>
									</Box>
								</Box>
							);
						})}
					</Box>
				)}
				<Box
					component="aside"
					aria-label="Chart legend"
					sx={{
						display: "flex",
						alignItems: "center",
						flexWrap: "wrap",
						gap: 3,
						marginTop: "32px",
						color: "#46525e",
						fontSize: "15px",
						marginLeft: "12px",
					}}
				>
					<Box
						sx={{
							display: "inline-flex",
							alignItems: "center",
							gap: "4px",
						}}
					>
						<Box
							component="span"
							aria-hidden="true"
							sx={{
								width: "13px",
								height: "13px",
								flexShrink: 0,
								borderRadius: "2px",
								backgroundColor: colors.donorColor,
							}}
						/>
						<span>{donorName}'s attributed value</span>
					</Box>
					<Box
						sx={{
							display: "inline-flex",
							alignItems: "center",
							gap: "4px",
						}}
					>
						<Box
							component="span"
							aria-hidden="true"
							sx={{
								width: "13px",
								height: "13px",
								flexShrink: 0,
								borderRadius: "2px",
								backgroundColor: colors.unColor,
							}}
						/>
						<span>{donorName}'s attributed transferred value</span>
					</Box>
					<Box
						sx={{
							display: "inline-flex",
							alignItems: "center",
							gap: "4px",
						}}
					>
						<Box
							component="span"
							aria-hidden="true"
							sx={{
								width: "13px",
								height: "13px",
								flexShrink: 0,
								borderRadius: "2px",
								backgroundColor: "#ddd",
							}}
						/>
						<span>Actual value</span>
					</Box>
				</Box>
				<Box
					component="aside"
					aria-label="Chart legend"
					sx={{
						marginTop: "12px",
						color: "#46525e",
						marginLeft: "12px",
					}}
				>
					<WarningAmberIcon
						sx={{
							float: "left",
							fontSize: 16,
							color: "orange",
							marginRight: "6px",
						}}
					/>
					<Typography variant="caption">
						<em>Actual value</em> in the Envelopes chart refers to
						values coming from {fundName} only, not including other
						donors. For the total value including other donors,
						please refer to the envelope{envelopePlural ? "s" : ""}
						's card
						{envelopePlural ? "s" : ""} in{" "}
						<em>Attribution per fund</em>.
					</Typography>
				</Box>
			</DialogContent>
		</Dialog>
	);
}

export default RegionaFundFlow;
