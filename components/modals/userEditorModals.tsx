import { useDispatch, useSelector } from 'react-redux'
import { FC, useState, useEffect } from 'react'
import { CanvasUnits, EditorStateType } from '@/types/componentTypes'
import { ACTIONS_EDITOR } from '@redux/types'
import style from '@styles/Editor.module.scss'
import { Input, Modal } from 'antd'
import styles from '@styles/ArtsifaiDesign.module.scss'
import stylesEditor from '@styles/Editor.module.scss'
import { TextLoop } from 'react-text-loop-next'
import {
  onAddProjectToCart,
  API_Editor_SaveUserStateObject_To_Database,
  API_Editor_GetStateThumbnail_And_SaveCurrentState_To_Firebase,
  resetProjectID,
} from '@redux/editor.thunk'
import { Spinner } from 'react-bootstrap'
import { Button } from '@components/artsifai_design'
import useCanvasUniformSize from '@hooks/useCanvasUniformSize'
import Div from '@components/layout'
import { AddToCartIcon } from '@components/editor_page/editor_component/properties_component'
import {
  ArtBagCheck,
  ArtBagIcon,
  ArtBellIcon,
  ArtBellRingingIcon,
  ArtClipboardCheckIcon,
  ArtClipboardIcon,
  ArtSaveIcon,
  ArtShareIcon,
} from '@components/artsifai_design/artsifai_icons'
import { SubmitHandler, useForm } from 'react-hook-form'
import { RootReducerType } from '@redux/reducers/RootReducer'
import axios_retry from '@functions/axios'
import { BACKEND_PATH } from '@constants/routes'
import { useRouter } from 'next/router'

export const AddToCartModal: FC<{
  showAddToCartModal: boolean
  editorState: EditorStateType
}> = ({ showAddToCartModal, editorState }) => {

  const thumbnail: string = useSelector(
    (state: any) => state.editor.editorState.FIREBASE_STATE?.thumbnail
  )
  const projectID: string | boolean = useSelector((state: RootReducerType) => state.editor.editorState.projectID)
  const dispatch = useDispatch()
  const { canvasAspectRatio }: CanvasUnits = useCanvasUniformSize(editorState)

  useEffect(() => {
    if (showAddToCartModal === true && projectID && (projectID as string).includes("_bg")) {
      API_Editor_GetStateThumbnail_And_SaveCurrentState_To_Firebase(canvasAspectRatio)
    }
  }, [showAddToCartModal, projectID])

  const [addedToCart, setAddedToCart] = useState<boolean>(false)

  const onAddToCart = () => {
    setAddedToCart(true)
    onAddProjectToCart()
    setTimeout(() => {
      dispatch({
        type: ACTIONS_EDITOR.SHOW_ADD_TO_CART_MODAL,
        payload: false,
      })
      router.push("/checkout")
      setAddedToCart(false)
    }, 1000)
  }
  const router = useRouter()
  useEffect(() => {
    // onAddToCart()
  }, [thumbnail])

  return (
    <Modal
      visible={showAddToCartModal}
      closable={false}
      onCancel={() => {
        dispatch({
          type: ACTIONS_EDITOR.SHOW_ADD_TO_CART_MODAL,
          payload: false,
        })
      }}
      footer={
        <div className={style.addToCartModalFooter}>
          <Button
            type="primary"
            style={{ width: "100%" }}
            disabled={!!thumbnail}
            onClick={() => {
              onAddToCart()
            }}
          >
            {'Go to checkout'}
            &nbsp;
            {addedToCart ? <ArtBagCheck /> : <ArtBagIcon />}
          </Button>
          <Button
            type="primary"
            style={{ width: "100%" }}
            disabled={!!thumbnail}
            onClick={() => {
              router.push({
                pathname: '/edit/projectID=' + projectID,
              },
                undefined,
                { shallow: true })
            }}
          >
            {'Continue editing project'}
            &nbsp;
            {addedToCart ? <ArtBagCheck /> : <ArtBagIcon />}
          </Button>
          <Button
            type="secondary"
            style={{ width: "100%" }}
            onClick={() => {
              router.push("/gallery")
            }}
          >
            Go to gallery
          </Button>

        </div>
      }
    >
      <div className={style.addToCartModal}>
        <div className={style.modalHeader}>
          <h4>Add to cart 🛒</h4>
        </div>
        <div className={style.modalBody}>
          <div className={style.modalBodyImage}>
            <Div
              className={`${style.modalBodyImageContainer}`}
              style={{
                height: '50vh',
                width: '100%',
                display: thumbnail ? 'grid' : 'inherit',
                placeItems: thumbnail ? 'center' : 'inherit',
                // border: "12px solid linear-gradient(180deg, rgba(2,0,36,1) 0%, rgba(70,0,0,1) 67%, rgba(0,0,0,1) 67%, rgba(128,0,0,1) 100%);",
              }}
            >
              {thumbnail && (
                <img
                  src={thumbnail}
                  alt="project thumbnail"
                  height={canvasAspectRatio < 1 ? 400 : 300}
                  width={canvasAspectRatio < 1 ? 300 : 400}
                  style={{
                    objectFit: 'contain',
                    boxShadow: '0px 0px 5px 2px rgba(0,0,0,0.2)',
                    verticalAlign: 'middle',
                    textAlign: 'center',
                    maxWidth: '100%',
                    maxHeight: '100%',
                  }}
                />
              )}
              {!thumbnail && (
                <div
                  id="canvas-loader-container"
                  className={`${stylesEditor.loading} ${stylesEditor.active}`}
                  style={{
                    height: '100%',
                    width: '100%',
                    backgroundColor: 'black',
                    display: 'grid',
                    placeItems: 'center',
                    gridGap: '5px',
                    color: 'white',
                  }}
                >
                  <span
                    className={`${stylesEditor.loadingText} ${stylesEditor.active}`}
                  >
                    <div style={{ transform: 'rotate(90deg)' }}>
                      <img
                        src="/loading.svg"
                        style={{ height: '100%', width: '100%' }}
                      />
                    </div>
                  </span>
                  {''}
                  <span
                    style={{
                      position: 'absolute',
                      bottom: '30px',
                      textAlign: 'center',
                      width: '100%',
                      fontSize: '16px',
                    }}
                  >
                    <TextLoop
                      interval={2000}
                      adjustingSpeed={0}
                      fade={true}
                      springConfig={{
                        stiffness: 100,
                        damping: 30,
                      }}
                    >
                      <span>Creating thumbnail</span>
                      <span>Of your art</span>
                      <span>It won't be long</span>
                    </TextLoop>
                  </span>
                </div>
              )}
            </Div>
          </div>
          <div className={style.modalBodyText}>
            <p>Add this project to your cart to purchase it.</p>
          </div>
        </div>
      </div>
    </Modal>
  )
}

