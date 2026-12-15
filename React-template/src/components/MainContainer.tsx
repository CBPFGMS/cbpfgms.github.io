import { useMemo, useState } from "react";
import Container from "@mui/material/Container";
import { useAppData } from "../hooks/useappdata";
import { constants } from "../utils/constants";
import { Tooltip } from "react-tooltip";

export type Charts = (typeof constants.charts)[number];

type MainContainerProps = {
	//props
};

function MainContainer({ props }: MainContainerProps) {
	const {
		//data
	} = useAppData();

	return (
		<Container
			disableGutters={true}
			maxWidth={false}
			style={{
				paddingLeft: "12px",
				paddingRight: "12px",
			}}
		>
			<Tooltip
				id="tooltip"
				style={{ zIndex: 9999, maxWidth: "400px", textAlign: "center" }}
			/>
		</Container>
	);
}

export default MainContainer;
