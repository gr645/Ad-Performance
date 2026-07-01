import type {
  Ad,
  ActionType,
  ConfidenceLevel,
  PercentileContext,
  PortfolioThresholds,
  ScoredAd,
} from '../types'
import { compactNumber, formatRoas, money, formatNumber } from '../format'
import { percentileRank, quantile } from './percentiles'

function conversionRate(ad: Ad): number {
  if (ad.ctr <= 0 || ad.conversions <= 0) return 0
  return ad.conversions / (ad.spend / Math.max(ad.cpc, 0.01))
}

function buildPercentileContext(ads: Ad[]): PercentileContext {
  const ctrs = ads.map((a) => a.ctr)
  const cpas = ads.map((a) => a.cpa).filter((v) => v > 0)
  const convRates = ads.map(conversionRate)

  return {
    spend: quantile(
      ads.map((a) => a.spend),
      0.5
    ),
    revenue: quantile(
      ads.map((a) => a.revenue),
      0.5
    ),
    roas: quantile(
      ads.map((a) => a.roas),
      0.5
    ),
    ctr: quantile(ctrs, 0.5),
    cpa: cpas.length ? quantile(cpas, 0.5) : 0,
    creativeScore: quantile(
      ads.map((a) => a.creative_score),
      0.5
    ),
    landingScore: quantile(
      ads.map((a) => a.landing_page_score),
      0.5
    ),
    daysRunning: quantile(
      ads.map((a) => a.days_running),
      0.5
    ),
    conversionRate: convRates.length ? quantile(convRates, 0.5) : 0,
    frequency: quantile(
      ads.map((a) => a.frequency),
      0.5
    ),
  }
}

export function buildThresholds(ads: Ad[]): PortfolioThresholds {
  const spends = ads.map((a) => a.spend)
  const days = ads.map((a) => a.days_running)
  const roasValues = ads.map((a) => a.roas)
  const ctrs = ads.map((a) => a.ctr)
  const cpas = ads.map((a) => a.cpa).filter((v) => v > 0)
  const creatives = ads.map((a) => a.creative_score)
  const landings = ads.map((a) => a.landing_page_score)
  const frequencies = ads.map((a) => a.frequency)
  const revenues = ads.map((a) => a.revenue)

  return {
    matureDays: Math.max(7, quantile(days, 0.5)),
    matureSpend: Math.max(quantile(spends, 0.35), quantile(spends, 0.25)),
    testingDays: quantile(days, 0.25),
    testingSpend: quantile(spends, 0.18),
    strongRoas: quantile(roasValues, 0.78),
    medianRoas: quantile(roasValues, 0.5),
    highCpa: cpas.length ? quantile(cpas, 0.78) : Infinity,
    weakCtr: quantile(ctrs, 0.22),
    medianCtr: quantile(ctrs, 0.5),
    medianCreativeScore: quantile(creatives, 0.5),
    medianLandingScore: quantile(landings, 0.5),
    highFrequency: quantile(frequencies, 0.78),
    medianSpend: quantile(spends, 0.5),
    medianRevenue: quantile(revenues, 0.5),
  }
}

interface Signal {
  weight: number
  reason: string
}

