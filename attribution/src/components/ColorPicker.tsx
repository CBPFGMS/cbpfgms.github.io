//IMPORTANT
//4 files to change for prod:
//1. this one
//2. colors.ts
//3. index.html
//4. main.tsx

import { useEffect, useRef, useState } from "react";
import colors, { donorColorStorageKey } from "../utils/colors.ts";

function ColorPicker() {
	const [color, setColor] = useState(colors.donorColor);
	const inputRef = useRef<HTMLInputElement>(null);

	useEffect(() => {
		const input = inputRef.current;
		if (!input) return;

		// Native "change" fires when the picker is closed/committed,
		// not on every keystroke or drag like React's onChange does.
		function commit() {
			window.localStorage.setItem(donorColorStorageKey, input!.value);
			document.documentElement.style.setProperty(
				"--donor-color",
				input!.value,
			);
			window.location.reload();
		}

		input.addEventListener("change", commit);
		return () => input.removeEventListener("change", commit);
	}, []);

	return (
		<label>
			Donor color{" "}
			<input
				ref={inputRef}
				type="color"
				value={color}
				onChange={e => setColor(e.currentTarget.value)} // live preview only
			/>
		</label>
	);
}

export default ColorPicker;
