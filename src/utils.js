export function displayValue(value, fallback = "—") {
  return value && value !== "N/A" ? value : fallback;
}

export function posterUrl(poster) {
  return poster && poster !== "N/A"
    ? poster
    : `${process.env.PUBLIC_URL}/logo512.png`;
}

export function numericValue(value) {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function average(values) {
  const numbers = values.filter((value) => Number.isFinite(value));
  if (numbers.length === 0) return "—";
  return (numbers.reduce((sum, value) => sum + value, 0) / numbers.length).toFixed(1);
}
