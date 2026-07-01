import styles from '../app/page.module.css'

interface ErrorStateProps {
  message: string
  onRetry: () => void
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <main className={styles.loadingScreen}>
      <div className={styles.errorMark}>!</div>
      <h1>Unable to load ad data</h1>
      <p>{message}</p>
      <button className={styles.retryBtn} onClick={onRetry}>
        Retry connection
      </button>
    </main>
  )
}
