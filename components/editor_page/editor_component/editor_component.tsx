import { useEffect, useState } from 'react'
import {
  EditorMode,
  EditorStateRefsType,
  EditorStateType,
  ImageCallbacks,
  ImagePainterCallbacks,
} from '@/types/componentTypes'
import styles from '@styles/Editor.module.scss'
import ImageEditor from './image_editor/image_editor'
import { Slider } from 'antd'
import useMediaQuery from '@hooks/mediaquery'
import { useWindowSize } from '@hooks/useWindowSize'
import useOutsideAlerter from '@hooks/useOutsideAlerter'
import useCanvasUniformSize from '@hooks/useCanvasUniformSize'
import useIsEditorDesktop from '@hooks/useIsEditorDesktop'
import { useSession } from '@providers/auth_provider'

// React Icons
import { FaTrash } from 'react-icons/fa'
import { GiResize } from 'react-icons/gi'
import { BsArrowsMove } from 'react-icons/bs'
import { RiCloseCircleLine } from 'react-icons/ri'
import { BiRotateLeft } from 'react-icons/bi'
import { ACTIONS_EDITOR, SessionType } from '@redux/types'
import { useDispatch, useSelector } from 'react-redux'
import { useRefs } from '@providers/ref_provider'

interface EditorProps {
  print?: boolean
  editorPrintSettings?: any
}

