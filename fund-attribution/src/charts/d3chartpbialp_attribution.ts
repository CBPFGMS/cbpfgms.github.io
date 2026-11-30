import * as d3 from "d3";
import "d3-transition";
import type { AllocationsLollipopObject } from "../utils/schemas";

type Draw = (rawData: AllocationsLollipopObject[]) => void;

type OrgTypes = (typeof partnerList)[number];

type AllOrgTypes = (typeof partnerList)[number] | "total";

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

type NetFunding = (typeof netFundingOptions)[number];

type ChartState = {
	selectedPartner: AllOrgTypes;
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

export function d3Chart(containerDivNode: HTMLDivElement): Draw {
	const containerDiv = d3.select(containerDivNode);

	const width = 512,
		parallelPanelHeight = 340,
		padding = [6, 10, 32, 10],
		height = padding[0] + padding[2] + parallelPanelHeight,
		parallelTickPadding = 26,
		percentNumberPadding = 8,
		circleRadius = 4,
		parallelTooltipWidth = 280,
		underApprovalColor = "#E56A54",
		percentagePadding = 22,
		formatMoney0Decimals = d3.format(",.0f"),
		formatPercent = d3.format(".0%"),
		duration = 1000,
		shortDuration = 500,
		chartState: ChartState = {
			selectedPartner: "total",
			netFunding: 2,
		};

	const buttonsDiv = containerDiv
		.append("div")
		.attr("class", "pbialpButtonsDiv");

	const panelsContainerDIv = containerDiv
		.append("div")
		.attr("class", "pbialpPanelsContainerDiv");

	const legendDiv = containerDiv
		.append("div")
		.attr("class", "pbialpLegendDiv");

	const svgDiv = panelsContainerDIv
		.append("div")
		.attr("class", "pbialpSvgDiv");

	const svg = svgDiv
		.append("svg")
		.attr("viewBox", "0 0 " + width + " " + height)
		.style("background-color", "white");

	const tooltip = containerDiv
		.append("div")
		.attr("id", "pbialptooltipdiv")
		.style("display", "none");

	const parallelPanel = {
		main: svg
			.append("g")
			.attr("class", "pbialpParallelPanel")
			.attr(
				"transform",
				"translate(" + padding[3] + "," + padding[0] + ")",
			),
		width: width - padding[1] - padding[3],
		height: parallelPanelHeight,
		padding: [16, 0, 22, 0],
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

	const xScaleParallel = d3
		.scalePoint()
		.domain(partnerList)
		.range([
			parallelPanel.padding[3],
			parallelPanel.width - parallelPanel.padding[1],
		])
		.padding(0.5);

	const yScaleParallel = d3
		.scaleLinear()
		.range([
			parallelPanel.height - parallelPanel.padding[2],
			parallelPanel.padding[0],
		]);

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

	const groupXAxisParallel = parallelPanel.main
		.append("g")
		.attr("class", "pbialpgroupXAxisParallel")
		.attr(
			"transform",
			"translate(0," +
				(parallelPanel.height - parallelPanel.padding[2]) +
				")",
		);

	function draw(rawData: AllocationsLollipopObject[]) {
		let data = processData(rawData);

		createLegend();

		createButtonsPanel();

		createParallelPanel(data);

		function createLegend() {
			legendDiv.style("opacity", chartState.netFunding === 1 ? 0 : 1);

			legendDiv
				.append("span")
				.attr(
					"class",
					"pbialpLegendTextNetFunding pbialpLegendTextNetFundingAsterisk",
				)
				.style("color", underApprovalColor)
				.text("*");

			legendDiv
				.append("span")
				.attr("class", "pbialpLegendTextNetFunding")
				.style("color", "#666")
				.html(
					"National Partners includes funding to National NGOs, Government/Others and Private Contractors.",
				);

			//end of createLegend
		}

		function createButtonsPanel() {
			let buttonsPartners = buttonsDiv
				.selectAll<
					HTMLButtonElement,
					NetFunding
				>(".pbialpbuttonsPartners")
				.data(netFundingOptions);

			const buttonsPartnersEnter = buttonsPartners
				.enter()
				.append("button")
				.attr("class", "pbialpbuttonsPartners")
				.html(function (d) {
					if (d === 1) {
						return "Direct Partners";
					} else if (d === 2) {
						return "Net Funding";
					}
				});

			buttonsPartners = buttonsPartnersEnter.merge(buttonsPartners);

			buttonsPartners.classed("selected", function (d) {
				return d === chartState.netFunding;
			});

			buttonsPartners.on("click", clickButtons);

			//end of createButtonsPanel
		}

		function createParallelPanel(cbpfsArray: Data) {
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
				.datum(function (d) {
					return d.parallelData;
				})
				.attr("class", "contributionColorStroke")
				.style("stroke-width", "2px")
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
				.attr("class", "contributionColorFill")
				.attr("r", circleRadius)
				.attr("cx", function (d) {
					return xScaleParallel(d.partner) || 0;
				})
				.attr("cy", yScaleParallel(0));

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
				.append("text")
				.attr("class", "pbialpPercentagesText")
				.attr("filter", "url(#backgroundFilter)")
				.attr("x", function (d) {
					return xScaleParallel(d.partner) || 0;
				})
				.attr("y", yScaleParallel(0))
				.attr("text-anchor", "middle")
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

			const updateText = cbpfParallelGroup
				.selectAll<
					SVGTextElement,
					ParallelDatum
				>(".pbialpPercentagesText")
				.data(
					function (d) {
						return d.parallelData;
					},
					function (d) {
						return d.partner;
					},
				);

			updateText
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

			updateText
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

			const circles = cbpfParallelGroup
				.selectAll<SVGCircleElement, ParallelDatum>("circle")
				.data(
					function (d) {
						return d.parallelData;
					},
					function (d) {
						return d.partner;
					},
				);

			circles
				.on("mouseover", mouseOverSelectedCircles)
				.on("mouseout", mouseOutSelectedCircles);

			circles
				.transition()
				.duration(duration)
				.attr("cx", function (d) {
					return xScaleParallel(d.partner) || 0;
				})
				.attr("cy", function (d) {
					return yScaleParallel(d.percentage);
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

		function clickButtons(_event: MouseEvent, d: NetFunding) {
			chartState.netFunding = d;

			buttonsDiv
				.selectAll(".pbialpbuttonsPartners")
				.classed("selected", function (e) {
					return e === chartState.netFunding;
				});

			data = processData(rawData);

			createParallelPanel(data);

			legendDiv.style("opacity", chartState.netFunding === 1 ? 0 : 1);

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

			if (datum.value) {
				tooltip
					.style("display", "block")
					.html(
						"<strong><span class='contributionColorDarkerHTMLcolor'>" +
							thisCbpf +
							"</span></strong><br style='line-height:170%;'/>Partner: <strong>" +
							(datum.partner === "National NGO" &&
							chartState.netFunding === 2
								? "National Partners"
								: datum.partner) +
							"</strong><br style='line-height:170%;'/><div>Allocations: $" +
							formatMoney0Decimals(datum.value) +
							"<br>(" +
							~~(datum.percentage * 10000) / 100 +
							"% of total)</div><br style='line-height:170%;'/>Allocation modalities for this partner:<div id=pbialpParallelTooltipBar></div><div style='margin:0px;display:flex;flex-wrap:wrap;width:" +
							parallelTooltipWidth +
							"px;'><div style='display:flex;flex:0 54%;white-space:pre;'>Standard <span style='color: #888;'>(" +
							formatPercent(datum.standard / datum.value) +
							")</span>:</div><div style='display:flex;flex:0 46%;justify-content:flex-end;'><span class='contributionColorDarkerHTMLcolor'>$" +
							formatMoney0Decimals(datum.standard) +
							"</span></div><div style='display:flex;flex:0 54%;white-space:pre;'>Reserve <span style='color: #888;'>(" +
							formatPercent(datum.reserve / datum.value) +
							")</span>:</div><div style='display:flex;flex:0 46%;justify-content:flex-end;'><span class='contributionColorHTMLcolor'>$" +
							formatMoney0Decimals(datum.reserve) +
							"</span></div><div style='display:flex;flex:0 54%;white-space:pre;'>Under Approval:</div><div style='display:flex;flex:0 46%;justify-content:flex-end;'>$" +
							formatMoney0Decimals(datum.underApproval) +
							"</div></div>",
					);

				createTooltipBar(
					"pbialpParallelTooltipBar",
					parallelTooltipWidth,
					datum.value,
					datum.standard,
					datum.reserve,
				);
			} else {
				tooltip
					.style("display", "block")
					.html(
						"<strong><span class='contributionColorDarkerHTMLcolor'>" +
							thisCbpf +
							"</span></strong><br style='line-height:170%;'/>Partner: " +
							datum.partner +
							"<br style='line-height:170%;'/>Allocations: $" +
							formatMoney0Decimals(datum.value),
					);
			}

			const mouse = d3.pointer(event, parallelPanel.main.node());

			const thisBox = this.getBoundingClientRect();

			const parallelPanelBox = parallelPanel.main
				.node()!
				.getBoundingClientRect();

			const containerBox = containerDiv.node()!.getBoundingClientRect();

			const tooltipBox = tooltip.node()!.getBoundingClientRect();

			const thisOffsetTop = thisBox.top - containerBox.top;

			const thisOffsetLeft =
				parallelPanelBox.left -
				containerBox.left +
				(parallelPanelBox.width - tooltipBox.width) / 2;

			tooltip
				.style(
					"top",
					mouse[1] >
						parallelPanel.height + padding[3] - tooltipBox.height
						? thisOffsetTop - tooltipBox.height - 8 + "px"
						: thisOffsetTop + 20 + "px",
				)
				.style("left", thisOffsetLeft + "px");

			//end of mouseOverSelectedCircles
		}

		function mouseOutSelectedCircles() {
			tooltip.style("display", "none");
		}

		function createTooltipBar(
			container: string,
			containerWidth: number,
			total: number,
			property1: number,
			property2: number,
		) {
			const containerDiv = d3.select("#" + container);

			containerDiv
				.style("margin-bottom", "4px")
				.style("margin-top", "4px")
				.style("width", containerWidth + "px");

			const scaleDiv = d3
				.scaleLinear()
				.domain([0, total])
				.range([0, containerWidth]);

			const div1 = containerDiv
				.append("div")
				.style("float", "left")
				.classed("contributionColorDarkerHTMLbc", true)
				.style("height", "14px")
				.style("width", "0px")
				.style(
					"border-right",
					scaleDiv(property1) < 1
						? "0px solid white"
						: "1px solid white",
				);

			div1.transition()
				.duration(shortDuration)
				.style("width", scaleDiv(property1) + "px");

			const div2 = containerDiv
				.append("div")
				.classed("contributionColorHTMLbc", true)
				.style("margin-left", "0px")
				.style("height", "14px")
				.style("width", "0px");

			div2.transition()
				.duration(shortDuration)
				.style("margin-left", scaleDiv(property1) + 1 + "px")
				.style("width", scaleDiv(property2) + "px");

			//end of createTooltipBar
		}

		//end of draw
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
