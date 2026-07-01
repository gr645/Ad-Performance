import type { ScoredAd, ActionWorkflow } from '../../lib/types'
import { percent } from '../../lib/format'
import { EmptyState } from '../EmptyState'
import styles from '../../app/page.module.css'

export function WorkflowView({ actionWorkflow, ads }: { actionWorkflow: ActionWorkflow; ads: ScoredAd[] }) {
  const completed = Object.values(actionWorkflow).filter((w) => w.action === 'completed').length
  const inProgress = Object.values(actionWorkflow).filter((w) => w.action === 'in-progress').length
  const pending = ads.length - completed - inProgress

  const recentEntries = Object.entries(actionWorkflow)
    .sort(([, a], [, b]) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 10)

  return (
    <section className={styles.tabContent}>
      <h2>Action Workflow Tracking</h2>
      <div className={styles.workflowStats}>
        <div className={styles.workflowStat}>
          <span>Pending</span>
          <strong>{Math.max(0, pending)}</strong>
        </div>
        <div className={styles.workflowStat}>
          <span>In Progress</span>
          <strong>{inProgress}</strong>
        </div>
        <div className={styles.workflowStat}>
          <span>Completed</span>
          <strong>{completed}</strong>
        </div>
        <div className={styles.workflowStat}>
          <span>Completion Rate</span>
          <strong>{percent(completed / (ads.length || 1))}</strong>
        </div>
      </div>

      <div className={styles.workflowTimeline}>
        <h3>Recent Activity</h3>
        {recentEntries.length ? (
          recentEntries.map(([adId, workflow]) => (
            <div key={adId} className={styles.timelineItem}>
              <span className={styles.timelineDate}>{new Date(workflow.date).toLocaleDateString()}</span>
              <span className={styles.timelineAction}>{adId}</span>
              <span className={styles.timelineStatus}>{workflow.action}</span>
            </div>
          ))
        ) : (
          <EmptyState title="No workflow activity yet" message="Update ad statuses in the Decision Ledger to track team progress." />
        )}
      </div>
    </section>
  )
}
