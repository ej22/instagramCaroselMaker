import { useRef, useEffect, useState } from 'react'
import { useCarouselStore } from '@/store/useCarouselStore'
import DropZone from '@/components/upload/DropZone'
import ImageThumbnailStrip from '@/components/upload/ImageThumbnailStrip'
import CanvasStage from '@/components/canvas/CanvasStage'
import type { CanvasStageHandle } from '@/components/canvas/CanvasStage'
import TextToolbar from '@/components/toolbar/TextToolbar'
import AddTextButton from '@/components/toolbar/AddTextButton'
import AspectRatioSelector from '@/components/toolbar/AspectRatioSelector'
import ExportButton from '@/components/export/ExportButton'

export default function EditorPage() {
  const slides = useCarouselStore((s) => s.slides)
  const activeSlideId = useCarouselStore((s) => s.activeSlideId)
  const canvasContainerRef = useRef<HTMLDivElement>(null)
  const stageHandleRef = useRef<CanvasStageHandle>(null)
  const [containerWidth, setContainerWidth] = useState(560)

  useEffect(() => {
    const el = canvasContainerRef.current
    if (!el) return
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width
      if (w) setContainerWidth(w)
    })
    ro.observe(el)
    setContainerWidth(el.offsetWidth)
    return () => ro.disconnect()
  }, [])

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Top toolbar */}
      <div className="flex items-center gap-3 px-4 h-14 border-b border-slate-800 bg-slate-900 shrink-0">
        <h1 className="text-sm font-semibold text-white mr-2">Editor</h1>
        <AspectRatioSelector />
        <div className="flex-1" />
        <AddTextButton />
        <ExportButton stageHandleRef={stageHandleRef} />
      </div>

      {/* Text style toolbar */}
      <TextToolbar />

      {/* Main area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left panel — uploads */}
        <div className="w-64 shrink-0 border-r border-slate-800 bg-slate-900 flex flex-col gap-3 p-3 overflow-y-auto scrollbar-thin">
          <DropZone />
          {slides.length > 0 && (
            <>
              <p className="text-xs text-slate-500 font-medium">{slides.length} slide{slides.length !== 1 ? 's' : ''}</p>
              <ImageThumbnailStrip />
            </>
          )}
        </div>

        {/* Canvas area */}
        <div
          ref={canvasContainerRef}
          className="flex-1 flex items-center justify-center bg-slate-950 overflow-auto p-6"
        >
          {activeSlideId ? (
            <div className="shadow-2xl shadow-black/60 rounded-lg overflow-hidden">
              <CanvasStage
                ref={stageHandleRef}
                slideId={activeSlideId}
                containerWidth={containerWidth - 48}
              />
            </div>
          ) : (
            <div className="text-center text-slate-600">
              <svg className="w-16 h-16 mx-auto mb-3 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5M3.75 4.5h16.5" />
              </svg>
              <p className="text-sm">Upload images to get started</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
