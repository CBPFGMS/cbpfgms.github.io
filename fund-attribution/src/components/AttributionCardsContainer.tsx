import Box from "@mui/material/Box";
import type { Attributions } from "../utils/calculateattributions";
import { useState } from "react";
import Snack from "./Snack";
import Grid from "@mui/material/Grid";
import type { List } from "../utils/makelists";
import AttributionCard from "./AttributionCard";
import Typography from "@mui/material/Typography";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import ToggleButton from "@mui/material/ToggleButton";
import { constants } from "../utils/constants";
import NorthIcon from "@mui/icons-material/North";
import IconsLegend from "./IconsLegend";
import getFlagSrc from "../utils/flagsrc";
import colors from "../utils/colors";
import AttributionCardExplanation from "./AttributionCardExplanation";
import Button from "@mui/material/Button";

type AttributionCardsContainerProps = {
	attributions: Attributions;
	lists: List;
	fund: number;
	donors: number[];
	allDonors: number[];
	setDonors: React.Dispatch<React.SetStateAction<number[]>>;
};

type SortOrder = "asc" | "desc";

type SortBy = (typeof sortByOptions)[number];

const { sortByOptions } = constants;

function AttributionCardsContainer({
	attributions,
	lists,
	fund,
	donors,
	allDonors,
	setDonors,
}: AttributionCardsContainerProps) {
	const [openSnack, setOpenSnack] = useState<boolean>(false);
	const [openExplanation, setOpenExplanation] = useState<boolean>(false);
	const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
	const [sortBy, setSortBy] = useState<SortBy>("attribution");

	const keyGetters: Record<SortBy, (d: number) => number | string> = {
		attribution: d => attributions[d].percentage,
		total: d => attributions[d].total,
		donation: d => attributions[d].fund,
		alphabetical: d => lists.fundNames[d],
	};

	const getKey = keyGetters[sortBy] ?? ((d: number) => d.toString());
	const direction = sortOrder === "asc" ? 1 : -1;

	const sortedDonors = allDonors.toSorted((a, b) => {
		const keyA = getKey(a);
		const keyB = getKey(b);

		const comparison =
			typeof keyA === "string" && typeof keyB === "string"
				? keyA.localeCompare(keyB)
				: (keyA as number) - (keyB as number);

		return comparison * direction;
	});

	function handleClick(thisDonor: number) {
		if (donors.length === 1 && donors.includes(thisDonor)) {
			setOpenSnack(true);
			return;
		}
		setDonors(
			donors.includes(thisDonor)
				? donors.filter(e => thisDonor !== e)
				: [...donors, thisDonor],
		);
	}

	function handleClickKeepOnly(thisDonor: number) {
		if (donors.length === 1 && donors.includes(thisDonor)) {
			setDonors(allDonors);
		} else {
			setDonors([thisDonor]);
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
		setDonors(allDonors);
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
						mb: 1,
					}}
				>
					<Typography
						variant="h6"
						sx={{ fontWeight: 400, color: "#333" }}
					>
						Attribution per donor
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
							color: `color-mix(in srgb, ${colors.fundColor} 85%, black)`,
							marginLeft: "1em",
							padding: "0.2em 0.5em",
							borderRadius: "4px",
							border: `1px solid color-mix(in srgb, ${colors.fundColor} 50%, white)`,
							background: `color-mix(in srgb, ${colors.fundColor} 3%, white)`,
							cursor: "pointer",
							"&:hover": {
								background: `color-mix(in srgb, ${colors.fundColor} 8%, white)`,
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
							onClick={handleSelectAll}
							disabled={donors.length === allDonors.length}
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
				{sortedDonors.map(donor => {
					const { flagSrc } = getFlagSrc({
						donor,
						lists,
					});

					return (
						<Grid
							size={2.4}
							key={donor}
						>
							<AttributionCard
								donorValue={attributions[donor].fund}
								totalValue={attributions[donor].total}
								percentage={attributions[donor].percentage}
								donor={donor}
								fundName={lists.fundNames[fund]}
								donorName={lists.donorGMSNames[donor]}
								donors={donors}
								handleClick={handleClick}
								handleClickKeepOnly={handleClickKeepOnly}
								isTheOnlyCard={allDonors.length === 1}
								flagSrc={flagSrc}
							/>
						</Grid>
					);
				})}
			</Grid>
			<IconsLegend fundName={lists.fundNames[fund]} />
		</Box>
	);
}

export default AttributionCardsContainer;
