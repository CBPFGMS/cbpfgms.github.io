import { useEffect, useState } from "react";
import {
	CONTRIBUTION_YEARS,
	fetchContributionsForYears,
} from "./utils/fetchContributions";
import type { ContributionData } from "./utils/types";

export default function App() {
	const [contributions, setContributions] = useState<ContributionData[] | null>(
		null,
	);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		const controller = new AbortController();

		fetchContributionsForYears(CONTRIBUTION_YEARS, controller.signal)
			.then(setContributions)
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
		<main>
			<h1>Donor contributions</h1>
			{error ? (
				<p role="alert">{error}</p>
			) : contributions ? (
				<ul>
					{contributions.map((data) => (
						<li key={data.meta.fiscalYear}>
							Year {data.meta.fiscalYear}: loaded {data.pooledFunds.length} pooled
							funds
						</li>
					))}
				</ul>
			) : (
				<p role="status">Fetching contributions for 2024, 2025, and 2026…</p>
			)}
		</main>
	);
}
