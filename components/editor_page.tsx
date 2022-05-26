import { useEffect, useState, useRef, useReducer, useCallback } from 'react'
import Head from 'next/head'
import ImageNext from 'next/image'
import { Modal } from 'react-bootstrap'
import { useRouter } from 'next/router'
import { useForm } from 'react-hook-form'
import { useDispatch, useSelector } from 'react-redux'

// Local imports
import PropertiesComponent from '@components/properties_component'
import EditorComponent from '@components/editor_component'
import { generateEditorProperties } from '@components/helper_components'
import useCanvasUniformSize from '@hooks/useCanvasUniformSize'
import {
  EditorMode,
  EditorProps,
  GenericPropsFunctionType,
} from '@/types/componentTypes'
import useIsEditorDesktop from 'hooks/useIsEditorDesktop'
import { Button } from '@artsifai'
import { initEditorSettings } from '@redux/reducers/editor'

// Styles
import styles from '@styles/Editor.module.scss'
import { useModalHooks } from '@providers/modal_provider'
import {
  createProjectId,
  createThumbnailModal,
  dragElement,
  escFunction,
  getOrigImageFromID,
  onSubmit,
} from '@functions/editor_helper'

export default function EditorPage({
  editorSettings: firebaseInitialState,
  fromCookie,
  messages,
  session,
  mode,
}: EditorProps) {
  const router = useRouter()
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm()

  const cartID = useSelector((state: any) => state.cart.cartID)
  const cartCount = useSelector((state: any) => state.cart.count)
  const editorState = useSelector((state: any) => state.editor.editorState)
  const dispatch = useDispatch()
  const isDesktop = useIsEditorDesktop(editorState)
  const [showEmailModal, setShowEmailModal] = useState<boolean>(false)
  const [showThumbnailModal, setShowThumbnailModal] = useState<boolean>(false)
  const [thumbnailURL, setThumbnailURL] = useState<string>('')

  useEffect(() => {
    document.addEventListener('keydown', escFunction, false)

    return () => {
      document.removeEventListener('keydown', escFunction, false)
    }
  }, [])
  useEffect(() => {
    // Remove on drag listener
    if (
      editorState.refs.componentRef.current &&
      editorState?.isMovingActive === false
    ) {
      dragElement(editorState.refs.componentRef.current, true)
    }
  }, [editorState.isMovingActive])

  const showEmailSignupModal: GenericPropsFunctionType = () => {
    setShowEmailModal(true)
  }

  const onShowInspirationPreview: GenericPropsFunctionType = async () => {
    console.log('onShowInspirationPreview')
    createThumbnailModal()
  }

  useEffect(() => {
    dispatch(initEditorSettings(fromCookie, firebaseInitialState))
    if (fromCookie) {
      getOrigImageFromID()
      return
    }

    createProjectId()
  }, [])

  return (
    <div
      className={styles.container}
      style={{
        flexDirection: isDesktop ? 'row' : 'column',
      }}
    >
      <Head>
        <title>Creator Artsifai</title>
        <meta name="description" content="Your photos, your art" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <EditorComponent
        editorState={editorState}
        mode={
          (router.query.projectID
            ? (router.query.projectID as string).split('_')[1]
            : router.query.id) as EditorMode
        }
        fromProject={fromCookie ? true : false}
        dispatch={dispatch}
        imageContainerRef={editorState.refs.imageContainerRef}
        componentRef={editorState.refs.componentRef}
      />
      <PropertiesComponent />
      {
        //Thumbnail modal
      }
      <Modal
        size="lg"
        aria-labelledby="contained-modal-title-vcenter"
        centered
        show={showThumbnailModal}
      >
        <Modal.Header closeButton>
          <Modal.Title id="contained-modal-title-vcenter">Done!</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              width: '100%',
              height: '500px',
            }}
          >
            <ImageNext
              src={thumbnailURL}
              width={500}
              height={500}
              layout="fill"
              objectFit="contain"
              placeholder="blur"
              blurDataURL="https://www.google.com/url?sa=i&url=https%3A%2F%2Fwww.vecteezy.com%2F&psig=AOvVaw1jFroaPJ3tVjuWoHjI04Kq&ust=1651862824522000&source=images&cd=vfe&ved=0CAwQjRxqFwoTCPid49iCyfcCFQAAAAAdAAAAABAK"
              onError={() => console.log('Could not load thumbnail')}
            />
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button type="secondary" onClick={() => setShowThumbnailModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
      {
        //Email modal
      }
      <Modal
        size="sm"
        aria-labelledby="contained-modal-title-vcenter"
        centered
        show={showEmailModal}
      >
        <Modal.Header closeButton>
          <Modal.Title id="contained-modal-title-vcenter">
            What's your email?
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div style={{ display: 'flex' }}>
              <input
                placeholder="Enter email"
                style={{
                  borderRadius: '5px',
                  height: '40px',
                  padding: '10px',
                  boxSizing: 'border-box',
                  margin: 'auto',
                  border: '1px solid rgb(140,140,140)',
                }}
                id="email"
                {...register('email', {
                  required: 'required',
                  pattern: {
                    value: /\S+@\S+\.\S+/,
                    message: 'Entered value does not match email format',
                  },
                })}
                type="email"
              />

              <Button type="secondary" onClick={() => setShowEmailModal(false)}>
                Close
              </Button>
              <button type="submit">Spara</button>
            </div>
          </form>
        </Modal.Body>
      </Modal>
    </div>
  )
}
