import { create } from 'zustand'
import type { AspectRatioPreset, Slide, TextOverlay } from '@/types'
import { uid } from '@/utils/uid'
import { useBrandStore } from './useBrandStore'

interface CarouselState {
  slides: Slide[]
  activeSlideId: string | null
  selectedOverlayId: string | null
  aspectRatio: AspectRatioPreset

  addSlides: (files: File[]) => void
  removeSlide: (id: string) => void
  reorderSlides: (fromIndex: number, toIndex: number) => void
  setActiveSlide: (id: string) => void

  addOverlay: (slideId: string, partial?: Partial<TextOverlay>) => void
  updateOverlay: (slideId: string, overlayId: string, patch: Partial<TextOverlay>) => void
  removeOverlay: (slideId: string, overlayId: string) => void
  setSelectedOverlay: (id: string | null) => void

  setAspectRatio: (preset: AspectRatioPreset) => void
}

export const useCarouselStore = create<CarouselState>((set, get) => ({
  slides: [],
  activeSlideId: null,
  selectedOverlayId: null,
  aspectRatio: 'instagram',

  addSlides: (files) => {
    const newSlides: Slide[] = files.map((file) => ({
      id: uid(),
      file,
      imageObjectUrl: URL.createObjectURL(file),
      overlays: [],
    }))
    set((state) => {
      const updated = [...state.slides, ...newSlides]
      const activeSlideId = state.activeSlideId ?? newSlides[0]?.id ?? null
      return { slides: updated, activeSlideId }
    })
  },

  removeSlide: (id) => {
    const slide = get().slides.find((s) => s.id === id)
    if (slide) URL.revokeObjectURL(slide.imageObjectUrl)
    set((state) => {
      const slides = state.slides.filter((s) => s.id !== id)
      const activeSlideId =
        state.activeSlideId === id ? (slides[0]?.id ?? null) : state.activeSlideId
      return { slides, activeSlideId }
    })
  },

  reorderSlides: (fromIndex, toIndex) => {
    set((state) => {
      const slides = [...state.slides]
      const [moved] = slides.splice(fromIndex, 1)
      slides.splice(toIndex, 0, moved)
      return { slides }
    })
  },

  setActiveSlide: (id) => set({ activeSlideId: id, selectedOverlayId: null }),

  addOverlay: (slideId, partial = {}) => {
    const brand = useBrandStore.getState()
    const overlay: TextOverlay = {
      id: uid(),
      text: 'Double-click to edit',
      x: 0.1,
      y: 0.1,
      fontSize: 48,
      fontFamily: brand.defaultFontFamily,
      fontStyle: 'normal',
      fill: brand.defaultFill,
      align: 'left',
      width: 0.8,
      rotation: 0,
      backgroundColor: '',
      backgroundPadding: 8,
      ...partial,
    }
    set((state) => ({
      slides: state.slides.map((s) =>
        s.id === slideId ? { ...s, overlays: [...s.overlays, overlay] } : s,
      ),
      selectedOverlayId: overlay.id,
    }))
  },

  updateOverlay: (slideId, overlayId, patch) => {
    set((state) => ({
      slides: state.slides.map((s) =>
        s.id === slideId
          ? {
              ...s,
              overlays: s.overlays.map((o) => (o.id === overlayId ? { ...o, ...patch } : o)),
            }
          : s,
      ),
    }))
  },

  removeOverlay: (slideId, overlayId) => {
    set((state) => ({
      slides: state.slides.map((s) =>
        s.id === slideId
          ? { ...s, overlays: s.overlays.filter((o) => o.id !== overlayId) }
          : s,
      ),
      selectedOverlayId:
        state.selectedOverlayId === overlayId ? null : state.selectedOverlayId,
    }))
  },

  setSelectedOverlay: (id) => set({ selectedOverlayId: id }),

  setAspectRatio: (preset) => set({ aspectRatio: preset }),
}))
