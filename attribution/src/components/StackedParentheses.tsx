import { Box } from "@mui/material";

interface ParenProps {
	side: "left" | "right";
}

function Paren({ side }: ParenProps) {
	return (
		<Box
			aria-hidden
			sx={{
				alignSelf: "stretch",
				width: "0.35em",
				...(side === "left"
					? {
							borderLeft: "0.12em solid",
							borderRadius: "100% 0 0 100% / 50%",
						}
					: {
							borderRight: "0.12em solid",
							borderRadius: "0 100% 100% 0 / 50%",
						}),
			}}
		/>
	);
}

export interface StackedParensProps {
	total: string;
	retained: string;
}

export function StackedParens({ total, retained }: StackedParensProps) {
	return (
		<Box
			sx={{
				display: "inline-flex",
				alignItems: "center",
				verticalAlign: "middle",
			}}
		>
			<Paren side="left" />
			<Box
				sx={{
					display: "flex",
					flexDirection: "column",
					alignItems: "flex-end",
					fontSize: "0.75em",
					lineHeight: 1.1,
					px: "0.2em",
				}}
			>
				<span>
					Total: <strong>${total}</strong>
				</span>
				<span>
					Retained: <strong>${retained}</strong>
				</span>
			</Box>
			<Paren side="right" />
		</Box>
	);
}

// // Usage
// export function Example() {
// 	return (
// 		<Typography variant="h5">
// 			Total{" "}
// 			<StackedParens
// 				total="$100"
// 				retained="per month"
// 			/>
// 		</Typography>
// 	);
// }
