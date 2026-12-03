import { useEffect, useState } from 'react'
import { useProgressStore } from '../store/progressStore'

const TOUR_STEPS = [
  {
    title: '认识技能树',
    description: '节点代表知识点，连线代表前置依赖。先点亮前置节点，后续技能才会解锁。',
    selector: '[data-tour="skill-canvas"]',
  },
  {
    title: '看懂节点状态',
    description: '灰色是锁定，青色发光是可学，半亮是学习中，点亮则是已掌握。',
    selector: '[data-tour="status-legend"]',
  },
  {
    title: '如何解锁',
    description: '完成一个节点后，系统会检查它的后继节点。只要全部前置完成，后继就会自动变为可学。',
    selector: '[data-tour="skill-canvas"]',
  },
  {
    title: '下一步在哪',
    description: '右下角会始终推荐当前最适合学习的节点，也可以在备选路径中切换。',
    selector: '[data-tour="next-step-card"]',
  },
  {
    title: '从 0.1 开始',
    description: '完成引导后，点击 0.1 认识 Java，亲手点亮第一个节点。点亮后会获得技能点并解锁下一个节点。',
    selector: '[data-node-id="0.1-认识Java"]',
  },
  {
    title: '启程奖励',
    description: '已完成新手引导，获得「🌟 启程者」徽章。现在去点击 0.1，开始你的第一课吧。',
    selector: '[data-badge-id="starter"]',
  },
] as const

export interface TourStepStore {
  grantBadges: (badgeIds: string[]) => void
}

/** 推进引导步骤；第 5 步只发启程徽章，不代用户点亮任何节点。 */
export function advanceTourStep(stepIndex: number, store: TourStepStore): number {
  if (stepIndex === 4) {
    store.grantBadges(['starter'])
    return 5
  }
  return stepIndex + 1
}

interface TargetRect {
  top: number
  left: number
  width: number
  height: number
  bottom: number
  right: number
}

export function OnboardingTour() {
  const badges = useProgressStore((state) => state.badges)
  const [enabled, setEnabled] = useState(() => !badges.includes('starter'))
  const [stepIndex, setStepIndex] = useState(0)
  const [rect, setRect] = useState<TargetRect | null>(null)
  const step = TOUR_STEPS[stepIndex]

  useEffect(() => {
    if (!enabled) return

    let cancelled = false
    let frame = 0
    let attempts = 0
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const updateRect = () => {
      if (cancelled) return

      const element = document.querySelector(step.selector)
      if (element) {
        const bounds = element.getBoundingClientRect()
        setRect({
          top: bounds.top,
          left: bounds.left,
          width: bounds.width,
          height: bounds.height,
          bottom: bounds.bottom,
          right: bounds.right,
        })
        attempts = 0
        return
      }

      if (attempts < 30) {
        attempts += 1
        frame = requestAnimationFrame(updateRect)
      } else {
        setRect(null)
      }
    }

    frame = requestAnimationFrame(updateRect)
    const handleViewportChange = () => {
      attempts = 0
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(updateRect)
    }

    window.addEventListener('resize', handleViewportChange)
    window.addEventListener('scroll', handleViewportChange, true)

    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', handleViewportChange)
      window.removeEventListener('scroll', handleViewportChange, true)
      document.body.style.overflow = previousOverflow
    }
  }, [enabled, step.selector])

  if (!enabled) return null

  const viewportWidth = typeof window === 'undefined' ? 1440 : window.innerWidth
  const viewportHeight = typeof window === 'undefined' ? 900 : window.innerHeight
  const tooltipWidth = Math.min(360, viewportWidth - 32)
  let tooltipLeft = (viewportWidth - tooltipWidth) / 2
  let tooltipTop = 120

  if (rect) {
    tooltipLeft = Math.min(Math.max(16, rect.left), viewportWidth - tooltipWidth - 16)
    const below = rect.bottom + 18
    tooltipTop =
      below + 238 < viewportHeight ? below : Math.max(16, rect.top - 238)
  }

  function goToStep(nextStep: number) {
    setRect(null)
    setStepIndex(nextStep)
  }

  function handleNext() {
    if (stepIndex === 5) {
      setEnabled(false)
      return
    }

    goToStep(advanceTourStep(stepIndex, useProgressStore.getState()))
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="新手引导"
      data-onboarding-step={stepIndex + 1}
      className={[
        'fixed inset-0 z-[70]',
        rect ? '' : 'bg-slate-950/85 backdrop-blur-sm',
      ].join(' ')}
    >
      {rect ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed rounded-2xl border-2 border-cyan-300/90 shadow-[0_0_30px_rgb(34_211_238_/_0.35)]"
          style={{
            top: rect.top - 6,
            left: rect.left - 6,
            width: rect.width + 12,
            height: rect.height + 12,
            boxShadow: '0 0 0 9999px rgb(2 6 23 / 0.82)',
          }}
        />
      ) : null}

      <div
        className="fixed z-[72] rounded-2xl border border-cyan-300/25 bg-[#071426] p-5 shadow-[0_28px_100px_rgb(0_0_0_/_0.7)]"
        style={{ top: tooltipTop, left: tooltipLeft, width: tooltipWidth }}
      >
        <div className="flex items-center justify-between gap-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-cyan-300/75">
            新手引导
          </p>
          <span className="text-[10px] text-slate-500">
            {stepIndex + 1} / {TOUR_STEPS.length}
          </span>
        </div>

        <h2 className="mt-2 text-lg font-semibold text-white">{step.title}</h2>
        <p className="mt-2 text-sm leading-6 text-slate-400">{step.description}</p>

        <div className="mt-4 flex gap-1.5">
          {TOUR_STEPS.map((_, index) => (
            <span
              key={index}
              className={[
                'h-1 flex-1 rounded-full',
                index <= stepIndex ? 'bg-cyan-300' : 'bg-white/8',
              ].join(' ')}
            />
          ))}
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={stepIndex === 0}
            onClick={() => goToStep(stepIndex - 1)}
            className="rounded-lg px-3 py-2 text-xs text-slate-500 hover:bg-white/5 hover:text-slate-300 disabled:cursor-not-allowed disabled:opacity-30"
          >
            上一步
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="rounded-lg border border-cyan-300/30 bg-cyan-400/12 px-4 py-2 text-xs font-semibold text-cyan-100 hover:bg-cyan-400/18"
          >
            {stepIndex === 5 ? '完成引导' : '下一步'}
          </button>
        </div>
      </div>
    </div>
  )
}
