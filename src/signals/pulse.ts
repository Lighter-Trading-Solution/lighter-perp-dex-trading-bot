export function pulse(closes: number[]): "long" | "short" | "flat" {
  if (closes.length < 5) return "flat";
  const a = closes[closes.length - 1]!;
  const b = closes[closes.length - 5]!;
  const ret = (a - b) / b;
  if (ret > 0.002) return "long";
  if (ret < -0.002) return "short";
  return "flat";
}
