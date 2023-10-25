import { useCallback, useEffect, useState } from 'react'
import {
  CanvasUnits,
  EditorStateType,
} from '@/types/componentTypes'
import styles from '@styles/Editor.module.scss'
import CanvasContainer from './canvas_container/canvas_container'
import { Modal, Slider, Tag } from 'antd'
import useMediaQuery from '@hooks/mediaquery'
import { useWindowSize } from '@hooks/useWindowSize'
import useOutsideAlerter from '@hooks/useOutsideAlerter'
import useCanvasUniformSize from '@hooks/useCanvasUniformSize'

// React Icons


import { useRefs } from '@providers/ref_provider'

import { useDrawerHooks } from '@providers/right_drawer_provider'
import {
  ArtMinusIcon,
  ArtPlusIcon,
} from 'components/artsifai_design/artsifai_icons'
import { ACTIONS_EDITOR } from '@redux/actions'
import { getEditorBackgrounds, isCanvasLoading, onCanvasRotate, onImageDragActivated, onImageResize, onResetPosition, onSelectionBoxClicked, onSet_Current_Local_EditorState, onStartNewInspirationProject, onUnsplashedSearch } from '@redux/helper_functions/editor.helper'
import { useAppDispatch, useAppSelector } from '@redux/store'

interface EditorProps {
  print?: boolean
  editorPrintSettings?: any
}

