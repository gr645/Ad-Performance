import type { GroupMetrics } from '../../lib/types'
import { formatRoas, money } from '../../lib/format'
import styles from '../../app/page.module.css'

export function SignalBoard({ title, rows }: { title: string; rows: GroupMetrics[] }) {
  const maxRoas = Math.max(...rows.map((r) => r.blendedRoas), 0.01)

  return (
    <section className={styles.signalBoard}>
      <span className={styles.monoLabel}>{title}</span>
      {rows.length ? (
        <div className={styles.signalList}>
          {rows.map((row) => (
            <article key={row.name} className={styles.signalRow}>
              <header>
                <strong>{row.name}</strong>
                <span>{formatRoas(row.blendedRoas)}</span>
              </header>
              <div className={styles.signalMeter}>
                <i style={{ width: `${Math.min(100, (row.blendedRoas / maxRoas) * 100)}%` }} />
              </div>
              <footer>
                <span>{row.ads} ads</span>
                <span>{row.scale} scale</span>
                <span>{row.kill} kill</span>
              </footer>
            </article>
          ))}
        </div>
      ) : (
        <p className={styles.emptyInline}>No signal data for this dimension.</p>
      )}
    </section>
  )
}

export function WasteBoard({ rows }: { rows: GroupMetrics[] }) {
  const max = Math.max(...rows.map((row) => row.wastedSpend), 1)

  return (
    <section className={`${styles.signalBoard} ${styles.wasteBoard}`}>
      <span className={styles.monoLabel}>Platform Waste</span>
      <div className={styles.signalList}>
        {rows.length ? (
          rows.map((row) => (
            <article key={row.name} className={styles.signalRow}>
              <header>
                <strong>{row.name}</strong>
                <span>{money(row.wastedSpend)}</span>
              </header>
              <div className={styles.wasteMeter}>
                <i style={{ width: `${Math.max(5, (row.wastedSpend / max) * 100)}%` }} />
              </div>
              <footer>
                <span>{row.kill} kill ads</span>
                <span>{formatRoas(row.blendedRoas)} blended</span>
              </footer>
            </article>
          ))
        ) : (
          <p className={styles.emptyInline}>No mature losing ads found.</p>
        )}
      </div>
    </section>
  )
}
