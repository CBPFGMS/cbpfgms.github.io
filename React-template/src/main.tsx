import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/index.css";
import App from "./App.tsx";
import UnsupportedScreen from "./components/UnsupportedScreen.tsx";
import { constants } from "./utils/constants.ts";

const { rootElementId, minWidth } = constants;

const rootElement = document.getElementById(rootElementId)!;

const isWideEnough = window.matchMedia(`(min-width: ${minWidth}px)`).matches;

createRoot(rootElement).render(
	<StrictMode>
		{isWideEnough ? <App /* props */ /> : <UnsupportedScreen />}
	</StrictMode>,
);
