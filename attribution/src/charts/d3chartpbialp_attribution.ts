import * as d3 from "d3";
import type { AllocationsLollipopObject } from "../utils/schemas";

type Draw = (rawData: AllocationsLollipopObject[]) => void;

type OrgTypes = (typeof partnerList)[number];

type AllOrgTypes = (typeof partnerList)[number] | "total";

type AllOrgNames = AllOrgTypes | "All Partners" | "National Partners";

type NetFunding = (typeof netFundingOptions)[number];

type ParallelDatum = {
	partner: OrgTypes;
	value: number;
	percentage: number;
	roundPercentage: number;
	total: number;
	standard: number;
	reserve: number;
	underApproval: number;
	uniqueKey?: string;
};

type AverageDatum = Omit<
	ParallelDatum,
	"standard" | "reserve" | "value" | "underApproval"
>;

type TooltipDatum = {
	partner: AllOrgNames;
	value: number;
	percentage: number;
	standard?: number;
	reserve?: number;
	underApproval?: number;
};

type Datum = {
	clicked: boolean;
	cbpf: string;
	total: number;
	standard: number;
	reserve: number;
	underApproval: number;
	parallelData: ParallelDatum[];
	yPos?: number;
} & {
	[key in OrgTypes]: number;
} & {
	[K in OrgTypes as `reserve-${K}`]: number;
} & {
	[K in OrgTypes as `standard-${K}`]: number;
} & {
	[K in OrgTypes as `underApproval-${K}`]: number;
};

type ChartState = {
	selectedPartner: AllOrgTypes;
	selectedCbpfs: string[];
	netFunding: NetFunding;
};

const partnerList = [
	"International NGO",
	"National NGO",
	"Red Cross/Crescent Movement",
	"UN Agency",
] as const;

const netFundingOptions = [1, 2] as const;

type Data = Datum[];

