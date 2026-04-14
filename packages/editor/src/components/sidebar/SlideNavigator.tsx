import { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useEditorStore } from '@/store/store'
import type { EditorSlide } from '@/store/types'

interface SlideThumbnailProps {
  slide: EditorSlide
  index: number
  isActive: boolean
  canDelete: boolean
  onSelect: () => void
  onDelete: () => void
  onDuplicate: () => void
}

function SlideThumbnail({
  slide,
  index,
  isActive,
  canDelete,
  onSelect,
  onDelete,
  onDuplicate,
}: SlideThumbnailProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: slide.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`
        group relative cursor-pointer rounded border p-2 transition-colors
        ${
          isActive
            ? 'border-sky-500 bg-sky-500/10'
            : 'border-zinc-700 hover:border-zinc-600 bg-zinc-800/50'
        }
      `}
      onClick={onSelect}
    >
      <div className="aspect-video bg-zinc-800 rounded text-center flex items-center justify-center">
        <span className="text-xs text-zinc-500">{index + 1}</span>
        {slide.layers.length > 0 && (
          <span className="text-[9px] text-zinc-600 ml-1">
            ({slide.layers.length} layer{slide.layers.length !== 1 ? 's' : ''})
          </span>
        )}
      </div>
      {/* Action buttons */}
      <div className="absolute top-1 right-1 flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          className="text-zinc-600 hover:text-sky-400 text-xs px-0.5"
          onClick={(e) => {
            e.stopPropagation()
            onDuplicate()
          }}
          title="Duplicate slide"
        >
          &#x2398;
        </button>
        {canDelete && (
          <button
            className="text-zinc-600 hover:text-red-400 text-xs px-0.5"
            onClick={(e) => {
              e.stopPropagation()
              onDelete()
            }}
            title="Delete slide"
          >
            &times;
          </button>
        )}
      </div>
    </div>
  )
}

function DragOverlayThumbnail({ slide: _slide, index }: { slide: EditorSlide; index: number }) {
  return (
    <div className="rounded border border-sky-500 bg-zinc-900/90 p-2 shadow-lg shadow-black/40 opacity-80 w-full">
      <div className="aspect-video bg-zinc-800 rounded text-center flex items-center justify-center">
        <span className="text-xs text-zinc-500">{index + 1}</span>
      </div>
    </div>
  )
}

export function SlideNavigator() {
  const slides = useEditorStore((s) => s.document.slides)
  const activeSlideId = useEditorStore((s) => s.activeSlideId)
  const setActiveSlide = useEditorStore((s) => s.setActiveSlide)
  const addSlide = useEditorStore((s) => s.addSlide)
  const deleteSlide = useEditorStore((s) => s.deleteSlide)
  const duplicateSlide = useEditorStore((s) => s.duplicateSlide)
  const moveSlide = useEditorStore((s) => s.moveSlide)

  const [activeId, setActiveId] = useState<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
  )

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null)
    const { active, over } = event
    if (!over || active.id === over.id) return

    const fromIndex = slides.findIndex((s) => s.id === active.id)
    const toIndex = slides.findIndex((s) => s.id === over.id)
    if (fromIndex !== -1 && toIndex !== -1) {
      moveSlide(fromIndex, toIndex)
    }
  }

  const handleDragCancel = () => {
    setActiveId(null)
  }

  const activeSlide = activeId ? slides.find((s) => s.id === activeId) : null
  const activeIndex = activeId ? slides.findIndex((s) => s.id === activeId) : -1

  return (
    <div className="p-3 flex flex-col gap-2">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">
          Slides
        </span>
        <button
          className="text-xs px-2 py-0.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-400"
          onClick={() => addSlide()}
        >
          + Add
        </button>
      </div>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <SortableContext items={slides.map((s) => s.id)} strategy={verticalListSortingStrategy}>
          {slides.map((slide, i) => (
            <SlideThumbnail
              key={slide.id}
              slide={slide}
              index={i}
              isActive={activeSlideId === slide.id}
              canDelete={slides.length > 1}
              onSelect={() => setActiveSlide(slide.id)}
              onDelete={() => deleteSlide(slide.id)}
              onDuplicate={() => duplicateSlide(slide.id)}
            />
          ))}
        </SortableContext>
        <DragOverlay>
          {activeSlide && activeIndex >= 0 ? (
            <DragOverlayThumbnail slide={activeSlide} index={activeIndex} />
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  )
}
