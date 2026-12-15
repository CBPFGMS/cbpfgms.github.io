import fetchFileDB from "./fetchfiledb";
import trackProgress from "./trackprogress";
import progressStore from "./progressstore";
import type {} from //schema types
"./schemas";
import {} from //schema validators
"./schemas";
import processRawData from "./processrawdata"; //types from processRawData
import { constants } from "./constants";
import warnInvalidSchema from "./warninvalid";

export type AppData = {
	//types here
};

type StaticDataArgs = [
	//data types here
];

type DynamicDataArgs = [
	//data types here
];

type SettledFetches<T extends readonly Promise<unknown>[]> = {
	values: { -readonly [K in keyof T]: Awaited<T[K]> };
	errors: unknown[];
};

async function settleFetches<T extends readonly Promise<unknown>[]>(
	promises: T,
): Promise<SettledFetches<T>> {
	const results = await Promise.allSettled(promises);
	const errors: unknown[] = [];
	const values = results.map(result => {
		if (result.status === "rejected") {
			errors.push(result.reason);
			return undefined;
		}
		return result.value;
	}) as SettledFetches<T>["values"];

	return { values, errors };
}

const { currentYear } = constants;


export async function fetchAppData(
	//parameters
): Promise<AppData> {
	
	const dynamicPromisesUrls = [
		//if any dynamic promise
	];

	const dynamicFetchPromises = dynamicPromisesUrls.map((url, index) =>
		trackProgress(
			fetchFileDB</* type */>(
				`NAME-HERE`,
				url,
				"JSON-OR-CSV",
			),
			progressStore.increment,
		),
	);

	const staticFetchPromises = [
		trackProgress(
			fetchFileDB</* type */>(
				`NAME-HERE`,
				url,
				"JSON-OR-CSV",
			),
			progressStore.increment,
		),
		//etc...
	] as const;

	progressStore.reset(
		staticFetchPromises.length + dynamicFetchPromises.length,
	);

	return Promise.all([
		settleFetches(staticFetchPromises),
		settleFetches(dynamicFetchPromises),
	]).then(([staticResults, dynamicResults]) => {
		const errors = [...staticResults.errors, ...dynamicResults.errors];
		if (errors.length) {
			throw new AggregateError(
				errors,
				"One or more data sources could not be loaded.",
			);
		}
		return receiveData(staticResults.values, dynamicResults.values);
	});

	function receiveData(
		[
			//data parameters results
		]: StaticDataArgs,
		dynamicParameterResults: DynamicDataArgs[],
	): AppData {
		const lists = makeLists({
			//arguments here
		});


		const {
			//results
		} = processRawData({
			//arguments
			lists,
		});

		return {
			//returned values
			lists,
		};
	}
}