const EditorComponent: React.FC<EditorProps> = ({
  editorPrintSettings,
  print,
}) => {
  const dispatch = useDispatch()
  const canvasCallbacks = useSelector(
    (state: any) => state.editor.editorState.callbacks.canvasCALLBACKS
  )
  const editorState: EditorStateType = useSelector(
    (state: any) => state.editor.editorState
  )
  const { canvasButtonsRef, imageContainerRef, canvasRef } = useRefs()
  const isLoading = useSelector(
    (state: any) => state.editor.pageState.isLoading
  )
  const { canvasWidth, canvasHeight } = useCanvasUniformSize(
    editorState,
    editorPrintSettings
  )
  const isDesktop = useIsEditorDesktop(editorState, print)
  const session: SessionType = useSession()

  const sliderColor = 'rgb(0, 149, 255)'
  const { width, height } = useWindowSize()

  const canvasStyle = {
    height: canvasHeight,
    width: canvasWidth,
    marginRight: isDesktop && !print ? '50px' : '0px',
    zIndex: '1',
  }

  const sliderContainerStyle = {
    display: 'inline-block',
    height: isDesktop ? 250 : 'auto',
    width: isDesktop ? 'auto' : 100,
    marginBottom: isDesktop ? '20px' : 'auto',
    marginTop: isDesktop ? '10px' : 'auto',
    marginRight: isDesktop ? 'auto' : '20px',
  }

  const hasResized =
    editorState?.FIREBASE_STATE?.imagePos?.options?.scale?.value !== 1
  const hasMoved =
    editorState?.FIREBASE_STATE?.imagePos?.options?.position?.left != '0px' ||
    editorState?.FIREBASE_STATE?.imagePos?.options?.position?.top != '0px'
  const hasRotated = editorState?.FIREBASE_STATE?.imagePos?.options?.rotate
  const isPointerMouse = useMediaQuery('(pointer: fine)')

  useOutsideAlerter(canvasButtonsRef, () => {
    dispatch({ type: ACTIONS_EDITOR.INACTIVATE_CANVAS_BUTTONS })
  })

  useEffect(() => {
    if (width && height && !print) {
      dispatch({
        type: ACTIONS_EDITOR.SET_WINDOW_RATIO,
        payload: height / width,
      })
    }
  }, [width, height])

  const deleteCurrentProject = () => {
    // TODO: connect button to the backend
    console.log('Delete current project, TODO')
  }

  return (
    <div
      className={`${styles.editorContainer} ${print && styles.print}`}
      style={{
        padding: isDesktop ? '0px' : `${styles.editorContainerPaddingH} 0`,
        boxSizing: isDesktop ? 'border-box' : 'content-box',
        flex: isDesktop ? '0 1 auto' : '1 1',
        paddingBottom: isDesktop ? '0px' : `60px`,
      }}
    >
      <div className={`${styles.canvasContainer}`}>
        <div
          className={`${styles.canvas} ${print && styles.print} ${
            (editorState.canvasState.imageDropped || print) && styles.active
          } ${isLoading && styles.frameLoading}`}
          style={canvasStyle}
        >
          <ImageEditor />
        </div>
        {
          // Only in editor mode
          !print && (
            <div
              id="canvasButtons"
              className={styles.canvas}
              style={{ ...canvasStyle, position: 'absolute', zIndex: '0' }}
            >
              <div
                style={{
                  ...canvasStyle,
                  position: 'relative',
                }}
              >
                <div
                  ref={canvasButtonsRef}
                  className={`${styles.popupButtonsRow} ${
                    editorState.canvasState.imageDropped && styles.active
                  }`}
                >
                  {session && (
                    <CanvasButton
                      onClick={() => deleteCurrentProject()}
                      size={40}
                      isDesktop={isDesktop}
                    >
                      <FaTrash size={23} color={'rgb(255,100,100)'} />
                    </CanvasButton>
                  )}
                  <div className={styles.popupButtonsRowSubContainer}>
                    {canvasCallbacks && (
                      <CanvasButton
                        isDesktop={isDesktop}
                        size={40}
                        backgroundColor={
                          hasRotated ? 'rgb(0, 149, 255)' : 'white'
                        }
                        onClick={() => {
                          canvasCallbacks.onCanvasRotate()
                        }}
                      >
                        <BiRotateLeft
                          size={20}
                          color={hasRotated ? 'white' : 'black'}
                        />
                      </CanvasButton>
                    )}
                    {canvasCallbacks &&
                      !editorState.canvasState.isResizing &&
                      isPointerMouse &&
                      hasResized && (
                        <CanvasButton
                          isDesktop={isDesktop}
                          size={35}
                          backgroundColor={'red'}
                          onClick={() => {
                            canvasCallbacks.onImageResize(1)
                          }}
                        >
                          <RiCloseCircleLine size={20} color={'white'} />
                        </CanvasButton>
                      )}
                    {canvasCallbacks && isPointerMouse && (
                      <CanvasButton
                        isDesktop={isDesktop}
                        onClick={() => canvasCallbacks.onImageResize(true)}
                        size={40}
                        expand={editorState.canvasState.isResizing}
                        backgroundColor={
                          editorState.canvasState.isResizing
                            ? 'rgb(0, 149, 255)'
                            : 'white'
                        }
                      >
                        {editorState.canvasState.isResizing && (
                          <div style={sliderContainerStyle}>
                            <Slider
                              vertical={isDesktop ? true : false}
                              min={
                                editorState.FIREBASE_STATE.imagePos.options
                                  .scale.min
                              }
                              max={
                                editorState.FIREBASE_STATE.imagePos.options
                                  .scale.max
                              }
                              step={
                                editorState.FIREBASE_STATE.imagePos.options
                                  .scale.step
                              }
                              value={
                                editorState.FIREBASE_STATE.imagePos.options
                                  .scale.value
                              }
                              onChange={(value) => {
                                canvasCallbacks.onImageResize(value)
                              }}
                              trackStyle={{
                                backgroundColor: 'yellow',
                              }}
                            />
                          </div>
                        )}
                        <GiResize
                          size={23}
                          color={
                            editorState.canvasState.isResizing
                              ? 'white'
                              : 'black'
                          }
                        />
                      </CanvasButton>
                    )}
                    {canvasCallbacks &&
                      ((!isPointerMouse && hasResized) ||
                        hasMoved ||
                        (isPointerMouse && hasMoved)) && (
                        <CanvasButton
                          isDesktop={isDesktop}
                          size={35}
                          backgroundColor={'red'}
                          onClick={() => {
                            if (isPointerMouse) {
                              canvasCallbacks.onImageDragActivated(true)
                              return
                            }
                            canvasCallbacks.onResetPosition(
                              canvasRef,
                              imageContainerRef
                            )
                          }}
                        >
                          <RiCloseCircleLine size={20} color={'white'} />
                        </CanvasButton>
                      )}
                    {canvasCallbacks && (
                      <CanvasButton
                        isDesktop={isDesktop}
                        onClick={() => canvasCallbacks.onImageDragActivated()}
                        backgroundColor={
                          editorState.canvasState.isMovingActive
                            ? sliderColor
                            : ''
                        }
                        size={40}
                      >
                        <BsArrowsMove
                          size={23}
                          color={
                            editorState.canvasState.isMovingActive
                              ? 'white'
                              : 'black'
                          }
                        />
                      </CanvasButton>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )
        }
      </div>
    </div>
  )
}

const CanvasButton: React.FC<{
  onClick: Function
  backgroundColor?: string
  expand?: boolean
  size: number
  isDesktop: any
  children: any
}> = ({ onClick, backgroundColor, expand, size, isDesktop, children }) => {
  return (
    <div
      onClick={() => onClick()}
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

export default EditorComponent
