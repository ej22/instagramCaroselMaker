import { useRef, useState, useEffect } from 'react'
import { Group, Rect, Text } from 'react-konva'
import type Konva from 'konva'
import type { TextOverlay } from '@/types'

interface Props {
  overlay: TextOverlay
  canvasWidth: number
  canvasHeight: number
  isSelected?: boolean
  isEditing?: boolean
  onSelect: () => void
  onChange: (patch: Partial<TextOverlay>) => void
  onDblClick: (node: Konva.Node) => void
}

export default function TextOverlayNode({
  overlay,
  canvasWidth,
  canvasHeight,
  isEditing,
  onSelect,
  onChange,
  onDblClick,
}: Props) {
  const groupRef = useRef<Konva.Group>(null)
  const textRef = useRef<Konva.Text>(null)
  const rectRef = useRef<Konva.Rect>(null)
  const [textHeight, setTextHeight] = useState(0)

  const x = overlay.x * canvasWidth
  const y = overlay.y * canvasHeight
  const width = overlay.width * canvasWidth
  const fontSize = (overlay.fontSize * canvasWidth) / 1080
  const padding = ((overlay.backgroundPadding ?? 8) * canvasWidth) / 1080

  // Read actual rendered text height after every render for background rect sizing
  useEffect(() => {
    if (textRef.current) {
      setTextHeight(textRef.current.height())
    }
  })

  function handleDragEnd(e: Konva.KonvaEventObject<DragEvent>) {
    const node = e.target as Konva.Group
    onChange({
      x: node.x() / canvasWidth,
      y: node.y() / canvasHeight,
    })
  }

  /**
   * Called on every transformer drag tick. Instead of letting Konva scale the
   * group (which stretches the text), we read the accumulated scaleX, apply it
   * directly to the text node's width, then reset the scale to 1. This makes
   * the text reflow at the new width with no distortion.
   */
  function handleTransform() {
    const group = groupRef.current
    const text = textRef.current
    if (!group || !text) return

    const scaleX = group.scaleX()
    const newWidth = Math.max(40, text.width() * scaleX)

    text.width(newWidth)
    group.scaleX(1)
    group.scaleY(1)

    // Keep background rect in sync during the drag
    const rect = rectRef.current
    if (rect) {
      rect.width(newWidth + padding * 2)
      rect.height(text.height() + padding * 2)
    }

    group.getLayer()?.batchDraw()
  }

  /** Commit the final width to the store once the drag is released. */
  function handleTransformEnd() {
    const node = groupRef.current
    const textNode = textRef.current
    if (!node || !textNode) return
    // Scale is already 1 (reset continuously during handleTransform)
    onChange({
      x: node.x() / canvasWidth,
      y: node.y() / canvasHeight,
      width: textNode.width() / canvasWidth,
      rotation: node.rotation(),
    })
  }

  return (
    <Group
      ref={groupRef}
      id={overlay.id}
      x={x}
      y={y}
      rotation={overlay.rotation}
      draggable
      onClick={onSelect}
      onTap={onSelect}
      onDragEnd={handleDragEnd}
      onTransform={handleTransform}
      onTransformEnd={handleTransformEnd}
      onDblClick={() => groupRef.current && onDblClick(groupRef.current)}
      onDblTap={() => groupRef.current && onDblClick(groupRef.current)}
    >
      {overlay.backgroundColor && textHeight > 0 && (
        <Rect
          ref={rectRef}
          x={-padding}
          y={-padding}
          width={width + padding * 2}
          height={textHeight + padding * 2}
          fill={overlay.backgroundColor}
          listening={false}
        />
      )}
      <Text
        ref={textRef}
        x={0}
        y={0}
        width={width}
        fontSize={fontSize}
        fontFamily={overlay.fontFamily}
        fontStyle={overlay.fontStyle}
        fill={overlay.fill}
        align={overlay.align}
        text={overlay.text}
        visible={!isEditing}
        perfectDrawEnabled={false}
      />
    </Group>
  )
}
