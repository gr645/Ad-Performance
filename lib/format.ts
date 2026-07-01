const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

export const compactNumber = new Intl.NumberFormat('en-IN', {
  notation: 'compact',
  maximumFractionDigits: 1,
})

const number = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 1,
})

export function money(value: number): string {
  return currency.format(value)
}

export function formatRoas(value: number): string {
  return `${number.format(value)}x`
}

export function percent(value: number): string {
  return `${number.format(value * 100)}%`
}

export function formatNumber(value: number): string {
  return number.format(value)
}

export function actionLabel(action: string): string {
  const labels: Record<string, string> = {
    kill: 'Kill Now',
    scale: 'Scale',
    optimize: 'Fix Funnel',
    watch: 'Watch',
    testing: 'Testing',
  }
  return labels[action] || action
}
