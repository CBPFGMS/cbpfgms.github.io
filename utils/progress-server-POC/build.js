/* global process */
import { build } from "esbuild";

build({
	entryPoints: {
		main: "src/main.ts",
		server: "src/server.ts",
	},
	bundle: true,
	platform: "node", // For Node.js
	outdir: "dist",
	sourcemap: true, // Optional: generates source maps
	minify: true, // Optional: minifies the output
	format: "esm",
}).catch(() => process.exit(1));
