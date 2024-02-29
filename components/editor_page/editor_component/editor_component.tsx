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
  const TEMPLATE_CANVAS_STATE: DB_ProjectStateType = editorPrintSettings || editorState.EDITOR_TEMPLATE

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
    height: (canvasHeight ? typeof canvasHeight === "number" ? Math.round(canvasHeight) : 400 : 400),
    width: (canvasWidth ? typeof canvasHeight === "number" ? Math.round(canvasWidth) : 300 : 300),
    zIndex: '1',
  }
  console.log("canvasStyle", canvasStyle)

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

  const value: DB_FOREGROUND_TYPE | undefined = ACTIVE_CANVAS_STATE?.style
  const backgroundCheckbox: boolean | undefined = ACTIVE_CANVAS_STATE?.background?.checkbox?.value

  const [searchImages, setSeachImages] = useState<{ bgUrl: string }[]>([])
  const [svgBackgrounds, setSVGBackgrounds] = useState<{ bgUrl: string }[]>([])



  const fetchBackgrounds = async () => {
    setShowStyles(false)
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

  const [showStyles, setShowStyles] = useState<boolean>(false)
  const fetchStyles = async () => {
    setSeachImages([])
    setShowStyles(true)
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

  const onSelectionBoxClicked = async (key: any, indexc: any) => {
    if (indexc === 'color') {
      onSet_Current_Local_EditorState(key, { data: indexc, selected: true })
      return
    }
    // setIsCanvasLoading(true)
    onSet_Current_Local_EditorState(key, { data: indexc, selected: true })
  }

  const originalColors = ACTIVE_CANVAS_STATE?.background?.checkbox?.value
  const getImageforID = (styleURL: string): string => {

    if (!originalColors) return styleURL
    if (originalColors) {
      return (
        styleURL.split('.')[0] +
        '_orig.' +
        styleURL.split('.')[1]
      )
    }
    return styleURL
  }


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
          {searchImages.map((e: { bgUrl: string }, index) => {
            return (
              <div
                key={index}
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
          {
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <>
                <CheckboxHorizontal
                  defaultValue={!!backgroundCheckbox}
                  text={<FormattedMessage defaultMessage="Use Original Colors" description="Style menu checkbox text for using the original Colors" />}
                  id={"use-original-colors"}
                  onChange={(e: any) => {
                    onSet_Current_Local_EditorState("background", {
                      data: !backgroundCheckbox,
                      checkbox: true,
                    })
                  }}
                />
                <div style={{ fontSize: "16px" }}>
                  <FormattedMessage defaultMessage="Use images original color with the style" description="Style menu checkbox text for using the original Colors" />
                </div>
                &nbsp;
              </>
              <FlexRow>
                {value && Object.entries(value.options).map((child: any, indexc: any) => {
                  if (!child[1]) return
                  if (child[0] === 'color') {
                    return
                  }
                  const ACTIVE_CANVAS_STATE = editorState.ACTIVE_EDITOR_STATE
                  // if(TEMPLATE_CANVAS_STATE?.inspirationID && CURRENT_CANVAS_STATE?.inspirationID && 
                  //   TEMPLATE_CANVAS_STATE.inspirationID === CURRENT_CANVAS_STATE.inspirationID &&
                  //   (child[0] === 'none' && TEMPLATE_CANVAS_STATE.style.selected !== "none"  || child[0] !== 'none' && !child[1].value)
                  //   ){
                  //     // Do not display styles that are not available in the template (not computed most likely)
                  //     // Do not display 'none' style (original image) if it is not available in the template
                  //     return
                  //   }
                  if (TEMPLATE_CANVAS_STATE?.inspirationID === ACTIVE_CANVAS_STATE?.inspirationID && !ACTIVE_CANVAS_STATE?.projectID && child[0] === 'none') {
                    return
                  }
                  return (
                    <ImageHolder
                      imageUrl={child[1] ? child[1]?.thumb ? getImageforID(child[1]?.value).replace("thumb", "mini_thumb") : child[1]?.value ? (!!child[1].styleID ? getImageforID(child[1].value) : child[1]?.value) : child[1]?.image : ""}
                      currencies={child[1]?.currencies}
                      onClick={() => {
                        // onSelectionBoxClicked(key, child[0])
                        onSet_Current_Local_EditorState('background', {
                          option1: isDrawerOpen,
                          data: child[0],
                          value: true,
                        })
                        onSelectionBoxClicked('background', isDrawerOpen)
                        onHideDrawer()
                      }}
                      key={`${indexc}`}
                      selected={ACTIVE_CANVAS_STATE?.background.options.background2?.value === child[0]}
                      computed={true}
                      title={child[1].styleName ? child[1].styleName : child[0]}
                      isLoading={child[0] !== 'none' && !child[1].value}
                    ></ImageHolder>
                  )
                })}
              </FlexRow>
            </div>
          }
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

  // useEffect(() => {
  //   onImageDragActivated(
  //     canvasRef,
  //     imageContainerRef,
  //   )
  //   return
  // }, [])

  if (canvasHeight === undefined || canvasWidth === undefined) {
    return <Skeleton width={250} height={300} />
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
              <Skeleton width={"100%"} height={"100%"} />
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
              {/* <div
                style={{
                  ...canvasStyle,
                  position: 'relative',
                  // TODO: Fix this so that background shows up in the print
                  backgroundColor: ACTIVE_CANVAS_STATE?.texts?.options?.background?.color || "white"
                }}
              > */}
              {/* <span className={styles.canvasSizeText}>
                  {`${canvasPhysicalWidth} x ${canvasPhysicalHeight} cm`}
                </span> */}
              {/* <div
                  ref={canvasButtonsRef}
                  className={`${styles.popupButtonsRow} ${styles.active
                    }`}
                > */}
              {/* <div className={styles.popupButtonsRowSubContainer}>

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
                  </div> */}
              {/* </div> */}
              {/* </div> */}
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
import { DB_FOREGROUND_TYPE, DB_ProjectStateType, DB_StyleObjectType } from '_backend/functions/src/constants/DB_TYPES'
import { AiOutlineCompress } from 'react-icons/ai'
import { FormattedMessage } from 'react-intl'
import { set } from 'react-hook-form'
import Skeleton from 'react-loading-skeleton'
import { CheckboxHorizontal, FlexRow, ImageHolder } from './editor_menu_components/editor_menu_generator'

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
