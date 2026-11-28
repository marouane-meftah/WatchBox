import { average, displayValue, numericValue, posterUrl } from "./utils";

test("provides readable fallbacks for missing OMDb values", () => {
  expect(displayValue("N/A")).toBe("—");
  expect(displayValue(undefined, "Unknown")).toBe("Unknown");
  expect(posterUrl("N/A")).toContain("/logo512.png");
});

test("parses numeric metadata and ignores missing values in averages", () => {
  expect(numericValue("123 min")).toBe(123);
  expect(numericValue("N/A")).toBe(null);
  expect(average([8, null, 6])).toBe("7.0");
  expect(average([null, NaN])).toBe("—");
});
