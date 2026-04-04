export type AspectRatioPreset = 'instagram' | 'tiktok'

export const ASPECT_RATIOS: Record<AspectRatioPreset, { w: number; h: number }> = {
  instagram: { w: 1, h: 1 },
  tiktok: { w: 9, h: 16 },
}

export interface TextOverlay {
  id: string
  text: string
  /** Normalized 0–1 position, resolved to px at render time */
  x: number
  y: number
  /** px at 1080px canvas width */
  fontSize: number
  fontFamily: string
  fontStyle: 'normal' | 'bold' | 'italic' | 'bold italic'
  fill: string
  align: 'left' | 'center' | 'right'
  /** Normalized 0–1 text box width */
  width: number
  rotation: number
  /** CSS colour string for text background box, empty string = no background */
  backgroundColor: string
  /** Padding in px at 1080px canvas width applied around the background box */
  backgroundPadding: number
}

export interface Slide {
  id: string
  file: File
  imageObjectUrl: string
  overlays: TextOverlay[]
}

export interface BrandColor {
  id: string
  label: string
  hex: string
}

export interface BrandSettings {
  colors: BrandColor[]
  preferredFonts: string[]
  defaultFontFamily: string
  defaultFontSize: number
  defaultFill: string
}

export const SYSTEM_FONTS = ['Inter', 'Roboto', 'Montserrat', 'Playfair Display', 'Arial', 'Georgia', 'Times New Roman']
