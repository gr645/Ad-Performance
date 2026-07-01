import styles from '@/app/page.module.css'

export function LoadingSkeleton() {
  return (
    <main className={styles.app}>
      <aside className={styles.sidePanel}>
        <div className={styles.skeletonBlock} style={{ height: 120 }} />
        <div className={styles.skeletonBlock} style={{ height: 80 }} />
        <div className={styles.skeletonBlock} style={{ height: 44 }} />
        <div className={styles.skeletonBlock} style={{ height: 160 }} />
      </aside>
      <section className={styles.content}>
        <div className={styles.skeletonBlock} style={{ height: 280, marginBottom: 14 }} />
        <div className={styles.skeletonRow}>
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className={styles.skeletonBlock} style={{ height: 126 }} />
          ))}
        </div>
        <div className={styles.skeletonRow}>
          {[1, 2, 3].map((i) => (
            <div key={i} className={styles.skeletonBlock} style={{ height: 138 }} />
          ))}
        </div>
        <div className={styles.skeletonBlock} style={{ height: 400, marginTop: 14 }} />
      </section>
    </main>
  )
}
