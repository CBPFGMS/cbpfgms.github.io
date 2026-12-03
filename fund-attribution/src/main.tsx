import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/index.css";
import "./styles/d3chartstyles.css";
import "./styles/d3chartstylespbialp.css";
import App from "./App.tsx";
import UnsupportedScreen from "./components/UnsupportedScreen.tsx";
import { constants } from "./utils/constants.ts";
import ColorPicker from "./components/ColorPicker.tsx";
import colors from "./utils/colors.ts";

const rootElement = document.getElementById("fundattributionroot")!;
const startYearString = rootElement.dataset.startyear;

document.documentElement.style.setProperty("--fund-color", colors.fundColor);

const colorPickerElement = document.getElementById("color-picker");
if (colorPickerElement) {
	createRoot(colorPickerElement).render(<ColorPicker />);
}

const isWideEnough = window.matchMedia(
	`(min-width: ${constants.minWidth}px)`,
).matches;

const startYear =
	!startYearString || !parseInt(startYearString)
		? null
		: parseInt(startYearString);

createRoot(rootElement).render(
	<StrictMode>
		{isWideEnough ? <App startYear={startYear} /> : <UnsupportedScreen />}
	</StrictMode>,
);
