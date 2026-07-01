'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { analyzePortfolio } from '../lib/analytics/portfolio'
import { fetchAllAds, normalizeAd } from '../lib/api'
import type { Ad, ActionWorkflow, PortfolioAnalysis } from '../lib/types'
import { money, formatRoas, percent } from '../lib/format'
import { Sidebar } from '../components/Sidebar'
import { LoadingSkeleton } from '../components/LoadingSkeleton'
import { ErrorState } from '../components/ErrorState'
import { ExportModal } from '../components/ExportModal'
import { ExecutiveSummary } from '../components/dashboard/ExecutiveSummary'
import { DiscoveryInsights } from '../components/dashboard/DiscoveryInsights'
import { BudgetReallocation } from '../components/dashboard/BudgetReallocation'
import { Metric, Recommendation } from '../components/dashboard/Metric'
import { ControlBar } from '../components/dashboard/ControlBar'
import { DecisionTable } from '../components/dashboard/DecisionTable'
import { SignalBoard, WasteBoard } from '../components/dashboard/SignalBoard'
import { InsightsView } from '../components/views/InsightsView'
import { CohortsView } from '../components/views/CohortsView'
import { WorkflowView } from '../components/views/WorkflowView'
import styles from './page.module.css'

type LoadState = 'loading' | 'ready' | 'error'

