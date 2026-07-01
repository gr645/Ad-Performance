import type { PortfolioAnalysis } from '@/lib/types'
import { money, formatRoas, percent } from '@/lib/format'
import styles from '@/app/page.module.css'

interface InsightsViewProps {
  analysis: PortfolioAnalysis
}

export function InsightsView({ analysis }: InsightsViewProps) {
  const { groups, platformMetrics, themes, scoredAds } = analysis

  const actionBreakdown = [
    { label: 'Kill', count: groups.kill.length, spend: groups.kill.reduce((s, a) => s + a.spend, 0), color: 'var(--red)' },
    { label: 'Scale', count: groups.scale.length, spend: groups.scale.reduce((s, a) => s + a.spend, 0), color: 'var(--green)' },
    { label: 'Optimize', count: groups.optimize.length, spend: groups.optimize.reduce((s, a) => s + a.spend, 0), color: 'var(--blue)' },
    { label: 'Watch', count: groups.watch.length, spend: groups.watch.reduce((s, a) => s + a.spend, 0), color: 'var(--amber)' },
    { label: 'Testing', count: groups.testing.length, spend: groups.testing.reduce((s, a) => s + a.spend, 0), color: '#69716c' },
  ]

  const maxActionSpend = Math.max(...actionBreakdown.map((a) => a.spend), 1)
  const maxPlatformSpend = Math.max(...platformMetrics.map((p) => p.spend), 1)

  const roasBuckets = [
    { label: '< 1x', count: 0, spend: 0 },
    { label: '1–1.5x', count: 0, spend: 0 },
    { label: '1.5–2x', count: 0, spend: 0 },
    { label: '2–3x', count: 0, spend: 0 },
    { label: '> 3x', count: 0, spend: 0 },
  ]

  for (const ad of scoredAds) {
    let bucket = roasBuckets[4]
    if (ad.roas < 1) bucket = roasBuckets[0]
    else if (ad.roas < 1.5) bucket = roasBuckets[1]
    else if (ad.roas < 2) bucket = roasBuckets[2]
    else if (ad.roas < 3) bucket = roasBuckets[3]
    bucket.count += 1
    bucket.spend += ad.spend
  }

  const maxRoasBucket = Math.max(...roasBuckets.map((b) => b.count), 1)

  return (
    <section className={styles.tabContent}>
      <h2>Portfolio Insights</h2>
      <p className={styles.insightsIntro}>
        Derived from current live data — no historical time-series available from the API.
      </p>

      <div className={styles.trendsGrid}>
        <div className={styles.trendCard}>
          <h3>Spend by Platform</h3>
          <div className={styles.miniChart}>
            {platformMetrics.slice(0, 8).map((p) => (
              <div
                key={p.name}
                className={styles.bar}
                style={{ height: `${Math.max(10, (p.spend / maxPlatformSpend) * 80)}%` }}
                title={`${p.name}: ${money(p.spend)}`}
              />
            ))}
          </div>
          <p className={styles.trendLabel}>
            {platformMetrics.slice(0, 8).map((p) => p.name).join(' · ')}
          </p>
        </div>

        <div className={styles.trendCard}>
          <h3>ROAS Distribution</h3>
          <div className={styles.miniChart}>
            {roasBuckets.map((b) => (
              <div
                key={b.label}
                className={styles.bar}
                style={{ height: `${Math.max(10, (b.count / maxRoasBucket) * 80)}%`, backgroundColor: 'var(--green)' }}
                title={`${b.label}: ${b.count} ads`}
              />
            ))}
          </div>
          <p className={styles.trendLabel}>
            {roasBuckets.map((b) => `${b.label} (${b.count})`).join(' · ')}
          </p>
        </div>

        <div className={styles.trendCard}>
          <h3>Action Breakdown by Spend</h3>
          <div className={styles.miniChart}>
            {actionBreakdown.map((a) => (
              <div
                key={a.label}
                className={styles.bar}
                style={{ height: `${Math.max(10, (a.spend / maxActionSpend) * 80)}%`, backgroundColor: a.color }}
                title={`${a.label}: ${money(a.spend)} (${a.count} ads)`}
              />
            ))}
          </div>
          <p className={styles.trendLabel}>
            {actionBreakdown.map((a) => `${a.label}: ${a.count}`).join(' · ')}
          </p>
        </div>
      </div>

      <div className={styles.insightsDetailGrid}>
        <div className={styles.cohortBox}>
          <h3>Top Creative Themes by Spend</h3>
          <table>
            <thead>
              <tr>
                <th>Theme</th>
                <th>Spend</th>
                <th>ROAS</th>
                <th>Action Mix</th>
              </tr>
            </thead>
            <tbody>
              {[...themes].sort((a, b) => b.spend - a.spend).slice(0, 8).map((t) => (
                <tr key={t.name}>
                  <td>{t.name}</td>
                  <td className={styles.num}>{money(t.spend)}</td>
                  <td className={styles.num}>{formatRoas(t.blendedRoas)}</td>
                  <td>{t.kill}K / {t.scale}S / {t.testing}T</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={styles.cohortBox}>
          <h3>Confidence Distribution</h3>
          <table>
            <thead>
              <tr>
                <th>Level</th>
                <th>Ads</th>
                <th>Spend Share</th>
              </tr>
            </thead>
            <tbody>
              {(['High', 'Medium', 'Low'] as const).map((level) => {
                const levelAds = scoredAds.filter((a) => a.confidence === level)
                const levelSpend = levelAds.reduce((s, a) => s + a.spend, 0)
                return (
                  <tr key={level}>
                    <td>{level}</td>
                    <td className={styles.num}>{levelAds.length}</td>
                    <td className={styles.num}>{percent(levelSpend / (analysis.totals.spend || 1))}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
