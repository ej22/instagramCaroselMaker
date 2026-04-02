import { useBrandStore } from '@/store/useBrandStore'

export default function BrandPreview() {
  const { colors, defaultFontFamily, defaultFontSize, defaultFill } = useBrandStore()

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-slate-300">Preview</h3>
      <div className="bg-slate-800 rounded-xl overflow-hidden border border-slate-700">
        {/* Color bar */}
        <div className="h-2 flex">
          {colors.map((c) => (
            <div key={c.id} className="flex-1" style={{ backgroundColor: c.hex }} />
          ))}
        </div>
        {/* Sample text */}
        <div className="p-4 bg-slate-900">
          <p
            className="text-lg leading-snug"
            style={{ fontFamily: defaultFontFamily, color: defaultFill }}
          >
            Your Text Here
          </p>
          <p className="text-[10px] text-slate-500 mt-1">
            {defaultFontFamily} · {defaultFontSize}px
          </p>
        </div>
        {/* Color swatches */}
        <div className="p-3 flex flex-wrap gap-2">
          {colors.map((c) => (
            <div key={c.id} className="flex items-center gap-1.5">
              <div className="w-5 h-5 rounded-full border border-slate-600" style={{ backgroundColor: c.hex }} />
              <span className="text-[10px] text-slate-400">{c.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
