import { EditorStateRefsType } from '@/types/componentTypes'
import React, { createContext, useContext, useRef, useState } from 'react'

type RefProviderType = EditorStateRefsType

const RefContext = createContext({} as RefProviderType)

function RefProvider({ children }: { children: any }) {
  const refs = {
    canvasButtonsRef: useRef<HTMLDivElement>(null),
    imageContainerRef: useRef<HTMLDivElement>(null),
    canvasRef: useRef<HTMLDivElement>(null),
    imageRef: useRef<HTMLImageElement>(null),
  }
  return <RefContext.Provider value={refs}>{children}</RefContext.Provider>
}

export const useRefs = (): EditorStateRefsType => {
  const context = useContext(RefContext)
  if (context === undefined) {
    throw new Error('ref must be used within a RefProvider')
  }
  return { ...context }
}

export default RefProvider
