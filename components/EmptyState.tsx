import styles from '../app/page.module.css'

interface EmptyStateProps {
  title: string
  message: string
}

export function EmptyState({ title, message }: EmptyStateProps) {
  return (
    <div className={styles.emptyState}>
      <strong>{title}</strong>
      <p>{message}</p>
    </div>
  )
}
