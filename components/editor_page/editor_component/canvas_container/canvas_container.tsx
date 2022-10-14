import { FC, useEffect, useRef, useState } from 'react'
import { ToastContainer } from 'react-toastify'
import { TextLoop } from 'react-text-loop-next'

// Local components
import useCanvasUniformSize from '@hooks/useCanvasUniformSize'
import Canvas from './canvas/canvas'

// Styles
import css from '@styles/Canvas.module.scss'
import styles from '@styles/Editor.module.scss'
import { useDispatch, useSelector } from 'react-redux'
import { EditorStateType, GenericFunctionType } from '@/types/componentTypes'
import { ArtCloudArrowDownIcon } from '@artsifai/artsifai_icons'
import { onHandleImageDrop } from '@redux/helper_functions/editor.helper'

interface ImageProps {
  editorPrintSettings: any
}

const CanvasContainer: React.FC<ImageProps> = ({ editorPrintSettings }) => {
  const dispatch = useDispatch()
  let isPrint = useSelector((state: any) => state.editor.pageState.isPrint)
  const editorState: EditorStateType = useSelector(
    (state: any) => state.editor.editorState
  )
  const isLoading = useSelector(
    (state: any) => state.editor.pageState.isLoading
  )
  const fileDropped = useSelector(
    (state: any) => state.editor.editorState.canvasState.imageDropped
  )
  const [dragEnter, setDragEnter] = useState<boolean>(false)
  const { canvasUnit, canvasAspectRatio } = useCanvasUniformSize(
    editorState,
    editorPrintSettings
  )
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasMargin = 4

  const inputChange = (file: any) => {
    // What happens when user uploads an image
    setDragEnter(false)
    dispatch(onHandleImageDrop(file))
  }
  const onImageDrop = (e: any) => {
    // What happens if user drag and drops an image
    // Goes to inputChange
    e.stopPropagation()
    e.preventDefault()
    inputChange(e.dataTransfer.files[0])
  }

  const onInputChange = (e: any) => {
    // What happens if user inputs an image through the input
    // Goes to inputChange
    e.stopPropagation()
    e.preventDefault()
    // inputChange(URL.createObjectURL(e.target.files[0]));
    inputChange(e.target.files[0])
  }

  const [isShowingLoading, setIsShowingLoading] = useState<boolean>(false)
  useEffect(() => {
    if (isLoading) {
      setIsShowingLoading(true)
    } else {
      setTimeout(() => {
        setIsShowingLoading(false)
      }, 1000)
    }
  }, [isLoading])

  const onDragEnter = () => setDragEnter(true)
  const onDragExit = () => setDragEnter(false)
  const onMouseLeave = () => setDragEnter(false)
  const borderSize = (
    !isPrint ? editorState.ACTIVE_EDITOR_STATE : editorPrintSettings
  )?.position?.options?.borderSize?.value

  return (
    <div
      className={`${styles.canvasImage}  ${
        // fileDropped && 
        styles.active}`}
      style={{
        margin: `${borderSize !== -1 &&
          borderSize !== 12 &&
          borderSize !== 10 &&
          (!editorState?.ACTIVE_EDITOR_STATE?.thumbnail || fileDropped)
          ? canvasUnit * canvasMargin
          : 0
          }px`,
      }}
      ref={containerRef}
    >
      {
        // !fileDropped 
        false
          && !isPrint ? (
          <div
            className={`${css.imageContainer}`}
            style={{
              backgroundColor:
                !fileDropped && !editorState?.ACTIVE_EDITOR_STATE?.thumbnail
                  ? 'rgb(195, 131, 103)'
                  : 'white',
              backgroundImage: editorState?.ACTIVE_EDITOR_STATE?.thumbnail
                ? `url(${editorState?.ACTIVE_EDITOR_STATE?.thumbnail})`
                : 'none',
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
              backgroundColor: 'white',
            }}
          >
            {containerRef.current && <Canvas />}
          </div>
        )}
      {fileDropped && !isPrint && isShowingLoading && (
        <div
          id="canvas-loader-container"
          className={`${styles.loading} ${isLoading && styles.active}`}
        >
          {''}
          <span
            className={`${styles.loadingText} ${isLoading && styles.active}`}
          >
            {true && (
              <div style={{ transform: 'rotate(90deg)' }}>
                <img
                  src="/loading.svg"
                  style={{ height: '100%', width: '100%' }}
                />
              </div>
            )}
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
      {!isPrint && (
        <ToastContainer
          position="top-center"
          autoClose={2000}
          hideProgressBar={false}
          newestOnTop={true}
          theme={"dark"}
          closeOnClick
          rtl={false}
          draggable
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
  const editorState: EditorStateType = useSelector(
    (state: any) => state.editor.editorState
  )
  return (
    <div
      className={`${css.dropContainer}  ${dragEnter ? css.dragEnter : ''}`}
      style={{
        backgroundColor:
          editorState?.ACTIVE_EDITOR_STATE?.thumbnail && dragEnter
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