type FormValues = {
  email: string
}

export const EmailReminderModal: FC<{ showEmailReminderModal: boolean }> = ({
  showEmailReminderModal,
}) => {
  const dispatch = useDispatch()
  const [copyButtonPressed, setCopyButtonPressed] = useState<boolean>(false)
  const editorState: EditorStateType = useSelector((state: RootReducerType) => state.editor.editorState)
  const projectID: string = editorState.projectID as string
  const aspectRatio: number = editorState.canvasState.canvasProperties?.canvasAspectRatio || 1
  const [isLoading, setLoading] = useState<boolean>(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>()

  const onSaveSuccess = () => {
    setCopyButtonPressed(true)
    setTimeout(() => {
      setCopyButtonPressed(false)
      dispatch({ type: ACTIONS_EDITOR.SHOW_EMAIL_MODAL, payload: false })
    }, 1000)
    setLoading(false)
  }

  const onSaveFail = (error: any) => {
    console.log("Error setting a reminder:", error)
    setLoading(false)
    setTimeout(() => {
      dispatch({ type: ACTIONS_EDITOR.SHOW_EMAIL_MODAL, payload: false })
    }, 1000)
  }
  const onSubmitEmail: SubmitHandler<FormValues> = (data) => {
    setLoading(true)
    console.log(data)
    onAddProjectToCart(data.email)
    const formData = new FormData()
    if (projectID.includes("_bg") && !projectID.includes("_inspiration")) {
      // Already a user project, just save
      formData.append("authorEmail", data.email)
      formData.append("aspectRatio", aspectRatio.toString())
      formData.append("projectID", projectID)
      axios_retry.post(BACKEND_PATH.SET_REMINDER, formData).then(() => {
        onSaveSuccess()
      }).catch((error: any) => {
        onSaveFail(error)
      })
    } else {
      // Still an inspiration (user did not drop an image)
      // Clone the inspiration into a project and update the settings
      const formData = new FormData()
      formData.append("editorSettings", editorState.FIREBASE_STATE as Blob)
      axios_retry.post(BACKEND_PATH.CREATE_USER_PROJECT_FROM_INSPIRATION + "/" + projectID, formData).then((res: any) => {
        onSaveSuccess();
      }).catch((error: any) => {
        onSaveFail(error)

      })
    }
  }

  return (
    <Modal
      visible={showEmailReminderModal}
      closable={false}
      onCancel={() => {
        dispatch({ type: ACTIONS_EDITOR.SHOW_EMAIL_MODAL, payload: false })
      }}
      footer={
        <div className={style.addToCartModalFooter}>
          <Button
            type="secondary"
            fontSize={18}
            onClick={() => {
              dispatch({
                type: ACTIONS_EDITOR.SHOW_EMAIL_MODAL,
                payload: false,
              })
            }}
          >
            Cancel
          </Button>
          <button
            type="submit"
            form="hook-form"
            className={`${styles.submitButton}`}
          >
            {copyButtonPressed ? 'Reminder set' : 'Set reminder'}
            &nbsp;
            {copyButtonPressed ? (
              <ArtBellRingingIcon size={25} />
            ) : (
              isLoading ?
                <div style={{ transform: 'rotate(90deg)' }}>
                  <img
                    src="/loading.svg"
                    style={{ height: '20px', width: '20px' }}
                  />
                </div> :
                <ArtBellIcon size={25} />
            )}
          </button>
          {/* <Button type="primary" onClick={
                        () => handleSubmit(onSubmitEmail)()}>
                        Set reminder
                        &nbsp;
                        <ArtBellIcon size={25} />
                    </Button> */}
        </div>
      }
    >
      <div className={style.addToCartModal}>
        <div className={style.modalHeader}>
          <h4>
            Save for later <ArtSaveIcon size={30} />
          </h4>
        </div>
        <div className={style.modalBody}>
          <div className={style.modalBodyText}>
            <p>Write your email and set reminder to come back later!</p>
          </div>
          <form
            id="hook-form"
            style={{
              width: '100%',
            }}
            onSubmit={handleSubmit(onSubmitEmail)}
          >
            <input
              style={{
                width: '100%',
                height: '40px',
                borderRadius: '5px',
                border: '1px solid #ccc',
                textAlign: 'center',
              }}
              type="email"
              {...register('email', { required: true })}
            />
            {errors.email && (
              <span className={'error'}>Use correct email format</span>
            )}
          </form>
        </div>
      </div>
    </Modal>
  )
}

export const ShareModal: FC<{ showShareModal: boolean }> = ({
  showShareModal,
}) => {
  const dispatch = useDispatch()
  const editorState: EditorStateType = useSelector(
    (state: any) => state.editor.editorState
  )
  const projectID = editorState.projectID
  const firebaseState = editorState.FIREBASE_STATE
  const sharableLink = 'https://www.artsifai.com/edit/projectID=' + projectID

  const [copyButtonPressed, setCopyButtonPressed] = useState<boolean>(false)

  const handleOnCopyPressed = () => {
    navigator.clipboard.writeText(sharableLink)
    setCopyButtonPressed(true)
    API_Editor_SaveUserStateObject_To_Database(projectID, firebaseState, false)
    setTimeout(() => {
      dispatch({ type: ACTIONS_EDITOR.SHOW_SHARE_MODAL, payload: false })
      setCopyButtonPressed(false)
    }, 1000)
  }

  return (
    <Modal
      visible={showShareModal}
      closable={false}
      onCancel={() => {
        dispatch({ type: ACTIONS_EDITOR.SHOW_SHARE_MODAL, payload: false })
      }}
      footer={
        <div className={style.addToCartModalFooter}>
          <Button
            type="secondary"
            fontSize={18}
            onClick={() => {
              dispatch({
                type: ACTIONS_EDITOR.SHOW_SHARE_MODAL,
                payload: false,
              })
            }}
          >
            Cancel
          </Button>
          <Button type="primary" fontSize={18} onClick={handleOnCopyPressed}>
            {copyButtonPressed ? 'Copied' : 'Copy link'}
            &nbsp;
            {copyButtonPressed ? (
              <ArtClipboardCheckIcon size={25} />
            ) : (
              <ArtClipboardIcon size={25} />
            )}
          </Button>
          {/* <Button type="primary" onClick={
                        () => handleSubmit(onSubmitEmail)()}>
                        Set reminder
                        &nbsp;
                        <ArtBellIcon size={25} />
                    </Button> */}
        </div>
      }
    >
      <div className={style.addToCartModal}>
        <div className={style.modalHeader}>
          <div className='flex-row' style={{ fontSize: "30px", fontWeight: "500" }}>
            <span>
              Share link
            </span>
            <ArtShareIcon size={30} />
          </div>
        </div>
        <div className={style.modalBody}>
          <div className={style.modalBodyText}>
            <p>
              Copy the link and share it with friends!
              <br />
              It will be <u>valid a week </u> from the latest change
            </p>
          </div>
          <Input
            style={{
              width: '100%',
              height: '40px',
              borderRadius: '5px',
              border: '1px solid #ccc',
              textAlign: 'center',
            }}
            value={sharableLink}
          />
        </div>
      </div>
    </Modal>
  )
}
