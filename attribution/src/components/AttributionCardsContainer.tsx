import Box from "@mui/material/Box";
import type { Attributions } from "../utils/calculateattributions";
import type { InContributionsDataLists } from "../utils/processcontributionsdata";
import { useState } from "react";
import Snack from "./Snack";
import Grid from "@mui/material/Grid";
import type { List } from "../utils/makelists";
import AttributionCard from "./AttributionCard";
import AttributionCardRegional from "./AttributionCardRegional";
import Typography from "@mui/material/Typography";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import ToggleButton from "@mui/material/ToggleButton";
import { constants } from "../utils/constants";
import NorthIcon from "@mui/icons-material/North";
import colors from "../utils/colors";
import AttributionCardExplanation from "./AttributionCardExplanation";
import Button from "@mui/material/Button";
import PublicOutlinedIcon from "@mui/icons-material/PublicOutlined";
import calculateRhpfData from "../utils/calculaterhpfdata";

type AttributionCardsContainerProps = {
	attributions: Attributions;
	lists: List;
	donor: number;
	funds: number[];
	allFunds: number[];
	setFunds: React.Dispatch<React.SetStateAction<number[]>>;
	inContributionsDataLists: InContributionsDataLists;
	year: number;
};

type SortOrder = "asc" | "desc";

type SortBy = (typeof sortByOptions)[number];

const { sortByOptions } = constants;

