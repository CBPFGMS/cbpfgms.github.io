import { useEffect, useState } from "react";
import {
	Alert,
	Box,
	Chip,
	CircularProgress,
	Container as MuiContainer,
	Link,
	Paper,
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TableHead,
	TableRow,
	Typography,
} from "@mui/material";
import { fetchContributionsForYears } from "../utils/fetchContributions";
import { fetchFundMaster } from "../utils/fetchFundMaster";
import { getPooledFundsByYear, type PooledFundRow } from "../utils/pooledFunds";
import FundMap from "./FundMap";
import constants from "../utils/constants";

const { CONTRIBUTION_YEARS, fundColor } = constants;

export default function Container() {
	const [pooledFunds, setPooledFunds] = useState<PooledFundRow[] | null>(
		null,
	);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		const controller = new AbortController();

		Promise.all([
			fetchContributionsForYears(CONTRIBUTION_YEARS, controller.signal),
			fetchFundMaster(controller.signal),
		])
			.then(([contributions, fundMaster]) => {
				setPooledFunds(getPooledFundsByYear(contributions, fundMaster));
			})
			.catch((requestError: unknown) => {
				if (!controller.signal.aborted) {
					setError(
						requestError instanceof Error
							? requestError.message
							: String(requestError),
					);
				}
			});

		return () => controller.abort();
	}, []);

	return (
		<Box sx={{ minHeight: "100vh", bgcolor: "#f6f7f9", mt: 5, mb: 5 }}>
			<MuiContainer
				component="header"
				maxWidth="lg"
				disableGutters
				sx={{
					bgcolor: fundColor,
					borderRadius: "1em",
					color: "#fff",
					py: { xs: 4, sm: 6 },
					px: { xs: 4, sm: 6 },
					width: "100%",
				}}
			>
				<Typography
					component="h1"
					variant="h3"
					sx={{
						fontSize: { xs: "2rem", sm: "2.75rem" },
						fontWeight: 700,
						letterSpacing: "-0.04em",
						mb: 2,
					}}
				>
					CBPF Funds Attributions
				</Typography>
				<Box
					sx={{
						display: "flex",
						alignItems: "center",
						flexWrap: "wrap",
						gap: 1,
					}}
				>
					<Typography
						variant="body1"
						sx={{ mr: 0.5 }}
					>
						Available years
					</Typography>
					{CONTRIBUTION_YEARS.map(year => (
						<Chip
							key={year}
							label={year}
							size="small"
							sx={{
								bgcolor: "rgba(255, 255, 255, 0.2)",
								color: "#fff",
								fontWeight: 700,
							}}
						/>
					))}
				</Box>
			</MuiContainer>

			<MuiContainer
				component="main"
				maxWidth="lg"
				disableGutters
				sx={{ py: { xs: 3, sm: 5 }, width: "100%" }}
			>
				{error ? (
					<Alert
						severity="error"
						role="alert"
					>
						{error}
					</Alert>
				) : pooledFunds === null ? (
					<Box
						role="status"
						sx={{
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							gap: 1.5,
							py: 8,
							color: "text.secondary",
						}}
					>
						<CircularProgress
							size={22}
							sx={{ color: fundColor }}
						/>
						<Typography>Loading pooled funds…</Typography>
					</Box>
				) : pooledFunds.length === 0 ? (
					<Alert severity="info">No pooled funds were found.</Alert>
				) : (
					<TableContainer
						component={Paper}
						elevation={0}
						sx={{
							width: "100%",
							border: "1px solid",
							borderColor: "divider",
							borderRadius: 3,
							overflow: "hidden",
						}}
					>
						<Table aria-label="Pooled funds and available attribution years">
							<TableHead>
								<TableRow
									sx={{
										"& th": {
											bgcolor: "#fff",
											color: "text.secondary",
											fontSize: "0.75rem",
											fontWeight: 700,
											letterSpacing: "0.06em",
											textTransform: "uppercase",
										},
									}}
								>
									<TableCell>Pooled fund</TableCell>
									<TableCell>Years with data</TableCell>
									<TableCell align="right">
										Attribution page
									</TableCell>
								</TableRow>
							</TableHead>
							<TableBody>
								{pooledFunds.map(fund => (
									<TableRow
										key={fund.pooledFundId}
										hover
										sx={{
											"&:last-child td": {
												borderBottom: 0,
											},
										}}
									>
										<TableCell>
											<Box
												sx={{
													display: "flex",
													alignItems: "center",
													gap: 1.5,
													minWidth: 0,
												}}
											>
												<FundMap
													iso2={fund.iso2Code}
													name={fund.pooledFundName}
												/>
												<Typography
													variant="body2"
													sx={{
														color: "text.primary",
														fontWeight: 600,
													}}
												>
													{fund.pooledFundName}
												</Typography>
											</Box>
										</TableCell>
										<TableCell>
											<Box
												sx={{
													display: "flex",
													flexWrap: "wrap",
													gap: 0.75,
												}}
											>
												{fund.years.map(year => (
													<Chip
														key={year}
														label={year}
														size="small"
														sx={{
															bgcolor: `${fundColor}1A`,
															color: fundColor,
															fontWeight: 700,
														}}
													/>
												))}
											</Box>
										</TableCell>
										<TableCell align="right">
											<Link
												href={`fundattribution.html?fund=${fund.pooledFundId}`}
												underline="hover"
												sx={{
													color: fundColor,
													fontWeight: 600,
												}}
											>
												View attribution
											</Link>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</TableContainer>
				)}
			</MuiContainer>
		</Box>
	);
}
