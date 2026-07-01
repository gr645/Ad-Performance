export function numeric(value: unknown): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

export function sum<T>(items: T[], key: keyof T): number {
  return items.reduce((total, item) => total + numeric(item[key]), 0)
}

export function quantile(values: number[], q: number): number {
  const sorted = values.filter(Number.isFinite).sort((a, b) => a - b)
  if (!sorted.length) return 0
  const index = (sorted.length - 1) * q
  const lower = Math.floor(index)
  const upper = Math.ceil(index)
  const weight = index - lower
  return sorted[lower] * (1 - weight) + sorted[upper] * weight
}

export function percentileRank(value: number, values: number[]): number {
  const sorted = values.filter(Number.isFinite).sort((a, b) => a - b)
  if (!sorted.length) return 0
  const below = sorted.filter((v) => v < value).length
  const equal = sorted.filter((v) => v === value).length
  return ((below + equal * 0.5) / sorted.length) * 100
}

export function median(values: number[]): number {
  return quantile(values, 0.5)
}
