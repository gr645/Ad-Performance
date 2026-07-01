import { Select } from './Metric'
import styles from '../../app/page.module.css'

interface Filters {
  search: string
  action: string
  platform: string
  sort: string
}

interface ControlBarProps {
  filters: Filters
  setFilters: (fn: (prev: Filters) => Filters) => void
  platforms: string[]
}

export function ControlBar({ filters, setFilters, platforms }: ControlBarProps) {
  return (
    <section className={styles.controlBar}>
      <label className={styles.searchBox}>
        <span>Search</span>
        <input
          value={filters.search}
          type="search"
          placeholder="Search ad, platform, creative, audience"
          onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
        />
      </label>
      <Select label="Action" value={filters.action} onChange={(value) => setFilters((prev) => ({ ...prev, action: value }))}>
        <option value="all">All actions</option>
        <option value="kill">Kill Now</option>
        <option value="scale">Scale</option>
        <option value="optimize">Fix Funnel</option>
        <option value="watch">Watch</option>
        <option value="testing">Testing</option>
      </Select>
      <Select label="Platform" value={filters.platform} onChange={(value) => setFilters((prev) => ({ ...prev, platform: value }))}>
        <option value="all">All platforms</option>
        {platforms.map((platform) => (
          <option key={platform} value={platform}>
            {platform}
          </option>
        ))}
      </Select>
      <Select label="Sort" value={filters.sort} onChange={(value) => setFilters((prev) => ({ ...prev, sort: value }))}>
        <option value="risk">Highest risk</option>
        <option value="spend">Spend</option>
        <option value="roas">ROAS</option>
        <option value="profit">Profit</option>
        <option value="confidence">Confidence</option>
      </Select>
    </section>
  )
}
