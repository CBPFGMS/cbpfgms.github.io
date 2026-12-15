export const constants = {
	rootElementId: "ID-HERE",
	buildVersion: "v1.0",
	currentYear: new Date().getFullYear(),
	pageName: "PAGE-NAME-HERE",
	localStorageTime: 60 * 60 * 1000, //1 hour
	consoleStyle: "background-color: #0d6cb6; color: white; padding: 2px;",
	isProdSite: window.location.hostname === "PROD-SITE-HERE",
	charts: [
		"genderAndAge",
		"organizations",
		"sectors",
		"partners",
		"regions",
		"locations",
	],
	minWidth: 1024,
} as const;
