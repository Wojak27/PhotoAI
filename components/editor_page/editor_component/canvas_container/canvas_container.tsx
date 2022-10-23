import { FC, useEffect, useRef, useState } from 'react'
import { ToastContainer } from 'react-toastify'
import { TextLoop } from 'react-text-loop-next'

// Local components
import useCanvasUniformSize from '@hooks/useCanvasUniformSize'
import Canvas from './canvas/canvas'

// Styles
import css from '@styles/Canvas.module.scss'
import styles from '@styles/Editor.module.scss'
import { EditorStateType, GenericFunctionType } from '@/types/componentTypes'
import { ArtCloudArrowDownIcon } from '@artsifai/artsifai_icons'
import { onHandleImageDrop, setIsCanvasLoading } from '@redux/helper_functions/editor.helper'
import { useAppDispatch, useAppSelector } from '@redux/store'
import { DB_ProjectStateType } from '@backend_types'
import { EDITOR_MODES } from '@constants/projectConstants'
import { ACTIONS_EDITOR } from '@redux/actions'

interface ImageProps {
  editorPrintSettings?: DB_ProjectStateType
  maxCanvasSize?: number
}

const CanvasContainer: React.FC<ImageProps> = ({ editorPrintSettings, maxCanvasSize }) => {
  let isPrint = !!maxCanvasSize || useAppSelector(state => state.editor.pageState.isPrint)
  const editorState: EditorStateType = useAppSelector(
    state => state.editor.editorState
  )
  const editorMode = useAppSelector(state => state.editor.pageState.mode)
  console.log("Print setttings: ", editorPrintSettings)

  // Prefer print settings when available
  const CURRENT_CANVAS_SETTINGS = !isPrint ? editorState.ACTIVE_EDITOR_STATE : editorPrintSettings

  console.log("Active setttings: ", CURRENT_CANVAS_SETTINGS)
  console.log("Editor setttings: ", editorState.ACTIVE_EDITOR_STATE)
  const borderSize = CURRENT_CANVAS_SETTINGS?.position?.options?.borderSize?.value

  const isLoading = useAppSelector(
    state => state.editor.pageState.isLoading
  )
  const [dragEnter, setDragEnter] = useState<boolean>(false)
  const { canvasUnit } = useCanvasUniformSize(
    maxCanvasSize || null,
    editorState,
    editorPrintSettings
  )
  const canvasMargin = 4

  const inputChange = (file: any) => {
    // What happens when user uploads an image
    setDragEnter(false)
    console.log("inputChange")
    onHandleImageDrop(file, true)
  }
  const onImageDrop = (e: any) => {
    // What happens if user drag and drops an image
    // Goes to inputChange
    e.stopPropagation()
    e.preventDefault()
    console.log("onImageDrop")
    inputChange(e.dataTransfer.files[0])
  }

  const onInputChange = (e: any) => {
    // What happens if user inputs an image through the input
    // Goes to inputChange
    e.stopPropagation()
    e.preventDefault()
    console.log("onInputChange")
    // inputChange(URL.createObjectURL(e.target.files[0]));
    inputChange(e.target.files[0])
  }

  // const [isShowingLoading, setIsShowingLoading] = useState<boolean>(false)
  // useEffect(() => {
  //   const invalid = CURRENT_CANVAS_SETTINGS?.style.options[CURRENT_CANVAS_SETTINGS.style.selected].value &&
  //     CURRENT_CANVAS_SETTINGS?.background.options.deeplab.active
  //   if (invalid) {
  //     setIsShowingLoading(true)
  //   } else {
  //     setTimeout(() => {
  //       setIsShowingLoading(false)
  //     }, 1000)
  //   }
  // }, [CURRENT_CANVAS_SETTINGS])

  const onDragEnter = () => setDragEnter(true)
  const onDragExit = () => setDragEnter(false)
  const onMouseLeave = () => setDragEnter(false)

  const dispatch = useAppDispatch()

  useEffect(() => {
    if (editorState.ACTIVE_EDITOR_STATE?.style?.options[editorState.ACTIVE_EDITOR_STATE.style.selected]?.value === ""
      || (editorState.ACTIVE_EDITOR_STATE?.background?.options.deeplab.active === true &&
        editorState.ACTIVE_EDITOR_STATE.background?.options.deeplab.value === "")


    ) {
      dispatch({
        type: ACTIONS_EDITOR.SET_IS_LOADING,
        payload: true
      })
    } else {
      dispatch({
        type: ACTIONS_EDITOR.SET_IS_LOADING,
        payload: false
      })
    }
  }, [editorState.ACTIVE_EDITOR_STATE])


  return (
    <div
      className={`${styles.canvasImage}  ${styles.active}`}
      style={{
        margin: `${borderSize !== -1 &&
          borderSize !== 12 &&
          borderSize !== 10 &&
          canvasUnit * canvasMargin
          }px`,
      }}
    >
      {
        isLoading
        && (
          <div
            id="canvas-loader-container"
            className={`${styles.loading} ${isLoading && styles.active}`}
          >
            {''}
            <span
              className={`${styles.loadingText} ${isLoading && styles.active}`}
            >

              <div style={{ transform: 'rotate(90deg)' }}>
                <img
                  src="/loading.svg"
                  style={{ height: '100%', width: '100%' }}
                />
              </div>
            </span>
            <div
              style={{
                width: '70%',
                fontSize: '20px',
                position: 'absolute',
                bottom: '20%',
              }}
            >
              <TextLoop
                interval={2400}
                adjustingSpeed={0}
                fade={true}
                springConfig={{
                  stiffness: 170,
                  damping: 30,
                }}
              >
                <span>Creating your art</span>
                <span>Preparing image</span>
                <span>Just this time</span>
                <span>It won't be long</span>
              </TextLoop>
            </div>
          </div>
        )}
      {
        (!CURRENT_CANVAS_SETTINGS || (!CURRENT_CANVAS_SETTINGS?.inspirationID && (editorMode === EDITOR_MODES.INSPIRATION_CREATOR)))
          && !isPrint ? (
          <div
            className={`${css.imageContainer}`}
            style={{

              backgroundPosition: 'center',
              backgroundRepeat: ' no-repeat',
              backgroundSize: 'cover',
            }}
            onMouseEnter={onDragEnter}
            onMouseLeave={onMouseLeave}
          >
            <DropArea
              dragEnter={dragEnter}
              onImageDrop={onImageDrop}
              onDragExit={onDragExit}
              onDragEnter={onDragEnter}
              onInputChange={onInputChange}
            />
          </div>
        ) : (
          <div
            className={`${css.imageContainer}`}
            style={{
            }}
          >
            <Canvas maxCanvasSize={maxCanvasSize} newEditorPrintSettings={editorPrintSettings} />
          </div>
        )}

      {!isPrint && (
        <ToastContainer
          position="top-center"
          autoClose={2000}
          hideProgressBar={true}
          newestOnTop={false}
          toastStyle={{ color: "#A18F70" }}
          progressStyle={{ backgroundColor: "#A18F70" }}
          theme={"dark"}
          limit={1}
          closeOnClick
          rtl={false}
          draggable={false}
        />
      )}
    </div>
  )
}

