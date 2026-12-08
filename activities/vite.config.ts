import { defineConfig } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";

// https://vite.dev/config/
export default defineConfig({
	plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
	build: {
		rollupOptions: {
			output: {
				entryFileNames: "activities-fasttrack.js",
				assetFileNames: assetInfo => {
					if (assetInfo.name?.endsWith(".css")) {
						return "activities-fasttrack.css";
					}
					return "[name][extname]"; // No hash, keeps original name
				},
			},
		},
	},
});