function generateReasons(
  ad: Ad,
  action: ActionType,
  thresholds: PortfolioThresholds,
  allAds: Ad[],
  convRate: number
): string[] {
  const reasons: Signal[] = []
  const spendPct = percentileRank(
    ad.spend,
    allAds.map((a) => a.spend)
  )
  const roasPct = percentileRank(
    ad.roas,
    allAds.map((a) => a.roas)
  )
  const revenuePct = percentileRank(
    ad.revenue,
    allAds.map((a) => a.revenue)
  )
  const ctrPct = percentileRank(
    ad.ctr,
    allAds.map((a) => a.ctr)
  )
  const creativePct = percentileRank(
    ad.creative_score,
    allAds.map((a) => a.creative_score)
  )
  const landingPct = percentileRank(
    ad.landing_page_score,
    allAds.map((a) => a.landing_page_score)
  )

  const mature = ad.days_running >= thresholds.matureDays && ad.spend >= thresholds.matureSpend

  if (mature) {
    reasons.push({
      weight: 3,
      reason: `Mature campaign (${formatNumber(ad.days_running)} days, ${money(ad.spend)} spend)`,
    })
  }

  if (spendPct >= 75) {
    reasons.push({
      weight: 2,
      reason: `High spend (${Math.round(spendPct)}th percentile of portfolio)`,
    })
  }

  if (revenuePct <= 25 && ad.spend >= thresholds.medianSpend) {
    reasons.push({
      weight: 2,
      reason: `Revenue at ${Math.round(revenuePct)}th percentile despite meaningful spend`,
    })
  }

  if (action === 'kill') {
    if (ad.roas < 1) {
      reasons.push({
        weight: 4,
        reason: `ROAS ${formatRoas(ad.roas)} below profitability threshold (1.0x)`,
      })
    }
    if (roasPct <= 25) {
      reasons.push({
        weight: 3,
        reason: `ROAS at ${Math.round(roasPct)}th percentile — bottom quartile`,
      })
    }
    if (ad.profit < 0) {
      reasons.push({
        weight: 3,
        reason: `Negative profit of ${money(Math.abs(ad.profit))}`,
      })
    }
  }

  if (action === 'scale') {
    if (roasPct >= 78) {
      reasons.push({
        weight: 4,
        reason: `Top-tier ROAS (${Math.round(roasPct)}th percentile, ${formatRoas(ad.roas)})`,
      })
    }
    if (ad.conversions > 0) {
      reasons.push({
        weight: 2,
        reason: `${compactNumber.format(ad.conversions)} conversions with proven demand`,
      })
    }
    if (creativePct >= 60) {
      reasons.push({
        weight: 2,
        reason: `Strong creative score (${formatNumber(ad.creative_score)}, above median)`,
      })
    }
  }

  if (action === 'optimize') {
    if (ad.creative_score < thresholds.medianCreativeScore) {
      reasons.push({
        weight: 3,
        reason: `Creative score ${formatNumber(ad.creative_score)} below portfolio median (${formatNumber(thresholds.medianCreativeScore)})`,
      })
    }
    if (ad.landing_page_score < thresholds.medianLandingScore) {
      reasons.push({
        weight: 3,
        reason: `Landing page score ${formatNumber(ad.landing_page_score)} below median (${formatNumber(thresholds.medianLandingScore)})`,
      })
    }
    if (ad.ctr <= thresholds.weakCtr) {
      reasons.push({
        weight: 3,
        reason: `Weak engagement — CTR at ${Math.round(ctrPct)}th percentile`,
      })
    }
    if (ad.cpa >= thresholds.highCpa && ad.cpa > 0) {
      reasons.push({
        weight: 2,
        reason: `CPA ${money(ad.cpa)} in top quartile for portfolio`,
      })
    }
    if (ad.frequency >= thresholds.highFrequency) {
      reasons.push({
        weight: 2,
        reason: `Audience fatigue — frequency ${formatNumber(ad.frequency)} above 78th percentile`,
      })
    }
  }

  if (action === 'testing') {
    if (ad.days_running < thresholds.testingDays) {
      reasons.push({
        weight: 3,
        reason: `Early stage — only ${formatNumber(ad.days_running)} days running (below 25th percentile)`,
      })
    }
    if (ad.spend <= thresholds.testingSpend) {
      reasons.push({
        weight: 2,
        reason: `Low spend (${money(ad.spend)}) — insufficient data for kill/scale decision`,
      })
    }
  }

  if (action === 'watch') {
    if (ad.roas >= 1 && ad.roas < thresholds.strongRoas) {
      reasons.push({
        weight: 2,
        reason: `Profitable but ROAS ${formatRoas(ad.roas)} below scale threshold (${formatRoas(thresholds.strongRoas)})`,
      })
    }
    if (convRate < thresholds.medianCtr && ad.conversions > 0) {
      reasons.push({
        weight: 1,
        reason: `Conversion efficiency needs monitoring before scaling`,
      })
    }
  }

  if (creativePct <= 30 && action !== 'testing') {
    reasons.push({
      weight: 1,
      reason: `Creative score at ${Math.round(creativePct)}th percentile`,
    })
  }

  if (landingPct <= 30 && action !== 'testing' && action !== 'kill') {
    reasons.push({
      weight: 1,
      reason: `Landing page score at ${Math.round(landingPct)}th percentile`,
    })
  }

  return reasons
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 4)
    .map((s) => s.reason)
}

