import type { ExecutiveSummary as ExecutiveSummaryData } from '@/lib/types'
import { money, formatRoas, percent } from '@/lib/format'
import styles from '@/app/page.module.css'

interface ExecutiveSummaryProps {
  summary: ExecutiveSummaryData
  portfolioRoas: number
  wasteShare: number
}

const healthColors: Record<string, string> = {
  Critical: 'var(--red)',
  'At Risk': 'var(--amber)',
  Stable: 'var(--blue)',
  Healthy: 'var(--green)',
}

export function ExecutiveSummary({ summary, portfolioRoas, wasteShare }: ExecutiveSummaryProps) {
  return (
    <section className={styles.executiveSummary}>
      <div className={styles.execHeader}>
        <span className={styles.monoLabel}>EXECUTIVE SUMMARY</span>
        <div className={styles.healthBadge} style={{ background: healthColors[summary.overallHealth] }}>
          {summary.overallHealth} · {summary.healthScore}/100
        </div>
      </div>

      <div className={styles.execGrid}>
        <ExecItem label="Overall Health" value={summary.overallHealth} note={`Portfolio ROAS ${formatRoas(portfolioRoas)}`} />
        <ExecItem label="Money at Risk" value={money(summary.moneyAtRisk)} note={`${percent(wasteShare)} of total spend`} tone="danger" />
        <ExecItem label="Ads to Kill" value={String(summary.adsToKill)} note="Mature underperformers" tone="danger" />
        <ExecItem label="Ads to Scale" value={String(summary.adsToScale)} note="High-confidence winners" tone="success" />
        <ExecItem label="Testing Ads" value={String(summary.testingAds)} note="Awaiting sufficient signal" />
        <ExecItem label="Highest Waste Platform" value={summary.highestWastePlatform} note="Largest waste pool" tone="danger" />
        <ExecItem label="Best Platform" value={summary.bestPlatform} note="Highest blended ROAS" tone="success" />
        <ExecItem label="Best Audience" value={summary.bestAudience} note="Top audience segment" tone="success" />
        <ExecItem label="Best Creative Theme" value={summary.bestCreativeTheme} note="Highest theme ROAS" tone="success" />
        <ExecItem
          label="Revenue Opportunity"
          value={money(summary.estimatedRevenueOpportunity)}
          note="Estimated upside from scaling winners"
          tone="success"
        />
      </div>
    </section>
  )
}

function ExecItem({
  label,
  value,
  note,
  tone,
}: {
  label: string
  value: string
  note: string
  tone?: 'danger' | 'success'
}) {
  return (
    <article
      className={`${styles.execItem} ${tone === 'danger' ? styles.metricDanger : ''} ${tone === 'success' ? styles.metricSuccess : ''}`}
    >
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{note}</small>
    </article>
  )
}
