import { useRef, useState, useEffect, forwardRef, useImperativeHandle } from 'react'
import { Stage, Layer } from 'react-konva'
import type Konva from 'konva'
import { useCarouselStore } from '@/store/useCarouselStore'
import { getCanvasDimensions } from '@/utils/aspectRatio'
import ImageLayer from './ImageLayer'
import TextOverlayNode from './TextOverlayNode'
import TransformerNode from './TransformerNode'
import type { TextOverlay } from '@/types'

interface Props {
  slideId: string
  containerWidth: number
}

export interface CanvasStageHandle {
  getStage: () => Konva.Stage | null
}

const CanvasStage = forwardRef<CanvasStageHandle, Props>(({ slideId, containerWidth }, ref) => {
  const slide = useCarouselStore((s) => s.slides.find((sl) => sl.id === slideId))
  const aspectRatio = useCarouselStore((s) => s.aspectRatio)
  const selectedOverlayId = useCarouselStore((s) => s.selectedOverlayId)
  const setSelectedOverlay = useCarouselStore((s) => s.setSelectedOverlay)
  const updateOverlay = useCarouselStore((s) => s.updateOverlay)
  const removeOverlay = useCarouselStore((s) => s.removeOverlay)

  const stageRef = useRef<Konva.Stage>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingText, setEditingText] = useState('')
  const [textareaStyle, setTextareaStyle] = useState<React.CSSProperties>({})
  const containerRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const { width: canvasWidth, height: canvasHeight } = getCanvasDimensions(aspectRatio, containerWidth)

  useImperativeHandle(ref, () => ({
    getStage: () => stageRef.current,
  }))

  useEffect(() => {
    if (editingId && textareaRef.current) {
      textareaRef.current.focus()
      textareaRef.current.select()
    }
  }, [editingId])

  if (!slide) return null

  function handleDblClick(node: Konva.Node, overlayId: string) {
    const overlay = slide!.overlays.find((o) => o.id === overlayId)
    if (!overlay) return

    setEditingId(overlayId)
    setEditingText(overlay.text)

    const stageContainer = containerRef.current
    if (!stageContainer) return

    const absPos = node.getAbsolutePosition()
    const fontSize = (overlay.fontSize * canvasWidth) / 1080
    const width = overlay.width * canvasWidth

    setTextareaStyle({
      position: 'absolute',
      top: absPos.y + 'px',
      left: absPos.x + 'px',
      width: width + 'px',
      minHeight: fontSize * 1.5 + 'px',
      fontSize: fontSize + 'px',
      fontFamily: overlay.fontFamily,
      fontStyle: overlay.fontStyle.includes('italic') ? 'italic' : 'normal',
      fontWeight: overlay.fontStyle.includes('bold') ? 'bold' : 'normal',
      color: overlay.fill,
      textAlign: overlay.align,
      transform: `rotate(${overlay.rotation}deg)`,
      transformOrigin: 'top left',
      background: 'transparent',
      border: '1px dashed #6366f1',
      outline: 'none',
      resize: 'none',
      overflow: 'hidden',
      padding: '0',
      lineHeight: '1.2',
      zIndex: 10,
    })
  }

  function commitEdit() {
    if (!editingId || !slide) return
    if (editingText.trim()) {
      updateOverlay(slide.id, editingId, { text: editingText })
    }
    setEditingId(null)
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Escape') {
      setEditingId(null)
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      // Only delete overlay via Delete key when nothing is focused in text edit
    }
  }

  function handleStageKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Delete' || e.key === 'Backspace') {
      if (selectedOverlayId && !editingId && slide) {
        removeOverlay(slide.id, selectedOverlayId)
      }
    }
  }

  return (
    <div
      ref={containerRef}
      className="relative select-none outline-none"
      style={{ width: canvasWidth, height: canvasHeight }}
      tabIndex={0}
      onKeyDown={handleStageKeyDown}
    >
      <Stage
        ref={stageRef}
        width={canvasWidth}
        height={canvasHeight}
        onMouseDown={(e) => {
          if (e.target === e.target.getStage()) {
            setSelectedOverlay(null)
          }
        }}
        onTouchStart={(e) => {
          if (e.target === e.target.getStage()) {
            setSelectedOverlay(null)
          }
        }}
        className="rounded-lg overflow-hidden"
      >
        <Layer>
          <ImageLayer
            src={slide.imageObjectUrl}
            canvasWidth={canvasWidth}
            canvasHeight={canvasHeight}
          />
          {slide.overlays.map((overlay: TextOverlay) => (
            <TextOverlayNode
              key={overlay.id}
              overlay={overlay}
              canvasWidth={canvasWidth}
              canvasHeight={canvasHeight}
              isSelected={overlay.id === selectedOverlayId}
              isEditing={overlay.id === editingId}
              onSelect={() => setSelectedOverlay(overlay.id)}
              onChange={(patch) => updateOverlay(slide.id, overlay.id, patch)}
              onDblClick={(node) => handleDblClick(node, overlay.id)}
            />
          ))}
        </Layer>
        <Layer>
          <TransformerNode
            selectedId={editingId ? null : selectedOverlayId}
            stageRef={stageRef}
          />
        </Layer>
      </Stage>

      {editingId && (
        <textarea
          ref={textareaRef}
          value={editingText}
          onChange={(e) => setEditingText(e.target.value)}
          onBlur={commitEdit}
          onKeyDown={(e) => {
            handleKeyDown(e)
            // Auto-resize
            e.currentTarget.style.height = 'auto'
            e.currentTarget.style.height = e.currentTarget.scrollHeight + 'px'
          }}
          style={textareaStyle}
        />
      )}
    </div>
  )
})

CanvasStage.displayName = 'CanvasStage'

export default CanvasStage
