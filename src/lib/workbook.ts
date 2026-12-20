import { commercialPricedItems, ossItems, type AnalyticsInput, type AnalyticsItem, type AnalyticsTier } from "./catalog";
import { buildXlsxBytes, type Cell, type Sheet } from "./xlsx";

const s = (v: string | number | null | undefined): Cell => ({ v: v === null || v === undefined ? "" : v });
const f = (formula: string): Cell => ({ f: formula });

function col(idx: number): string {
  let n = idx + 1;
  let out = "";
  while (n > 0) {
    const r = (n - 1) % 26;
    out = String.fromCharCode(65 + r) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
}

function tierSnippet(r: number, baseCol: number): { cond: string; cost: string } {
  const cAnn = col(baseCol + 1);
  const cMo = col(baseCol + 2);
  const cPerSeat = col(baseCol + 3);
  const cMaxEv = col(baseCol + 4);
  const cMaxRep = col(baseCol + 5);
  const cMaxSeats = col(baseCol + 6);
  const cMaxSites = col(baseCol + 7);
  const cOvEv = col(baseCol + 8);
  const cOvRep = col(baseCol + 9);

  // Calculator!B4=eventsK, B5=replaysK, B6=seats, B7=sites, B8=cycle
  const ev = "Calculator!$B$4";
  const rep = "Calculator!$B$5";
  const seats = "Calculator!$B$6";
  const sites = "Calculator!$B$7";
  const cyc = "Calculator!$B$8";

  const cond = `AND(${cAnn}${r}<>"",OR(${cMaxSeats}${r}=0,${seats}<=${cMaxSeats}${r}),OR(${cMaxSites}${r}=0,${sites}<=${cMaxSites}${r}),OR(${cMaxEv}${r}=0,${cOvEv}${r}>0,${ev}<=${cMaxEv}${r}),OR(${cMaxRep}${r}=0,${cOvRep}${r}>0,${rep}<=${cMaxRep}${r}))`;
  const base = `IF(${cyc}="annual",${cAnn}${r},${cMo}${r})`;
  const seatCost = `IF(${cPerSeat}${r}=1,${base}*MAX(1,${seats}),${base})`;
  const evOv = `IF(AND(${cOvEv}${r}>0,${ev}>${cMaxEv}${r}),((${ev}-${cMaxEv}${r})/100)*${cOvEv}${r},0)`;
  const repOv = `IF(AND(${cOvRep}${r}>0,${rep}>${cMaxRep}${r}),(${rep}-${cMaxRep}${r})*${cOvRep}${r},0)`;
  const cost = `ROUND(${seatCost}+${evOv}+${repOv},2)`;
  return { cond, cost };
}

function encodeTier(t?: AnalyticsTier): Cell[] {
  if (!t) return [s(""), s(""), s(""), s(0), s(0), s(0), s(0), s(0), s(0), s(0)];
  return [
    s(t.name),
    s(t.annualMonthly),
    s(t.monthly),
    s(t.perSeat ? 1 : 0),
    s(t.maxEventsK ?? 0),
    s(t.maxReplaysK ?? 0),
    s(t.maxSeats ?? 0),
    s(t.maxSites ?? 0),
    s(t.overagePer100kEvents ?? 0),
    s(t.overagePer1kReplays ?? 0),
  ];
}

export interface WorkbookOptions extends AnalyticsInput {
  sampleOnly: boolean;
}

export function buildAnalyticsWorkbook(opts: WorkbookOptions): Uint8Array {
  const commRows: AnalyticsItem[] = opts.sampleOnly ? commercialPricedItems.slice(0, 10) : commercialPricedItems;
  const ossRows: AnalyticsItem[] = opts.sampleOnly ? ossItems.slice(0, 6) : ossItems;
  const maxTiers = 5;

  const tierHeaders: string[] = [];
  for (let i = 1; i <= maxTiers; i++) {
    tierHeaders.push(`T${i} Name`, `T${i} Ann$/mo`, `T${i} Mo$/mo`, `T${i} PerSeat`, `T${i} MaxEvK`, `T${i} MaxRepK`, `T${i} MaxSeats`, `T${i} MaxSites`, `T${i} Ov100kEv`, `T${i} Ov1kRep`);
  }

  const commData: Cell[][] = [[
    s("Slug"), s("Platform"), s("Category"), s("Billing Model"),
    s("Est Monthly USD"), s("Est Annual USD"), s("Active Tier"),
    s("Pricing URL"), ...tierHeaders.map(s),
  ]];

  for (let i = 0; i < commRows.length; i++) {
    const it = commRows[i];
    const r = i + 2;
    const tiers = it.pricing.tiers ?? [];
    let costExpr = '"Custom"';
    let nameExpr = '"Custom"';
    for (let ti = Math.min(tiers.length, maxTiers) - 1; ti >= 0; ti--) {
      const bc = 8 + ti * 10;
      const snip = tierSnippet(r, bc);
      costExpr = `IF(${snip.cond},${snip.cost},${costExpr})`;
      nameExpr = `IF(${snip.cond},${col(bc)}${r},${nameExpr})`;
    }
    const cells: Cell[] = [];
    for (let ti = 0; ti < maxTiers; ti++) cells.push(...encodeTier(tiers[ti]));
    commData.push([
      s(it.slug), s(it.name), s(it.categoryKey), s(it.pricing.billingModel),
      f(costExpr), f(`IF(ISNUMBER(E${r}),ROUND(E${r}*12,2),"Custom")`), f(nameExpr),
      s(it.pricing.pricingUrl), ...cells,
    ]);
  }
  const lastComm = commRows.length + 1;

  const calcRows: Cell[][] = [
    [s("TrackGadwall — Analytics Cost Calculator (2026)"), s("")],
    [s("Edit Column B inputs to recalculate all sheets automatically."), s("")],
    [s("Parameter"), s("Value")],
    [s("Monthly Events / Pageviews (k)"), s(opts.eventsK)],
    [s("Monthly Session Recordings (k)"), s(opts.replaysK)],
    [s("Team Seats"), s(opts.seats)],
    [s("Tracked Sites / Projects"), s(opts.sites)],
    [s("Billing Cycle (annual or monthly)"), s(opts.cycle)],
    [s(""), s("")],
    [s("Snapshot Metric"), s("Calculated")],
    [s("Commercial Platforms Evaluated"), f(`COUNTA('Commercial Tiers'!B2:B${lastComm})`)],
    [s("Self-Serve Priced Matches"), f(`COUNT('Commercial Tiers'!E2:E${lastComm})`)],
    [s("Free Tier Matches ($0)"), f(`COUNTIF('Commercial Tiers'!E2:E${lastComm},0)`)],
    [s("Custom / Over-Cap Matches"), f(`COUNTIF('Commercial Tiers'!E2:E${lastComm},"Custom")`)],
    [s("Lowest Self-Serve Monthly (USD)"), f(`IF(COUNT('Commercial Tiers'!E2:E${lastComm})>0,MIN('Commercial Tiers'!E2:E${lastComm}),0)`)],
    [s("Average Self-Serve Monthly (USD)"), f(`IF(COUNT('Commercial Tiers'!E2:E${lastComm})>0,ROUND(AVERAGE('Commercial Tiers'!E2:E${lastComm}),2),0)`)],
    [s("Highest Self-Serve Monthly (USD)"), f(`IF(COUNT('Commercial Tiers'!E2:E${lastComm})>0,MAX('Commercial Tiers'!E2:E${lastComm}),0)`)],
    [s("Open-Source Self-Hosted Options"), f(`COUNTA('Open-Source Self-Hosted'!B2:B${ossRows.length + 1})`)],
    [s("Disclaimer"), s("Public list-price estimates only; verify enterprise contracts directly with vendors.")],
  ];

  const ossData: Cell[][] = [["Slug", "Platform", "Category", "License", "GitHub Stars", "Website", "Repo URL", "Note"].map(s)];
  for (const it of ossRows) {
    ossData.push([s(it.slug), s(it.name), s(it.categoryKey), s(it.pricing.ossLicense || "OSS"), s(it.pricing.githubStars ?? 0), s(it.website), s(it.pricing.pricingUrl), s(it.pricing.note)]);
  }

  const summaryRows: Cell[][] = [
    [s("TrackGadwall — Analytics Procurement Workbook"), s(opts.sampleOnly ? "Free 10-Platform Sample" : "Pro Full Edition ($12)")],
    [s("Verified Date"), s("2026-12-20")],
    [s("Website"), s("https://trackgadwall.windseed.app")],
    [s(""), s("")],
    [s("Metric"), s("Value")],
    [s("Edition Commercial Rows"), f(`COUNTA('Commercial Tiers'!B2:B${lastComm})`)],
    [s("Edition Open-Source Rows"), f(`COUNTA('Open-Source Self-Hosted'!B2:B${ossRows.length + 1})`)],
    [s("Events Input (k/mo)"), f("Calculator!B4")],
    [s("Recordings Input (k/mo)"), f("Calculator!B5")],
    [s("Seats Input"), f("Calculator!B6")],
    [s("Sites Input"), f("Calculator!B7")],
    [s("Billing Cycle"), f("Calculator!B8")],
    [s("Self-Serve Priced Matches"), f("Calculator!B12")],
    [s("Custom / Over-Cap Matches"), f("Calculator!B14")],
    [s("Average Self-Serve Monthly (USD)"), f("Calculator!B16")],
    [s("Note"), s(opts.sampleOnly ? "Upgrade to Pro ($12 one-time) at https://trackgadwall.windseed.app/pricing for all verified rows." : "Full dataset included. Adjust Calculator inputs to model growth spikes.")],
  ];

  const rubricRows: Cell[][] = [
    ["Evaluation Criterion", "Weight", "Vendor A (1-5)", "Vendor B (1-5)", "Vendor A Score", "Vendor B Score", "Procurement Question"].map(s),
    [s("Volume & overage predictability"), s(25), s(4), s(3), f("B2*C2/5"), f("B2*D2/5"), s("Clear pricing curve when traffic doubles or spikes seasonally?")],
    [s("Privacy & cookieless support"), s(20), s(5), s(4), f("B3*C3/5"), f("B3*D3/5"), s("EU residency, IP anonymization, and consent-free options?")],
    [s("Product funnels & retention"), s(20), s(4), s(4), f("B4*C4/5"), f("B4*D4/5"), s("Funnels, cohorts, custom events, and revenue attribution?")],
    [s("Session recordings & heatmaps"), s(15), s(3), s(4), f("B5*C5/5"), f("B5*D5/5"), s("Masking controls and affordable recording quotas?")],
    [s("Data export & SQL access"), s(10), s(4), s(4), f("B6*C6/5"), f("B6*D6/5"), s("Raw CSV/API/BigQuery export with no lock-in fees?")],
    [s("Team seats & SSO"), s(10), s(4), s(4), f("B7*C7/5"), f("B7*D7/5"), s("Unlimited viewers/members vs steep per-seat charges?")],
    [s("Total Weighted Score"), f("SUM(B2:B7)"), s(""), s(""), f("SUM(E2:E7)"), f("SUM(F2:F7)"), s("Compare score vs annual TCO on Commercial Tiers tab.")],
  ];

  const sheets: Sheet[] = [
    { name: "Summary", rows: summaryRows, widths: [34, 46] },
    { name: "Calculator", rows: calcRows, widths: [34, 24] },
    { name: "Commercial Tiers", rows: commData, widths: [16, 22, 18, 16, 16, 16, 18, 36, ...tierHeaders.map(() => 13)] },
    { name: "Open-Source Self-Hosted", rows: ossData, widths: [18, 22, 18, 16, 14, 34, 40, 46] },
    { name: "Procurement Rubric", rows: rubricRows, widths: [34, 10, 14, 14, 14, 14, 48] },
  ];
  return buildXlsxBytes(sheets);
}
