import type { PortfolioAnalysis } from '../../lib/types'
import { formatRoas, money } from '../../lib/format'
import styles from '../../app/page.module.css'

export function CohortsView({ analysis }: { analysis: PortfolioAnalysis }) {
  const sortedAudiences = [...analysis.audiences].sort((a, b) => b.blendedRoas - a.blendedRoas)
  const sortedPlatforms = [...analysis.platformMetrics].sort((a, b) => b.blendedRoas - a.blendedRoas)

  return (
    <section className={styles.tabContent}>
      <h2>Audience & Platform Cohorts</h2>
      <div className={styles.cohortsGrid}>
        <div className={styles.cohortBox}>
          <h3>Top Audiences by ROAS</h3>
          {sortedAudiences.length ? (
            <table>
              <thead>
                <tr>
                  <th>Audience</th>
                  <th>ROAS</th>
                  <th>Ads</th>
                  <th>Spend</th>
                  <th>Waste</th>
                </tr>
              </thead>
              <tbody>
                {sortedAudiences.slice(0, 8).map((aud) => (
                  <tr key={aud.name}>
                    <td>{aud.name}</td>
                    <td className={styles.num}>{formatRoas(aud.blendedRoas)}</td>
                    <td className={styles.num}>{aud.ads}</td>
                    <td className={styles.num}>{money(aud.spend)}</td>
                    <td className={styles.num}>{money(aud.wastedSpend)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className={styles.emptyInline}>No audience data available.</p>
          )}
        </div>

        <div className={styles.cohortBox}>
          <h3>Platform Performance</h3>
          {sortedPlatforms.length ? (
            <table>
              <thead>
                <tr>
                  <th>Platform</th>
                  <th>Blended ROAS</th>
                  <th>Total Spend</th>
                  <th>Revenue</th>
                  <th>Waste</th>
                </tr>
              </thead>
              <tbody>
                {sortedPlatforms.map((plat) => (
                  <tr key={plat.name}>
                    <td>{plat.name}</td>
                    <td className={styles.num}>{formatRoas(plat.blendedRoas)}</td>
                    <td className={styles.num}>{money(plat.spend)}</td>
                    <td className={styles.num}>{money(plat.revenue)}</td>
                    <td className={styles.num}>{money(plat.wastedSpend)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className={styles.emptyInline}>No platform data available.</p>
          )}
        </div>
      </div>
    </section>
  )
}