function computeConfidence(
  action: ActionType,
  ad: Ad,
  reasons: string[],
  mature: boolean,
  allAds: Ad[]
): { confidence: ConfidenceLevel; confidencePct: number } {
  let score = 50

  const spendPct = percentileRank(
    ad.spend,
    allAds.map((a) => a.spend)
  )
  const roasPct = percentileRank(
    ad.roas,
    allAds.map((a) => a.roas)
  )

  if (mature) score += 15
  if (spendPct >= 60) score += 10
  if (reasons.length >= 3) score += 10
  if (reasons.length <= 1) score -= 10

  if (action === 'kill') {
    if (ad.roas < 0.8) score += 15
    else if (ad.roas < 1) score += 10
    if (spendPct >= 70) score += 10
    if (roasPct <= 15) score += 10
  }

  if (action === 'scale') {
    if (roasPct >= 85) score += 15
    else if (roasPct >= 78) score += 10
    if (ad.conversions >= quantile(allAds.map((a) => a.conversions), 0.6)) score += 10
    if (ad.creative_score >= quantile(allAds.map((a) => a.creative_score), 0.5)) score += 5
  }

  if (action === 'optimize') {
    if (mature && ad.profit > 0) score += 10
    if (reasons.length >= 2) score += 5
  }

  if (action === 'testing') {
    score -= 20
    if (ad.spend <= quantile(allAds.map((a) => a.spend), 0.15)) score -= 10
  }

  if (action === 'watch') {
    score -= 15
  }

  score = Math.max(15, Math.min(95, score))

  let confidence: ConfidenceLevel = 'Medium'
  if (score >= 75) confidence = 'High'
  else if (score < 50) confidence = 'Low'

  return { confidence, confidencePct: Math.round(score) }
}

function computeRiskScore(action: ActionType, ad: Ad): number {
  switch (action) {
    case 'kill':
      return ad.spend * Math.max(0, 1 - ad.roas)
    case 'scale':
      return -ad.profit
    case 'optimize':
      return ad.spend * 0.45
    case 'testing':
      return ad.spend * 0.2
    default:
      return ad.spend * 0.3
  }
}

export function scoreAd(ad: Ad, thresholds: PortfolioThresholds, allAds: Ad[]): ScoredAd {
  const convRate = conversionRate(ad)
  const mature = ad.days_running >= thresholds.matureDays && ad.spend >= thresholds.matureSpend
  const early = ad.days_running <= thresholds.testingDays || ad.spend <= thresholds.testingSpend
  const profitable = ad.profit > 0 && ad.roas >= 1

  const platformRoas =
    allAds.filter((a) => a.platform === ad.platform).reduce((s, a) => s + a.revenue, 0) /
    Math.max(allAds.filter((a) => a.platform === ad.platform).reduce((s, a) => s + a.spend, 0), 1)

  const funnelIssue =
    mature &&
    profitable &&
    (ad.creative_score < thresholds.medianCreativeScore ||
      ad.landing_page_score < thresholds.medianLandingScore ||
      (ad.cpa >= thresholds.highCpa && ad.cpa > 0) ||
      ad.ctr <= thresholds.weakCtr ||
      ad.frequency >= thresholds.highFrequency)

  const scaleCandidate =
    mature &&
    profitable &&
    ad.roas >= thresholds.strongRoas &&
    ad.conversions > 0 &&
    ad.creative_score >= thresholds.medianCreativeScore * 0.85 &&
    platformRoas >= thresholds.medianRoas

  let action: ActionType = 'watch'

  if (early && !mature) {
    action = 'testing'
  } else if (mature && ad.roas < 1) {
    action = 'kill'
  } else if (scaleCandidate) {
    action = 'scale'
  } else if (funnelIssue) {
    action = 'optimize'
  } else if (early) {
    action = 'testing'
  }

  const reasons = generateReasons(ad, action, thresholds, allAds, convRate)
  const { confidence, confidencePct } = computeConfidence(action, ad, reasons, mature, allAds)
  const reason = reasons.join('. ') + (reasons.length ? '.' : '')

  return {
    ...ad,
    action,
    reason: reason || 'Insufficient signal — monitor before acting.',
    reasons,
    mature,
    riskScore: computeRiskScore(action, ad),
    confidence,
    confidencePct,
    conversionRate: convRate,
  }
}

export { conversionRate, buildPercentileContext }
