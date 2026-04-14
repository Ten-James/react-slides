import { useEditorStore } from '../../store/store'
import { selectActiveSlide } from '../../store/selectors'
import { createTextLayer, createCodeLayer, createImageLayer, createShapeLayer, createDiagramLayer } from '../../utils/default-layers'
import type { EditorLayer } from '../../store/types'

export function CanvasToolbar() {
  const activeSlide = useEditorStore(selectActiveSlide)
  const addLayer = useEditorStore(s => s.addLayer)

  if (!activeSlide) return null

  const add = (factory: () => EditorLayer) => {
    addLayer(activeSlide.id, factory())
  }

  const items = [
    { label: 'Text', fn: createTextLayer },
    { label: 'Code', fn: createCodeLayer },
    { label: 'Image', fn: createImageLayer },
    { label: 'Shape', fn: createShapeLayer },
    { label: 'Diagram', fn: createDiagramLayer },
  ]

  return (
    <div className="flex gap-1 p-2 border-b border-zinc-800 bg-zinc-900/80">
      {items.map(item => (
        <button
          key={item.label}
          className="px-3 py-1 text-xs rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors"
          onClick={() => add(item.fn)}
        >
          + {item.label}
        </button>
      ))}
    </div>
  )
}
