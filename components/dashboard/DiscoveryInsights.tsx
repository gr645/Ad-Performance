import type { DiscoveryInsights as DiscoveryData, GroupMetrics } from '@/lib/types'
import { money, formatRoas, formatNumber } from '@/lib/format'
import styles from '@/app/page.module.css'

interface DiscoveryInsightsProps {
  discovery: DiscoveryData
}

export function DiscoveryInsights({ discovery }: DiscoveryInsightsProps) {
  return (
    <section className={styles.discoverySection}>
      <div className={styles.sectionHeading}>
        <div>
          <span className={styles.monoLabel}>DISCOVERY INSIGHTS</span>
          <h3>Automatically surfaced performance patterns</h3>
        </div>
      </div>

      <div className={styles.discoveryGrid}>
        <InsightCard
          label="Highest ROAS Platform"
          value={discovery.highestRoasPlatform?.name || '—'}
          metric={discovery.highestRoasPlatform ? formatRoas(discovery.highestRoasPlatform.blendedRoas) : '—'}
          detail={discovery.highestRoasPlatform ? `${discovery.highestRoasPlatform.ads} ads · ${money(discovery.highestRoasPlatform.spend)} spend` : 'No data'}
        />
        <InsightCard
          label="Highest Waste Platform"
          value={discovery.highestWastePlatform?.name || '—'}
          metric={discovery.highestWastePlatform ? money(discovery.highestWastePlatform.wastedSpend) : '—'}
          detail={discovery.highestWastePlatform ? `${discovery.highestWastePlatform.kill} kill ads` : 'No waste detected'}
          tone="danger"
        />
        <InsightCard
          label="Highest ROAS Audience"
          value={discovery.highestRoasAudience?.name || '—'}
          metric={discovery.highestRoasAudience ? formatRoas(discovery.highestRoasAudience.blendedRoas) : '—'}
          detail={discovery.highestRoasAudience ? `${discovery.highestRoasAudience.ads} ads` : 'No data'}
        />
        <InsightCard
          label="Highest Waste Audience"
          value={discovery.highestWasteAudience?.name || '—'}
          metric={discovery.highestWasteAudience ? money(discovery.highestWasteAudience.wastedSpend) : '—'}
          detail={discovery.highestWasteAudience ? `${discovery.highestWasteAudience.kill} kill ads` : 'No waste detected'}
          tone="danger"
        />
        <InsightCard
          label="Best Creative Theme"
          value={discovery.bestCreativeTheme?.name || '—'}
          metric={discovery.bestCreativeTheme ? formatRoas(discovery.bestCreativeTheme.blendedRoas) : '—'}
          detail={discovery.bestCreativeTheme ? `${discovery.bestCreativeTheme.scale} scale candidates` : 'No data'}
          tone="success"
        />
        <InsightCard
          label="Worst Creative Theme"
          value={discovery.worstCreativeTheme?.name || '—'}
          metric={discovery.worstCreativeTheme ? formatRoas(discovery.worstCreativeTheme.blendedRoas) : '—'}
          detail={discovery.worstCreativeTheme ? `${discovery.worstCreativeTheme.kill} kill ads` : 'No data'}
          tone="danger"
        />
        <InsightCard
          label="Highest Converting Segment"
          value={discovery.highestConvertingSegment?.name || '—'}
          metric={discovery.highestConvertingSegment ? formatNumber(discovery.highestConvertingSegment.avgConversionRate * 100) + '%' : '—'}
          detail={discovery.highestConvertingSegment ? `${discovery.highestConvertingSegment.ads} ads in segment` : 'No data'}
        />
        <InsightCard
          label="Largest Waste Source"
          value={discovery.largestWasteSource?.name || '—'}
          metric={discovery.largestWasteSource ? money(discovery.largestWasteSource.wastedSpend) : '—'}
          detail={discovery.largestWasteSource ? `${formatRoas(discovery.largestWasteSource.blendedRoas)} blended ROAS` : 'No waste detected'}
          tone="danger"
        />
      </div>

      <div className={styles.avgRoasGrid}>
        <AvgRoasTable title="Average ROAS by Platform" rows={discovery.avgRoasByPlatform.slice(0, 6)} />
        <AvgRoasTable title="Average ROAS by Audience" rows={discovery.avgRoasByAudience.slice(0, 6)} />
        <AvgRoasTable title="Average ROAS by Creative" rows={discovery.avgRoasByCreative.slice(0, 6)} />
      </div>
    </section>
  )
}

function InsightCard({
  label,
  value,
  metric,
  detail,
  tone,
}: {
  label: string
  value: string
  metric: string
  detail: string
  tone?: 'danger' | 'success'
}) {
  return (
    <article className={`${styles.insightCard} ${tone === 'danger' ? styles.insightDanger : ''} ${tone === 'success' ? styles.insightSuccess : ''}`}>
      <span className={styles.monoLabel}>{label}</span>
      <strong>{value}</strong>
      <em>{metric}</em>
      <small>{detail}</small>
    </article>
  )
}

function AvgRoasTable({ title, rows }: { title: string; rows: GroupMetrics[] }) {
  return (
    <div className={styles.avgRoasBox}>
      <span className={styles.monoLabel}>{title}</span>
      {rows.length ? (
        <table>
          <thead>
            <tr>
              <th>Segment</th>
              <th>Blended ROAS</th>
              <th>Spend</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.name}>
                <td>{row.name}</td>
                <td className={styles.num}>{formatRoas(row.blendedRoas)}</td>
                <td className={styles.num}>{money(row.spend)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className={styles.emptyInline}>No segment data available.</p>
      )}
    </div>
  )
}
