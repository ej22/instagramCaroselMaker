import { useState, useCallback } from 'react'
import JSZip from 'jszip'
import { saveAs } from 'file-saver'
import type Konva from 'konva'
import { useCarouselStore } from '@/store/useCarouselStore'
import { exportActiveSlide, exportOffscreenSlide } from './useKonvaExport'

interface UseZipExportReturn {
  exporting: boolean
  progress: string
  exportAll: (activeStage: Konva.Stage | null, activeSlideId: string | null) => Promise<void>
}

export function useZipExport(): UseZipExportReturn {
  const [exporting, setExporting] = useState(false)
  const [progress, setProgress] = useState('')

  const exportAll = useCallback(
    async (activeStage: Konva.Stage | null, activeSlideId: string | null) => {
      const { slides, aspectRatio } = useCarouselStore.getState()
      if (slides.length === 0) return

      setExporting(true)
      const zip = new JSZip()

      try {
        for (let i = 0; i < slides.length; i++) {
          const slide = slides[i]
          setProgress(`Exporting ${i + 1} / ${slides.length}`)

          let blob: Blob
          if (slide.id === activeSlideId && activeStage) {
            const displayWidth = activeStage.width()
            blob = await exportActiveSlide(activeStage, displayWidth, aspectRatio)
          } else {
            blob = await exportOffscreenSlide(slide, aspectRatio)
          }

          const paddedIndex = String(i + 1).padStart(2, '0')
          zip.file(`slide-${paddedIndex}.png`, blob)
        }

        setProgress('Building ZIP…')
        const zipBlob = await zip.generateAsync({ type: 'blob' })
        saveAs(zipBlob, 'carousel-export.zip')
      } finally {
        setExporting(false)
        setProgress('')
      }
    },
    [],
  )

  return { exporting, progress, exportAll }
}
