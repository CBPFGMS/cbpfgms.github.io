import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import * as path from "node:path";
import { pipeline } from "node:stream/promises";
import { DIRECTORY_PATH } from "./savedata.ts";
import { fileName } from "./main.ts";

const server = createServer(async (req, res) => {
	if (req.method !== "GET" || req.url !== `/${fileName}`) {
		res.writeHead(404).end("Not found");
		return;
	}

	const filePath = path.join(DIRECTORY_PATH, `${fileName}.gz`);

	try {
		const { size } = await stat(filePath);

		res.writeHead(200, {
			"Content-Type": "application/json; charset=utf-8",
			"Content-Encoding": "gzip",
			"Content-Length": size,
		});

		await pipeline(createReadStream(filePath), res);
	} catch (error) {
		console.error("Error serving file:", error);
		if (!res.headersSent) res.writeHead(500).end("Server error");
	}
});

server.listen(3000);
