import React, { createContext, useContext, useState } from 'react'
import {
  Drawer,
  Col,
  Row,
} from 'antd'
import useIsEditorDesktop from '@hooks/useIsEditorDesktop'
import { ACTIONS_EDITOR } from '@redux/actions'
import { useAppDispatch, useAppSelector } from '@redux/store'


type DrawerSizeType = '100vw' | '700px' | '300px'

type DrawerProviderType = {
  onHideDrawer: () => void
  onShowDrawer: () => void
  onSetDrawerContent: (drawerContent: React.ReactNode) => void
  onSetDrawerTitle: (drawerTitle: React.ReactNode) => void
  onSetDrawerExtra: (drawerExtra: React.ReactNode) => void
  onSetDrawerSize: (drawerSize: DrawerSizeType) => void
}

const DrawerContext = createContext({} as DrawerProviderType)

function DrawerProvider({
  children,
  defaultSize,
}: {
  children: any
  defaultSize?: DrawerSizeType
}) {
  const [drawerContent, setDrawerContent] = useState<React.ReactNode>()
  const [drawerExtra, setDrawerExtra] = useState<React.ReactNode>()
  const [drawerTitle, setDrawerTitle] = useState<React.ReactNode>()
  const editorState = useAppSelector(state => state.editor.editorState)
  const isDesktop = useIsEditorDesktop(editorState)
  const [drawerSize, setDrawerSize] = useState<DrawerSizeType>(
    isDesktop ? "100vw" : (defaultSize ? defaultSize : '300px')
  )

  const [showDrawer, setShowDrawer] = useState(false)
  const dispatch = useAppDispatch()

  const onShowDrawer = () => {
    setShowDrawer(true)
  }
  const isDrawerOpen = useAppSelector(state => state.editor.pageState.isDrawerOpen)
  const onHideDrawer = () => {
    setShowDrawer(false)
    if (false === isDrawerOpen) return
    dispatch({ type: ACTIONS_EDITOR.SET_DRAWER_OPEN, payload: false })
  }

  const onSetDrawerContent = (content: React.ReactNode) => {
    setDrawerContent(content)
  }

  const onSetDrawerTitle = (title: React.ReactNode) => {
    setDrawerTitle(title)
  }

  const onSetDrawerExtra = (drawerExtra: React.ReactNode) => {
    setDrawerExtra(drawerExtra)
  }

  const onSetDrawerSize = (drawerSize: DrawerSizeType) => {
    setDrawerSize(drawerSize)
  }

  return (
    <DrawerContext.Provider
      value={{
        onHideDrawer,
        onShowDrawer,
        onSetDrawerContent,
        onSetDrawerExtra,
        onSetDrawerTitle,
        onSetDrawerSize,
      }}
    >
      {children}
      <Drawer
        title={drawerTitle}
        width={drawerSize}
        onClose={onHideDrawer}
        visible={showDrawer}
        maskStyle={{
          backgroundColor: 'rgba(0,0,0,0.15)',
          
        }}
        bodyStyle={{ paddingBottom: 80 }}
        extra={
          <Row>
            <Col span={12}>
              {drawerExtra}
            </Col>
          </Row>
        }
      >
        {drawerContent}
      </Drawer>
    </DrawerContext.Provider>
  )
}

export const useDrawerHooks = () => {
  const context = useContext(DrawerContext)
  if (context === undefined) {
    throw new Error('signIn must be used within a AuthProvider')
  }
  return { ...context }
}
export default DrawerProvider
