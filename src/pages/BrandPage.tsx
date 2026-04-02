import ColorPaletteEditor from '@/components/brand/ColorPaletteEditor'
import FontSelector from '@/components/brand/FontSelector'
import BrandPreview from '@/components/brand/BrandPreview'

export default function BrandPage() {
  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="h-14 flex items-center px-4 border-b border-slate-800 bg-slate-900 shrink-0">
        <h1 className="text-sm font-semibold text-white">Brand Settings</h1>
        <p className="text-xs text-slate-500 ml-3">Saved automatically to your browser</p>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin">
        <div className="max-w-2xl mx-auto p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-8">
            <ColorPaletteEditor />
            <FontSelector />
          </div>
          <div className="md:sticky md:top-6 self-start">
            <BrandPreview />
          </div>
        </div>
      </div>
    </div>
  )
}
