import { toPng } from "html-to-image";
import type { RefObject } from "react";

type Mode = "download" | "copy";

function generateImage(
	ref: RefObject<HTMLDivElement | null>,
	iconsRef: RefObject<HTMLDivElement | null>,
	mode: Mode,
	fileName: string,
): Promise<void> {
	const imageElement = ref.current;
	if (!imageElement) {
		return Promise.reject(new Error("No ref provided or ref is null"));
	}

	const elementsToHide = [
		...(iconsRef.current ? [iconsRef.current] : []),
		...imageElement.querySelectorAll<HTMLElement>(".leaflet-control"),
	].filter(element => !element.classList.contains("hiddenElement"));

	elementsToHide.forEach(element => element.classList.add("hiddenElement"));

	return toPng(imageElement, { backgroundColor: "white", pixelRatio: 2 })
		.then(dataUrl => {
			if (mode === "download") {
				const link = document.createElement("a");
				link.download = `${fileName}.png`;
				link.href = dataUrl;
				link.click();
				return;
			}

			return fetch(dataUrl)
				.then(response => response.blob())
				.then(blob => {
					const item = new ClipboardItem({ "image/png": blob });
					return navigator.clipboard.write([item]);
				});
		})
		.catch(error => {
			console.error("Error while processing image", error);
			throw error;
		})
		.finally(() => {
			elementsToHide.forEach(element =>
				element.classList.remove("hiddenElement"),
			);
		});
}

export default generateImage;
