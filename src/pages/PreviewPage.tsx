import { Link } from 'react-router-dom'
import { useCarouselStore } from '@/store/useCarouselStore'
import CarouselSlider from '@/components/preview/CarouselSlider'

export default function PreviewPage() {
  const slides = useCarouselStore((s) => s.slides)
  const aspectRatio = useCarouselStore((s) => s.aspectRatio)

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="h-14 flex items-center px-4 border-b border-slate-800 bg-slate-900 shrink-0">
        <h1 className="text-sm font-semibold text-white">Preview</h1>
        {slides.length > 0 && (
          <span className="text-xs text-slate-500 ml-3">{slides.length} slides</span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto flex items-center justify-center p-8">
        {slides.length > 0 ? (
          <CarouselSlider slides={slides} aspectRatio={aspectRatio} />
        ) : (
          <div className="text-center text-slate-600 space-y-3">
            <svg className="w-16 h-16 mx-auto opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909" />
            </svg>
            <p className="text-sm">No slides yet</p>
            <Link
              to="/editor"
              className="inline-block text-xs text-indigo-400 hover:text-indigo-300 underline"
            >
              Go to Editor to upload images
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
