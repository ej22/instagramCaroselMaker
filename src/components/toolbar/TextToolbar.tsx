import { useCarouselStore } from '@/store/useCarouselStore'
import { useBrandStore } from '@/store/useBrandStore'
import type { TextOverlay } from '@/types'

export default function TextToolbar() {
  const slides = useCarouselStore((s) => s.slides)
  const activeSlideId = useCarouselStore((s) => s.activeSlideId)
  const selectedOverlayId = useCarouselStore((s) => s.selectedOverlayId)
  const updateOverlay = useCarouselStore((s) => s.updateOverlay)
  const removeOverlay = useCarouselStore((s) => s.removeOverlay)
  const brandColors = useBrandStore((s) => s.colors)
  const preferredFonts = useBrandStore((s) => s.preferredFonts)

  const activeSlide = slides.find((s) => s.id === activeSlideId)
  const overlay = activeSlide?.overlays.find((o) => o.id === selectedOverlayId)

  if (!overlay || !activeSlideId) {
    return (
      <div className="flex items-center text-slate-500 text-xs px-3 py-2">
        Select a text layer to edit its style
      </div>
    )
  }

  function patch(p: Partial<TextOverlay>) {
    if (!activeSlideId || !selectedOverlayId) return
    updateOverlay(activeSlideId, selectedOverlayId, p)
  }

  const isBold = overlay.fontStyle.includes('bold')
  const isItalic = overlay.fontStyle.includes('italic')

  function toggleBold() {
    const italic = overlay!.fontStyle.includes('italic')
    const nextBold = !isBold
    const style = nextBold && italic ? 'bold italic' : nextBold ? 'bold' : italic ? 'italic' : 'normal'
    patch({ fontStyle: style as TextOverlay['fontStyle'] })
  }

  function toggleItalic() {
    const bold = overlay!.fontStyle.includes('bold')
    const nextItalic = !isItalic
    const style = bold && nextItalic ? 'bold italic' : bold ? 'bold' : nextItalic ? 'italic' : 'normal'
    patch({ fontStyle: style as TextOverlay['fontStyle'] })
  }

  return (
    <div className="flex flex-wrap items-center gap-2 px-3 py-2 bg-slate-900 border-b border-slate-800">
      {/* Font family */}
      <select
        value={overlay.fontFamily}
        onChange={(e) => patch({ fontFamily: e.target.value })}
        className="bg-slate-800 text-slate-200 text-xs rounded-md px-2 py-1.5 border border-slate-700 focus:outline-none focus:border-indigo-500 min-w-[130px]"
      >
        {preferredFonts.map((f) => (
          <option key={f} value={f} style={{ fontFamily: f }}>{f}</option>
        ))}
      </select>

      {/* Font size */}
      <div className="flex items-center gap-1">
        <button
          onClick={() => patch({ fontSize: Math.max(12, overlay.fontSize - 4) })}
          className="w-6 h-6 flex items-center justify-center rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm"
        >−</button>
        <input
          type="number"
          value={overlay.fontSize}
          min={12}
          max={400}
          onChange={(e) => patch({ fontSize: Math.max(12, Number(e.target.value)) })}
          className="w-14 bg-slate-800 text-slate-200 text-xs text-center rounded-md px-1 py-1.5 border border-slate-700 focus:outline-none focus:border-indigo-500"
        />
        <button
          onClick={() => patch({ fontSize: Math.min(400, overlay.fontSize + 4) })}
          className="w-6 h-6 flex items-center justify-center rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm"
        >+</button>
      </div>

      {/* Bold / Italic */}
      <div className="flex gap-0.5">
        <button
          onClick={toggleBold}
          className={`w-7 h-7 rounded font-bold text-sm transition-colors ${isBold ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}
        >B</button>
        <button
          onClick={toggleItalic}
          className={`w-7 h-7 rounded italic text-sm transition-colors ${isItalic ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}
        >I</button>
      </div>

      {/* Alignment */}
      <div className="flex gap-0.5">
        {(['left', 'center', 'right'] as const).map((align) => (
          <button
            key={align}
            onClick={() => patch({ align })}
            title={`Align ${align}`}
            className={`w-7 h-7 rounded flex items-center justify-center transition-colors ${overlay.align === align ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
          >
            {align === 'left' && (
              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 16 16">
                <path d="M2 4h12v1H2zM2 7h8v1H2zM2 10h12v1H2zM2 13h8v1H2z"/>
              </svg>
            )}
            {align === 'center' && (
              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 16 16">
                <path d="M2 4h12v1H2zM4 7h8v1H4zM2 10h12v1H2zM4 13h8v1H4z"/>
              </svg>
            )}
            {align === 'right' && (
              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 16 16">
                <path d="M2 4h12v1H2zM6 7h8v1H6zM2 10h12v1H2zM6 13h8v1H6z"/>
              </svg>
            )}
          </button>
        ))}
      </div>

      {/* Text color */}
      <div className="flex items-center gap-1">
        {brandColors.map((c) => (
          <button
            key={c.id}
            title={c.label}
            onClick={() => patch({ fill: c.hex })}
            style={{ backgroundColor: c.hex }}
            className={`w-6 h-6 rounded-full border-2 transition-all ${overlay.fill === c.hex ? 'border-white scale-110' : 'border-slate-600 hover:border-slate-400'}`}
          />
        ))}
        {/* Custom text color picker */}
        <label title="Custom text color" className="relative w-6 h-6 rounded-full border-2 border-dashed border-slate-600 hover:border-slate-400 cursor-pointer flex items-center justify-center overflow-hidden">
          <span className="text-slate-400 text-xs">+</span>
          <input
            type="color"
            value={overlay.fill}
            onChange={(e) => patch({ fill: e.target.value })}
            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
          />
        </label>
      </div>

      {/* Text background color */}
      <div className="flex items-center gap-1 border-l border-slate-700 pl-2">
        <span className="text-slate-400 text-xs whitespace-nowrap">Text BG</span>
        {/* None / clear button */}
        <button
          title="No background"
          onClick={() => patch({ backgroundColor: '' })}
          className={`w-6 h-6 rounded-full border-2 transition-all flex items-center justify-center ${!overlay.backgroundColor ? 'border-white bg-slate-600' : 'border-slate-600 bg-slate-800 hover:border-slate-400'}`}
        >
          <svg className="w-3 h-3 text-slate-300" viewBox="0 0 12 12" fill="none">
            <line x1="2" y1="2" x2="10" y2="10" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
            <line x1="10" y1="2" x2="2" y2="10" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
          </svg>
        </button>
        {/* Brand color swatches */}
        {brandColors.map((c) => (
          <button
            key={c.id}
            title={c.label}
            onClick={() => patch({ backgroundColor: c.hex })}
            style={{ backgroundColor: c.hex }}
            className={`w-6 h-6 rounded-full border-2 transition-all ${overlay.backgroundColor === c.hex ? 'border-white scale-110' : 'border-slate-600 hover:border-slate-400'}`}
          />
        ))}
        {/* Custom background color picker */}
        <label title="Custom background color" className="relative w-6 h-6 rounded-full border-2 border-dashed border-slate-600 hover:border-slate-400 cursor-pointer flex items-center justify-center overflow-hidden">
          <span className="text-slate-400 text-xs">+</span>
          <input
            type="color"
            value={overlay.backgroundColor || '#ffffff'}
            onChange={(e) => patch({ backgroundColor: e.target.value })}
            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
          />
        </label>
      </div>

      {/* Delete overlay */}
      <button
        onClick={() => activeSlideId && selectedOverlayId && removeOverlay(activeSlideId, selectedOverlayId)}
        title="Delete text layer"
        className="ml-auto w-7 h-7 flex items-center justify-center rounded bg-slate-800 hover:bg-red-900 text-slate-400 hover:text-red-400 transition-colors"
      >
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>
    </div>
  )
}
