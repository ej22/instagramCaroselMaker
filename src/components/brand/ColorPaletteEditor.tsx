import { useState } from 'react'
import { useBrandStore } from '@/store/useBrandStore'

export default function ColorPaletteEditor() {
  const colors = useBrandStore((s) => s.colors)
  const addColor = useBrandStore((s) => s.addColor)
  const removeColor = useBrandStore((s) => s.removeColor)
  const [newHex, setNewHex] = useState('#6366f1')
  const [newLabel, setNewLabel] = useState('')

  function handleAdd() {
    addColor({ hex: newHex, label: newLabel || 'Color' })
    setNewLabel('')
  }

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-slate-300">Brand Colors</h3>
      <div className="grid grid-cols-2 gap-2">
        {colors.map((c) => (
          <div key={c.id} className="flex items-center gap-2 bg-slate-800 rounded-lg p-2">
            <div
              className="w-8 h-8 rounded-md border border-slate-600 shrink-0"
              style={{ backgroundColor: c.hex }}
            />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-slate-200 truncate">{c.label}</p>
              <p className="text-[10px] text-slate-500 font-mono">{c.hex}</p>
            </div>
            <button
              onClick={() => removeColor(c.id)}
              className="text-slate-600 hover:text-red-400 transition-colors shrink-0"
              aria-label="Remove color"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}
      </div>

      {/* Add new color */}
      <div className="flex gap-2 items-end">
        <div className="flex flex-col gap-1">
          <label className="text-[10px] text-slate-500">Color</label>
          <input
            type="color"
            value={newHex}
            onChange={(e) => setNewHex(e.target.value)}
            className="w-10 h-9 rounded-md border border-slate-700 bg-slate-800 cursor-pointer p-0.5"
          />
        </div>
        <div className="flex-1 flex flex-col gap-1">
          <label className="text-[10px] text-slate-500">Label</label>
          <input
            type="text"
            placeholder="e.g. Primary"
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            className="bg-slate-800 border border-slate-700 rounded-md px-2 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
          />
        </div>
        <button
          onClick={handleAdd}
          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-md transition-colors"
        >
          Add
        </button>
      </div>
    </div>
  )
}
