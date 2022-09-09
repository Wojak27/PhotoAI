import { useCallback, useEffect, useState } from 'react'
import {
  EditorStateType,
} from '@/types/componentTypes'
import styles from '@styles/Editor.module.scss'
import CanvasContainer from './canvas_container/canvas_container'
import { Slider, Tag } from 'antd'
import useMediaQuery from '@hooks/mediaquery'
import { useWindowSize } from '@hooks/useWindowSize'
import useOutsideAlerter from '@hooks/useOutsideAlerter'
import useCanvasUniformSize, { CanvasUnits } from '@hooks/useCanvasUniformSize'
import { useSession } from '@providers/auth_provider'

// React Icons

import {
  ACTIONS_EDITOR,
  EditorReducerStateType,
  FramesType,
  ModalHooksType,
  SessionType,
} from '@redux/types'
import { useDispatch, useSelector } from 'react-redux'
import { useRefs } from '@providers/ref_provider'
import {
  canvasCallbacks,
  onDeleteCurrentProject,
  onUnsplashedSearch,
  onSelectionBoxClicked,
  onSetLocalFirebaseState,
} from '@redux/editor.thunk'
import { useModalHooks } from '@providers/modal_provider'
import { useDrawerHooks } from '@providers/right_drawer_provider'
import InputSearch from '@components/artsifai_design/text_input'
import {
  ArtArrorBackIcon,
  ArtCropRotateIcon,
  ArtMinusIcon,
  ArtPlusIcon,
  ArtTrashIcon,
} from '@components/artsifai_design/artsifai_icons'
import { RootReducerType } from '@redux/reducers/RootReducer'

interface EditorProps {
  print?: boolean
  editorPrintSettings?: any
}

