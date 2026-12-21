import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import colors from "../utils/colors";
import type { RhpfDatum } from "../utils/calculaterhpfdata";
import DialogContent from "@mui/material/DialogContent";

type RegionaFundFlowProps = {
	open: boolean;
	onClose: () => void;
	regionalFundDatum: RhpfDatum | undefined;
	percentage: number;
	truncatedPercentageForDisplay: number;
	fundName: string;
	donorName: string;
	lessThanMinimum: string;
};

function RegionaFundFlow({
	open,
	onClose,
	regionalFundDatum,
	donorName,
	fundName,
	lessThanMinimum,
	percentage,
	truncatedPercentageForDisplay,
}: RegionaFundFlowProps) {
	return (
		<Dialog
			open={open}
			onClose={onClose}
			fullWidth
			maxWidth="lg"
			aria-labelledby="regional-fund-flow"
			scroll="paper"
		>
			<DialogTitle
				id="regional-fund-flow"
				sx={{
					pr: 7,
					color: `color-mix(in srgb, ${colors.donorColor} 60%, black)`,
				}}
			>
				{fundName}
				<IconButton
					aria-label="Close diagram"
					onClick={onClose}
					sx={{
						position: "absolute",
						right: 8,
						top: 8,
					}}
				>
					<CloseIcon />
				</IconButton>
			</DialogTitle>
			<DialogContent></DialogContent>
		</Dialog>
	);
}

export default RegionaFundFlow;
