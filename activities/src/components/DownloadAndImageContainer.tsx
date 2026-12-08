import { useRef, type RefObject } from "react";
import ImageIcon from "./ImageIcon";
import Box from "@mui/material/Box";

type DownloadAndImageContainerProps = {
	refElement: RefObject<HTMLDivElement | null>;
	fileName: string;
};

function DownloadAndImageContainer({
	refElement,
	fileName,
}: DownloadAndImageContainerProps) {
	const iconsRef = useRef<HTMLDivElement>(null);

	return (
		<Box
			style={{
				position: "absolute",
				top: "0",
				right: "0",
				cursor: "pointer",
				zIndex: 1000,
				display: "flex",
				flexDirection: "column",
				alignItems: "center",
			}}
			sx={{
				p: { xs: 2.5, md: 3 },
			}}
			ref={iconsRef}
		>
			<ImageIcon
				refElement={refElement}
				iconsRef={iconsRef}
				fileName={fileName}
			/>
		</Box>
	);
}

export default DownloadAndImageContainer;
