import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { List } from "../utils/makelists";
import FundMap from "./Map";

type FundHeaderProps = {
	fund: number;
	lists: List;
};

function FundHeader({ fund, lists }: FundHeaderProps) {
	return (
		<Box
			sx={{
				width: "100%",
				display: "grid",
				gridTemplateColumns: "minmax(0, 1fr) fit-content(80%) minmax(0, 1fr)",
				alignItems: "center",
				marginTop: "4em",
				gap: 3,
			}}
		>
			<Box
				sx={{
					gridColumn: 1,
					gridRow: 1,
					justifySelf: "end",
					alignSelf: "center",
					width: "min(20vh, 100%)",
					marginTop: "-2em",
				}}
			>
				<FundMap
					iso2={lists.fundIsoCodes[fund]}
					name={lists.fundNames[fund]}
				/>
			</Box>
			<title>{`${lists.fundNames[fund]} attribution overview`}</title>
			<Box
				sx={{
					display: "flex",
					justifyContent: "center",
					flexDirection: "column",
					alignItems: "center",
					gridColumn: 2,
					gridRow: 1,
					justifySelf: "center",
					width: "100%",
					maxWidth: "100%",
					minWidth: 0,
				}}
			>
				<Typography
					sx={{
						fontSize: "3.5em",
						fontWeight: 300,
						textTransform: "uppercase",
						fontFamily: "Helvetica",
						lineHeight: 1.2,
						marginTop: "0.4em",
						textAlign: "center",
					}}
				>
					{lists.fundNames[fund]}
				</Typography>
				<Typography
					sx={{
						fontSize: "1em",
						fontWeight: 300,
						textTransform: "uppercase",
						fontFamily: "Helvetica",
						color: "#212529bf",
					}}
				>
					Attribution overview
				</Typography>
			</Box>
		</Box>
	);
}

export default FundHeader;
