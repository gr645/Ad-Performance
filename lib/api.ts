import type { Ad } from './types'
import { numeric } from './analytics/percentiles'

export const API_BASE = 'https://mosaicfellowship.in/api/data/content/ads'
export const PAGE_SIZE = 100

async function fetchPage(page: number) {
  const response = await fetch(`${API_BASE}?page=${page}&limit=${PAGE_SIZE}`)
  if (!response.ok) throw new Error(`API request failed with ${response.status}`)
  return response.json()
}

export async function fetchAllAds(): Promise<unknown[]> {
  const first = await fetchPage(1)
  const totalPages = first.pagination?.total_pages || 1
  const requests = []

  for (let page = 2; page <= totalPages; page += 1) {
    requests.push(fetchPage(page))
  }

  const pages = [first, ...(await Promise.all(requests))]
  return pages.flatMap((page) => page.data || [])
}

export function normalizeAd(ad: Record<string, unknown>): Ad {
  const spend = numeric(ad.spend)
  const revenue = numeric(ad.revenue)
  return {
    ad_id: String(ad.ad_id ?? ''),
    platform: String(ad.platform ?? 'Unknown'),
    creative_theme: String(ad.creative_theme ?? 'Unknown'),
    target_audience: String(ad.target_audience ?? 'Unknown'),
    brand: String(ad.brand ?? ''),
    category: String(ad.category ?? ''),
    spend,
    revenue,
    profit: revenue - spend,
    roas: numeric(ad.roas),
    days_running: numeric(ad.days_running),
    conversions: numeric(ad.conversions),
    cpa: numeric(ad.cpa),
    cpc: numeric(ad.cpc),
    ctr: numeric(ad.ctr),
    creative_score: numeric(ad.creative_score),
    landing_page_score: numeric(ad.landing_page_score),
    frequency: numeric(ad.frequency),
    video_completion_rate:
      ad.video_completion_rate == null ? undefined : numeric(ad.video_completion_rate),
  }
}
