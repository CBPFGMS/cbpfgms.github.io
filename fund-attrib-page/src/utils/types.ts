import { z } from "zod";

export const contributionResponseSchema = z.object({
	meta: z.object({
		fiscalYear: z.number(),
	}),
	pooledFunds: z.array(
		z.object({
			pooledFundId: z.number(),
			pooledFundName: z.string(),
		}),
	),
});

export type ContributionData = z.infer<typeof contributionResponseSchema>;
