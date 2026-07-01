import type {
  Ad,
  ActionGroups,
  BudgetReallocation,
  DiscoveryInsights,
  ExecutiveSummary,
  GroupMetrics,
  PortfolioAnalysis,
  ScoredAd,
} from '../types'
import { sum } from './percentiles'
import { buildThresholds, scoreAd } from './scoring'

function groupMetrics(items: ScoredAd[], key: keyof ScoredAd): GroupMetrics[] {
  const map = new Map<string, GroupMetrics>()

  for (const item of items) {
    const groupName = String(item[key] || 'Unknown')
    const group = map.get(groupName) || {
      name: groupName,
      ads: 0,
      spend: 0,
      revenue: 0,
      profit: 0,
      roas: 0,
      blendedRoas: 0,
      kill: 0,
      scale: 0,
      optimize: 0,
      testing: 0,
      watch: 0,
      wastedSpend: 0,
      avgConversionRate: 0,
    }

    group.ads += 1
    group.spend += item.spend
    group.revenue += item.revenue
    group.profit += item.profit
    group.roas += item.roas
    group.avgConversionRate += item.conversionRate
    if (item.action === 'kill') {
      group.kill += 1
      group.wastedSpend += item.spend
    }
    if (item.action === 'scale') group.scale += 1
    if (item.action === 'optimize') group.optimize += 1
    if (item.action === 'testing') group.testing += 1
    if (item.action === 'watch') group.watch += 1

    map.set(groupName, group)
  }

  return Array.from(map.values()).map((group) => ({
    ...group,
    roas: group.ads ? group.roas / group.ads : 0,
    blendedRoas: group.spend ? group.revenue / group.spend : 0,
    avgConversionRate: group.ads ? group.avgConversionRate / group.ads : 0,
  }))
}

function buildExecutiveSummary(
  groups: ActionGroups,
  wastedSpend: number,
  wasteShare: number,
  portfolioRoas: number,
  platformMetrics: GroupMetrics[],
  themes: GroupMetrics[],
  audiences: GroupMetrics[],
  totals: { spend: number; revenue: number }
): ExecutiveSummary {
  const wastePlatforms = [...platformMetrics].sort((a, b) => b.wastedSpend - a.wastedSpend)
  const bestPlatforms = [...platformMetrics].sort((a, b) => b.blendedRoas - a.blendedRoas)
  const bestAudiences = [...audiences].sort((a, b) => b.blendedRoas - a.blendedRoas)
  const bestThemes = [...themes].sort((a, b) => b.blendedRoas - a.blendedRoas)

  const scaleSpend = sum(groups.scale, 'spend')
  const scaleRevenue = sum(groups.scale, 'revenue')
  const scaleRoas = scaleSpend ? scaleRevenue / scaleSpend : portfolioRoas
  const estimatedRevenueOpportunity = scaleSpend * Math.max(0, scaleRoas - 1) * 0.3

  let overallHealth: ExecutiveSummary['overallHealth'] = 'Stable'
  let healthScore = 70

  if (wasteShare >= 0.35) {
    overallHealth = 'Critical'
    healthScore = 25
  } else if (wasteShare >= 0.2) {
    overallHealth = 'At Risk'
    healthScore = 45
  } else if (wasteShare <= 0.08 && portfolioRoas >= 1.5) {
    overallHealth = 'Healthy'
    healthScore = 88
  } else if (portfolioRoas >= 1.2) {
    overallHealth = 'Stable'
    healthScore = 65
  }

  return {
    overallHealth,
    healthScore,
    moneyAtRisk: wastedSpend,
    adsToKill: groups.kill.length,
    adsToScale: groups.scale.length,
    testingAds: groups.testing.length,
    highestWastePlatform: wastePlatforms[0]?.name || 'None',
    bestPlatform: bestPlatforms[0]?.name || 'None',
    bestAudience: bestAudiences[0]?.name || 'None',
    bestCreativeTheme: bestThemes[0]?.name || 'None',
    estimatedRevenueOpportunity,
  }
}

function buildDiscoveryInsights(
  platformMetrics: GroupMetrics[],
  audiences: GroupMetrics[],
  themes: GroupMetrics[]
): DiscoveryInsights {
  const byRoas = (items: GroupMetrics[]) =>
    [...items].filter((i) => i.spend > 0).sort((a, b) => b.blendedRoas - a.blendedRoas)
  const byWaste = (items: GroupMetrics[]) =>
    [...items].filter((i) => i.wastedSpend > 0).sort((a, b) => b.wastedSpend - a.wastedSpend)
  const byConversion = (items: GroupMetrics[]) =>
    [...items].filter((i) => i.ads >= 2).sort((a, b) => b.avgConversionRate - a.avgConversionRate)

  const sortedThemes = byRoas(themes)
  const sortedThemesWorst = [...themes].filter((t) => t.spend > 0).sort((a, b) => a.blendedRoas - b.blendedRoas)

  return {
    highestRoasPlatform: byRoas(platformMetrics)[0] || null,
    highestWastePlatform: byWaste(platformMetrics)[0] || null,
    highestRoasAudience: byRoas(audiences)[0] || null,
    highestWasteAudience: byWaste(audiences)[0] || null,
    bestCreativeTheme: sortedThemes[0] || null,
    worstCreativeTheme: sortedThemesWorst[0] || null,
    highestConvertingSegment: byConversion(audiences)[0] || byConversion(themes)[0] || null,
    largestWasteSource: byWaste(platformMetrics)[0] || byWaste(audiences)[0] || null,
    avgRoasByPlatform: byRoas(platformMetrics),
    avgRoasByAudience: byRoas(audiences),
    avgRoasByCreative: byRoas(themes),
  }
}

