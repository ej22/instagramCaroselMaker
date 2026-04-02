import type { RefObject } from 'react'
import type { CanvasStageHandle } from '@/components/canvas/CanvasStage'
import { useCarouselStore } from '@/store/useCarouselStore'
import { useZipExport } from '@/hooks/useZipExport'

interface Props {
  stageHandleRef: RefObject<CanvasStageHandle | null>
}

export default function ExportButton({ stageHandleRef }: Props) {
  const slides = useCarouselStore((s) => s.slides)
  const activeSlideId = useCarouselStore((s) => s.activeSlideId)
  const { exporting, progress, exportAll } = useZipExport()

  async function handleExport() {
    const stage = stageHandleRef.current?.getStage() ?? null
    await exportAll(stage, activeSlideId)
  }

  return (
    <button
      onClick={handleExport}
      disabled={exporting || slides.length === 0}
      className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors min-w-[120px] justify-center"
    >
      {exporting ? (
        <>
          <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
          </svg>
          <span className="text-xs">{progress}</span>
        </>
      ) : (
        <>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
          </svg>
          Export ZIP
        </>
      )}
    </button>
  )
}