const EditorComponent: React.FC<EditorProps> = ({
  editorPrintSettings,
  print,
}) => {
  const dispatch = useDispatch()
  const isDrawerOpen = useSelector(
    (state: any) => state.editor.pageState.isDrawerOpen
  )
  const editorState: EditorStateType = useSelector(
    (state: any) => state.editor.editorState
  )
  const { canvasButtonsRef, imageContainerRef, canvasRef } = useRefs()
  const isLoading = useSelector(
    (state: any) => state.editor.pageState.isLoading
  )
  const {
    canvasWidth,
    canvasHeight,
    canvasPhysicalHeight,
    canvasPhysicalWidth,
    canvasAspectRatio,
    canvasUnit,
  }: CanvasUnits = useCanvasUniformSize(editorState, editorPrintSettings)
  const isDesktop = useSelector(
    (state: any) => state.editor.pageState.isDesktop
  )
  const session: SessionType = useSession()

  const { width, height } = useWindowSize()

  const canvasStyle = {
    height: canvasHeight,
    width: canvasWidth,
    zIndex: '1',
  }

  const {
    onHideDrawer,
    onShowDrawer,
    onSetDrawerContent,
    onSetDrawerSize,
    onSetDrawerTitle,
  } = useDrawerHooks()

  const hasMoved =
    editorState?.FIREBASE_STATE?.imagePos?.options?.position?.left != '0px' ||
    editorState?.FIREBASE_STATE?.imagePos?.options?.position?.top != '0px'
  const hasRotated = editorState?.FIREBASE_STATE?.imagePos?.options?.rotate
  const isPointerMouse = useMediaQuery('(pointer: fine)')

  useOutsideAlerter(canvasButtonsRef, () => {
    dispatch({ type: ACTIONS_EDITOR.INACTIVATE_CANVAS_BUTTONS })
  })

  useEffect(() => {
    if (isDrawerOpen) {
      onShowDrawer()
    } else {
      onHideDrawer()
    }
  }, [isDrawerOpen])

  const [searchImages, setSeachImages] = useState<any[]>([])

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
        <InputSearch
          searchCallback={async (value: string) => {
            const images: any = await onUnsplashedSearch(value)
            setSeachImages(images?.data?.results ? images.data.results : [])
          }}
          value=""
        />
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
          <div
            style={{
              display: 'flex',
              gap: '10px',
            }}
          >
            <Tag
              color="magenta"
              style={{
                fontSize: '20px',
                padding: '7px',
              }}
            >
              Magenta
            </Tag>
            <Tag
              color="yellow"
              style={{
                fontSize: '20px',
                padding: '7px',
              }}
            >
              Yellow
            </Tag>
            <Tag
              color="green"
              style={{
                fontSize: '20px',
                padding: '7px',
              }}
            >
              Green
            </Tag>
            <Tag
              color="blue"
              style={{
                fontSize: '20px',
                padding: '7px',
              }}
            >
              Blue
            </Tag>
            <Tag
              color="red"
              style={{
                fontSize: '20px',
                padding: '7px',
              }}
            >
              Red
            </Tag>
          </div>
          {searchImages.map((e: any) => {
            return (
              <div
                className={styles.backgroundGalleryContainer}
                onClick={() => {
                  onSetLocalFirebaseState('background', {
                    option1: 'background1',
                    data: e.urls.regular,
                    value: true,
                  })
                  onSelectionBoxClicked('background', 'background1')
                  onHideDrawer()
                }}
              >
                <img
                  src={e.urls.thumb}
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

  const onImageResize = useCallback(
    (isIncrement: boolean) => {
      if (!editorState.FIREBASE_STATE) return
      if (!editorState.FIREBASE_STATE.imagePos) return
      let value = editorState.FIREBASE_STATE.imagePos.options.scale.value
      const stepSize = editorState.FIREBASE_STATE.imagePos.options.scale.step
      if (
        !isIncrement &&
        value - stepSize < editorState.FIREBASE_STATE.imagePos.options.scale.min
      ) {
        return
      }
      if (
        isIncrement &&
        value + stepSize > editorState.FIREBASE_STATE.imagePos.options.scale.max
      ) {
        return
      }
      const newValue = value + (isIncrement ? stepSize : -stepSize)
      canvasCallbacks.onImageResize(newValue)
    },
    [editorState.FIREBASE_STATE]
  )

  const {
    onHideModal,
    onShowModal,
    onSetModalContent,
    onSetModalFooter,
    onSetModalTitle,
  }: ModalHooksType = useModalHooks()

  const onCreateDeleteProject = useCallback(() => {
    onSetModalTitle('Delete Project')
    onSetModalContent(
      <div>
        <p>Are you sure you want to delete this project?</p>
      </div>
    )
    onSetModalFooter(
      <div>
        <button
          className="btn btn-danger"
          onClick={() => {
            onDeleteCurrentProject()
            onHideModal()
          }}
        >
          Delete
        </button>
        <button className="btn btn-secondary" onClick={onHideModal}>
          Cancel
        </button>
      </div>
    )
    onShowModal()
  }, [
    onHideModal,
    onShowModal,
    onSetModalContent,
    onSetModalFooter,
    onSetModalTitle,
  ])

  const chosenFrame: FramesType | null = useSelector(
    (state: RootReducerType) => state.editor.orderSettings?.chosenFrame
  )

  return (
    <div
      className={`${styles.editorContainer} ${print && styles.print}`}
      style={{
        padding: isDesktop ? '0px' : `${styles.editorContainerPaddingH} 0`,
        boxSizing: isDesktop ? 'border-box' : 'content-box',
        flex: isDesktop ? '0 1 auto' : '1 1',
        paddingBottom: isDesktop ? '0px' : `60px`,
        margin: isDesktop && !print ? '150px' : `auto`,
        width: isDesktop
          ? !print
            ? canvasHeight * (1 / 0.75)
            : canvasWidth
          : '100%',
        backgroundColor: 'transparent',
      }}
    >
      <div className={`${styles.canvasContainer}`} style={{}}>
        <div
          className={`${styles.canvas} ${print && styles.print} ${
            (editorState.canvasState.imageDropped || print) && styles.active
          }`}
          style={{
            ...canvasStyle,
            border: `${
              chosenFrame && !print && chosenFrame.id !== 'none'
                ? canvasUnit * 2
                : 0
            }px solid ${chosenFrame?.color || 'white'}`,
          }}
        >
          <CanvasContainer editorPrintSettings={editorPrintSettings} />
        </div>
        {
          // Only in editor mode
          !print && (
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
                }}
              >
                <span className={styles.canvasSizeText}>
                  {`${canvasPhysicalWidth} x ${canvasPhysicalHeight} cm`}
                </span>
                <div
                  ref={canvasButtonsRef}
                  className={`${styles.popupButtonsRow} ${
                    editorState.canvasState.imageDropped && styles.active
                  }`}
                >
                  <CanvasButton
                    onClick={onCreateDeleteProject}
                    size={40}
                    isDesktop={isDesktop}
                  >
                    <ArtTrashIcon size={23} color={'rgb(255,100,100)'} />
                  </CanvasButton>
                  <div className={styles.popupButtonsRowSubContainer}>
                    {canvasCallbacks && (
                      <CanvasButton
                        isDesktop={isDesktop}
                        size={40}
                        backgroundColor={hasRotated ? '#023047' : 'white'}
                        onClick={canvasCallbacks.onCanvasRotate}
                      >
                        <ArtCropRotateIcon
                          size={20}
                          color={hasRotated ? 'white' : 'black'}
                        />
                      </CanvasButton>
                    )}
                    {canvasCallbacks && isPointerMouse && (
                      // Plus and minus
                      <>
                        <CanvasButton
                          isDesktop={isDesktop}
                          onClick={() => onImageResize(true)}
                          size={40}
                        >
                          <ArtPlusIcon size={30} />
                        </CanvasButton>

                        <CanvasButton
                          isDesktop={isDesktop}
                          onClick={() => onImageResize(false)}
                          size={40}
                        >
                          <ArtMinusIcon size={30} />
                        </CanvasButton>
                      </>
                    )}
                    {canvasCallbacks && (
                      <CanvasButton
                        isDesktop={isDesktop}
                        size={40}
                        backgroundColor={'#023047'}
                        onClick={() => {
                          if (isPointerMouse) {
                            canvasCallbacks.onImageDragActivated(
                              canvasRef,
                              imageContainerRef,
                              true
                            )
                            return
                          }
                          canvasCallbacks.onResetPosition(
                            canvasRef,
                            imageContainerRef
                          )
                        }}
                      >
                        <ArtArrorBackIcon
                          size={20}
                          color={hasMoved ? 'white' : 'white'}
                        />
                      </CanvasButton>
                    )}
                    {/* {canvasCallbacks && (
                      <CanvasButton
                        isDesktop={isDesktop}
                        onClick={() => {
                          canvasCallbacks.onImageDragActivated(canvasRef, imageContainerRef)
                        }}
                        backgroundColor={
                          editorState.canvasState.isMovingActive
                            ? SLIDER_COLOR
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
                    )} */}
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

const BackgroundPickerDrawer = ({ }) => {
  return (
    <>
    </>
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

export default EditorComponent
