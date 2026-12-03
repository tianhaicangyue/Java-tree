import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { createProgressStore } from '../store/progressStore'
import { advanceTourStep, OnboardingTour } from './OnboardingTour'

describe('OnboardingTour', () => {
  it('renders the first guided step for a new user', () => {
    const html = renderToStaticMarkup(<OnboardingTour />)

    expect(html).toContain('data-onboarding-step="1"')
    expect(html).toContain('新手引导')
    expect(html).toContain('认识技能树')
    expect(html).toContain('1 / 6')
    expect(html).toContain('下一步')
  })

  it('grants the starter badge without mastering a node on the first-skill step', () => {
    const store = createProgressStore(null)

    expect(advanceTourStep(4, store.getState())).toBe(5)

    const state = store.getState()
    expect(state.badges).toContain('starter')
    expect(state.nodes['0.1-认识Java'].status).toBe('available')
    expect(state.xp).toBe(0)
  })

  it('advances ordinary steps without side effects', () => {
    const store = createProgressStore(null)

    expect(advanceTourStep(2, store.getState())).toBe(3)
    expect(store.getState().badges).toEqual([])
    expect(store.getState().nodes['0.1-认识Java'].status).toBe('available')
  })
})
