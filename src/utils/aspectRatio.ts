import { ASPECT_RATIOS, type AspectRatioPreset } from '@/types'

export const EXPORT_WIDTH = 1080

export function getCanvasDimensions(
  preset: AspectRatioPreset,
  containerWidth: number,
): { width: number; height: number } {
  const ratio = ASPECT_RATIOS[preset]
  const width = Math.min(containerWidth, 560)
  const height = Math.round((width * ratio.h) / ratio.w)
  return { width, height }
}

export function getExportDimensions(preset: AspectRatioPreset): { width: number; height: number } {
  const ratio = ASPECT_RATIOS[preset]
  return {
    width: EXPORT_WIDTH,
    height: Math.round((EXPORT_WIDTH * ratio.h) / ratio.w),
  }
}