const EditorComponent: React.FC<EditorProps> = ({
  editorPrintSettings,
  print,
}) => {
  const dispatch = useAppDispatch()
  const isDrawerOpen = useAppSelector(
    state => state.editor.pageState.isDrawerOpen
  )
  const editorState: EditorStateType = useAppSelector(
    state => state.editor.editorState
  )

  const ACTIVE_CANVAS_STATE: DB_ProjectStateType = editorPrintSettings || editorState.ACTIVE_EDITOR_STATE

  const { canvasButtonsRef, imageContainerRef, canvasRef } = useRefs()

  const {
    canvasWidth,
    canvasHeight,
    canvasPhysicalHeight,
    canvasPhysicalWidth,
  }: CanvasUnits = useCanvasUniformSize(null, editorState, editorPrintSettings)
  const isDesktop = useAppSelector(
    state => state.editor.pageState.isDesktop
  )

  const { width, height } = useWindowSize()

  const canvasStyle = {
    height: canvasHeight && typeof canvasHeight === "number" ? canvasHeight : 400,
    width: canvasWidth && typeof canvasHeight === "number" ? canvasWidth : 300,
    zIndex: '1',
  }

  const {
    onHideDrawer,
    onShowDrawer,
    onSetDrawerContent,
    onSetDrawerSize,
    onSetDrawerTitle,
  } = useDrawerHooks()

  const isPointerMouse = useMediaQuery('(pointer: fine)')

  useOutsideAlerter(canvasButtonsRef, () => {
    dispatch({ type: ACTIONS_EDITOR.INACTIVATE_CANVAS_BUTTONS })
  })
  const [searchImages, setSeachImages] = useState<{ bgUrl: string }[]>([])
  const [svgBackgrounds, setSVGBackgrounds] = useState<{ bgUrl: string }[]>([])

  const fetchBackgrounds = async () => {
    if (svgBackgrounds.length !== 0) {
      setSeachImages(svgBackgrounds)
      return
    }
    const bg = await getEditorBackgrounds()
    if (bg.length !== 0) {
      setSeachImages(bg)
      setSVGBackgrounds(bg)
    }
  }

  const fetchStyles = async () => {
    const bg: { bgUrl: string }[] = []

    const styles = editorState.ACTIVE_EDITOR_STATE?.style?.options

    for (const style_id in styles) {
      if (style_id === 'none' || style_id === 'color' || style_id === 'midas_small') continue
      if (styles[style_id].value !== undefined) {
        console.log('styles[style_id].value!', styles[style_id].value!)
        bg.push({ bgUrl: styles[style_id].value! })
      }
    }

    if (bg.length !== 0) {
      setSeachImages(bg)
    }
  }

  useEffect(() => {
    setSeachImages([])
    if (isDrawerOpen) {
      if (isDrawerOpen === 'background2') {
        fetchStyles()
      } else if (isDrawerOpen === 'background1') {
        fetchBackgrounds()
      }
      onShowDrawer()
    } else {
      onHideDrawer()
    }
  }, [isDrawerOpen])


  const backgroundSelectDrawer = async () => {
    onSetDrawerTitle(
      <h5
        style={{
          width: '100%',
          textAlign: 'center',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        Search a background
      </h5>
    )
    onSetDrawerContent(
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-start',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            marginTop: '20px',
            display: 'flex',
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            width: '100%',
            gap: '10px',
          }}
        >
          {searchImages.map((e: { bgUrl: string }) => {
            return (
              <div
                className={styles.backgroundGalleryContainer}
                onClick={() => {
                  onSet_Current_Local_EditorState('background', {
                    option1: isDrawerOpen,
                    data: e.bgUrl,
                    value: true,
                  })
                  onSelectionBoxClicked('background', isDrawerOpen)
                  onHideDrawer()
                }}
              >
                <img
                  src={e.bgUrl}
                  style={{
                    height: '100%',
                    width: '100%',
                    objectFit: 'cover',
                  }}
                />
              </div>
            )
          })}
        </div>
      </div>
    )
    onSetDrawerSize(isDesktop ? '700px' : '100vw')
  }

  useEffect(() => {
    if (width && height && !print) {
      dispatch({
        type: ACTIONS_EDITOR.SET_WINDOW_RATIO,
        payload: height / width,
      })
    }
  }, [width, height])

  useEffect(() => {
    if (print) {
      dispatch({ type: ACTIONS_EDITOR.SET_IS_PRINT, payload: print })
    }
  }, [print])

  useEffect(() => {
    backgroundSelectDrawer()
  }, [searchImages, width, height])

  useEffect(() => {
    if (editorPrintSettings) {
      dispatch({
        type: ACTIONS_EDITOR.SET_EDITOR_PRINT_SETTINGS,
        payload: editorPrintSettings,
      })
    }
  }, [editorPrintSettings])

  const _onImageResize = useCallback(
    (isIncrement: boolean) => {
      if (!editorState.ACTIVE_EDITOR_STATE) return
      if (!editorState.ACTIVE_EDITOR_STATE.imagePos) return
      let value = editorState.ACTIVE_EDITOR_STATE.imagePos.options.scale.value
      const stepSize = editorState.ACTIVE_EDITOR_STATE.imagePos.options.scale.step
      if (
        !isIncrement &&
        value - stepSize < editorState.ACTIVE_EDITOR_STATE.imagePos.options.scale.min
      ) {
        return
      }
      if (
        isIncrement &&
        value + stepSize > editorState.ACTIVE_EDITOR_STATE.imagePos.options.scale.max
      ) {
        return
      }
      const newValue = value + (isIncrement ? stepSize : -stepSize)
      onImageResize(newValue)
    },
    [editorState.ACTIVE_EDITOR_STATE]
  )
  const [showDeleteModal, setShowDeleteModal] = useState<boolean>(false)
  const pageState = useAppSelector((state) => state.editor.pageState)

  useEffect(() => {
    onImageDragActivated(
      canvasRef,
      imageContainerRef,
    )
    return
  }, [])

  if(canvasHeight === undefined || canvasWidth === undefined) {
    return <Skeleton width={250} height={300}/>
  }
  return (
    <div
      className={`${styles.editorContainer} ${(print || !!editorPrintSettings) && styles.print}`}
      style={{
        boxSizing: isDesktop ? 'border-box' : 'content-box',
        flex: isDesktop ? '0 1 auto' : '1 1',
        paddingBottom: 0,
        // margin: print ? "0" : isDesktop ? '150px' : `auto`,
        paddingTop: 0,
        width: isDesktop
          ? !print
            ? canvasWidth * (1 / 0.75)
            : canvasWidth
          : '100%',
        // minHeight: "300px",
        backgroundColor: 'transparent',
      }}
    >
      <div className={`${styles.canvasContainer}`} >
        <div
          className={`${styles.canvas} ${print ? styles.print : ""} ${(print) ? styles.active : ""
            }`}
          style={{
            height: canvasHeight || "300px",
            width: canvasWidth || "250px",
            opacity: !canvasHeight ? 0 : 1,
            transition: "opacity 5s ease-in-out",
            backgroundColor: ACTIVE_CANVAS_STATE?.texts?.options?.background?.color || "white"
          }}

        >
          {
            canvasHeight ?
            <CanvasContainer editorPrintSettings={editorPrintSettings} />
            :
            <Skeleton width={"100%"} height={"100%"}/>
          }
        </div>
        {
          // Only in editor mode
          !print && !(editorState.ACTIVE_EDITOR_STATE?.isFinal && pageState.mode === "inspiration_creator") && (
            <div
              id="canvasButtons"
              className={`${styles.canvas} ${styles.canvasShadow}`}
              style={{
                ...canvasStyle,
                position: 'absolute',
                zIndex: '0',
                backgroundColor: 'white',
              }}
            >
              <div
                style={{
                  ...canvasStyle,
                  position: 'relative',
                  // TODO: Fix this so that background shows up in the print
                  backgroundColor: ACTIVE_CANVAS_STATE?.texts?.options?.background?.color || "white"
                }}
              >
                <span className={styles.canvasSizeText}>
                  {`${canvasPhysicalWidth} x ${canvasPhysicalHeight} cm`}
                </span>
                <div
                  ref={canvasButtonsRef}
                  className={`${styles.popupButtonsRow} ${styles.active
                    }`}
                >
                  <div className={styles.popupButtonsRowSubContainer}>

                    {isPointerMouse && (
                      // Plus and minus
                      <>
                        <CanvasButton
                          isDesktop={isDesktop}
                          onClick={() => _onImageResize(true)}
                          size={40}
                        >
                          <ArtPlusIcon size={30} />
                        </CanvasButton>

                        <CanvasButton
                          isDesktop={isDesktop}
                          onClick={() => _onImageResize(false)}
                          size={40}
                        >
                          <ArtMinusIcon size={30} />
                        </CanvasButton>
                      </>
                    )}

                    <CanvasButton
                      isDesktop={isDesktop}
                      size={40}
                      backgroundColor={'#023047'}
                      onClick={() => {

                        onResetPosition(
                          canvasRef,
                          imageContainerRef
                        )
                      }}
                    >
                      <AiOutlineCompress
                        size={20}
                        color={'white'}
                      />
                    </CanvasButton>
                  </div>
                </div>
              </div>
            </div>
          )
        }
      </div>

      <Modal open={showDeleteModal}
        title={
          <FormattedMessage
            defaultMessage={'Delete Project'}
            description={'Delete Project'} />
        }
        footer={
          <div>
            <button
              className="btn btn-danger"
              onClick={() => {
                onStartNewInspirationProject()
                setShowDeleteModal(false)
              }}
            >
              Delete
            </button>
            <button className="btn btn-secondary" onClick={() => setShowDeleteModal(false)}>
              <FormattedMessage
                defaultMessage={'Cancel'}
                description={'Cancel'} />
            </button>
          </div>
        }
      >
        <div>
          <p>
            <FormattedMessage
              defaultMessage={'Are you sure you want to delete this project?'}
              description={'Are you sure you want to delete this project?'} /></p>
        </div>
      </Modal>
    </div>
  )
}


