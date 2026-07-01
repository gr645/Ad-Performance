export interface Ad {
  ad_id: string
  platform: string
  creative_theme: string
  target_audience: string
  brand: string
  category: string
  spend: number
  revenue: number
  profit: number
  roas: number
  days_running: number
  conversions: number
  cpa: number
  cpc: number
  ctr: number
  creative_score: number
  landing_page_score: number
  frequency: number
  video_completion_rate?: number
}

export type ActionType = 'kill' | 'scale' | 'optimize' | 'watch' | 'testing'

export type ConfidenceLevel = 'High' | 'Medium' | 'Low'

export interface ScoredAd extends Ad {
  action: ActionType
  reason: string
  reasons: string[]
  mature: boolean
  riskScore: number
  confidence: ConfidenceLevel
  confidencePct: number
  conversionRate: number
}

export interface GroupMetrics {
  name: string
  ads: number
  spend: number
  revenue: number
  profit: number
  roas: number
  blendedRoas: number
  kill: number
  scale: number
  optimize: number
  testing: number
  watch: number
  wastedSpend: number
  avgConversionRate: number
}

export interface PortfolioThresholds {
  matureDays: number
  matureSpend: number
  testingDays: number
  testingSpend: number
  strongRoas: number
  medianRoas: number
  highCpa: number
  weakCtr: number
  medianCtr: number
  medianCreativeScore: number
  medianLandingScore: number
  highFrequency: number
  medianSpend: number
  medianRevenue: number
}

export interface PercentileContext {
  spend: number
  revenue: number
  roas: number
  ctr: number
  cpa: number
  creativeScore: number
  landingScore: number
  daysRunning: number
  conversionRate: number
  frequency: number
}

export interface ActionGroups {
  kill: ScoredAd[]
  scale: ScoredAd[]
  optimize: ScoredAd[]
  watch: ScoredAd[]
  testing: ScoredAd[]
}

export interface ExecutiveSummary {
  overallHealth: 'Critical' | 'At Risk' | 'Stable' | 'Healthy'
  healthScore: number
  moneyAtRisk: number
  adsToKill: number
  adsToScale: number
  testingAds: number
  highestWastePlatform: string
  bestPlatform: string
  bestAudience: string
  bestCreativeTheme: string
  estimatedRevenueOpportunity: number
}

export interface DiscoveryInsights {
  highestRoasPlatform: GroupMetrics | null
  highestWastePlatform: GroupMetrics | null
  highestRoasAudience: GroupMetrics | null
  highestWasteAudience: GroupMetrics | null
  bestCreativeTheme: GroupMetrics | null
  worstCreativeTheme: GroupMetrics | null
  highestConvertingSegment: GroupMetrics | null
  largestWasteSource: GroupMetrics | null
  avgRoasByPlatform: GroupMetrics[]
  avgRoasByAudience: GroupMetrics[]
  avgRoasByCreative: GroupMetrics[]
}

export interface BudgetReallocation {
  pauseAds: ScoredAd[]
  pauseSpend: number
  moveBudgetTo: { name: string; platform: string; roas: number; spend: number; ads: number }[]
  currentBlendedRoas: number
  projectedBlendedRoas: number
  estimatedRevenueIncrease: number
}

export interface PortfolioAnalysis {
  totals: { spend: number; revenue: number; profit: number; ads: number }
  thresholds: PortfolioThresholds
  scoredAds: ScoredAd[]
  groups: ActionGroups
  wastedSpend: number
  portfolioRoas: number
  wasteShare: number
  platformMetrics: GroupMetrics[]
  platformWaste: GroupMetrics[]
  themes: GroupMetrics[]
  audiences: GroupMetrics[]
  executiveSummary: ExecutiveSummary
  discovery: DiscoveryInsights
  budgetReallocation: BudgetReallocation
}

export interface ActionWorkflowEntry {
  action: string
  date: string
}

export type ActionWorkflow = Record<string, ActionWorkflowEntry>
