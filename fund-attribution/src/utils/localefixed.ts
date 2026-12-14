function toLocaleFixed(
	value: number,
	minFractionDigits: number,
	maximumFractionDigits: number,
) {
	return value.toLocaleString(undefined, {
		minimumFractionDigits: minFractionDigits,
		maximumFractionDigits: maximumFractionDigits,
	});
}

function toLocaleFixedPercentage(
	value: number,
	minFractionDigits: number,
	maximumFractionDigits: number,
) {
	return value > 0.999
		? ">99.9"
		: value < 0.001
			? "<0.1"
			: toLocaleFixed(
					value * 100,
					minFractionDigits,
					maximumFractionDigits,
				);
}

export default toLocaleFixed;
export { toLocaleFixedPercentage };