const CanvasButton: React.FC<{
  onClick: () => void,
  backgroundColor?: string
  expand?: boolean
  size: number
  isDesktop: any
  children: any
}> = ({ onClick, backgroundColor, expand, size, isDesktop, children }) => {
  return (
    <div
      onClick={onClick}
      style={{
        height: isDesktop ? (expand ? 'auto' : `${size}px`) : `${size}px`,
        width: isDesktop ? `${size}px` : expand ? 'auto' : `${size}px`,
        backgroundColor: backgroundColor ? backgroundColor : 'white',
        zIndex: '10',
        borderRadius: expand ? `${size / 2}px` : '50%',
        paddingBottom: isDesktop ? (expand ? '10px' : '0') : '0',
        display: isDesktop ? 'grid' : 'flex',
        flexDirection: isDesktop ? 'column' : 'row-reverse',
        paddingLeft: isDesktop ? '0px' : expand ? '20px' : '0px',
        justifyContent: 'center',
        alignItems: 'center',
        placeItems: 'center',
        cursor: 'pointer',
        boxShadow: '0px 2px 5px 2px rgba(0,0,0,0.2)',
      }}
    >
      {children}
    </div>
  )
}

import React from 'react'
import { DB_ProjectStateType } from '_backend/functions/src/constants/DB_TYPES'
import { AiOutlineCompress } from 'react-icons/ai'
import { FormattedMessage } from 'react-intl'
import { set } from 'react-hook-form'
import Skeleton from 'react-loading-skeleton'

export function CanvasRenderComponent({ maxCanvasSize, editorPrintSettings }: { maxCanvasSize: number, editorPrintSettings: DB_ProjectStateType }) {

  const { canvasHeight, canvasWidth } = useCanvasUniformSize(maxCanvasSize, undefined, editorPrintSettings)

  return (
    <div
      className={`${styles.canvas} ${maxCanvasSize ? styles.print : ""} ${(!!maxCanvasSize) ? styles.active : ""
        }`}
      style={{
        height: canvasHeight,
        width: canvasWidth
      }}

    >
      <CanvasContainer editorPrintSettings={editorPrintSettings} maxCanvasSize={maxCanvasSize} />
    </div>
  )
}


export default EditorComponent
