export type LineClass = "boundary" | "dashed";

export interface MapData {
	viewBox: string;
	country: string;
	/** SVG path data per line style; an empty string means none */
	lines: Record<LineClass, string>;
}
