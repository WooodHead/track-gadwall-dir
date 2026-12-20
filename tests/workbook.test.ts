import assert from "node:assert/strict";
import test from "node:test";
import { unzipSync } from "fflate";
import { buildAnalyticsWorkbook } from "../src/lib/workbook";

test("sample and pro workbooks produce valid 5-sheet xlsx archives", () => {
  for (const sampleOnly of [true, false]) {
    const bytes = buildAnalyticsWorkbook({
      sampleOnly,
      eventsK: 1500,
      replaysK: 4,
      seats: 5,
      sites: 5,
      cycle: "annual",
    });
    assert.ok(bytes.byteLength > 5000, `Workbook too small: ${bytes.byteLength}`);
    const zip = unzipSync(bytes);
    const names = Object.keys(zip);
    assert.ok(names.includes("xl/workbook.xml"));
    for (let i = 1; i <= 5; i++) {
      assert.ok(names.includes(`xl/worksheets/sheet${i}.xml`), `Missing sheet${i}.xml`);
    }
    const calcXml = new TextDecoder().decode(zip["xl/worksheets/sheet2.xml"]);
    assert.ok(calcXml.includes("1500"), "Expected eventsK=1500 in Calculator sheet");
    assert.ok(calcXml.includes("annual"), "Expected annual cycle in Calculator sheet");
  }
});
