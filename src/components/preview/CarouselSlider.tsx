import { useState, useEffect, useCallback } from 'react'
import { Stage, Layer } from 'react-konva'
import type { Slide, AspectRatioPreset } from '@/types'
import { getCanvasDimensions } from '@/utils/aspectRatio'
import ImageLayer from '@/components/canvas/ImageLayer'
import TextOverlayNode from '@/components/canvas/TextOverlayNode'
import SlideCounter from './SlideCounter'

interface Props {
  slides: Slide[]
  aspectRatio: AspectRatioPreset
}

export default function CarouselSlider({ slides, aspectRatio }: Props) {
  const [current, setCurrent] = useState(0)
  const total = slides.length

  const prev = useCallback(() => setCurrent((c) => (c - 1 + total) % total), [total])
  const next = useCallback(() => setCurrent((c) => (c + 1) % total), [total])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'ArrowRight') next()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [prev, next])

  if (total === 0) return null

  const slide = slides[current]
  const containerSize = Math.min(window.innerWidth - 120, window.innerHeight - 160, 600)
  const { width: canvasWidth, height: canvasHeight } = getCanvasDimensions(aspectRatio, containerSize)

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Slide */}
      <div className="relative">
        <div className="rounded-xl overflow-hidden shadow-2xl shadow-black/60">
          <Stage width={canvasWidth} height={canvasHeight}>
            <Layer>
              <ImageLayer src={slide.imageObjectUrl} canvasWidth={canvasWidth} canvasHeight={canvasHeight} />
              {slide.overlays.map((overlay) => (
                <TextOverlayNode
                  key={overlay.id}
                  overlay={overlay}
                  canvasWidth={canvasWidth}
                  canvasHeight={canvasHeight}
                  isSelected={false}
                  onSelect={() => {}}
                  onChange={() => {}}
                  onDblClick={() => {}}
                />
              ))}
            </Layer>
          </Stage>
        </div>

        {/* Nav arrows */}
        {total > 1 && (
          <>
            <button
              onClick={prev}
              className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-12 w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center transition-colors"
              aria-label="Previous"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
              </svg>
            </button>
            <button
              onClick={next}
              className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-12 w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center transition-colors"
              aria-label="Next"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
              </svg>
            </button>
          </>
        )}
      </div>

      {/* Counter dots */}
      <SlideCounter current={current} total={total} />

      <p className="text-xs text-slate-500">
        Slide {current + 1} of {total} · Use ← → arrow keys to navigate
      </p>
    </div>
  )
}
