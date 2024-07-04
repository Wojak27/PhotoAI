import { EditorStateRefsType } from '@/types/componentTypes'
import React, { createContext, useContext, useRef, useState } from 'react'

type RefProviderType = EditorStateRefsType

const RefContext = createContext({} as RefProviderType)

function RefProvider({ children }: { children: any }) {
    const canvasButtonsRef = useRef<HTMLDivElement>(null)
    const imageContainerRef = useRef<HTMLDivElement>(null)
    const canvasRef = useRef<HTMLDivElement>(null)
    const imageRef= useRef<HTMLImageElement>(null)
  return <RefContext.Provider value={{
    canvasButtonsRef:canvasButtonsRef,
    imageContainerRef:imageContainerRef,
    canvasRef:canvasRef,
    imageRef:imageRef
  }}>{children}</RefContext.Provider>
}

export const useRefs = (): EditorStateRefsType => {
  const context = useContext(RefContext)
  if (context === undefined) {
    throw new Error('ref must be used within a RefProvider')
  }
  return { ...context }
}

export default RefProvider
