import { useEffect, useRef } from 'react'
import { Transformer } from 'react-konva'
import type Konva from 'konva'

interface Props {
  selectedId: string | null
  stageRef: React.RefObject<Konva.Stage | null>
}

export default function TransformerNode({ selectedId, stageRef }: Props) {
  const trRef = useRef<Konva.Transformer>(null)

  useEffect(() => {
    const tr = trRef.current
    const stage = stageRef.current
    if (!tr || !stage) return

    if (!selectedId) {
      tr.nodes([])
      tr.getLayer()?.batchDraw()
      return
    }

    const node = stage.findOne('#' + selectedId)
    if (node) {
      tr.nodes([node])
      tr.getLayer()?.batchDraw()
    }
  }, [selectedId, stageRef])

  return (
    <Transformer
      ref={trRef}
      enabledAnchors={['middle-left', 'middle-right']}
      boundBoxFunc={(oldBox, newBox) => (newBox.width < 20 ? oldBox : newBox)}
      rotateEnabled={true}
      borderStroke="#6366f1"
      borderStrokeWidth={1.5}
      anchorFill="#6366f1"
      anchorStroke="white"
      anchorSize={8}
      anchorCornerRadius={2}
    />
  )
}