type DropAreaProps = {
  dragEnter: boolean
  onImageDrop: GenericFunctionType
  onDragExit: GenericFunctionType
  onDragEnter: GenericFunctionType
  onInputChange: GenericFunctionType
}

const DropArea: FC<DropAreaProps> = ({
  dragEnter,
  onImageDrop,
  onDragExit,
  onDragEnter,
  onInputChange,
}) => {
  return (
    <div
      className={`${css.dropContainer}  ${dragEnter ? css.dragEnter : ''}`}
      style={{
        backgroundColor:
          dragEnter
            ? 'rgba(0,0,0,0.3)'
            : 'rgba(0,0,0,0.5)',
      }}
      onDrop={onImageDrop}
      onDragOver={(e: any) => e.preventDefault()}
      onDragEnter={onDragEnter}
      onDragExit={onDragExit}
      onDragLeave={onDragExit}
    >
      <input
        type="file"
        className={styles.imageDropInput}
        onChange={onInputChange}
        accept="image/*"
        id="image-drop"
      />
      <span
        style={{
          display: 'grid',
          placeItems: 'center',
          justifyContent: 'center',
          gap: '1em',
          color: 'rgb(250,250,250)',
        }}
      >
        {/* @ts-ignore */}
        <ArtCloudArrowDownIcon
          style={{ fontSize: '4em', color: 'rgb(250,250,250)' }}
        />
        {dragEnter ? (
          <span>Drop the image here</span>
        ) : (
          <span>Drag and drop the image here</span>
        )}
      </span>
    </div>
  )
}

export default CanvasContainer