export default function App() {
  const [ads, setAds] = useState<Ad[]>([])
  const [loadState, setLoadState] = useState<LoadState>('loading')
  const [status, setStatus] = useState('Loading live data')
  const [errorMessage, setErrorMessage] = useState('')
  const [tab, setTab] = useState('dashboard')
  const [showExportModal, setShowExportModal] = useState(false)
  const [autoRefreshInterval, setAutoRefreshInterval] = useState(0)
  const [filters, setFilters] = useState({
    search: '',
    action: 'all',
    platform: 'all',
    sort: 'risk',
  })
  const [actionWorkflow, setActionWorkflow] = useState<ActionWorkflow>({})

  const analysis: PortfolioAnalysis | null = useMemo(
    () => (ads.length ? analyzePortfolio(ads) : null),
    [ads]
  )

  const platforms = useMemo(() => [...new Set(ads.map((ad) => ad.platform))].sort(), [ads])

  const loadAds = useCallback(async () => {
    setStatus('Syncing API pages')
    try {
      const fetched = await fetchAllAds()
      const normalized = fetched.map((ad) => normalizeAd(ad as Record<string, unknown>))
      setAds(normalized)
      setLoadState('ready')
      setStatus(`Synced ${normalized.length} ads`)
    } catch (error) {
      console.error(error)
      setLoadState('error')
      setErrorMessage(error instanceof Error ? error.message : 'Unknown error connecting to API')
      setStatus('API unavailable')
    }
  }, [])

  useEffect(() => {
    if (autoRefreshInterval <= 0) return
    const timer = setInterval(loadAds, autoRefreshInterval * 1000)
    return () => clearInterval(timer)
  }, [autoRefreshInterval, loadAds])

  useEffect(() => {
    loadAds()
  }, [loadAds])

  const filteredAds = useMemo(() => {
    if (!analysis) return []
    const query = filters.search.trim().toLowerCase()

    return analysis.scoredAds
      .filter((ad) => filters.action === 'all' || ad.action === filters.action)
      .filter((ad) => filters.platform === 'all' || ad.platform === filters.platform)
      .filter((ad) => {
        if (!query) return true
        return [ad.ad_id, ad.platform, ad.creative_theme, ad.target_audience, ad.brand, ad.category].some(
          (value) => String(value || '').toLowerCase().includes(query)
        )
      })
      .sort((a, b) => {
        if (filters.sort === 'spend') return b.spend - a.spend
        if (filters.sort === 'roas') return b.roas - a.roas
        if (filters.sort === 'profit') return b.profit - a.profit
        if (filters.sort === 'confidence') return b.confidencePct - a.confidencePct
        return b.riskScore - a.riskScore
      })
  }, [analysis, filters])

  if (loadState === 'loading') {
    return <LoadingSkeleton />
  }

  if (loadState === 'error') {
    return <ErrorState message={errorMessage} onRetry={loadAds} />
  }

  if (!analysis) {
    return <ErrorState message="No ad data returned from the API." onRetry={loadAds} />
  }

  const topPlatform = analysis.platformWaste[0]
  const bestTheme = analysis.themes.sort((a, b) => b.blendedRoas - a.blendedRoas)[0]
  const bestAudience = analysis.audiences.sort((a, b) => b.blendedRoas - a.blendedRoas)[0]

  return (
    <main className={styles.app}>
      <Sidebar
        status={status}
        tab={tab}
        setTab={setTab}
        autoRefreshInterval={autoRefreshInterval}
        setAutoRefreshInterval={setAutoRefreshInterval}
        onRefresh={loadAds}
        onExport={() => setShowExportModal(true)}
      />

      <section className={styles.content}>
        {tab === 'dashboard' && (
          <>
            <ExecutiveSummary
              summary={analysis.executiveSummary}
              portfolioRoas={analysis.portfolioRoas}
              wasteShare={analysis.wasteShare}
            />

            <header className={styles.hero}>
              <div>
                <span className={styles.monoLabel}>EXECUTIVE READOUT</span>
                <h2>{money(analysis.wastedSpend)} in mature wasted spend</h2>
                <p>
                  Pause {analysis.groups.kill.length} proven losers, scale {analysis.groups.scale.length}{' '}
                  high-confidence winners, and review {analysis.groups.optimize.length} ads with funnel friction.
                </p>
              </div>
              <div
                className={styles.riskOrbit}
                style={{ '--risk': `${Math.min(360, analysis.wasteShare * 360)}deg` } as React.CSSProperties}
              >
                <strong>{percent(analysis.wasteShare)}</strong>
                <span>portfolio at risk</span>
              </div>
            </header>

            <section className={styles.metricRow}>
              <Metric label="Total Spend" value={money(analysis.totals.spend)} note={`${analysis.totals.ads} ads analyzed`} />
              <Metric
                label="Portfolio ROAS"
                value={formatRoas(analysis.portfolioRoas)}
                note={`${money(analysis.totals.revenue)} revenue`}
              />
              <Metric
                label="Worst Platform"
                value={topPlatform?.name || 'None'}
                note={topPlatform ? `${money(topPlatform.wastedSpend)} wasted` : 'no mature losers'}
                tone="danger"
              />
              <Metric
                label="Best Signal"
                value={bestTheme?.name || 'Unknown'}
                note={bestAudience ? `${bestAudience.name} audience leads` : ''}
                tone="success"
              />
            </section>

            <section className={styles.insightStrip}>
              <Recommendation
                title={`Move budget out of ${topPlatform?.name || 'low-confidence ads'}`}
                body={
                  topPlatform
                    ? `${topPlatform.name} owns ${money(topPlatform.wastedSpend)} in kill-list spend. Start cuts there before touching tests.`
                    : 'No single platform is creating a major waste pool yet.'
                }
              />
              <Recommendation
                title={`Scale ${analysis.groups.scale.length} winners selectively`}
                body={`The scale list clears maturity checks and beats the dynamic ROAS bar of ${formatRoas(analysis.thresholds.strongRoas)}.`}
              />
              <Recommendation
                title="Fix before scaling mixed ads"
                body="Creative score, landing page score, CPA, CTR, and frequency are compared against portfolio percentiles to catch ads needing repair."
              />
            </section>

            <DiscoveryInsights discovery={analysis.discovery} />
            <BudgetReallocation budget={analysis.budgetReallocation} />

            <ControlBar filters={filters} setFilters={setFilters} platforms={platforms} />

            <section className={styles.decisionSection}>
              <div className={styles.sectionHeading}>
                <div>
                  <span className={styles.monoLabel}>DECISION LEDGER</span>
                  <h3>Ads ranked by what the team should do next</h3>
                </div>
                <strong>{filteredAds.length} ads</strong>
              </div>
              <DecisionTable
                ads={filteredAds.slice(0, 120)}
                actionWorkflow={actionWorkflow}
                setActionWorkflow={setActionWorkflow}
              />
            </section>

            <section className={styles.bottomGrid}>
              <SignalBoard title="Creative Signals" rows={analysis.themes.sort((a, b) => b.blendedRoas - a.blendedRoas).slice(0, 6)} />
              <SignalBoard title="Audience Signals" rows={analysis.audiences.sort((a, b) => b.blendedRoas - a.blendedRoas).slice(0, 6)} />
              <WasteBoard rows={analysis.platformWaste} />
            </section>
          </>
        )}

        {tab === 'insights' && <InsightsView analysis={analysis} />}
        {tab === 'cohorts' && <CohortsView analysis={analysis} />}
        {tab === 'workflow' && <WorkflowView actionWorkflow={actionWorkflow} ads={filteredAds} />}
      </section>

      {showExportModal && (
        <ExportModal onClose={() => setShowExportModal(false)} analysis={analysis} ads={filteredAds} />
      )}
    </main>
  )
}
