import {
	contributionResponseSchema,
	type ContributionData,
} from "./types";

const API_URL =
	"https://pfbi-eastus2-api-site.azurewebsites.net/donor_attribution/api/public/contributions";

export const CONTRIBUTION_YEARS = [2024, 2025, 2026] as const;

export async function fetchContributionsForYear(
	year: number,
	signal?: AbortSignal,
): Promise<ContributionData> {
	const url = new URL(API_URL);
	url.searchParams.set("year", String(year));

	const response = await fetch(url, { signal });
	if (!response.ok) {
		throw new Error(
			`Failed to fetch contributions for ${year}: ${response.status} ${response.statusText}`,
		);
	}

	return contributionResponseSchema.parse(await response.json());
}

export async function fetchContributionsForYears(
	years: readonly number[],
	signal?: AbortSignal,
): Promise<ContributionData[]> {
	const results: ContributionData[] = [];

	for (const year of years) {
		results.push(await fetchContributionsForYear(year, signal));
	}

	return results;
}
