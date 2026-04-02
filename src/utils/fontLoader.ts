const loaded = new Set<string>()

export async function ensureFontLoaded(fontFamily: string): Promise<void> {
  if (loaded.has(fontFamily)) return
  try {
    await document.fonts.load(`16px "${fontFamily}"`)
    loaded.add(fontFamily)
  } catch {
    // Non-critical: proceed with fallback font
  }
}

export async function ensureAllFontsLoaded(fontFamilies: string[]): Promise<void> {
  await Promise.all(fontFamilies.map(ensureFontLoaded))
}
