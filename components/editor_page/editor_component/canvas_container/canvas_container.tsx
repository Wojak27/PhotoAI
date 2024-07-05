import { FC, useEffect, useRef, useState } from 'react'
import { TextLoop } from 'react-text-loop-next'

// Local components
import useCanvasUniformSize from '@hooks/useCanvasUniformSize'
import Canvas, { noMargin } from './canvas/canvas'

// Styles
import css from '@styles/Canvas.module.scss'
import styles from '@styles/Editor.module.scss'
import { EditorStateType, GenericFunctionType } from '@/types/componentTypes'
import { ArtCloudArrowDownIcon } from 'components/artsifai_design/artsifai_icons'
import { useAppSelector } from '@redux/store'
import { EDITOR_MODES } from '@constants/projectConstants'
import { DB_ProjectStateType } from '_backend/functions/src/constants/DB_TYPES'
import { FormattedMessage } from 'react-intl'
import { useRefs } from '@providers/ref_provider'

interface ImageProps {
  editorPrintSettings?: DB_ProjectStateType
  maxCanvasSize?: number
  passRef?: boolean
}

const CanvasContainer: React.FC<ImageProps> = ({
  editorPrintSettings,
  maxCanvasSize,
  passRef
}) => {
  const pageIsPrint = useAppSelector((state) => state.editor.pageState.isPrint);
  let isPrint = !!maxCanvasSize || pageIsPrint;

  const editorState: EditorStateType = useAppSelector(
    (state) => state.editor.editorState
  )
  const editorMode = useAppSelector((state) => state.editor.pageState.mode)

  // Prefer print settings when available
  const CURRENT_CANVAS_SETTINGS =
    editorPrintSettings || editorState.ACTIVE_EDITOR_STATE

  const borderSize = CURRENT_CANVAS_SETTINGS?.position?.options?.borderSize?.value

  const isLoading = useAppSelector((state) => state.editor.pageState.isLoading)
  const canvasMargin = 4

  const [canvasLoading, setCanvasLoading] = useState<boolean>(true)

  useEffect(() => {
    if (isLoading !== canvasLoading) {
      setTimeout(() => {
        setCanvasLoading(p => {
          return !p
        })
      }, 500)
    }

  }, [isLoading, canvasLoading])
  const { canvasRef, canvasButtonsRef, imageContainerRef } = useRefs()
  return (
    <div
      className={`${styles.canvasImage}  ${styles.active}`}
      style={{
        margin: `${!noMargin(borderSize) &&
          `${canvasMargin * 2}` || "0"
          }%`,
        backgroundColor: CURRENT_CANVAS_SETTINGS?.texts?.options?.background?.color || "white"
      }}
    >
      {canvasLoading && !isPrint ? (
        <div
          id="canvas-loader-container"
          className={`${styles.loading} ${!isPrint && isLoading && styles.active
            }`}
        >
          {''}
          <span
            className={`${styles.loadingText} ${isLoading && !isPrint && styles.active
              }`}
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
              <span>
                <FormattedMessage
                  defaultMessage="Creating thumbnail"
                  description="Added to cart modal body"
                />
              </span>
              <span>
                <FormattedMessage
                  defaultMessage="Rendering your art"
                  description="Added to cart modal body"
                />
              </span>
              <span>
                <FormattedMessage
                  defaultMessage="Almost there"
                  description="Added to cart modal body"
                />
              </span>
              <span>
                <FormattedMessage
                  defaultMessage="Just a few more seconds"
                  description="Added to cart modal body"
                />
              </span>
            </TextLoop>
          </div>
        </div>
      )
        : ""
      }
      {(!CURRENT_CANVAS_SETTINGS ||
        (!CURRENT_CANVAS_SETTINGS?.inspirationID &&
          editorMode === EDITOR_MODES.INSPIRATION_CREATOR)) &&
        !isPrint ? (
        <div
          className={`${css.imageContainer}`}
          style={{
            backgroundPosition: 'center',
            backgroundRepeat: ' no-repeat',
            backgroundSize: 'cover',
          }}
        >
        </div>
      ) : (
        <div className={`${css.imageContainer}`} ref={canvasRef}>
          <Canvas
            maxCanvasSize={maxCanvasSize}
            newEditorPrintSettings={editorPrintSettings}
            passRef={passRef}
          />
        </div>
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
        backgroundColor: dragEnter ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.5)',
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
