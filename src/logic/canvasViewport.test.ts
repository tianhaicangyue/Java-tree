import { describe, expect, it } from 'vitest'
import {
  centerViewportOnPoint,
  clampCanvasScale,
  contentPointAt,
  DEFAULT_CANVAS_VIEWPORT,
  MAX_CANVAS_SCALE,
  MIN_CANVAS_SCALE,
  panViewport,
  zoomViewportAt,
} from './canvasViewport'

describe('canvasViewport', () => {
  it('keeps the content point under the zoom anchor fixed', () => {
    const viewport = { scale: 1.4, x: -80, y: 35 }
    const anchor = { x: 420, y: 260 }
    const before = contentPointAt(viewport, anchor)
    const zoomed = zoomViewportAt(viewport, 1.9, anchor)
    const after = contentPointAt(zoomed, anchor)

    expect(after.x).toBeCloseTo(before.x)
    expect(after.y).toBeCloseTo(before.y)
  })

  it('clamps zoom to the supported range', () => {
    expect(clampCanvasScale(0.1)).toBe(MIN_CANVAS_SCALE)
    expect(clampCanvasScale(9)).toBe(MAX_CANVAS_SCALE)
    expect(clampCanvasScale(1.25)).toBe(1.25)
  })

  it('centers a content point in the viewport', () => {
    const centered = centerViewportOnPoint(
      { scale: 0.8, x: 10, y: -20 },
      { x: 400, y: 200 },
      { x: 1600, y: 900 },
      1,
    )

    expect(centered.scale).toBe(1)
    expect(centered.x).toBe(400)
    expect(centered.y).toBe(250)
  })
  it('pans relative to the current viewport', () => {
    expect(panViewport({ scale: 1.2, x: 10, y: -5 }, 30, 12)).toEqual({
      scale: 1.2,
      x: 40,
      y: 7,
    })
  })

  it('starts at 100% with no offset', () => {
    expect(DEFAULT_CANVAS_VIEWPORT).toEqual({ scale: 1, x: 0, y: 0 })
  })
})