export function d3Chart(
	containerDivNode: HTMLDivElement,
	highlightColor: string,
): Draw {
	const containerDiv = d3.select(containerDivNode);

	const width = 1024,
		parallelPanelHeight = 400,
		padding = [4, 10, 28, 10],
		panelHorizontalPadding = 8,
		panelVerticalPadding = 52,
		lollipopGroupHeight = 21,
		stickHeight = 2,
		lollipopRadius = 5,
		fadeOpacity = 0.3,
		fadeOpacity2 = 0.4,
		parallelTickPadding = 26,
		xScaleLollipopMargin = 1.1,
		verticalLabelPadding = 4,
		percentNumberPadding = 8,
		circleRadius = 5,
		bottomButtonsGroupPadding = 32,
		showAverageGroupPadding = 70,
		selectedCbpfLabelPadding = 8,
		lollipopWidthFactor = 0.55,
		lollipopExtraPadding = 4,
		percentagePadding = 22,
		labelTextMaximumLength = 12,
		underApprovalColor = "#E56A54",
		paidSymbolSize = 16,
		partnerListWithTotal: AllOrgTypes[] = [...partnerList, "total"],
		formatSIaxes = d3.format("~s"),
		formatMoney0Decimals = d3.format(",.0f"),
		formatPercent = d3.format(".0%"),
		formatPercentOneDecimal = d3.format(".1%"),
		formatNumberSI = d3.format(".3s"),
		duration = 1000,
		shortDuration = 500,
		titlePadding = 36,
		chartState: ChartState = {
			selectedPartner: "total",
			selectedCbpfs: [],
			netFunding: 2,
		};

	let height = padding[0] + padding[2] + parallelPanelHeight;

	let showAverage = true;
	let lockedParallelCbpf: string | undefined;

	const buttonsDiv = containerDiv
		.append("div")
		.attr("class", "pbialpButtonsDiv");

	const svg = containerDiv
		.append("svg")
		.attr("viewBox", "0 0 " + width + " " + height)
		.style("background-color", "white");

	const selectionDescriptionDiv = containerDiv
		.append("div")
		.attr("class", "pbialpSelectionDescriptionDiv");

	const tooltip = containerDiv
		.append("div")
		.attr("id", "pbialptooltipdiv")
		.attr("role", "tooltip")
		.style("display", "none");

	const lollipopPanel = {
		main: svg
			.append("g")
			.attr("class", "pbialpLollipopPanel")
			.attr(
				"transform",
				"translate(" +
					padding[3] +
					"," +
					(padding[0] + 2 * panelHorizontalPadding) +
					")",
			),
		width:
			(width - padding[1] - padding[3] - panelVerticalPadding) *
			lollipopWidthFactor,
		padding: [56, 38, 4, 0],
		labelPadding: 6,
		height: 0,
	};

	const parallelPanel = {
		main: svg
			.append("g")
			.attr("class", "pbialpParallelPanel")
			.attr(
				"transform",
				"translate(" +
					(padding[3] + lollipopPanel.width + panelVerticalPadding) +
					"," +
					(padding[0] + 2 * panelHorizontalPadding) +
					")",
			),
		width:
			(width - padding[1] - padding[3] - panelVerticalPadding) *
			(1 - lollipopWidthFactor),
		height: parallelPanelHeight,
		padding: [56, 40, 44, 0],
		labelPadding: 6,
	};

	const defs = svg.append("defs");

	const filter = defs
		.append("filter")
		.attr("x", 0)
		.attr("y", 0)
		.attr("width", 1)
		.attr("height", 1)
		.attr("id", "backgroundFilter");

	filter.append("feFlood").attr("flood-color", "white");

	filter
		.append("feComposite")
		.attr("in", "SourceGraphic")
		.attr("operator", "over");

	const bottomButtonsGroup = svg
		.append("g")
		.attr("class", "pbialpBottomButtonsGroup");

	const lollipopPanelClip = lollipopPanel.main
		.append("clipPath")
		.attr("id", "pbialpLollipopPanelClip")
		.append("rect")
		.attr("width", lollipopPanel.width)
		.attr("transform", "translate(0," + -lollipopPanel.padding[0] + ")");

	const xScaleLollipop = d3.scaleLinear();

	const xScaleParallel = d3
		.scalePoint()
		.domain(partnerList)
		.range([
			parallelPanel.padding[3],
			parallelPanel.width - parallelPanel.padding[1],
		])
		.padding(0.5);

	const yScaleLollipop = d3.scalePoint().padding(0.5);

	const yScaleParallel = d3
		.scaleLinear()
		.range([
			parallelPanel.height - parallelPanel.padding[2],
			parallelPanel.padding[0],
		]);

	const xAxisLollipop = d3
		.axisTop(xScaleLollipop)
		.tickSizeOuter(0)
		.ticks(5)
		.tickFormat(function (d) {
			return "$" + formatSIaxes(d).replace("G", "B");
		});

	const xAxisParallel = d3
		.axisBottom(xScaleParallel)
		.tickSizeOuter(0)
		.tickSizeInner(
			-(
				parallelPanelHeight -
				parallelPanel.padding[0] -
				parallelPanel.padding[2]
			),
		)
		.tickPadding(parallelTickPadding);

	const yAxisLollipop = d3
		.axisLeft(yScaleLollipop)
		.tickSizeInner(2)
		.tickSizeOuter(0)
		.tickPadding(8);

	const lineGenerator = d3
		.line<AverageDatum>()
		.x(function (d) {
			return xScaleParallel(d.partner) || 0;
		})
		.y(function (d) {
			return yScaleParallel(d.percentage);
		});

	const lineGeneratorBase = d3
		.line<AverageDatum>()
		.x(function (d) {
			return xScaleParallel(d.partner) || 0;
		})
		.y(yScaleParallel(0));

	const groupXAxisLollipop = lollipopPanel.main
		.append("g")
		.attr("class", "pbialpgroupXAxisLollipop")
		.attr("clip-path", "url(#pbialpLollipopPanelClip)")
		.attr("transform", "translate(0," + lollipopPanel.padding[0] + ")");

	const groupXAxisParallel = parallelPanel.main
		.append("g")
		.attr("class", "pbialpgroupXAxisParallel")
		.attr(
			"transform",
			"translate(0," +
				(parallelPanel.height - parallelPanel.padding[2]) +
				")",
		);

	const parallelGuides = parallelPanel.main
		.append("g")
		.attr("class", "pbialpParallelGuides")
		.attr("aria-hidden", "true");

	parallelGuides
		.selectAll<SVGLineElement, number>("line")
		.data([0, 0.25, 0.5, 0.75, 1])
		.join("line")
		.attr("class", "pbialpParallelGuideMidpoint")
		.attr("x1", parallelPanel.padding[3])
		.attr("x2", parallelPanel.width - parallelPanel.padding[1])
		.attr("y1", d => yScaleParallel(d))
		.attr("y2", d => yScaleParallel(d));
	parallelGuides.lower();

	const groupYAxisLollipop = lollipopPanel.main
		.append("g")
		.attr("class", "pbialpgroupYAxisLollipop");

	const paidSymbol = d3.symbol().type(d3.symbolTriangle).size(paidSymbolSize);

	function draw(rawData: AllocationsLollipopObject[]) {
		let data = processData(rawData);

		const allCbpfs: string[] = [];

		data.forEach(function (d) {
			allCbpfs.push(d.cbpf);
			if (chartState.selectedCbpfs.indexOf(d.cbpf) > -1) {
				d.clicked = true;
			}
		});

		chartState.selectedCbpfs = chartState.selectedCbpfs.filter(
			function (d) {
				return allCbpfs.indexOf(d) > -1;
			},
		);

		createLegend();

		recalculateAndResize();

		translateAxes();

		createButtonsPanel();

		createLollipopPanel(data);

		createParallelPanel(data);

		createBottomButtons();

		if (chartState.selectedCbpfs.length) {
			lollipopPanel.main
				.selectAll<SVGGElement, Datum>(".pbialpCbpfGroup")
				.each(function (d) {
					d3.select(this)
						.select("rect")
						.style("fill", null)
						.classed("contributionColorFill", !d.clicked)
						.classed("contributionColorDarkerFill", d.clicked);
					d3.select(this)
						.select("circle")
						.style("fill", null)
						.classed("contributionColorFill", !d.clicked)
						.classed("contributionColorDarkerFill", d.clicked);
				});
		}
		highlightParallel(data);

		function createLegend() {
			const legendGroup = bottomButtonsGroup
				.selectAll(".pbialpLegendGroup")
				.data([true])
				.enter()
				.append("g")
				.attr("class", "pbialpLegendGroup")
				.attr(
					"transform",
					"translate(" +
						padding[3] +
						"," +
						(height - padding[2] / 1.5) +
						")",
				)
				.attr("pointer-events", "none");

			legendGroup
				.append("text")
				.attr("class", "pbialpLegendText")
				.attr("y", 5)
				.text("Figures represent: ")
				.append("tspan")
				.style("font-weight", "bold")
				.style("fill", "#666")
				.text("Total Allocated ")
				.append("tspan")
				.style("font-weight", "normal")
				.text("(")
				.append("tspan")
				.style("font-weight", "bold")
				.style("fill", underApprovalColor)
				.text("Under Approval")
				.append("tspan")
				.style("font-weight", "normal")
				.style("fill", "#666")
				.text(") \u2014 ")
				.append("tspan")
				.style("font-weight", "bold")
				.style(
					"fill",
					d3.color(highlightColor)?.darker(0.5).formatHex() ??
						highlightColor,
				)
				.text("% of Partner")
				.append("tspan")
				.style("font-weight", "normal")
				.style("fill", "#666")
				.text(". The arrow (")
				.append("tspan")
				.style("fill", underApprovalColor)
				.text("\u25B2")
				.append("tspan")
				.style("fill", "#666")
				.text(") indicates Under Approval.");

			legendGroup
				.append("text")
				.attr("class", "pbialpLegendText pbialpLegendTextNetFunding")
				.style("opacity", chartState.netFunding === 1 ? 0 : 1)
				.attr("y", 16)
				.style("fill", underApprovalColor)
				.text("*")
				.append("tspan")
				.style("fill", "#666")
				.text(
					"National Partners includes funding to National NGOs, Government/Others and Private Contractors.",
				);

			//end of createLegend
		}

		function createButtonsPanel() {
			const partnerButtonsDiv = buttonsDiv
				.selectAll<HTMLDivElement, boolean>(".pbialpPartnerButtons")
				.data([true])
				.join("div")
				.attr("class", "pbialpPartnerButtons");

			const fundingButtonsDiv = buttonsDiv
				.selectAll<HTMLDivElement, boolean>(".pbialpFundingButtons")
				.data([true])
				.join("div")
				.attr("class", "pbialpFundingButtons");

			let buttonsFunding = fundingButtonsDiv
				.selectAll<
					HTMLButtonElement,
					NetFunding
				>(".pbialpNetFundingButton")
				.data(netFundingOptions);

			const buttonsFundingEnter = buttonsFunding
				.enter()
				.append("button")
				.attr("class", "pbialpNetFundingButton")
				.text(d => (d === 1 ? "Direct Partners" : "Net Funding"));

			buttonsFunding = buttonsFundingEnter.merge(buttonsFunding);
			buttonsFunding.classed(
				"selected",
				d => d === chartState.netFunding,
			);
			buttonsFunding.on("click", clickButtonsFunding);

			let buttonsPartners = partnerButtonsDiv
				.selectAll<
					HTMLButtonElement,
					AllOrgTypes
				>(".pbialpbuttonsPartners")
				.data(partnerListWithTotal);

			const buttonsPartnersEnter = buttonsPartners
				.enter()
				.append("button")
				.attr("class", "pbialpbuttonsPartners")
				.html(function (d) {
					if (d === "Red Cross/Crescent Movement") {
						return "Red Cross/Cres. Mov.";
					} else if (d === "International NGO") {
						return "Int. NGO";
					} else if (d !== "total") {
						return capitalize(d);
					} else {
						return "All partners";
					}
				});

			buttonsPartners = buttonsPartnersEnter.merge(buttonsPartners);

			buttonsPartners.classed("selected", function (d) {
				return d === chartState.selectedPartner;
			});

			buttonsPartners
				.filter(function (d) {
					return d === "National NGO";
				})
				.html(
					chartState.netFunding === 1
						? "National NGO"
						: "Nat. Partners",
				)
				.append("tspan")
				.style("color", underApprovalColor)
				.html(chartState.netFunding === 1 ? "" : "*");

			buttonsPartners.on("click", clickButtonsPartnersRects);

			//end of createButtonsPanel
		}

		function createLollipopPanel(cbpfsArray: Data) {
			cbpfsArray.sort(function (a, b) {
				return (
					b[chartState.selectedPartner] -
						a[chartState.selectedPartner] ||
					(a.cbpf.toLowerCase() < b.cbpf.toLowerCase()
						? -1
						: a.cbpf.toLowerCase() > b.cbpf.toLowerCase()
							? 1
							: 0)
				);
			});

			yScaleLollipop.domain(
				cbpfsArray.map(function (d) {
					return d.cbpf;
				}),
			);

			const lollipopPanelTitle = lollipopPanel.main
				.selectAll<SVGTextElement, boolean>(".pbialpLollipopPanelTitle")
				.data([true]);

			lollipopPanelTitle
				.enter()
				.append("text")
				.attr("class", "pbialpLollipopPanelTitle")
				.attr("y", lollipopPanel.padding[0] - titlePadding)
				.merge(lollipopPanelTitle)
				.text("Allocations by CBPFs")
				.transition()
				.duration(duration)
				.attr("x", lollipopPanel.padding[3]);

			let cbpfGroup = lollipopPanel.main
				.selectAll<SVGGElement, Datum>(".pbialpCbpfGroup")
				.data(cbpfsArray, function (d) {
					return d.cbpf;
				});

			cbpfGroup.exit().remove();

			const cbpfGroupEnter = cbpfGroup
				.enter()
				.append("g")
				.attr("class", "pbialpCbpfGroup")
				.attr("transform", function (d) {
					return "translate(0," + yScaleLollipop(d.cbpf) + ")";
				});

			cbpfGroupEnter
				.append("rect")
				.attr("class", "pbialpCbpfStick")
				.attr("x", lollipopPanel.padding[3])
				.attr("y", -(stickHeight / 2 - stickHeight / 4))
				.attr("height", stickHeight)
				.attr("width", 0)
				.classed("contributionColorFill", true);

			cbpfGroupEnter
				.append("circle")
				.attr("class", "pbialpCbpfLollipop")
				.attr("cx", lollipopPanel.padding[3])
				.attr("cy", stickHeight / 4)
				.attr("r", lollipopRadius)
				.classed("contributionColorFill", true);

			cbpfGroupEnter
				.append("path")
				.attr("class", "pbialpCbpfStandardIndicator")
				.attr("d", paidSymbol)
				.style("fill", underApprovalColor)
				.attr(
					"transform",
					"translate(" +
						lollipopPanel.padding[3] +
						"," +
						(Math.sqrt((4 * paidSymbolSize) / Math.sqrt(3)) / 2 +
							stickHeight) +
						")",
				);

			cbpfGroupEnter
				.append("text")
				.attr("class", "pbialpCbpfLabel")
				.attr(
					"x",
					lollipopPanel.padding[3] + lollipopPanel.labelPadding,
				)
				.attr("y", verticalLabelPadding)
				.text(formatNumberSI(0));

			cbpfGroupEnter
				.append("rect")
				.attr("class", "pbialpCbpfTooltipRectangle")
				.attr("y", -lollipopGroupHeight / 2)
				.attr("height", lollipopGroupHeight)
				.attr("width", lollipopPanel.width)
				.style("fill", "none")
				.attr("pointer-events", "all")
				.style("cursor", "pointer");

			cbpfGroup = cbpfGroupEnter.merge(cbpfGroup);

			cbpfGroup
				.transition()
				.duration(duration)
				.attr("transform", function (d) {
					return "translate(0," + yScaleLollipop(d.cbpf) + ")";
				});

			cbpfGroup
				.select(".pbialpCbpfStick")
				.transition()
				.duration(duration)
				.attr("x", lollipopPanel.padding[3])
				.attr("width", function (d) {
					return (
						xScaleLollipop(d[chartState.selectedPartner]) -
						lollipopPanel.padding[3]
					);
				});

			cbpfGroup
				.select(".pbialpCbpfLollipop")
				.transition()
				.duration(duration)
				.attr("cx", function (d) {
					return xScaleLollipop(d[chartState.selectedPartner]);
				});

			cbpfGroup
				.select(".pbialpCbpfStandardIndicator")
				.transition()
				.duration(duration)
				.style("opacity", function (d) {
					const thisUnderApproval =
						chartState.selectedPartner === "total"
							? d.underApproval
							: d[
									("underApproval-" +
										chartState.selectedPartner) as OrgTypes
								];
					return thisUnderApproval === 0 ? 0 : 1;
				})
				.attr("transform", function (d) {
					const thisUnderApproval =
						chartState.selectedPartner === "total"
							? d.underApproval
							: d[
									("underApproval-" +
										chartState.selectedPartner) as OrgTypes
								];
					const thisPadding =
						xScaleLollipop(d[chartState.selectedPartner]) -
							xScaleLollipop(thisUnderApproval) <
						lollipopRadius
							? lollipopRadius - stickHeight / 2
							: 0;
					return (
						"translate(" +
						Math.min(
							xScaleLollipop(thisUnderApproval),
							xScaleLollipop(d[chartState.selectedPartner]),
						) +
						"," +
						(Math.sqrt((4 * paidSymbolSize) / Math.sqrt(3)) / 2 +
							stickHeight +
							thisPadding) +
						")"
					);
				});

			cbpfGroup
				.select(".pbialpCbpfLabel")
				.transition()
				.duration(duration)
				.attr("x", function (d) {
					return (
						xScaleLollipop(d[chartState.selectedPartner]) +
						lollipopPanel.labelPadding
					);
				})
				.tween("text", function (d) {
					const node = this as SVGTextElement;

					const thisUnderApproval =
						chartState.selectedPartner === "total"
							? d.underApproval
							: d[
									("underApproval-" +
										chartState.selectedPartner) as OrgTypes
								];

					let thisPartner: ParallelDatum,
						thisPartnerPercentage: number,
						thisPartnerRoundPercentage: number;
					if (chartState.selectedPartner !== "total") {
						thisPartner = d.parallelData.find(
							e => e.partner === chartState.selectedPartner,
						)!;
						thisPartnerPercentage = thisPartner.percentage;
						thisPartnerRoundPercentage =
							thisPartner.roundPercentage;
					}
					const i = d3.interpolate(
						reverseFormat(node.textContent) || 0,
						d[chartState.selectedPartner],
					);
					return function (t) {
						if (thisUnderApproval === 0) {
							if (
								chartState.selectedPartner === "total" ||
								thisPartnerPercentage === 0
							) {
								d3.select(node).text(
									formatNumberSI(i(t)).replace("G", "B"),
								);
							} else {
								d3.select(node)
									.text(
										i(1)
											? formatNumberSI(i(t)).replace(
													"G",
													"B",
												)
											: 0,
									)
									.append("tspan")
									.text(" \u2014 ")
									.append("tspan")
									.attr(
										"fill",
										d3
											.color(highlightColor)
											?.darker(0.5)
											.formatHex() ?? highlightColor,
									)
									.text(
										thisPartnerRoundPercentage
											? thisPartnerRoundPercentage + "%"
											: "<1%",
									);
							}
						} else {
							if (
								chartState.selectedPartner === "total" ||
								thisPartnerPercentage === 0
							) {
								d3.select(node)
									.text(
										formatNumberSI(i(t)).replace("G", "B"),
									)
									.append("tspan")
									.attr("class", "pbialpCbpfLabelPercentage")
									.attr("dy", "-0.5px")
									.text(" (")
									.append("tspan")
									.style("fill", underApprovalColor)
									.text(
										d3
											.formatPrefix(".0", thisUnderApproval)(
												thisUnderApproval,
											)
											.replace("G", "B"),
									)
									.append("tspan")
									.style("fill", "#aaa")
									.text(")");
							} else {
								d3.select(node)
									.text(
										i(1)
											? formatNumberSI(i(t)).replace(
													"G",
													"B",
												)
											: 0,
									)
									.append("tspan")
									.attr("class", "pbialpCbpfLabelPercentage")
									.attr("dy", "-0.5px")
									.text(" (")
									.append("tspan")
									.style("fill", underApprovalColor)
									.text(
										d3
											.formatPrefix(".0", thisUnderApproval)(
												thisUnderApproval,
											)
											.replace("G", "B"),
									)
									.append("tspan")
									.style("fill", "#aaa")
									.text(")")
									.append("tspan")
									.attr("dy", null)
									.style("font-size", "11px")
									.text(" \u2014 ")
									.append("tspan")
									.attr(
										"fill",
										d3
											.color(highlightColor)
											?.darker(0.5)
											.formatHex() ?? highlightColor,
									)
									.text(
										thisPartnerRoundPercentage
											? thisPartnerRoundPercentage + "%"
											: "<1%",
									);
							}
						}
					};
				});

			const cbpfTooltipRectangle = cbpfGroup.select<SVGRectElement>(
				".pbialpCbpfTooltipRectangle",
			);

			cbpfTooltipRectangle
				.on("mouseover", mouseoverTooltipRectangle)
				.on("mouseout", mouseoutTooltipRectangle)
				.on("click", clickTooltipRectangle);

			xAxisLollipop.tickSizeInner(
				-(lollipopGroupHeight * cbpfsArray.length),
			);

			groupYAxisLollipop
				.transition()
				.duration(duration)
				.attr(
					"transform",
					"translate(" + lollipopPanel.padding[3] + ",0)",
				)
				.call(yAxisLollipop);

			groupXAxisLollipop
				.transition()
				.duration(duration)
				.call(xAxisLollipop);

			groupXAxisLollipop
				.selectAll(".tick")
				.filter(function (d) {
					return d === 0;
				})
				.remove();

			if (!chartState.selectedCbpfs.length) {
				cbpfGroup.style("opacity", 1);
				groupYAxisLollipop.selectAll(".tick").style("opacity", 1);
			} else {
				cbpfGroup.style("opacity", function (d) {
					return chartState.selectedCbpfs.indexOf(d.cbpf) > -1
						? 1
						: fadeOpacity;
				});
				groupYAxisLollipop
					.selectAll<SVGGElement, string>(".tick")
					.style("opacity", function (d) {
						return chartState.selectedCbpfs.indexOf(d) > -1
							? 1
							: fadeOpacity;
					});
			}

			function mouseoverTooltipRectangle(
				this: SVGRectElement,
				event: MouseEvent,
				datum: Datum,
			) {
				if (!datum.clicked) {
					chartState.selectedCbpfs.push(datum.cbpf);
				}

				cbpfGroup.style("opacity", function (d) {
					return chartState.selectedCbpfs.indexOf(d.cbpf) > -1
						? 1
						: fadeOpacity;
				});

				groupYAxisLollipop
					.selectAll<SVGGElement, string>(".tick")
					.style("opacity", function (d) {
						return chartState.selectedCbpfs.indexOf(d) > -1
							? 1
							: fadeOpacity;
					});

				highlightParallel(data, datum.cbpf);

				const parallelDatum = datum.parallelData.find(
					d => d.partner === chartState.selectedPartner,
				);
				const isTotalSelected = chartState.selectedPartner === "total";
				const value = isTotalSelected
					? datum.total
					: (parallelDatum?.value ?? 0);
				const partnerName = isTotalSelected
					? "All Partners"
					: chartState.selectedPartner === "National NGO" &&
						  chartState.netFunding === 2
						? "National Partners"
						: chartState.selectedPartner;

				renderTooltip(datum.cbpf, {
					partner: partnerName,
					value,
					percentage: datum.total ? value / datum.total : 0,
					standard: isTotalSelected
						? datum.standard
						: (parallelDatum?.standard ?? 0),
					reserve: isTotalSelected
						? datum.reserve
						: (parallelDatum?.reserve ?? 0),
					underApproval: isTotalSelected
						? datum.underApproval
						: (parallelDatum?.underApproval ?? 0),
				});
				tooltip
					.classed("pbialpParallelTooltip", true)
					.style("display", "block");

				const mouse = d3.pointer(event, lollipopPanel.main.node());

				const thisBox = this.getBoundingClientRect();

				const containerBox = containerDiv
					.node()!
					.getBoundingClientRect();

				const tooltipBox = tooltip.node()!.getBoundingClientRect();

				const thisOffsetTop = thisBox.top - containerBox.top;

				const thisOffsetLeft =
					thisBox.left -
					containerBox.left +
					(thisBox.width - tooltipBox.width) / 2;

				tooltip
					.style(
						"top",
						mouse[1] >
							parallelPanel.height +
								padding[3] -
								tooltipBox.height +
								lollipopGroupHeight
							? thisOffsetTop - tooltipBox.height - 4 + "px"
							: thisOffsetTop + lollipopGroupHeight + 4 + "px",
					)
					.style("left", thisOffsetLeft + "px");
			}

			function mouseoutTooltipRectangle(
				this: SVGRectElement,
				_event: MouseEvent,
				datum: Datum,
			) {
				if (!datum.clicked) {
					const index = chartState.selectedCbpfs.indexOf(datum.cbpf);
					if (index > -1) {
						chartState.selectedCbpfs.splice(index, 1);
					}
				}

				cbpfGroup.style("opacity", function (d) {
					return chartState.selectedCbpfs.indexOf(d.cbpf) > -1
						? 1
						: fadeOpacity;
				});

				groupYAxisLollipop
					.selectAll<SVGGElement, string>(".tick")
					.style("opacity", function (d) {
						return chartState.selectedCbpfs.indexOf(d) > -1
							? 1
							: fadeOpacity;
					});

				const someClicked = data.some(function (d) {
					return d.clicked;
				});

				if (!someClicked) {
					cbpfGroup.style("opacity", 1);

					groupYAxisLollipop.selectAll(".tick").style("opacity", 1);
				}

				parallelPanel.main
					.select(".pbialpCbpfParallelGroupAverage")
					.raise();

				highlightParallel(data);

				tooltip
					.classed("pbialpParallelTooltip", false)
					.style("display", "none");
			}

			function clickTooltipRectangle(
				this: SVGRectElement,
				_event: MouseEvent,
				datum: Datum,
			) {
				const wasClicked = datum.clicked;
				data.forEach(d => {
					d.clicked = false;
				});
				chartState.selectedCbpfs = [];

				if (!wasClicked) {
					datum.clicked = true;
					chartState.selectedCbpfs.push(datum.cbpf);
				}

				cbpfGroup.style("opacity", function (d) {
					return chartState.selectedCbpfs.indexOf(d.cbpf) > -1
						? 1
						: fadeOpacity;
				});

				groupYAxisLollipop
					.selectAll<SVGGElement, string>(".tick")
					.style("opacity", function (d) {
						return chartState.selectedCbpfs.indexOf(d) > -1
							? 1
							: fadeOpacity;
					});

				cbpfGroup.each(function (d) {
					d3.select(this)
						.select("rect")
						.style("fill", null)
						.classed("contributionColorFill", !d.clicked)
						.classed("contributionColorDarkerFill", d.clicked);
					d3.select(this)
						.select("circle")
						.style("fill", null)
						.classed("contributionColorFill", !d.clicked)
						.classed("contributionColorDarkerFill", d.clicked);
				});

				populateSelectedCbpfsDescriptionDiv();
				lockedParallelCbpf = datum.clicked ? datum.cbpf : undefined;

				highlightParallel(data, datum.cbpf);
			}

			//end of createLollipopChannel
		}

		function createParallelPanel(cbpfsArray: Data) {
			const averageData: AverageDatum[] = [];

			const totalAllocations = d3.sum(cbpfsArray, function (d) {
				return d.total;
			});

			partnerList.forEach(function (d) {
				const total = d3.sum(
					cbpfsArray.map(function (e) {
						const foundPartner = e.parallelData.find(function (f) {
							return f.partner === d;
						});
						return foundPartner ? foundPartner.value : 0;
					}),
				);
				averageData.push({
					total: total,
					partner: d,
					percentage: total / totalAllocations || 0,
					roundPercentage: Math.round(
						(total / totalAllocations || 0) * 100,
					),
				});
			});

			if (totalAllocations) roundToOneHundred(averageData);

			const parallelPanelTitle = parallelPanel.main
				.selectAll<SVGTextElement, boolean>(".pbialpParallelPanelTitle")
				.data([true]);

			parallelPanelTitle
				.enter()
				.append("text")
				.attr("class", "pbialpParallelPanelTitle")
				.attr("y", parallelPanel.padding[0] - titlePadding)
				.attr(
					"x",
					parallelPanel.padding[3] +
						(parallelPanel.width -
							parallelPanel.padding[3] -
							parallelPanel.padding[1]) /
							2,
				)
				.attr("text-anchor", "middle")
				.merge(parallelPanelTitle)
				.text(
					chartState.netFunding === 1
						? "Allocations by Partner Type"
						: "Allocations by Partner Type (including sub-impl. partners)",
				);

			const percentNumbersGroups = parallelPanel.main
				.selectAll(".pbialpPercentNumbersGroups")
				.data(partnerList)
				.enter()
				.append("g")
				.attr("class", "pbialpPercentNumbersGroups")
				.attr("transform", function (d) {
					return "translate(" + xScaleParallel(d) + ",0)";
				});

			percentNumbersGroups
				.append("text")
				.attr("class", "pbialpPercentNumbersText")
				.attr("y", parallelPanel.padding[0] - percentNumberPadding)
				.attr("x", 2)
				.attr("text-anchor", "middle")
				.text("100%");

			percentNumbersGroups
				.append("text")
				.attr("class", "pbialpPercentNumbersText")
				.attr("y", parallelPanelHeight - parallelPanel.padding[2] + 14)
				.attr("x", 4)
				.attr("text-anchor", "middle")
				.text("0%");

			let cbpfParallelGroup = parallelPanel.main
				.selectAll<SVGGElement, Datum>(".pbialpCbpfParallelGroup")
				.data(cbpfsArray, function (d) {
					return d.cbpf;
				});

			cbpfParallelGroup.exit().remove();

			const cbpfParallelGroupEnter = cbpfParallelGroup
				.enter()
				.append("g")
				.attr("class", "pbialpCbpfParallelGroup");

			cbpfParallelGroupEnter
				.append("path")
				.attr("class", "pbialpUnselectedPath")
				.datum(function (d) {
					return d.parallelData;
				})
				.style("stroke-width", "1px")
				.style("fill", "none")
				.attr("d", function (d) {
					return lineGeneratorBase(d);
				});

			cbpfParallelGroupEnter
				.selectAll(null)
				.data(
					function (d) {
						return d.parallelData;
					},
					function (d) {
						return d?.partner ?? "";
					},
				)
				.enter()
				.append("circle")
				.attr("class", "pbialpUnselectedCircle")
				.attr("r", circleRadius)
				.attr("cx", function (d) {
					return xScaleParallel(d.partner) || 0;
				})
				.attr("cy", yScaleParallel(0));

			cbpfParallelGroup = cbpfParallelGroupEnter.merge(cbpfParallelGroup);

			cbpfParallelGroup
				.select("path")
				.datum(function (d) {
					return d.parallelData;
				})
				.transition()
				.duration(duration)
				.attr("d", function (d) {
					return lineGenerator(d);
				});

			cbpfParallelGroup
				.selectAll<SVGCircleElement, ParallelDatum>("circle")
				.data(
					function (d) {
						return d.parallelData;
					},
					function (d) {
						return d.partner;
					},
				)
				.transition()
				.duration(duration)
				.attr("cx", function (d) {
					return xScaleParallel(d.partner) || 0;
				})
				.attr("cy", function (d) {
					return yScaleParallel(d.percentage);
				});

			let cbpfParallelGroupAverage = parallelPanel.main
				.selectAll<
					SVGGElement,
					AverageDatum[]
				>(".pbialpCbpfParallelGroupAverage")
				.data([averageData]);

			const cbpfParallelGroupAverageEnter = cbpfParallelGroupAverage
				.enter()
				.append("g")
				.attr("class", "pbialpCbpfParallelGroupAverage")
				.attr("pointer-events", showAverage ? "all" : "none")
				.style("opacity", showAverage ? 1 : 0);

			cbpfParallelGroupAverageEnter
				.append("path")
				.attr("class", "pbialpCbpfParallelLineAverage")
				.attr("pointer-events", "none")
				.datum(function (d) {
					return d;
				})
				.attr("d", function (d) {
					return lineGeneratorBase(d);
				});

			cbpfParallelGroupAverageEnter
				.selectAll(null)
				.data(
					function (d) {
						return d;
					},
					function (d) {
						return d?.partner ?? "";
					},
				)
				.enter()
				.append("circle")
				.attr("class", "pbialpParallelCircleAverage")
				.attr("pointer-events", "all")
				.attr("r", circleRadius)
				.attr("cx", function (d) {
					return xScaleParallel(d.partner) || 0;
				})
				.attr("cy", yScaleParallel(0))
				.on("mouseover", mouseOverAverageCircle)
				.on("mouseout", mouseOutSelectedCircles);

			cbpfParallelGroupAverageEnter
				.selectAll(null)
				.data(
					function (d) {
						return d;
					},
					function (d) {
						return d?.partner ?? "";
					},
				)
				.enter()
				.append("text")
				.attr("class", "pbialpPercentagesText pbialpPercentagesAverage")
				.attr("pointer-events", "none")
				.attr("filter", "url(#backgroundFilter)")
				.attr("x", function (d) {
					return xScaleParallel(d.partner) || 0;
				})
				.attr("y", yScaleParallel(0))
				.attr("text-anchor", "middle")
				.text(function (d) {
					return formatSIFloat(d.total).replace("G", "B");
				})
				.append("tspan")
				.attr("x", function (d) {
					return xScaleParallel(d.partner) || 0;
				})
				.attr("dy", "1.1em")
				.text(function (d) {
					return "(" + d.roundPercentage + "%)";
				});

			cbpfParallelGroupAverage = cbpfParallelGroupAverageEnter.merge(
				cbpfParallelGroupAverage,
			);

			cbpfParallelGroupAverage.raise();

			cbpfParallelGroupAverage
				.select("path")
				.datum(function (d) {
					return d;
				})
				.transition()
				.duration(duration)
				.attr("d", function (d) {
					return lineGenerator(d);
				});

			cbpfParallelGroupAverage
				.selectAll<SVGCircleElement, AverageDatum>(
					".pbialpParallelCircleAverage",
				)
				.data(
					function (d) {
						return d;
					},
					function (d) {
						return d.partner;
					},
				)
				.transition()
				.duration(duration)
				.attr("cx", function (d) {
					return xScaleParallel(d.partner) || 0;
				})
				.attr("cy", function (d) {
					return yScaleParallel(d.percentage);
				});

			cbpfParallelGroupAverage
				.selectAll<SVGTextElement, AverageDatum>("text")
				.data(
					function (d) {
						return d;
					},
					function (d) {
						return d.partner;
					},
				)
				.text(function (d) {
					return formatSIFloat(d.total).replace("G", "B");
				})
				.append("tspan")
				.attr("x", function (d) {
					return xScaleParallel(d.partner) || 0;
				})
				.attr("dy", "1.1em")
				.text(function (d) {
					return "(" + d.roundPercentage + "%)";
				});

			cbpfParallelGroupAverage
				.selectAll<SVGTextElement, AverageDatum>("text")
				.transition()
				.duration(duration)
				.attr("x", function (d) {
					return xScaleParallel(d.partner) || 0;
				})
				.attr("y", function (d) {
					return d.percentage > 0.95
						? yScaleParallel(d.percentage) + percentagePadding / 1.2
						: yScaleParallel(d.percentage) - percentagePadding;
				});

			groupXAxisParallel
				.call(xAxisParallel)
				.selectAll<SVGTextElement, unknown>(".tick text")
				.call(wrapText);

			if (chartState.netFunding !== 1) {
				groupXAxisParallel
					.selectAll<SVGTSpanElement, unknown>("tspan")
					.filter(function () {
						return this.textContent === "Partners";
					})
					.append("tspan")
					.style("fill", underApprovalColor)
					.text("*");
			}

			//end of createParallelPanel
		}

		function createBottomButtons() {
			let showAverageGroup = bottomButtonsGroup
				.selectAll<SVGGElement, boolean>(".pbialpShowAverageGroup")
				.data([true]);

			const showAverageGroupEnter = showAverageGroup
				.enter()
				.append("g")
				.attr("class", "pbialpShowAverageGroup")
				.attr(
					"transform",
					"translate(" +
						(width - padding[1] - showAverageGroupPadding) +
						"," +
						(height - padding[2] / 2) +
						")",
				)
				.style("cursor", "pointer")
				.attr("pointer-events", "all");

			showAverageGroupEnter
				.append("rect")
				.attr("width", 12)
				.attr("height", 12)
				.attr("rx", 2)
				.attr("ry", 2)
				.attr("x", -6)
				.attr("y", -5)
				.attr("fill", "white")
				.attr("stroke", "darkslategray");

			showAverageGroupEnter
				.append("text")
				.attr("class", "pbialpAverageTextControl")
				.attr("x", 10)
				.text("Show Total")
				.attr("y", 5);

			showAverageGroup = showAverageGroupEnter.merge(showAverageGroup);

			let showAverageInnerCheck = showAverageGroup
				.selectAll<
					SVGPolylineElement,
					boolean
				>(".showAverageInnerCheck")
				.data([true]);

			showAverageInnerCheck = showAverageInnerCheck
				.enter()
				.append("polyline")
				.attr("class", "showAverageInnerCheck")
				.style("stroke-width", "2px")
				.attr("points", "-4,1 -1,4 4,-3")
				.style("fill", "none")
				.merge(showAverageInnerCheck)
				.style("stroke", showAverage ? "darkslategray" : "white");

			showAverageGroup.on("click", function () {
				showAverage = !showAverage;

				showAverageInnerCheck.style(
					"stroke",
					showAverage ? "darkslategray" : "white",
				);

				parallelPanel.main
					.select(".pbialpCbpfParallelGroupAverage")
					.style("opacity", showAverage ? 1 : 0)
					.attr("pointer-events", showAverage ? "all" : "none");
			});

			//end of createBottomButtons
		}

		function setParallelFundHighlight(cbpf?: string) {
			const groups = parallelPanel.main.selectAll<SVGGElement, Datum>(
				".pbialpCbpfParallelGroup",
			);

			const highlightedCbpf = cbpf ?? lockedParallelCbpf;
			groups.attr("pointer-events", d =>
				!lockedParallelCbpf || d.cbpf === lockedParallelCbpf
					? "all"
					: "none",
			);
			groups.style("opacity", d =>
				d.clicked || !highlightedCbpf || d.cbpf === highlightedCbpf
					? 1
					: fadeOpacity,
			);
			const highlightedGroups = groups.filter(
				d => d.cbpf === highlightedCbpf,
			);
			const unhighlightedGroups = groups.filter(
				d => d.cbpf !== highlightedCbpf,
			);

			highlightedGroups
				.select("path")
				.style("stroke", null)
				.attr("class", "contributionColorStroke")
				.style("stroke-width", "1px");

			highlightedGroups
				.selectAll<SVGCircleElement, ParallelDatum>("circle")
				.style("fill", null)
				.attr("class", "contributionColorFill")
				.on("mouseover", mouseOverSelectedCircles)
				.on("mouseout", mouseOutSelectedCircles);

			unhighlightedGroups
				.select("path")
				.style("stroke", null)
				.attr("class", "pbialpUnselectedPath")
				.style("stroke-width", "1px");

			unhighlightedGroups
				.selectAll<SVGCircleElement, ParallelDatum>("circle")
				.style("fill", null)
				.attr("class", "pbialpUnselectedCircle")
				.on("mouseover", mouseOverSelectedCircles)
				.on("mouseout", mouseOutSelectedCircles);

			if (highlightedCbpf) {
				highlightedGroups.raise();
			} else {
				parallelPanel.main
					.select(".pbialpCbpfParallelGroupAverage")
					.raise();
			}
		}

		function highlightParallel(data: Data, hoveredCbpf?: string) {
			parallelPanel.main
				.selectAll(".pbialpPercentagesAverage")
				.style(
					"opacity",
					chartState.selectedCbpfs.length === 0 &&
						hoveredCbpf === undefined
						? 1
						: 0,
				);

			const lastCbpf = data.find(function (d) {
				return (
					d.cbpf ===
					chartState.selectedCbpfs[
						chartState.selectedCbpfs.length - 1
					]
				);
			});

			const percentagesData = lastCbpf ? lastCbpf.parallelData : [];

			if (percentagesData.length > 0) {
				percentagesData.forEach(function (d) {
					d.uniqueKey = d.partner + (lastCbpf ? lastCbpf.cbpf : "");
				});
			}

			const selectedData = data.filter(function (d) {
				return chartState.selectedCbpfs.indexOf(d.cbpf) > -1;
			});

			setParallelFundHighlight(hoveredCbpf);

			const selectedGroups = parallelPanel.main
				.selectAll<SVGGElement, Datum>(".pbialpCbpfParallelGroup")
				.filter(function (d) {
					return chartState.selectedCbpfs.indexOf(d.cbpf) > -1;
				});

			let labelsGroup = parallelPanel.main
				.selectAll<SVGGElement, Datum>(".pbialpLabelsGroup")
				.data(selectedData, function (d) {
					return d.cbpf;
				});

			labelsGroup.exit().remove();

			const labelsGroupEnter = labelsGroup
				.enter()
				.append("g")
				.attr("class", "pbialpLabelsGroup");

			labelsGroupEnter.attr("transform", function (d) {
				const lastParter = d.parallelData.find(function (e) {
					return e.partner === partnerList[partnerList.length - 1];
				})!;
				d.yPos = yScaleParallel(lastParter.percentage);
				return (
					"translate(" +
					((xScaleParallel(partnerList[partnerList.length - 1]) ||
						0) +
						selectedCbpfLabelPadding) +
					"," +
					d.yPos +
					")"
				);
			});

			labelsGroupEnter
				.append("text")
				.attr("class", "pbialpLabelText")
				.attr("y", 4)
				.text(function (d) {
					return d.cbpf.length > labelTextMaximumLength
						? d.cbpf.substring(0, labelTextMaximumLength) + "..."
						: d.cbpf;
				});

			labelsGroup = labelsGroupEnter.merge(labelsGroup);

			labelsGroup
				.transition()
				.duration(duration)
				.attr("transform", function (d) {
					const lastParter = d.parallelData.find(function (e) {
						return (
							e.partner === partnerList[partnerList.length - 1]
						);
					})!;
					d.yPos = yScaleParallel(lastParter.percentage);
					return (
						"translate(" +
						((xScaleParallel(partnerList[partnerList.length - 1]) ||
							0) +
							selectedCbpfLabelPadding) +
						"," +
						d.yPos +
						")"
					);
				});

			let percentagesText = parallelPanel.main
				.selectAll<
					SVGTextElement,
					ParallelDatum
				>(".pbialpPercentagesTextHighlight")
				.data(percentagesData, function (d) {
					return d.uniqueKey!;
				});

			percentagesText.exit().remove();

			const percentagesTextEnter = percentagesText
				.enter()
				.append("text")
				.attr("class", "pbialpPercentagesTextHighlight")
				.attr("filter", "url(#backgroundFilter)")
				.attr("x", function (d) {
					return xScaleParallel(d.partner) || 0;
				})
				.attr("y", function (d) {
					return d.percentage > 0.95
						? yScaleParallel(d.percentage) + percentagePadding / 1.2
						: yScaleParallel(d.percentage) - percentagePadding;
				})
				.attr("text-anchor", "middle");

			percentagesText = percentagesTextEnter.merge(percentagesText);

			percentagesText.style("fill", function (d) {
				if (chartState.selectedPartner.indexOf(d.partner) > -1)
					return (
						d3.color(highlightColor)?.darker(0.5).formatHex() ??
						highlightColor
					);
				return null;
			});

			percentagesText
				.text(function (d) {
					return formatSIFloat(d.value).replace("G", "B");
				})
				.append("tspan")
				.attr("x", function (d) {
					return xScaleParallel(d.partner) || 0;
				})
				.attr("dy", "1.1em")
				.text(function (d) {
					return "(" + d.roundPercentage + "%)";
				});

			percentagesText
				.transition()
				.duration(duration)
				.attr("y", function (d) {
					return d.percentage > 0.95
						? yScaleParallel(d.percentage) + percentagePadding / 1.2
						: yScaleParallel(d.percentage) - percentagePadding;
				});

			percentagesText.raise();

			labelsGroup
				.on("mouseover", function (_event, d) {
					selectedGroups.style("opacity", function (e) {
						return d.cbpf === e.cbpf ? 1 : fadeOpacity2;
					});

					const percentagesText = parallelPanel.main
						.selectAll(".pbialpPercentagesTextHighlight")
						.data(d.parallelData);

					percentagesText
						.text(function (d) {
							return formatSIFloat(d.value);
						})
						.attr("y", function (d) {
							return d.percentage > 0.95
								? yScaleParallel(d.percentage) +
										percentagePadding / 1.2
								: yScaleParallel(d.percentage) -
										percentagePadding;
						})
						.append("tspan")
						.attr("x", function (d) {
							return xScaleParallel(d.partner) || 0;
						})
						.attr("dy", "1.1em")
						.text(function (d) {
							return "(" + d.roundPercentage + "%)";
						});
				})
				.on("mouseout", function () {
					selectedGroups.style("opacity", 1);

					const percentagesText = parallelPanel.main
						.selectAll(".pbialpPercentagesTextHighlight")
						.data(percentagesData);

					percentagesText
						.text(function (d) {
							return formatSIFloat(d.value);
						})
						.attr("y", function (d) {
							return d.percentage > 0.95
								? yScaleParallel(d.percentage) +
										percentagePadding / 1.2
								: yScaleParallel(d.percentage) -
										percentagePadding;
						})
						.append("tspan")
						.attr("x", function (d) {
							return xScaleParallel(d.partner) || 0;
						})
						.attr("dy", "1.1em")
						.text(function (d) {
							return "(" + d.roundPercentage + "%)";
						});
				});

			//end of highlightParallel
		}

		function highlightSelectedParallel() {
			const selectedPartnerGroups = parallelPanel.main
				.selectAll<
					SVGGElement,
					OrgTypes
				>(".pbialpgroupXAxisParallel .tick")
				.filter(function (d) {
					return chartState.selectedPartner.indexOf(d) > -1;
				});

			const unselectedPartnerGroups = parallelPanel.main
				.selectAll<
					SVGGElement,
					OrgTypes
				>(".pbialpgroupXAxisParallel .tick")
				.filter(function (d) {
					return chartState.selectedPartner.indexOf(d) === -1;
				});

			const selectedPercentageText = parallelPanel.main
				.selectAll<
					SVGTextElement,
					ParallelDatum
				>(".pbialpPercentagesTextHighlight")
				.filter(function (d) {
					return chartState.selectedPartner.indexOf(d.partner) > -1;
				});

			const unselectedPercentageText = parallelPanel.main
				.selectAll<
					SVGTextElement,
					ParallelDatum
				>(".pbialpPercentagesTextHighlight")
				.filter(function (d) {
					return chartState.selectedPartner.indexOf(d.partner) === -1;
				});

			selectedPartnerGroups
				.select("line")
				.style("stroke", highlightColor);

			selectedPartnerGroups
				.select("text")
				.style(
					"fill",
					d3.color(highlightColor)?.darker(0.5).formatHex() ??
						highlightColor,
				);

			selectedPercentageText.style("fill", highlightColor);

			unselectedPartnerGroups.select("line").style("stroke", null);

			unselectedPartnerGroups.select("text").style("fill", null);

			unselectedPercentageText.style("fill", null);

			//end of highlightSelectedParallel
		}

		function clickButtonsFunding(
			_event: MouseEvent,
			netFunding: NetFunding,
		) {
			chartState.netFunding = netFunding;

			buttonsDiv
				.selectAll<
					HTMLButtonElement,
					NetFunding
				>(".pbialpNetFundingButton")
				.classed("selected", d => d === chartState.netFunding);

			buttonsDiv
				.selectAll<HTMLButtonElement, AllOrgTypes>(
					".pbialpbuttonsPartners",
				)
				.filter(d => d === "National NGO")
				.html(
					chartState.netFunding === 1
						? "National NGO"
						: "Nat. Partners",
				)
				.append("tspan")
				.style("color", underApprovalColor)
				.html(chartState.netFunding === 1 ? "" : "*");

			svg.select(".pbialpLegendTextNetFunding").style(
				"opacity",
				chartState.netFunding === 1 ? 0 : 1,
			);

			data = processData(rawData);

			data.forEach(function (d) {
				if (chartState.selectedCbpfs.indexOf(d.cbpf) > -1) {
					d.clicked = true;
				}
			});

			recalculateAndResize();

			createLollipopPanel(data);

			createParallelPanel(data);

			highlightParallel(data);
		}

		function clickButtonsPartnersRects(_event: MouseEvent, d: AllOrgTypes) {
			if (chartState.selectedPartner === d) return;

			chartState.selectedPartner = d;

			buttonsDiv
				.selectAll(".pbialpbuttonsPartners")
				.classed("selected", function (e) {
					return e === chartState.selectedPartner;
				});

			setDomains(data, chartState.selectedPartner);

			createLollipopPanel(data);

			highlightSelectedParallel();

			//end of clickButtonsContributionsRects
		}

		function mouseOverSelectedCircles(
			this: SVGCircleElement,
			event: MouseEvent,
			datum: ParallelDatum,
		) {
			const thisCbpf = d3
				.select<SVGGElement, Datum>(this.parentNode as SVGGElement)
				.datum().cbpf;

			setParallelFundHighlight(thisCbpf);
			renderTooltip(thisCbpf, {
				partner:
					datum.partner === "National NGO" &&
					chartState.netFunding === 2
						? "National Partners"
						: datum.partner,
				value: datum.value,
				percentage: datum.percentage,
				standard: datum.standard,
				reserve: datum.reserve,
				underApproval: datum.underApproval,
			});
			tooltip
				.classed("pbialpParallelTooltip", true)
				.style("display", "block");
			positionParallelTooltip(event, this);

			//end of mouseOverSelectedCircles
		}

		function mouseOverAverageCircle(
			this: SVGCircleElement,
			event: MouseEvent,
			datum: AverageDatum,
		) {
			setParallelFundHighlight();
			renderTooltip("All funds", {
				partner:
					datum.partner === "National NGO" &&
					chartState.netFunding === 2
						? "National Partners"
						: datum.partner,
				value: datum.total,
				percentage: datum.percentage,
			});
			tooltip
				.classed("pbialpParallelTooltip", true)
				.style("display", "block");
			positionParallelTooltip(event, this);
		}

		function mouseOutSelectedCircles() {
			setParallelFundHighlight();
			tooltip
				.classed("pbialpParallelTooltip", false)
				.style("display", "none");
		}

		function renderTooltip(cbpf: string, datum: TooltipDatum) {
			tooltip.html(null);

			const header = tooltip
				.append("div")
				.attr("class", "pbialpTooltipHeader");
			header.append("div").attr("class", "pbialpTooltipFund").text(cbpf);
			header
				.append("div")
				.attr("class", "pbialpTooltipPartner")
				.text(datum.partner);

			const summary = tooltip
				.append("div")
				.attr("class", "pbialpTooltipSummary");
			summary
				.append("div")
				.attr("class", "pbialpTooltipSectionLabel")
				.text("Allocations");
			summary
				.append("div")
				.attr("class", "pbialpTooltipValue")
				.text("$" + formatMoney0Decimals(datum.value));
			summary
				.append("div")
				.attr("class", "pbialpTooltipShare")
				.text(
					datum.partner === "All Partners"
						? ""
						: datum.percentage
							? formatPercentOneDecimal(datum.percentage) +
								(cbpf === "All funds"
									? " of all funds total"
									: " of fund total")
							: "",
				);

			if (
				datum.standard === undefined ||
				datum.reserve === undefined ||
				datum.underApproval === undefined
			) {
				return;
			}

			if (datum.value) {
				const breakdown = tooltip
					.append("div")
					.attr("class", "pbialpTooltipBreakdown");
				breakdown
					.append("div")
					.attr("class", "pbialpTooltipSectionLabel")
					.text("Allocation modalities");

				const bar = breakdown
					.append("div")
					.attr("class", "pbialpTooltipBar");
				createParallelTooltipBar(
					bar.node()!,
					datum.value,
					datum.standard,
					datum.reserve,
				);

				const rows: {
					label: string;
					value: number;
					share?: string;
				}[] = [
					{
						label: "Standard",
						value: datum.standard,
						share: formatPercent(datum.standard / datum.value),
					},
					{
						label: "Reserve",
						value: datum.reserve,
						share: formatPercent(datum.reserve / datum.value),
					},
					{ label: "Under approval", value: datum.underApproval },
				];

				rows.forEach(row => {
					const rowElement = breakdown
						.append("div")
						.attr("class", "pbialpTooltipRow");
					const rowLabel = rowElement
						.append("div")
						.attr("class", "pbialpTooltipRowLabel");

					rowLabel.append("span").text(row.label);
					if (row.share) {
						rowLabel
							.append("span")
							.attr("class", "pbialpTooltipRowShare")
							.text(row.share);
					}

					rowElement
						.append("span")
						.attr("class", "pbialpTooltipRowValue")
						.text("$" + formatMoney0Decimals(row.value));
				});
			}

			if (datum.value === 0 && datum.underApproval) {
				const breakdown = tooltip
					.append("div")
					.attr("class", "pbialpTooltipBreakdown");

				const rowElement = breakdown
					.append("div")
					.attr("class", "pbialpTooltipRow");

				const rowLabel = rowElement
					.append("div")
					.attr("class", "pbialpTooltipRowLabel");

				rowLabel.append("span").text("Under approval");

				rowElement
					.append("span")
					.attr("class", "pbialpTooltipRowValue")
					.text("$" + formatMoney0Decimals(datum.underApproval));
			}
		}

		function positionParallelTooltip(
			event: MouseEvent,
			anchor: SVGCircleElement,
		) {
			const host = containerDiv.node()!;
			const hostBox = host.getBoundingClientRect();
			const tooltipBox = tooltip.node()!.getBoundingClientRect();
			const anchorBox = anchor.getBoundingClientRect();
			const margin = 12;
			const gap = 14;

			const maxLeft = Math.max(
				margin,
				window.innerWidth - tooltipBox.width - margin,
			);
			const left = Math.max(
				margin,
				Math.min(event.clientX - tooltipBox.width / 2, maxLeft),
			);

			const anchorY = anchorBox.top + anchorBox.height / 2;
			const spaceBelow = window.innerHeight - anchorY - gap - margin;
			const spaceAbove = anchorY - gap - margin;
			const placeBelow =
				spaceBelow >= tooltipBox.height || spaceBelow >= spaceAbove;
			const proposedTop = placeBelow
				? anchorY + gap
				: anchorY - tooltipBox.height - gap;
			const maxTop = Math.max(
				margin,
				window.innerHeight - tooltipBox.height - margin,
			);
			const top = Math.max(margin, Math.min(proposedTop, maxTop));

			tooltip
				.style("left", left - hostBox.left - host.clientLeft + "px")
				.style("top", top - hostBox.top - host.clientTop + "px");
		}

		function createParallelTooltipBar(
			container: HTMLDivElement,
			total: number,
			standard: number,
			reserve: number,
		) {
			const bar = d3.select(container);
			const standardWidth = Math.max(
				0,
				Math.min(100, (standard / total) * 100),
			);
			const reserveWidth = Math.max(
				0,
				Math.min(100 - standardWidth, (reserve / total) * 100),
			);

			bar.append("div")
				.classed("pbialpTooltipBarSegment", true)
				.classed("contributionColorDarkerHTMLbc", true)
				.style("width", standardWidth + "%");
			bar.append("div")
				.classed("pbialpTooltipBarSegment", true)
				.classed("contributionColorHTMLbc", true)
				.style("width", reserveWidth + "%");
		}

		function populateSelectedCbpfsDescriptionDiv() {
			selectionDescriptionDiv.html(function () {
				if (chartState.selectedCbpfs.length === 0) return null;
				return "Selected CBPF: " + chartState.selectedCbpfs;
			});

			//end of populateSelectedCbpfsDescriptionDiv
		}

		function recalculateAndResize() {
			resizeSVGHeight(data.length);

			const biggestLabelLengthCbpfs = calculateBiggestLabel(data);

			setRanges(biggestLabelLengthCbpfs);

			setDomains(data, chartState.selectedPartner);

			//end of recalculateAndResize
		}

		//end of draw
	}

	function resizeSVGHeight(cbpfsLength: number) {
		lollipopPanel.height =
			cbpfsLength * lollipopGroupHeight +
			lollipopPanel.padding[0] +
			lollipopPanel.padding[2];

		lollipopPanelClip.attr("height", lollipopPanel.height);

		height =
			padding[0] +
			padding[2] +
			Math.max(lollipopPanel.height, parallelPanelHeight) +
			bottomButtonsGroupPadding;

		svg.transition()
			.duration(shortDuration)
			.attr("viewBox", "0 0 " + width + " " + height);

		svg.select(".pbialpLegendGroup").attr(
			"transform",
			"translate(" + padding[3] + "," + (height - padding[2] / 1.5) + ")",
		);

		svg.select(".pbialpShowAverageGroup")
			.transition()
			.duration(shortDuration)
			.attr(
				"transform",
				"translate(" +
					(width - padding[1] - showAverageGroupPadding) +
					"," +
					(height - padding[2] / 2) +
					")",
			);

		//end of resizeSvg
	}

	function calculateBiggestLabel(dataArray: Data) {
		const allTexts = dataArray
			.map(function (d) {
				return d.cbpf;
			})
			.sort(function (a, b) {
				return b.length - a.length;
			})
			.slice(0, 5);

		const textSizeArray: number[] = [];

		allTexts.forEach(function (d) {
			const fakeText = svg
				.append("text")
				.attr("class", "pbialpgroupYAxisFake")
				.style("opacity", 0)
				.text(d);

			const fakeTextLength = Math.ceil(
				fakeText.node()!.getComputedTextLength(),
			);

			textSizeArray.push(fakeTextLength);

			fakeText.remove();
		});

		return d3.max(textSizeArray) || 0;

		//end of calculateBiggestLabel
	}

	function setDomains(cbpfs: Data, property: AllOrgTypes) {
		const maxXValue =
			d3.max(cbpfs, function (d) {
				return d[property];
			}) || 0;

		xScaleLollipop.domain([
			0,
			Math.floor(maxXValue * xScaleLollipopMargin) || 1e3,
		]);
	}

	function setRanges(labelSizeCbpfs: number) {
		const labelSize =
			labelSizeCbpfs +
			yAxisLollipop.tickPadding() +
			yAxisLollipop.tickSizeInner();

		lollipopPanel.padding[3] = labelSize + lollipopExtraPadding;

		xScaleLollipop.range([
			lollipopPanel.padding[3],
			lollipopPanel.width - lollipopPanel.padding[1],
		]);

		yScaleLollipop.range([
			lollipopPanel.padding[0],
			lollipopPanel.height - lollipopPanel.padding[2],
		]);
	}

	function translateAxes() {
		groupYAxisLollipop.attr(
			"transform",
			"translate(" + lollipopPanel.padding[3] + ",0)",
		);
	}

	function processData(rawData: AllocationsLollipopObject[]): Data {
		const aggregatedAllocations = [] as Data;

		const temporarySet: Set<string> = new Set();

		rawData.forEach(function (row) {
			if (+row.FundingType !== chartState.netFunding) return;

			if (
				row.OrganizationType === "Others" ||
				row.OrganizationType === "Red Cross/Red Crescent Society"
			) {
				row.OrganizationType = "Red Cross/Crescent Movement";
			}

			if (row.OrganizationType === "National Partners") {
				row.OrganizationType = "National NGO";
			}

			if (temporarySet.has(row.PooledFundName)) {
				const tempObject = aggregatedAllocations.find(function (d) {
					return d.cbpf === row.PooledFundName;
				})!;

				tempObject.total += +row.ApprovedBudget;
				tempObject.standard += +row.ApprovedStandardBudget;
				tempObject.reserve += +row.ApprovedReserveBudget;
				tempObject.underApproval += +row.PipelineBudget;
				tempObject[row.OrganizationType as OrgTypes] +=
					+row.ApprovedBudget;
				tempObject[
					("underApproval-" + row.OrganizationType) as OrgTypes
				] += +row.PipelineBudget;
				tempObject[("reserve-" + row.OrganizationType) as OrgTypes] +=
					+row.ApprovedReserveBudget;
				tempObject[("standard-" + row.OrganizationType) as OrgTypes] +=
					+row.ApprovedStandardBudget;
			} else {
				const temporaryOriginalObject: Datum = {
					clicked: false,
					cbpf: row.PooledFundName,
					total: +row.ApprovedBudget,
					standard: +row.ApprovedStandardBudget,
					reserve: +row.ApprovedReserveBudget,
					underApproval: +row.PipelineBudget,
					"International NGO": 0,
					"National NGO": 0,
					"UN Agency": 0,
					"Red Cross/Crescent Movement": 0,
					"reserve-International NGO": 0,
					"reserve-National NGO": 0,
					"reserve-UN Agency": 0,
					"reserve-Red Cross/Crescent Movement": 0,
					"standard-International NGO": 0,
					"standard-National NGO": 0,
					"standard-UN Agency": 0,
					"standard-Red Cross/Crescent Movement": 0,
					"underApproval-International NGO": 0,
					"underApproval-National NGO": 0,
					"underApproval-UN Agency": 0,
					"underApproval-Red Cross/Crescent Movement": 0,
					parallelData: [],
				};

				temporaryOriginalObject[row.OrganizationType as OrgTypes] +=
					+row.ApprovedBudget;
				temporaryOriginalObject[
					("reserve-" + row.OrganizationType) as OrgTypes
				] += +row.ApprovedReserveBudget;
				temporaryOriginalObject[
					("standard-" + row.OrganizationType) as OrgTypes
				] += +row.ApprovedStandardBudget;
				temporaryOriginalObject[
					("underApproval-" + row.OrganizationType) as OrgTypes
				] += +row.PipelineBudget;

				aggregatedAllocations.push(temporaryOriginalObject);

				temporarySet.add(row.PooledFundName);
			}
		});

		aggregatedAllocations.forEach(function (cbpf) {
			partnerList.forEach(function (partner) {
				const thisPercentage =
					cbpf.total !== 0 ? cbpf[partner] / cbpf.total : 0;
				cbpf.parallelData.push({
					partner: partner,
					value: cbpf[partner],
					percentage: thisPercentage,
					roundPercentage: Math.round(thisPercentage * 100),
					total: cbpf.total,
					standard: cbpf[`standard-${partner}`],
					reserve: cbpf[`reserve-${partner}`],
					underApproval: cbpf[`underApproval-${partner}`],
				});
			});
			roundToOneHundred(cbpf.parallelData);
		});

		return aggregatedAllocations;

		//end of processData
	}

	function roundToOneHundred(dataArray: ParallelDatum[] | AverageDatum[]) {
		let sum = d3.sum(dataArray, function (d) {
			return d.roundPercentage;
		});
		if (!sum) return;
		while (sum !== 100) {
			if (sum > 100) {
				const intNGOObject = dataArray.find(function (d) {
					return d.partner === "International NGO";
				});
				if (intNGOObject) {
					intNGOObject.roundPercentage -= 1;
				}
			}
			if (sum < 100) {
				const natNGOObject = dataArray.find(function (d) {
					return d.partner === "National NGO";
				});
				if (natNGOObject) {
					natNGOObject.roundPercentage += 1;
				}
			}
			sum = d3.sum(dataArray, function (d) {
				return d.roundPercentage;
			});
		}
	}

	function capitalize(str: string) {
		return str[0].toUpperCase() + str.substring(1);
	}

	function formatSIFloat(value: number) {
		if (value === 0) return "0";
		const length = (~~Math.log10(value) + 1) % 3;
		const digits = length === 1 ? 2 : length === 2 ? 1 : 0;
		const result = d3.formatPrefix("." + digits + "~", value)(value);
		if (parseInt(result) === 1000) {
			const lastDigit = result[result.length - 1];
			const units = { k: "M", M: "B" };
			return (
				1 +
				(isNaN(+lastDigit)
					? units[lastDigit as keyof typeof units]
					: "")
			);
		}
		return result;
	}

	function reverseFormat(s: string) {
		if (+s === 0) return 0;
		let returnValue;
		const transformation = {
			Y: Math.pow(10, 24),
			Z: Math.pow(10, 21),
			E: Math.pow(10, 18),
			P: Math.pow(10, 15),
			T: Math.pow(10, 12),
			G: Math.pow(10, 9),
			B: Math.pow(10, 9),
			M: Math.pow(10, 6),
			k: Math.pow(10, 3),
			h: Math.pow(10, 2),
			da: Math.pow(10, 1),
			d: Math.pow(10, -1),
			c: Math.pow(10, -2),
			m: Math.pow(10, -3),
			μ: Math.pow(10, -6),
			n: Math.pow(10, -9),
			p: Math.pow(10, -12),
			f: Math.pow(10, -15),
			a: Math.pow(10, -18),
			z: Math.pow(10, -21),
			y: Math.pow(10, -24),
		};
		Object.keys(transformation).some(function (k) {
			if (s.indexOf(k) > 0) {
				returnValue =
					parseFloat(s.split(k)[0]) *
					transformation[k as keyof typeof transformation];
				return true;
			}
		});
		return returnValue;
	}

	function wrapText(
		text: d3.Selection<SVGTextElement, unknown, SVGGElement, unknown>,
	) {
		text.each(function () {
			const text = d3.select(this),
				words =
					text.text() === "Red Cross/Crescent Movement"
						? ["Red Cross/", "Crescent Movement"]
						: text.text() === "National NGO" &&
							  chartState.netFunding === 2
							? ["National", "Partners"]
							: text.text().split(" "),
				lineHeight = 1.1,
				y = text.attr("y"),
				dy = parseFloat(text.attr("dy"));
			let lineNumber = 0;
			text.text(null)
				.append("tspan")
				.attr("x", 0)
				.attr("y", y)
				.attr("dy", dy + "em");
			let word;
			while ((word = words.shift())) {
				text.append("tspan")
					.attr("x", 0)
					.attr("y", y)
					.attr("dy", lineNumber++ * lineHeight + dy + "em")
					.text(word);
			}
		});
	}

	return draw;

	//end of d3Chart
}
