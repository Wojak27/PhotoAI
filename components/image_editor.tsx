import { useRef, useState } from 'react'
import { AiFillPicture } from 'react-icons/ai'
import { BsCloudArrowDownFill } from 'react-icons/bs'
import { ToastContainer } from 'react-toastify'

// Local components
import { EditorMode, ImagePainterCallbacks } from '@/types/componentTypes'
import { ACTIONS_EDITOR } from '@redux/types'
import useCanvasUniformSize from '@hooks/useCanvasUniformSize'
import { FaMagic } from 'react-icons/fa'
import Canvas from './canvas'

// Styles
import css from '@styles/Canvas.module.scss'
import styles from '@styles/Editor.module.scss'
import { useDispatch, useSelector } from 'react-redux'
interface ImagePropsOLD {
  mode: EditorMode
  print?: any
  isStyle?: boolean
  onImageDropped?: Function
  isLoading?: boolean
  editorState?: any
  editorPrintSettings?: any
  fromProject?: boolean
  dispatch?: any
  imageContainerRef?: any
  componentRef?: any
  imagePainterCallbacks?: ImagePainterCallbacks
}

interface ImageProps {}

const ImageEditor: React.FC<ImageProps> = ({}) => {
  const dispatch = useDispatch()
  const imageCallbacks = useSelector(
    (state: any) => state.editor.editorState.callbacks.imageCallbacks
  )
  const [newDrop, setNewDrop] = useState<boolean>(true)
  let isPrint = useSelector((state: any) => state.editor.pageState.isPrint)
  let projectID = useSelector(
    (state: any) => state.editor.editorState.projectID
  )
  const editorState = useSelector((state: any) => state.editor.editorState)
  const isLoading = useSelector((state: any) => state.editor.pageState.isLoading)
  let editorPrintSettings = useSelector(
    (state: any) => state.editor.editorPrintSettings
  )

  const [fileDropped, setFileDropped] = useState<boolean>(
    isPrint ? true : projectID ? projectID : false
  )
  const [dragEnter, setDragEnter] = useState<boolean>(false)
  const { canvasWidth, canvasHeight, canvasUnit } = useCanvasUniformSize(
    editorState,
    editorPrintSettings
  )
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasMargin = 4

  const inputChange = (file: any) => {
    // What happens when user uploads an image
    setDragEnter(false)
    setFileDropped(true)
    dispatch({ type: ACTIONS_EDITOR.SET_IMAGE_DROPED, payload: file })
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

  return (
    <div
      className={`${styles.canvasImage} ${fileDropped && styles.active}`}
      style={{
        margin: `${canvasUnit * canvasMargin}px`,
      }}
      ref={containerRef}
    >
      {!fileDropped ? (
        <div
          className={`${css.dropContainer}  ${dragEnter ? css.dragEnter : ''}`}
          onDrop={onImageDrop}
          onDragOver={(e: any) => e.preventDefault()}
          onDragEnter={onDragEnter}
          onDragExit={onDragExit}
          onDragLeave={onDragExit}
        >
          <input
            type="file"
            style={{
              opacity: 0.0,
              position: 'absolute',
              top: 0,
              left: 0,
              bottom: 0,
              right: 0,
              width: '100%',
              height: '100%',
              cursor: 'pointer',
            }}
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
      ) : (
        <div
          className={`${css.imageContainer}`}
          style={{
            backgroundColor: !fileDropped ? 'rgb(195, 131, 103)' : 'none',
          }}
          onMouseEnter={onDragEnter}
          onMouseLeave={onMouseLeave}
        >
          {containerRef.current && <Canvas />}
        </div>
      )}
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

export default ImageEditor
