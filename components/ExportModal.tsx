import type { PortfolioAnalysis, ScoredAd } from '../lib/types'
import { money, formatRoas } from '../lib/format'
import styles from '../app/page.module.css'

interface ExportModalProps {
  onClose: () => void
  analysis: PortfolioAnalysis
  ads: ScoredAd[]
}

export function ExportModal({ onClose, analysis, ads }: ExportModalProps) {
  const exportJSON = () => {
    const data = {
      timestamp: new Date().toISOString(),
      executiveSummary: analysis.executiveSummary,
      discovery: analysis.discovery,
      budgetReallocation: {
        pauseSpend: analysis.budgetReallocation.pauseSpend,
        pauseCount: analysis.budgetReallocation.pauseAds.length,
        moveBudgetTo: analysis.budgetReallocation.moveBudgetTo,
        projectedBlendedRoas: analysis.budgetReallocation.projectedBlendedRoas,
        estimatedRevenueIncrease: analysis.budgetReallocation.estimatedRevenueIncrease,
      },
      summary: {
        totalSpend: analysis.totals.spend,
        totalRevenue: analysis.totals.revenue,
        portfolioRoas: analysis.portfolioRoas,
        wastedSpend: analysis.wastedSpend,
        wasteShare: analysis.wasteShare,
      },
      ads: ads.map((ad) => ({
        ...ad,
        confidence: ad.confidence,
        confidencePct: ad.confidencePct,
        reasons: ad.reasons,
      })),
      recommendations: {
        kill: analysis.groups.kill.length,
        scale: analysis.groups.scale.length,
        optimize: analysis.groups.optimize.length,
        watch: analysis.groups.watch.length,
        testing: analysis.groups.testing.length,
      },
    }

    downloadBlob(JSON.stringify(data, null, 2), `ad-report-${dateStamp()}.json`, 'application/json')
  }

  const exportCSV = () => {
    const headers = [
      'Ad ID',
      'Platform',
      'Creative',
      'Audience',
      'Action',
      'Confidence',
      'Confidence %',
      'Spend',
      'ROAS',
      'Days',
      'Reason',
    ]
    const rows = ads.map((ad) => [
      ad.ad_id,
      ad.platform,
      ad.creative_theme,
      ad.target_audience,
      ad.action,
      ad.confidence,
      ad.confidencePct,
      ad.spend,
      ad.roas,
      ad.days_running,
      ad.reason.slice(0, 120),
    ])

    const csv = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n')
    downloadBlob(csv, `ads-${dateStamp()}.csv`, 'text/csv')
  }

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <h2>Export Report</h2>
        <p>Download your ad performance data with executive summary and confidence scores</p>

        <div className={styles.exportGrid}>
          <button onClick={exportJSON} className={styles.exportBtn}>
            <strong>JSON Export</strong>
            <small>Full data with confidence & discovery insights</small>
          </button>
          <button onClick={exportCSV} className={styles.exportBtn}>
            <strong>CSV Export</strong>
            <small>For spreadsheet analysis</small>
          </button>
        </div>

        <div className={styles.exportSummary}>
          <h4>Report Summary</h4>
          <p>Total Spend: {money(analysis.totals.spend)}</p>
          <p>Portfolio ROAS: {formatRoas(analysis.portfolioRoas)}</p>
          <p>Wasted Spend: {money(analysis.wastedSpend)}</p>
          <p>Ads Analyzed: {analysis.totals.ads}</p>
          <p>Health: {analysis.executiveSummary.overallHealth}</p>
        </div>

        <button onClick={onClose} className={styles.closeBtn}>
          Close
        </button>
      </div>
    </div>
  )
}

function dateStamp(): string {
  return new Date().toISOString().split('T')[0]
}

function downloadBlob(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
