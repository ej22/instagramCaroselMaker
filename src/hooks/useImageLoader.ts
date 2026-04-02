import { useEffect, useState } from 'react'

export function useImageLoader(src: string | null): HTMLImageElement | null {
  const [image, setImage] = useState<HTMLImageElement | null>(null)

  useEffect(() => {
    if (!src) { setImage(null); return }
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => setImage(img)
    img.onerror = () => setImage(null)
    img.src = src
    return () => { img.onload = null; img.onerror = null }
  }, [src])

  return image
}
