import styles from '../../app/page.module.css'

interface MetricProps {
  label: string
  value: string
  note: string
  tone?: 'danger' | 'success' | ''
}

export function Metric({ label, value, note, tone = '' }: MetricProps) {
  return (
    <article
      className={`${styles.metric} ${tone === 'danger' ? styles.metricDanger : ''} ${tone === 'success' ? styles.metricSuccess : ''}`}
    >
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{note}</small>
    </article>
  )
}

export function Recommendation({ title, body }: { title: string; body: string }) {
  return (
    <article className={styles.recCard}>
      <strong>{title}</strong>
      <p>{body}</p>
    </article>
  )
}

export function Select({
  label,
  value,
  onChange,
  children,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  children: React.ReactNode
}) {
  return (
    <label>
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {children}
      </select>
    </label>
  )
}
