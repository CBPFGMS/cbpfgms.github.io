import { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Skeleton from "@mui/material/Skeleton";
import Typography from "@mui/material/Typography";
import { fetchFundMap } from "../utils/fetchFundMap";
import constants from "../utils/constants";
import type { FundMapData } from "../utils/types";

const { fundColor } = constants;

type FundMapProps = {
	iso2: string;
	name: string;
};

type FundMapResult =
	| { iso2: string; data: FundMapData }
	| { iso2: string; error: string };

export default function FundMap({ iso2, name }: FundMapProps) {
	const code = iso2.toUpperCase();
	const [result, setResult] = useState<FundMapResult | null>(null);

	useEffect(() => {
		let isMounted = true;

		fetchFundMap(code)
			.then(data => {
				if (isMounted) setResult({ iso2: code, data });
			})
			.catch((error: unknown) => {
				if (isMounted) {
					setResult({
						iso2: code,
						error:
							error instanceof Error
								? error.message
								: String(error),
					});
				}
			});

		return () => {
			isMounted = false;
		};
	}, [code]);

	if (!result || result.iso2 !== code) {
		return (
			<Skeleton
				variant="rounded"
				width={52}
				height={44}
				aria-hidden="true"
				sx={{ flexShrink: 0 }}
			/>
		);
	}

	if ("error" in result) {
		return (
			<Box
				component="span"
				role="img"
				aria-label={`Map unavailable for ${name}`}
				title={result.error}
				sx={{
					width: 52,
					height: 44,
					flexShrink: 0,
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					textAlign: "center",
					color: "text.secondary",
				}}
			>
				<Typography
					sx={{ fontSize: "0.55rem", lineHeight: 1.1 }}
				></Typography>
			</Box>
		);
	}

	const { viewBox, country, lines } = result.data;
	const lineColor = `color-mix(in srgb, ${fundColor} 90%, black)`;

	return (
		<Box
			component="svg"
			viewBox={viewBox}
			role="img"
			aria-label={`Map of ${name}`}
			sx={{
				display: "block",
				width: 52,
				height: 44,
				flexShrink: 0,
			}}
		>
			<path
				d={country}
				fill={`color-mix(in srgb, ${fundColor} 10%, white)`}
				stroke={`color-mix(in srgb, ${fundColor} 40%, white)`}
				strokeWidth={8}
				strokeLinejoin="round"
			/>
			{lines.boundary && (
				<path
					d={lines.boundary}
					fill="none"
					stroke={lineColor}
					strokeWidth={8}
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
			)}
			{lines.dashed && (
				<path
					d={lines.dashed}
					fill="none"
					stroke={lineColor}
					strokeWidth={8}
					strokeDasharray="5 5"
				/>
			)}
		</Box>
	);
}
