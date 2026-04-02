import { useState } from 'react'
import { useBrandStore } from '@/store/useBrandStore'
import { SYSTEM_FONTS } from '@/types'

export default function FontSelector() {
  const preferredFonts = useBrandStore((s) => s.preferredFonts)
  const defaultFontFamily = useBrandStore((s) => s.defaultFontFamily)
  const defaultFontSize = useBrandStore((s) => s.defaultFontSize)
  const defaultFill = useBrandStore((s) => s.defaultFill)
  const addFont = useBrandStore((s) => s.addFont)
  const removeFont = useBrandStore((s) => s.removeFont)
  const setDefaults = useBrandStore((s) => s.setDefaults)
  const [customFont, setCustomFont] = useState('')

  const allFonts = Array.from(new Set([...SYSTEM_FONTS]))

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-slate-300">Typography</h3>

      {/* Active fonts */}
      <div className="space-y-1">
        <p className="text-xs text-slate-500">Active fonts (shown in editor)</p>
        <div className="space-y-1">
          {preferredFonts.map((font) => (
            <div key={font} className="flex items-center justify-between bg-slate-800 rounded-lg px-3 py-2">
              <span className="text-sm text-slate-200" style={{ fontFamily: font }}>{font}</span>
              <button
                onClick={() => removeFont(font)}
                className="text-slate-600 hover:text-red-400 transition-colors ml-2"
                aria-label={`Remove ${font}`}
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Add from system fonts */}
      <div className="flex gap-2">
        <select
          defaultValue=""
          onChange={(e) => { if (e.target.value) { addFont(e.target.value); e.target.value = '' } }}
          className="flex-1 bg-slate-800 border border-slate-700 text-slate-300 text-xs rounded-md px-2 py-1.5 focus:outline-none focus:border-indigo-500"
        >
          <option value="" disabled>Add font…</option>
          {allFonts.filter((f) => !preferredFonts.includes(f)).map((f) => (
            <option key={f} value={f}>{f}</option>
          ))}
        </select>
        <input
          type="text"
          placeholder="Custom font name"
          value={customFont}
          onChange={(e) => setCustomFont(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && customFont.trim()) {
              addFont(customFont.trim())
              setCustomFont('')
            }
          }}
          className="flex-1 bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-md px-2 py-1.5 focus:outline-none focus:border-indigo-500"
        />
      </div>

      {/* Default settings */}
      <div className="space-y-3 pt-2 border-t border-slate-800">
        <p className="text-xs text-slate-500">Default text settings for new overlays</p>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-[10px] text-slate-500">Font</label>
            <select
              value={defaultFontFamily}
              onChange={(e) => setDefaults({ defaultFontFamily: e.target.value })}
              className="bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-md px-2 py-1.5 focus:outline-none focus:border-indigo-500"
            >
              {preferredFonts.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[10px] text-slate-500">Size (1080px ref)</label>
            <input
              type="number"
              value={defaultFontSize}
              min={12}
              max={400}
              onChange={(e) => setDefaults({ defaultFontSize: Number(e.target.value) })}
              className="bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-md px-2 py-1.5 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-[10px] text-slate-500">Default text color</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={defaultFill}
              onChange={(e) => setDefaults({ defaultFill: e.target.value })}
              className="w-10 h-8 rounded-md border border-slate-700 bg-slate-800 cursor-pointer p-0.5"
            />
            <span className="text-xs font-mono text-slate-400">{defaultFill}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
