import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/index.css";
import "./styles/d3chartstyles.css";
import "./styles/d3chartstylespbialp.css";
import App from "./App.tsx";
import { constants } from "./utils/constants.ts";
import UnsupportedScreen from "./components/UnsupportedScreen";

const rootElement = document.getElementById(constants.rootElementId);

const isWideEnough =
	typeof window !== "undefined"
		? window.matchMedia(`(min-width: ${constants.minWidth}px)`).matches
		: true;

createRoot(rootElement!).render(
	<StrictMode>{isWideEnough ? <App /> : <UnsupportedScreen />}</StrictMode>,
);
