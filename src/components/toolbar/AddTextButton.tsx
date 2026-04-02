import { useCarouselStore } from '@/store/useCarouselStore'

export default function AddTextButton() {
  const activeSlideId = useCarouselStore((s) => s.activeSlideId)
  const addOverlay = useCarouselStore((s) => s.addOverlay)

  return (
    <button
      disabled={!activeSlideId}
      onClick={() => activeSlideId && addOverlay(activeSlideId)}
      className="flex items-center gap-2 px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors"
    >
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
      </svg>
      Add Text
    </button>
  )
}