function buildBudgetReallocation(
  groups: ActionGroups,
  portfolioRoas: number,
  totals: { spend: number; revenue: number }
): BudgetReallocation {
  const pauseAds = [...groups.kill].sort((a, b) => b.spend - a.spend)
  const pauseSpend = sum(pauseAds, 'spend')

  const scaleByPlatform = new Map<string, { spend: number; revenue: number; ads: number; roas: number }>()
  for (const ad of groups.scale) {
    const existing = scaleByPlatform.get(ad.platform) || { spend: 0, revenue: 0, ads: 0, roas: 0 }
    existing.spend += ad.spend
    existing.revenue += ad.revenue
    existing.ads += 1
    existing.roas = existing.spend ? existing.revenue / existing.spend : 0
    scaleByPlatform.set(ad.platform, existing)
  }

  const moveBudgetTo = Array.from(scaleByPlatform.entries())
    .map(([platform, data]) => ({
      name: platform,
      platform,
      roas: data.roas,
      spend: data.spend,
      ads: data.ads,
    }))
    .sort((a, b) => b.roas - a.roas)
    .slice(0, 5)

  const targetRoas =
    moveBudgetTo.length > 0
      ? moveBudgetTo.reduce((s, p) => s + p.roas, 0) / moveBudgetTo.length
      : portfolioRoas

  const remainingSpend = totals.spend - pauseSpend
  const remainingRevenue =
    totals.revenue - sum(pauseAds, 'revenue') + pauseSpend * targetRoas * 0.5
  const projectedBlendedRoas = remainingSpend > 0 ? remainingRevenue / remainingSpend : portfolioRoas
  const currentBlendedRoas = portfolioRoas
  const estimatedRevenueIncrease = Math.max(0, (projectedBlendedRoas - currentBlendedRoas) * remainingSpend)

  return {
    pauseAds,
    pauseSpend,
    moveBudgetTo,
    currentBlendedRoas,
    projectedBlendedRoas,
    estimatedRevenueIncrease,
  }
}

export function analyzePortfolio(ads: Ad[]): PortfolioAnalysis {
  const totals = {
    spend: sum(ads, 'spend'),
    revenue: sum(ads, 'revenue'),
    profit: sum(ads, 'profit'),
    ads: ads.length,
  }

  const thresholds = buildThresholds(ads)
  const scoredAds = ads.map((ad) => scoreAd(ad, thresholds, ads))

  const groups: ActionGroups = {
    kill: scoredAds.filter((ad) => ad.action === 'kill'),
    scale: scoredAds.filter((ad) => ad.action === 'scale'),
    optimize: scoredAds.filter((ad) => ad.action === 'optimize'),
    watch: scoredAds.filter((ad) => ad.action === 'watch'),
    testing: scoredAds.filter((ad) => ad.action === 'testing'),
  }

  const wastedSpend = sum(groups.kill, 'spend')
  const portfolioRoas = totals.spend ? totals.revenue / totals.spend : 0
  const wasteShare = totals.spend ? wastedSpend / totals.spend : 0

  const platformMetrics = groupMetrics(scoredAds, 'platform')
  const themes = groupMetrics(scoredAds, 'creative_theme')
  const audiences = groupMetrics(scoredAds, 'target_audience')
  const platformWaste = [...platformMetrics].sort((a, b) => b.wastedSpend - a.wastedSpend)

  const executiveSummary = buildExecutiveSummary(
    groups,
    wastedSpend,
    wasteShare,
    portfolioRoas,
    platformMetrics,
    themes,
    audiences,
    totals
  )

  const discovery = buildDiscoveryInsights(platformMetrics, audiences, themes)
  const budgetReallocation = buildBudgetReallocation(groups, portfolioRoas, totals)

  return {
    totals,
    thresholds,
    scoredAds,
    groups,
    wastedSpend,
    portfolioRoas,
    wasteShare,
    platformMetrics,
    platformWaste,
    themes,
    audiences,
    executiveSummary,
    discovery,
    budgetReallocation,
  }
}

export { groupMetrics }
