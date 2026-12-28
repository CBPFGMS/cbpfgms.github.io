import type { ApiConfig } from "./apislist.ts";
import type { ApiNames } from "./apislist.ts";
import { csvParse, autoType } from "d3-dsv";
import { config } from "./config.ts";

export class ApiFetchError extends Error {
	constructor(
		public readonly apiName: ApiNames,
		public readonly url: string,
		message: string,
		options?: ErrorOptions,
	) {
		super(message, options);
		this.name = "ApiFetchError";
	}
}

export async function fetchData<T>(
	apiName: ApiNames,
	api: ApiConfig,
): Promise<T> {
	const { url, extension } = api;
	try {
		const response = await fetch(url, {
			headers: {
				Authorization: `Bearer ${config.apiKey}`,
			},
		});
		if (!response.ok) {
			throw new ApiFetchError(
				apiName,
				url,
				`HTTP error ${response.status}${response.statusText ? ` ${response.statusText}` : ""}`,
			);
		}

		if (extension === "csv") {
			const text = await response.text();
			return csvParse(text, autoType) as unknown as T;
		} else {
			return (await response.json()) as T;
		}
	} catch (error) {
		if (error instanceof ApiFetchError) throw error;

		if (error instanceof Error) {
			throw new ApiFetchError(apiName, url, error.message, {
				cause: error,
			});
		}

		throw new ApiFetchError(apiName, url, String(error), {
			cause: error,
		});
	}
}
