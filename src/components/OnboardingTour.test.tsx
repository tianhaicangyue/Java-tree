import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { OnboardingTour } from './OnboardingTour'

describe('OnboardingTour', () => {
  it('renders the first guided step for a new user', () => {
    const html = renderToStaticMarkup(<OnboardingTour />)

    expect(html).toContain('data-onboarding-step="1"')
    expect(html).toContain('新手引导')
    expect(html).toContain('认识技能树')
    expect(html).toContain('1 / 6')
    expect(html).toContain('下一步')
  })
})
