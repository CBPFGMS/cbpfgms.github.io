import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import * as path from "node:path";
import { randomUUID } from "node:crypto";
import type { CompleteData } from "./main.ts";
import { promisify } from "node:util";
import { gzip } from "node:zlib";

export const DIRECTORY_PATH = path.resolve(import.meta.dirname, "..", "data");

const gzipAsync = promisify(gzip);

function replacer(
	this: Record<string, unknown>,
	key: string,
	value: unknown,
): unknown {
	// `this[key]` is the original value, before Date.toJSON() ran
	if (this[key] instanceof Date) return { __type: "Date", data: value };
	if (value instanceof Map) return { __type: "Map", data: [...value] };
	if (value instanceof Set) return { __type: "Set", data: [...value] };
	return value;
}

export async function saveFile(
	data: CompleteData,
	fileName: string,
): Promise<void> {
	if (path.basename(fileName) !== fileName || !fileName.endsWith(".json")) {
		throw new Error(`Invalid filename: ${fileName}`);
	}

	const filePath = path.join(DIRECTORY_PATH, `${fileName}.gz`);
	const tempPath = `${filePath}.${randomUUID()}.tmp`;

	await mkdir(DIRECTORY_PATH, { recursive: true });

	try {
		const compressed = await gzipAsync(JSON.stringify(data, replacer));
		await writeFile(tempPath, compressed);
		await rename(tempPath, filePath);
	} finally {
		await rm(tempPath, { force: true });
	}
}
