import { FC, useRef, useState } from 'react'
import { BsCloudArrowDownFill } from 'react-icons/bs'
import { ToastContainer } from 'react-toastify'

// Local components
import { ACTIONS_EDITOR } from '@redux/types'
import useCanvasUniformSize from '@hooks/useCanvasUniformSize'
import { FaMagic } from 'react-icons/fa'
import Canvas from './canvas/canvas'
import { GoCloudUpload } from 'react-icons/go'

// Styles
import css from '@styles/Canvas.module.scss'
import styles from '@styles/Editor.module.scss'
import cssText from '@styles/TheBird.module.scss'
import { useDispatch, useSelector } from 'react-redux'
import { EditorStateType, GenericFunctionType } from '@/types/componentTypes'
import { handleImageDrop } from '@redux/editor.thunk'

interface ImageProps {
  editorPrintSettings: any
}

const ImageEditor: React.FC<ImageProps> = ({ editorPrintSettings }) => {
  const dispatch = useDispatch()
  let isPrint = useSelector((state: any) => state.editor.pageState.isPrint)
  const editorState: EditorStateType = useSelector((state: any) => state.editor.editorState)
  const isLoading = useSelector(
    (state: any) => state.editor.pageState.isLoading
  )
  const fileDropped = useSelector(
    (state: any) => state.editor.editorState.canvasState.imageDropped
  )
  const [dragEnter, setDragEnter] = useState<boolean>(false)
  const { canvasUnit, canvasAspectRatio } = useCanvasUniformSize(editorState, editorPrintSettings)
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasMargin = 4

  const inputChange = (file: any) => {
    // What happens when user uploads an image
    setDragEnter(false)
    dispatch(handleImageDrop(file))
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

  const onDragEnter = () => setDragEnter(true)
  const onDragExit = () => setDragEnter(false)
  const onMouseLeave = () => setDragEnter(false)
  const borderSize = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  )?.position?.options?.borderSize?.value

  return (
    <div
      className={`${styles.canvasImage}  ${fileDropped && styles.active}`}
      style={{
        margin: `${borderSize !== -1 && (!editorState?.FIREBASE_STATE?.thumbnail || fileDropped )? canvasUnit * canvasMargin : 0}px`,
      }}
      ref={containerRef}
    >
      {!fileDropped && !isPrint ? (
        <div
          className={`${css.imageContainer}`}
          style={{
            backgroundColor: !fileDropped && !editorState?.FIREBASE_STATE?.thumbnail ? 'rgb(195, 131, 103)' : 'white',
            backgroundImage: editorState?.FIREBASE_STATE?.thumbnail ? `url(${editorState?.FIREBASE_STATE?.thumbnail})` : "none",
            backgroundPosition: "center",
            backgroundRepeat: " no-repeat",
            backgroundSize: "cover",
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
      {/* {true &&
      <div className={`${styles.loading} ${styles.hover} ${styles.overlay}`}>
          {' '}
          <span
            className={`${styles.loadingText} ${ styles.hover} ${styles.overlay}`}
          >
            {true ? (
              <div style={{display:"flex"}}>
                 <GoCloudUpload size={20}/> Drop you own image
              </div>
            ) : (
              <>Done!</>
            )}
          </span>
        </div>
      } */}
      {fileDropped && !isPrint && isLoading && (
        <div className={`${styles.loading} ${isLoading && styles.active}`}>
          {' '}
          <span
            className={`${styles.loadingText} ${isLoading && styles.active}`}
          >
            {isLoading ? (
              <>
                <FaMagic size={20} style={{ color: 'white' }} /> Performing
                magic
              </>
            ) : (
              <>Done!</>
            )}
          </span>
        </div>
      )}
      {!isPrint && (
        <ToastContainer
          position="top-center"
          autoClose={2000}
          hideProgressBar={false}
          newestOnTop={false}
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
  const editorState:EditorStateType = useSelector((state:any)=>state.editor.editorState)
  return (
    <div
      className={`${css.dropContainer}  ${dragEnter ? css.dragEnter : ''}`}
      style={{
        backgroundColor: editorState?.FIREBASE_STATE?.thumbnail && dragEnter ? "rgba(0,0,0,0.3)": "rgba(0,0,0,0.5)"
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
        <BsCloudArrowDownFill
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

export default ImageEditor
