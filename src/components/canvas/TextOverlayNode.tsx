import { useRef } from 'react'
import { Text } from 'react-konva'
import type Konva from 'konva'
import type { TextOverlay } from '@/types'

interface Props {
  overlay: TextOverlay
  canvasWidth: number
  canvasHeight: number
  isSelected?: boolean
  onSelect: () => void
  onChange: (patch: Partial<TextOverlay>) => void
  onDblClick: (node: Konva.Text) => void
}

export default function TextOverlayNode({
  overlay,
  canvasWidth,
  canvasHeight,
  onSelect,
  onChange,
  onDblClick,
}: Props) {
  const nodeRef = useRef<Konva.Text>(null)

  const x = overlay.x * canvasWidth
  const y = overlay.y * canvasHeight
  const width = overlay.width * canvasWidth
  // Scale font size proportionally from the 1080px reference
  const fontSize = (overlay.fontSize * canvasWidth) / 1080

  function handleDragEnd(e: Konva.KonvaEventObject<DragEvent>) {
    const node = e.target as Konva.Text
    onChange({
      x: node.x() / canvasWidth,
      y: node.y() / canvasHeight,
    })
  }

  function handleTransformEnd() {
    const node = nodeRef.current
    if (!node) return
    const scaleX = node.scaleX()
    node.scaleX(1)
    node.scaleY(1)
    onChange({
      x: node.x() / canvasWidth,
      y: node.y() / canvasHeight,
      width: (node.width() * scaleX) / canvasWidth,
      rotation: node.rotation(),
    })
  }

  return (
    <Text
      ref={nodeRef}
      id={overlay.id}
      text={overlay.text}
      x={x}
      y={y}
      width={width}
      fontSize={fontSize}
      fontFamily={overlay.fontFamily}
      fontStyle={overlay.fontStyle}
      fill={overlay.fill}
      align={overlay.align}
      rotation={overlay.rotation}
      draggable
      onClick={onSelect}
      onTap={onSelect}
      onDragEnd={handleDragEnd}
      onTransformEnd={handleTransformEnd}
      onDblClick={() => nodeRef.current && onDblClick(nodeRef.current)}
      onDblTap={() => nodeRef.current && onDblClick(nodeRef.current)}
      perfectDrawEnabled={false}
    />
  )
}
