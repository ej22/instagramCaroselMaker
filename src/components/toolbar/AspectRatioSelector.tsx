import { useCarouselStore } from '@/store/useCarouselStore'
import type { AspectRatioPreset } from '@/types'

const options: { value: AspectRatioPreset; label: string; sublabel: string }[] = [
  { value: 'instagram', label: '1:1', sublabel: 'Instagram' },
  { value: 'tiktok', label: '9:16', sublabel: 'TikTok' },
]

export default function AspectRatioSelector() {
  const aspectRatio = useCarouselStore((s) => s.aspectRatio)
  const setAspectRatio = useCarouselStore((s) => s.setAspectRatio)

  return (
    <div className="flex gap-1 p-0.5 bg-slate-800 rounded-lg">
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => setAspectRatio(opt.value)}
          className={`flex flex-col items-center px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
            aspectRatio === opt.value
              ? 'bg-indigo-600 text-white'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <span className="font-bold">{opt.label}</span>
          <span className="opacity-75">{opt.sublabel}</span>
        </button>
      ))}
    </div>
  )
}
