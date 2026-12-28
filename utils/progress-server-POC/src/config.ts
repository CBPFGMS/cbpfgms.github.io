function requiredEnv(name: string): string {
	const value = process.env[name];

	if (!value) {
		throw new Error(`Required environment variable ${name} is missing`);
	}

	return value;
}

export const config = {
	apiKey: requiredEnv("API_KEY"),
};
