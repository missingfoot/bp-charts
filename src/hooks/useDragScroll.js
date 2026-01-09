import { useRef } from 'react'

export const useDragScroll = () => {
  const dragRef = useRef({ isDown: false, startX: 0, scrollLeft: 0, target: null })

  const createDragHandlers = (scrollRefToUse) => ({
    onMouseDown: (e) => {
      if (!scrollRefToUse.current) return
      dragRef.current = {
        isDown: true,
        startX: e.pageX - scrollRefToUse.current.offsetLeft,
        scrollLeft: scrollRefToUse.current.scrollLeft,
        target: scrollRefToUse.current
      }
      scrollRefToUse.current.style.cursor = 'grabbing'
      scrollRefToUse.current.style.userSelect = 'none'
    },
    onMouseLeave: () => {
      if (!scrollRefToUse.current) return
      dragRef.current.isDown = false
      scrollRefToUse.current.style.cursor = 'grab'
      scrollRefToUse.current.style.userSelect = ''
    },
    onMouseUp: () => {
      if (!scrollRefToUse.current) return
      dragRef.current.isDown = false
      scrollRefToUse.current.style.cursor = 'grab'
      scrollRefToUse.current.style.userSelect = ''
    },
    onMouseMove: (e) => {
      if (!dragRef.current.isDown || !scrollRefToUse.current) return
      e.preventDefault()
      const x = e.pageX - scrollRefToUse.current.offsetLeft
      const walk = x - dragRef.current.startX
      scrollRefToUse.current.scrollLeft = dragRef.current.scrollLeft - walk
    }
  })

  return { createDragHandlers }
}
