import { Image as KonvaImage } from 'react-konva'
import { useImageLoader } from '@/hooks/useImageLoader'

interface Props {
  src: string
  canvasWidth: number
  canvasHeight: number
}

export default function ImageLayer({ src, canvasWidth, canvasHeight }: Props) {
  const img = useImageLoader(src)
  if (!img) return null

  // object-fit: cover math
  const scale = Math.max(canvasWidth / img.width, canvasHeight / img.height)
  const scaledW = img.width * scale
  const scaledH = img.height * scale
  const offsetX = (canvasWidth - scaledW) / 2
  const offsetY = (canvasHeight - scaledH) / 2

  return (
    <KonvaImage
      image={img}
      x={offsetX}
      y={offsetY}
      width={scaledW}
      height={scaledH}
      listening={false}
    />
  )
}