function AttributionCardsContainer({
	attributions,
	lists,
	donor,
	funds,
	allFunds,
	setFunds,
	inContributionsDataLists,
	year,
}: AttributionCardsContainerProps) {
	const [openSnack, setOpenSnack] = useState<boolean>(false);
	const [openExplanation, setOpenExplanation] = useState<boolean>(false);
	const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
	const [sortBy, setSortBy] = useState<SortBy>("attribution");

	const keyGetters: Record<SortBy, (d: number) => number | string> = {
		attribution: d => attributions[d].percentage,
		total: d => attributions[d].total,
		donation: d => attributions[d].donor,
		alphabetical: d => lists.fundNames[d],
	};

	const getKey = keyGetters[sortBy] ?? ((d: number) => d.toString());
	const direction = sortOrder === "asc" ? 1 : -1;

	const sortedFunds = allFunds.toSorted((a, b) => {
		const keyA = getKey(a);
		const keyB = getKey(b);

		const comparison =
			typeof keyA === "string" && typeof keyB === "string"
				? keyA.localeCompare(keyB)
				: (keyA as number) - (keyB as number);

		return comparison * direction;
	});

	const regularFunds = sortedFunds.filter(id =>
		inContributionsDataLists.regularFundsPerYear[year]?.has(id),
	);
	const regionalFunds = sortedFunds.filter(id =>
		inContributionsDataLists.regionalFundsPerYear[year]?.has(id),
	);
	const hasRegionalSelected =
		regionalFunds.length > 0 &&
		regionalFunds.some(rf => funds.includes(rf));

	const regionalFundsData =
		regionalFunds.length > 0
			? calculateRhpfData({ attributions, lists, regionalFunds })
			: null;

	function handleClick(thisFund: number) {
		if (funds.length === 1 && funds.includes(thisFund)) {
			setOpenSnack(true);
			return;
		}
		setFunds(
			funds.includes(thisFund)
				? funds.filter(e => thisFund !== e)
				: [...funds, thisFund],
		);
	}

	function handleClickKeepOnly(thisFund: number) {
		if (funds.length === 1 && funds.includes(thisFund)) {
			setFunds(allFunds);
		} else {
			setFunds([thisFund]);
		}
	}

	function handleChangeSortBy(
		_event: React.MouseEvent<HTMLElement, MouseEvent>,
		value: typeof sortBy,
	) {
		if (value === null) {
			setSortOrder(sortOrder === "asc" ? "desc" : "asc");
		} else {
			setSortOrder(value === "alphabetical" ? "asc" : "desc");
			setSortBy(value);
		}
	}

	function handleSelectAll() {
		setFunds(allFunds);
	}

	return (
		<Box
			sx={{
				width: "100%",
				display: "flex",
				justifyContent: "center",
				alignItems: "center",
				marginTop: "3em",
				flexDirection: "column",
			}}
		>
			<Snack
				openSnack={openSnack}
				setOpenSnack={setOpenSnack}
				message={`At least one fund must be selected`}
			/>
			<AttributionCardExplanation
				open={openExplanation}
				onClose={() => setOpenExplanation(false)}
			/>
			<Box
				sx={{
					width: "100%",
					display: "flex",
					justifyContent: "flex-start",
					flexDirection: "column",
				}}
			>
				<Box
					sx={{
						width: "100%",
						display: "flex",
						alignItems: "center",
						flexDirection: "row",
					}}
				>
					<Typography
						variant="h6"
						sx={{ fontWeight: 400, color: "#333" }}
					>
						Attribution per fund
					</Typography>
					<Typography
						component="button"
						type="button"
						aria-haspopup="dialog"
						aria-expanded={openExplanation}
						onClick={() => setOpenExplanation(true)}
						sx={{
							fontWeight: 400,
							fontSize: "0.85em",
							color: `color-mix(in srgb, ${colors.donorColor} 85%, black)`,
							marginLeft: "1em",
							padding: "0.2em 0.5em",
							borderRadius: "4px",
							border: `1px solid color-mix(in srgb, ${colors.donorColor} 50%, white)`,
							background: `color-mix(in srgb, ${colors.donorColor} 3%, white)`,
							cursor: "pointer",
							"&:hover": {
								background: `color-mix(in srgb, ${colors.donorColor} 8%, white)`,
							},
						}}
					>
						click for explanation
					</Typography>
				</Box>
				<Box
					sx={{
						width: "100%",
						display: "flex",
						justifyContent: "flex-start",
						alignItems: "center",
						flexDirection: "row",
						marginBottom: "2em",
						marginTop: "0.5em",
					}}
				>
					<Typography
						variant="body1"
						sx={{ fontWeight: 400, color: "#333" }}
					>
						Sort by:
					</Typography>
					<ToggleButtonGroup
						value={sortBy}
						exclusive
						sx={{ marginLeft: "1em" }}
						onChange={handleChangeSortBy}
					>
						{sortByOptions.map(option => (
							<ToggleButton
								value={option}
								key={option}
								sx={{
									padding: "6px 11px",
								}}
							>
								{
									<span
										style={{
											paddingLeft: "24px",
											paddingRight: "6px",
										}}
									>
										{option}
									</span>
								}
								{
									<NorthIcon
										sx={{
											fontSize: "16px",
											transform:
												sortOrder === "desc"
													? "rotate(180deg)"
													: "none",
											transition:
												"transform 0.2s ease-in-out",
											opacity: option === sortBy ? 1 : 0,
										}}
									/>
								}
							</ToggleButton>
						))}
					</ToggleButtonGroup>
					<Box
						sx={{
							paddingLeft: "2em",
						}}
					>
						<Button
							variant="outlined"
							color="inherit"
							onClick={handleSelectAll}
							disabled={funds.length === allFunds.length}
						>
							Select All
						</Button>
					</Box>
				</Box>
			</Box>
			<Grid
				container
				spacing={2}
				sx={{
					width: "100%",
				}}
			>
				{regularFunds.map(fund => {
					return (
						<Grid
							size={2.4}
							key={fund}
						>
							<AttributionCard
								donorValue={attributions[fund].donor}
								totalValue={attributions[fund].total}
								percentage={attributions[fund].percentage}
								fund={fund}
								fundName={lists.fundNames[fund]}
								donorName={lists.donorGMSNames[donor]}
								funds={funds}
								handleClick={handleClick}
								handleClickKeepOnly={handleClickKeepOnly}
								isTheOnlyCard={allFunds.length === 1}
							/>
						</Grid>
					);
				})}
			</Grid>
			{regionalFunds.length > 0 && (
				<Box
					sx={{
						width: "100%",
						mt: 6,
						border: "1px solid",
						borderTop: `4px solid ${colors.unColor}`,
						borderColor: hasRegionalSelected
							? `color-mix(in srgb, ${colors.unColor} 30%, white)`
							: "#eee",
						borderRadius: "10px",
						background: hasRegionalSelected
							? `linear-gradient(180deg, color-mix(in srgb, ${colors.unColor} 7%, white) 0%, color-mix(in srgb, ${colors.unColor} 2%, white) 100%)`
							: "#fcfcfc",
						overflow: "hidden",
					}}
				>
					<Box
						sx={{
							display: "flex",
							alignItems: "center",
							gap: "0.75em",
							px: 2,
							py: 1.25,
							borderBottom: `1px solid color-mix(in srgb, ${colors.unColor} 18%, white)`,
							opacity: !hasRegionalSelected ? 0.3 : 1,
							filter: !hasRegionalSelected
								? "grayscale(100%)"
								: "none",
						}}
					>
						<Box
							sx={{
								width: 36,
								height: 36,
								display: "grid",
								placeItems: "center",
								borderRadius: "50%",
								color: colors.unColorChip,
								background: `color-mix(in srgb, ${colors.unColor} 12%, white)`,
							}}
						>
							<PublicOutlinedIcon fontSize="small" />
						</Box>
						<Box>
							<Typography
								variant="h6"
								sx={{
									fontWeight: 600,
									lineHeight: 1.2,
									color: colors.unColorDarker,
								}}
							>
								Regional funds
							</Typography>
							<Typography
								variant="body2"
								sx={{
									color: "rgba(68, 68, 68, 0.78)",
									mt: 0.5,
								}}
							>
								<strong>Attention:</strong>: The RHPF
								{regionalFunds.length > 1 ? "s" : ""} card
								{regionalFunds.length > 1 ? "s" : ""} below show
								values <strong>not yet transferred</strong> to
								their country envelopes. For a detailed
								breakdown including total values, please click
								on{" "}
								<span
									style={{
										border: "1px solid #ddd",
										padding: "2px 4px",
										borderRadius: "6px",
									}}
								>
									REGIONAL FUND
								</span>{" "}
								at the top.
							</Typography>
						</Box>
					</Box>
					<Grid
						container
						spacing={2}
						sx={{ width: "100%", m: 0, p: 2 }}
					>
						{regionalFundsData &&
							regionalFunds.map(fund => {
								const regionalFundDatum =
									regionalFundsData.get(fund);
								return (
									<Grid
										size={3}
										key={fund}
									>
										<AttributionCardRegional
											donorValue={
												attributions[fund].donor
											}
											totalValue={
												attributions[fund].total
											}
											percentage={
												attributions[fund].percentage
											}
											fund={fund}
											fundName={lists.fundNames[fund]}
											donorName={
												lists.donorGMSNames[donor]
											}
											funds={funds}
											handleClick={handleClick}
											handleClickKeepOnly={
												handleClickKeepOnly
											}
											isTheOnlyCard={
												allFunds.length === 1
											}
											regionalFundDatum={
												regionalFundDatum
											}
											lists={lists}
										/>
									</Grid>
								);
							})}
					</Grid>
				</Box>
			)}
		</Box>
	);
}

export default AttributionCardsContainer;
