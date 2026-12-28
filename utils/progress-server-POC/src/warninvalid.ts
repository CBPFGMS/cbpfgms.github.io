function warnInvalidSchema(
	file: string,
	row: Record<string, unknown>,
	error: string,
): void {
	console.error(`Invalid ${file} data:`, error);
	console.error("Invalid row:", row);
}

function warnProjectNotFound(
	projectCode: string,
	row: Record<string, unknown>,
	error: string,
) {
	console.error(`Project code ${projectCode} not found:`, error);
	console.error("Invalid row:", row);
}

export { warnProjectNotFound };

export default warnInvalidSchema;
