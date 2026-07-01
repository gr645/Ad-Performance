import type { BudgetReallocation as BudgetData } from '@/lib/types'
import { money, formatRoas } from '@/lib/format'
import styles from '@/app/page.module.css'

interface BudgetReallocationProps {
  budget: BudgetData
}

export function BudgetReallocation({ budget }: BudgetReallocationProps) {
  const topPause = budget.pauseAds.slice(0, 5)

  return (
    <section className={styles.budgetSection}>
      <div className={styles.sectionHeading}>
        <div>
          <span className={styles.monoLabel}>BUDGET REALLOCATION</span>
          <h3>Where to cut spend and where to reinvest</h3>
        </div>
      </div>

      <div className={styles.budgetGrid}>
        <div className={styles.budgetBox}>
          <h4>Pause These Ads</h4>
          <p className={styles.budgetSubhead}>
            {budget.pauseAds.length} ads · {money(budget.pauseSpend)} recoverable spend
          </p>
          {topPause.length ? (
            <ul className={styles.budgetList}>
              {topPause.map((ad) => (
                <li key={ad.ad_id}>
                  <strong>{ad.ad_id}</strong>
                  <span>{money(ad.spend)} · {formatRoas(ad.roas)} ROAS</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.emptyInline}>No ads flagged for pausing.</p>
          )}
          {budget.pauseAds.length > 5 && (
            <small className={styles.budgetMore}>+{budget.pauseAds.length - 5} more ads</small>
          )}
        </div>

        <div className={styles.budgetBox}>
          <h4>Move Budget Here</h4>
          <p className={styles.budgetSubhead}>Top scale destinations by platform</p>
          {budget.moveBudgetTo.length ? (
            <ul className={styles.budgetList}>
              {budget.moveBudgetTo.map((dest) => (
                <li key={dest.platform}>
                  <strong>{dest.platform}</strong>
                  <span>{formatRoas(dest.roas)} ROAS · {dest.ads} ads · {money(dest.spend)} current</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.emptyInline}>No scale candidates identified yet.</p>
          )}
        </div>

        <div className={styles.budgetBox}>
          <h4>Projected Impact</h4>
          <div className={styles.projectionGrid}>
            <div>
              <span>Current Blended ROAS</span>
              <strong>{formatRoas(budget.currentBlendedRoas)}</strong>
            </div>
            <div>
              <span>Projected Blended ROAS</span>
              <strong className={styles.projectionUp}>{formatRoas(budget.projectedBlendedRoas)}</strong>
            </div>
            <div>
              <span>Est. Revenue Increase</span>
              <strong className={styles.projectionUp}>{money(budget.estimatedRevenueIncrease)}</strong>
            </div>
          </div>
          <p className={styles.budgetNote}>
            Projection assumes pausing kill-list ads and reallocating 50% of recovered spend to top-scale platforms at their current ROAS.
          </p>
        </div>
      </div>
    </section>
  )
}
