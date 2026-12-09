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

export const fundMasterSchema = z.object({
	value: z.array(
		z.object({
			PFId: z.number(),
			PFName: z.string(),
			PFCountryCode: z.string(),
		}),
	),
});

export const fundMapSchema = z.object({
	viewBox: z.string(),
	country: z.string(),
	lines: z
		.object({
			boundary: z.string().optional(),
			dashed: z.string().optional(),
		})
		.default({}),
});

export type ContributionData = z.infer<typeof contributionResponseSchema>;

export type FundMasterData = z.infer<typeof fundMasterSchema>;

export type FundMapData = z.infer<typeof fundMapSchema>;
