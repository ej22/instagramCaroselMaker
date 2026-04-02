import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { BrandColor, BrandSettings } from '@/types'
import { uid } from '@/utils/uid'

interface BrandState extends BrandSettings {
  setColors: (colors: BrandColor[]) => void
  addColor: (color: Omit<BrandColor, 'id'>) => void
  removeColor: (id: string) => void
  setPreferredFonts: (fonts: string[]) => void
  addFont: (font: string) => void
  removeFont: (font: string) => void
  setDefaults: (patch: Partial<Pick<BrandSettings, 'defaultFontFamily' | 'defaultFontSize' | 'defaultFill'>>) => void
}

export const useBrandStore = create<BrandState>()(
  persist(
    (set) => ({
      colors: [
        { id: uid(), label: 'Primary', hex: '#6366f1' },
        { id: uid(), label: 'Secondary', hex: '#f43f5e' },
        { id: uid(), label: 'Dark', hex: '#1e293b' },
        { id: uid(), label: 'Light', hex: '#f8fafc' },
      ],
      preferredFonts: ['Inter', 'Roboto', 'Montserrat', 'Playfair Display'],
      defaultFontFamily: 'Inter',
      defaultFontSize: 48,
      defaultFill: '#ffffff',

      setColors: (colors) => set({ colors }),
      addColor: (color) => set((state) => ({ colors: [...state.colors, { ...color, id: uid() }] })),
      removeColor: (id) => set((state) => ({ colors: state.colors.filter((c) => c.id !== id) })),
      setPreferredFonts: (preferredFonts) => set({ preferredFonts }),
      addFont: (font) =>
        set((state) => ({
          preferredFonts: state.preferredFonts.includes(font)
            ? state.preferredFonts
            : [...state.preferredFonts, font],
        })),
      removeFont: (font) =>
        set((state) => ({ preferredFonts: state.preferredFonts.filter((f) => f !== font) })),
      setDefaults: (patch) => set(patch),
    }),
    { name: 'carousel-maker-brand' },
  ),
)
