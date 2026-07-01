import type { ScoredAd, ActionWorkflow } from '../../lib/types'
import { money, formatRoas, actionLabel, formatNumber } from '../../lib/format'
import { EmptyState } from '../EmptyState'
import styles from '../../app/page.module.css'

interface DecisionTableProps {
  ads: ScoredAd[]
  actionWorkflow: ActionWorkflow
  setActionWorkflow: (workflow: ActionWorkflow) => void
}

const confidenceClass: Record<string, string> = {
  High: styles.confidenceHigh,
  Medium: styles.confidenceMedium,
  Low: styles.confidenceLow,
}

export function DecisionTable({ ads, actionWorkflow, setActionWorkflow }: DecisionTableProps) {
  if (!ads.length) {
    return <EmptyState title="No matching ads" message="Adjust your filters or search query to see recommendations." />
  }

  const handleStatusChange = (adId: string, newStatus: string) => {
    setActionWorkflow({
      ...actionWorkflow,
      [adId]: { action: newStatus, date: new Date().toISOString() },
    })
  }

  return (
    <div className={styles.tableShell}>
      <table>
        <thead>
          <tr>
            <th>Ad</th>
            <th>Action</th>
            <th>Confidence</th>
            <th>Status</th>
            <th>Spend</th>
            <th>ROAS</th>
            <th>Days</th>
            <th>Diagnosis</th>
          </tr>
        </thead>
        <tbody>
          {ads.map((ad) => (
            <tr key={ad.ad_id}>
              <td>
                <div className={styles.adCell}>
                  <strong>{ad.ad_id}</strong>
                  <span>
                    {ad.platform} · {ad.creative_theme}
                  </span>
                  <small>
                    {ad.target_audience} · {ad.brand}
                  </small>
                </div>
              </td>
              <td>
                <span className={`${styles.badge} ${styles[`badge${ad.action}`]}`}>{actionLabel(ad.action)}</span>
              </td>
              <td>
                <span className={`${styles.confidenceBadge} ${confidenceClass[ad.confidence]}`}>
                  {ad.confidence} · {ad.confidencePct}%
                </span>
              </td>
              <td>
                <select
                  value={actionWorkflow[ad.ad_id]?.action || 'pending'}
                  onChange={(e) => handleStatusChange(ad.ad_id, e.target.value)}
                  className={styles.statusSelect}
                >
                  <option value="pending">Pending</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </td>
              <td className={styles.num}>{money(ad.spend)}</td>
              <td className={styles.num}>{formatRoas(ad.roas)}</td>
              <td className={styles.num}>{formatNumber(ad.days_running)}</td>
              <td className={styles.diagnosis}>{ad.reason}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
