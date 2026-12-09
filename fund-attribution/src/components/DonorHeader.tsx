import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { List } from "../utils/makelists";
import FundMap from "./Map";

type DonorHeaderProps = {
	fund: number;
	lists: List;
};

function DonorHeader({ fund, lists }: DonorHeaderProps) {
	return (
		<Box
			sx={{
				width: "100%",
				display: "grid",
				gridTemplateColumns: "minmax(0, 1fr) auto minmax(0, 1fr)",
				alignItems: "center",
				marginTop: "5em",
				position: "relative",
				gap: 3,
			}}
		>
			<Box
				sx={{
					gridColumn: 1,
					gridRow: 1,
					justifySelf: "end",
					alignSelf: "center",
					width: "15vw",
					height: 0,
					position: "relative",
					marginTop: "-2.5em",
				}}
			>
				<Box
					sx={{
						position: "absolute",
						top: "50%",
						left: 0,
						width: "100%",
						transform: "translateY(-50%)",
					}}
				>
					<FundMap
						iso2={lists.fundIsoCodes[fund]}
						name={lists.fundNames[fund]}
					/>
				</Box>
			</Box>
			<title>{`${lists.fundNames[fund]} attribution overview`}</title>
			<Box
				sx={{
					display: "flex",
					justifyContent: "center",
					flexDirection: "column",
					alignItems: "center",
					gridColumn: 2,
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

export default DonorHeader;
