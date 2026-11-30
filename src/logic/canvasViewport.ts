export const MIN_CANVAS_SCALE = 0.55
export const MAX_CANVAS_SCALE = 2.2

export interface CanvasViewport {
  scale: number
  x: number
  y: number
}

export interface CanvasPoint {
  x: number
  y: number
}

export const DEFAULT_CANVAS_VIEWPORT: CanvasViewport = { scale: 1, x: 0, y: 0 }

export function clampCanvasScale(scale: number): number {
  return Math.min(MAX_CANVAS_SCALE, Math.max(MIN_CANVAS_SCALE, scale))
}

/** 把画布坐标点转换为未缩放内容中的坐标点。 */
export function contentPointAt(viewport: CanvasViewport, point: CanvasPoint): CanvasPoint {
  return {
    x: (point.x - viewport.x) / viewport.scale,
    y: (point.y - viewport.y) / viewport.scale,
  }
}

/** 围绕指定画布锚点缩放，保证锚点下的内容位置不移动。 */
export function zoomViewportAt(
  viewport: CanvasViewport,
  nextScale: number,
  anchor: CanvasPoint,
): CanvasViewport {
  const scale = clampCanvasScale(nextScale)
  const contentPoint = contentPointAt(viewport, anchor)

  return {
    scale,
    x: anchor.x - contentPoint.x * scale,
    y: anchor.y - contentPoint.y * scale,
  }
}

export function panViewport(
  viewport: CanvasViewport,
  deltaX: number,
  deltaY: number,
): CanvasViewport {
  return {
    ...viewport,
    x: viewport.x + deltaX,
    y: viewport.y + deltaY,
  }
}
/** 将内容坐标点移动到视口中心，并按需调整缩放。 */
export function centerViewportOnPoint(
  viewport: CanvasViewport,
  point: CanvasPoint,
  viewportSize: CanvasPoint,
  targetScale = viewport.scale,
): CanvasViewport {
  const scale = clampCanvasScale(targetScale)

  return {
    scale,
    x: viewportSize.x / 2 - point.x * scale,
    y: viewportSize.y / 2 - point.y * scale,
  }
}
