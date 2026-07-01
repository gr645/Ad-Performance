import styles from '../app/page.module.css'

interface SidebarProps {
  status: string
  tab: string
  setTab: (tab: string) => void
  autoRefreshInterval: number
  setAutoRefreshInterval: (interval: number) => void
  onRefresh: () => void
  onExport: () => void
}

export function Sidebar({
  status,
  tab,
  setTab,
  autoRefreshInterval,
  setAutoRefreshInterval,
  onRefresh,
  onExport,
}: SidebarProps) {
  return (
    <aside className={styles.sidePanel}>
      <div className={styles.brandBlock}>
        <span className={styles.monoLabel}>AD WASTE OS v2</span>
        <h1>Performance Intelligence</h1>
        <p>Live decision system with percentile-based scoring & budget reallocation.</p>
      </div>

      <div className={styles.syncCard}>
        <span>Status</span>
        <strong>{status}</strong>
        <button onClick={onRefresh}>Refresh live data</button>
      </div>

      <div className={styles.autoRefresh}>
        <span>Auto-Refresh</span>
        <select
          value={autoRefreshInterval}
          onChange={(e) => setAutoRefreshInterval(Number(e.target.value))}
          className={styles.refreshSelect}
        >
          <option value="0">Off</option>
          <option value="30">Every 30s</option>
          <option value="60">Every 1m</option>
          <option value="300">Every 5m</option>
          <option value="900">Every 15m</option>
        </select>
      </div>

      <div className={styles.tabNav}>
        <button className={tab === 'dashboard' ? styles.tabActive : ''} onClick={() => setTab('dashboard')}>
          Dashboard
        </button>
        <button className={tab === 'insights' ? styles.tabActive : ''} onClick={() => setTab('insights')}>
          Insights
        </button>
        <button className={tab === 'cohorts' ? styles.tabActive : ''} onClick={() => setTab('cohorts')}>
          Cohorts
        </button>
        <button className={tab === 'workflow' ? styles.tabActive : ''} onClick={() => setTab('workflow')}>
          Workflow
        </button>
        <button className={tab === 'export' ? styles.tabActive : ''} onClick={onExport}>
          Export
        </button>
      </div>

      <div className={styles.methodCard}>
        <span className={styles.monoLabel}>SCORING LOGIC</span>
        <ol>
          <li>Percentile-based maturity & ROAS thresholds.</li>
          <li>Dynamic reasons from portfolio context.</li>
          <li>Confidence scoring per recommendation.</li>
          <li>Budget reallocation from real data.</li>
        </ol>
      </div>
    </aside>
  )
}
