const donorColorStorageKey = "attribution-donor-color";
const storedDonorColor = window.localStorage.getItem(donorColorStorageKey);
const donorColor =
	storedDonorColor && /^#[\da-f]{6}$/i.test(storedDonorColor)
		? storedDonorColor
		: "#9063CD";

const colors = {
	unColor: "#418fde",
	unColorLighter: "#82b5e9",
	unColorDarker: "#144372",
	contrastColor: "#f79a3b",
	contrastColorLighter: "#f9c27b",
	contrastColorDarker: "#dc7309",
	doneGradientStart: "#1a5c96",
	doneGradientEnd: "#2e7bc4",
	activeGradientStart: "#e8732a",
	activeGradientEnd: "#f0914f",
	inactiveBackground: "#4a5f78",
	unColorChip: "#0c4783",
	unColorChipLighter: "#185fa5",
	donorColor, //IMPORTANT: change index.css as well, and fund's index.css
} as const;

export default colors;
export { donorColorStorageKey };
