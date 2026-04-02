import { useCarouselStore } from '@/store/useCarouselStore'

export default function ImageThumbnailStrip() {
  const slides = useCarouselStore((s) => s.slides)
  const activeSlideId = useCarouselStore((s) => s.activeSlideId)
  const setActiveSlide = useCarouselStore((s) => s.setActiveSlide)
  const removeSlide = useCarouselStore((s) => s.removeSlide)

  if (slides.length === 0) return null

  return (
    <div className="flex gap-2 overflow-x-auto scrollbar-thin pb-1">
      {slides.map((slide, i) => (
        <div
          key={slide.id}
          className={`relative shrink-0 w-16 h-16 rounded-lg overflow-hidden cursor-pointer border-2 transition-all ${
            slide.id === activeSlideId
              ? 'border-indigo-500 shadow-lg shadow-indigo-900/40'
              : 'border-slate-700 hover:border-slate-500'
          }`}
          onClick={() => setActiveSlide(slide.id)}
        >
          <img
            src={slide.imageObjectUrl}
            alt={`Slide ${i + 1}`}
            className="w-full h-full object-cover"
          />
          <span className="absolute bottom-0 left-0 right-0 text-center text-[10px] font-medium text-white bg-black/50 py-0.5">
            {i + 1}
          </span>
          <button
            onClick={(e) => { e.stopPropagation(); removeSlide(slide.id) }}
            className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-red-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 hover:opacity-100 transition-opacity text-[10px] leading-none"
            aria-label="Remove slide"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  )
}
