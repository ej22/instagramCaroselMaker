import Konva from 'konva'
import type { Slide, AspectRatioPreset } from '@/types'
import { getExportDimensions, EXPORT_WIDTH } from '@/utils/aspectRatio'
import { ensureAllFontsLoaded } from '@/utils/fontLoader'

function dataURLToBlob(dataURL: string): Promise<Blob> {
  return fetch(dataURL).then((r) => r.blob())
}

function loadHTMLImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

/** Export a slide that is currently mounted in a Konva Stage via ref */
export async function exportActiveSlide(
  stage: Konva.Stage,
  displayWidth: number,
  preset: AspectRatioPreset,
): Promise<Blob> {
  const { width: exportWidth } = getExportDimensions(preset)
  const pixelRatio = exportWidth / displayWidth

  // Hide transformer nodes so selection handles don't appear in the export
  const transformers = stage.find('Transformer')
  transformers.forEach((t) => t.visible(false))

  const dataURL = stage.toDataURL({ pixelRatio, mimeType: 'image/png' })

  transformers.forEach((t) => t.visible(true))

  return dataURLToBlob(dataURL)
}

/** Export a slide that is NOT currently mounted by constructing an offscreen stage */
export async function exportOffscreenSlide(
  slide: Slide,
  preset: AspectRatioPreset,
): Promise<Blob> {
  const { width: exportWidth, height: exportHeight } = getExportDimensions(preset)

  // Pre-load fonts
  const fontFamilies = Array.from(new Set(slide.overlays.map((o) => o.fontFamily)))
  await ensureAllFontsLoaded(fontFamilies)

  // Load source image
  const img = await loadHTMLImage(slide.imageObjectUrl)

  // Create offscreen container
  const container = document.createElement('div')
  container.style.cssText = 'position:absolute;top:-9999px;left:-9999px;visibility:hidden;'
  document.body.appendChild(container)

  const offstage = new Konva.Stage({ container, width: exportWidth, height: exportHeight })
  const layer = new Konva.Layer()
  offstage.add(layer)

  // Draw background image with cover semantics
  const scale = Math.max(exportWidth / img.width, exportHeight / img.height)
  const scaledW = img.width * scale
  const scaledH = img.height * scale
  const offsetX = (exportWidth - scaledW) / 2
  const offsetY = (exportHeight - scaledH) / 2

  const konvaImg = new Konva.Image({
    image: img,
    x: offsetX,
    y: offsetY,
    width: scaledW,
    height: scaledH,
  })
  layer.add(konvaImg)

  // Draw text overlays
  for (const overlay of slide.overlays) {
    const overlayX = overlay.x * exportWidth
    const overlayY = overlay.y * exportHeight
    const overlayW = overlay.width * exportWidth
    const exportFontSize = (overlay.fontSize * exportWidth) / EXPORT_WIDTH

    const textNode = new Konva.Text({
      text: overlay.text,
      x: overlayX,
      y: overlayY,
      width: overlayW,
      fontSize: exportFontSize,
      fontFamily: overlay.fontFamily,
      fontStyle: overlay.fontStyle,
      fill: overlay.fill,
      align: overlay.align,
      rotation: overlay.rotation,
    })

    if (overlay.backgroundColor) {
      const padding = ((overlay.backgroundPadding ?? 8) * exportWidth) / EXPORT_WIDTH
      const bgRect = new Konva.Rect({
        x: overlayX - padding,
        y: overlayY - padding,
        width: overlayW + padding * 2,
        height: textNode.height() + padding * 2,
        fill: overlay.backgroundColor,
        rotation: overlay.rotation,
        offsetX: 0,
        offsetY: 0,
      })
      layer.add(bgRect)
    }

    layer.add(textNode)
  }

  layer.draw()
  const dataURL = offstage.toDataURL({ mimeType: 'image/png' })

  offstage.destroy()
  document.body.removeChild(container)

  return dataURLToBlob(dataURL)
}
