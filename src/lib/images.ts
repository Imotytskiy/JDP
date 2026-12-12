export function imageWidths(width: number, requested: number[]) {
  return [...new Set(requested.map((candidate) => Math.min(candidate, width)))];
}
