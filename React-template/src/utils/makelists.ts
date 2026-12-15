import {} from //types and schemas validators
"./schemas";
import warnInvalidSchema from "./warninvalid";

type MakeListParams = {
	//parameters
};

export type ListObj = {
	[key: number]: string;
};

type NullableListObj = {
	[key: number]: string | null;
};

export type List = {
	//names and types
};

function makeLists(
	{
		//parameters
	}: MakeListParams,
): List {
	const lists: List = {};

	file1.forEach(d => {
		const parsedFile1 = file1ObjectSchema.safeParse(d);
		if (parsedFile1.success) {
			//populate here
		} else {
			warnInvalidSchema(
				"PooledFundsMaster",
				d,
				parsedFile1.error.message,
			);
		}
	});

	return lists;
}

export default makeLists;
