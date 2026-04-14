import { useCallback, useRef, useState } from 'react'
import { useEditorStore } from '@/store/store'
import { selectActiveSlide } from '@/store/selectors'

export type ResizeHandle = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw'

interface ResizeState {
  handle: ResizeHandle
  layerId: string
  startMouseX: number
  startMouseY: number
  startX: number
  startY: number
  startWidth: number
  startHeight: number
  aspectRatio: number
}

function applyResize(
  handle: ResizeHandle,
  state: ResizeState,
  dx: number,
  dy: number,
  shiftHeld: boolean,
): { x: number; y: number; width: number; height: number } {
  let { startX: x, startY: y, startWidth: w, startHeight: h } = state
  const { aspectRatio } = state
  const minSize = 10

  // Compute raw resize based on handle
  switch (handle) {
    case 'e':
      w = Math.max(minSize, state.startWidth + dx)
      break
    case 'w':
      w = Math.max(minSize, state.startWidth - dx)
      x = state.startX + (state.startWidth - w)
      break
    case 's':
      h = Math.max(minSize, state.startHeight + dy)
      break
    case 'n':
      h = Math.max(minSize, state.startHeight - dy)
      y = state.startY + (state.startHeight - h)
      break
    case 'se':
      w = Math.max(minSize, state.startWidth + dx)
      h = Math.max(minSize, state.startHeight + dy)
      break
    case 'sw':
      w = Math.max(minSize, state.startWidth - dx)
      x = state.startX + (state.startWidth - w)
      h = Math.max(minSize, state.startHeight + dy)
      break
    case 'ne':
      w = Math.max(minSize, state.startWidth + dx)
      h = Math.max(minSize, state.startHeight - dy)
      y = state.startY + (state.startHeight - h)
      break
    case 'nw':
      w = Math.max(minSize, state.startWidth - dx)
      x = state.startX + (state.startWidth - w)
      h = Math.max(minSize, state.startHeight - dy)
      y = state.startY + (state.startHeight - h)
      break
  }

  // Maintain aspect ratio if shift is held (only for corner handles)
  if (shiftHeld && ['ne', 'nw', 'se', 'sw'].includes(handle)) {
    const currentRatio = w / h
    if (currentRatio > aspectRatio) {
      // Width is too large, constrain it
      const newW = h * aspectRatio
      if (handle === 'nw' || handle === 'sw') {
        x = x + (w - newW)
      }
      w = newW
    } else {
      // Height is too large, constrain it
      const newH = w / aspectRatio
      if (handle === 'nw' || handle === 'ne') {
        y = y + (h - newH)
      }
      h = newH
    }
  }

  return {
    x: Math.round(x),
    y: Math.round(y),
    width: Math.round(w),
    height: Math.round(h),
  }
}

export function useLayerResize() {
  const [isResizing, setIsResizing] = useState(false)
  const resizeRef = useRef<ResizeState | null>(null)

  const startResize = useCallback(
    (handle: ResizeHandle, e: React.PointerEvent) => {
      e.stopPropagation()
      e.preventDefault()

      const state = useEditorStore.getState()
      const slide = selectActiveSlide(state)
      if (!slide || state.selectedLayerIds.length !== 1) return

      const layerId = state.selectedLayerIds[0]
      const layer = slide.layers.find((l) => l.id === layerId)
      if (!layer || layer.locked) return

      const zoom = state.canvasZoom

      resizeRef.current = {
        handle,
        layerId,
        startMouseX: e.clientX / zoom,
        startMouseY: e.clientY / zoom,
        startX: layer.position.x,
        startY: layer.position.y,
        startWidth: layer.position.width,
        startHeight: layer.position.height,
        aspectRatio: layer.position.width / layer.position.height,
      }

      setIsResizing(true)

      const onPointerMove = (ev: PointerEvent) => {
        const rs = resizeRef.current
        if (!rs) return

        const currentZoom = useEditorStore.getState().canvasZoom
        const dx = ev.clientX / currentZoom - rs.startMouseX
        const dy = ev.clientY / currentZoom - rs.startMouseY

        const result = applyResize(rs.handle, rs, dx, dy, ev.shiftKey)

        const currentState = useEditorStore.getState()
        if (currentState.activeSlideId) {
          currentState.updateLayerPosition(currentState.activeSlideId, rs.layerId, result)
        }
      }

      const onPointerUp = () => {
        resizeRef.current = null
        setIsResizing(false)
        document.removeEventListener('pointermove', onPointerMove)
        document.removeEventListener('pointerup', onPointerUp)
      }

      document.addEventListener('pointermove', onPointerMove)
      document.addEventListener('pointerup', onPointerUp)
    },
    [],
  )

  return { startResize, isResizing }
}
