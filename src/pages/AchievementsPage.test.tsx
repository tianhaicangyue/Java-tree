import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { badgeDefinitions } from '../data/badges'
import { AchievementsPage } from './AchievementsPage'

describe('AchievementsPage', () => {
  it('renders level progress, seven-day check-in and the badge wall', () => {
    const html = renderToStaticMarkup(<AchievementsPage />)

    expect(html).toContain('data-page="achievements"')
    expect(html).toContain('成就墙')
    expect(html).toContain('Lv.1')
    expect(html).toContain('连续打卡 0 天')
    expect(html).toContain('data-checkin-days="7"')
    expect((html.match(/data-checkin-date=/g) ?? []).length).toBe(7)
    expect(html).toContain(`data-badge-progress="0/${badgeDefinitions.length}"`)
    expect((html.match(/data-badge-id=/g) ?? []).length).toBe(badgeDefinitions.length)
    expect(html).toContain('data-badge-earned="false"')
    expect(html).toContain('启程者')
    expect(html).toContain('未获得')
  })
})
