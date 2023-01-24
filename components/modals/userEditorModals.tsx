import { FC, useState, useEffect } from 'react'
import { EditorStateType } from '@/types/componentTypes'
import style from '@styles/Editor.module.scss'
import { Input, Modal } from 'antd'
import styles from '@styles/ArtsifaiDesign.module.scss'
import stylesEditor from '@styles/Editor.module.scss'
import { TextLoop } from 'react-text-loop-next'
import { Button } from 'components/artsifai_design'
import {
  ArtBagCheck,
  ArtBagIcon,
  ArtBellIcon,
  ArtBellRingingIcon,
  ArtClipboardCheckIcon,
  ArtClipboardIcon,
  ArtGrid,
  ArtSaveIcon,
  ArtShareIcon,
} from 'components/artsifai_design/artsifai_icons'
import { SubmitHandler, useForm } from 'react-hook-form'
import { RootReducerType } from '@redux/reducers/RootReducer'
import { BACKEND_PATH } from '@constants/routes'
import { useRouter } from 'next/router'
import { ACTIONS_EDITOR } from '@redux/actions'
import { useAppDispatch, useAppSelector } from '@redux/store'
import { CanvasRenderComponent } from 'components/editor_page/editor_component/editor_component'
import Div from 'components/layout'
import { toaster } from '@functions/functions'
import axios from 'axios'
import { setRedux_CartState } from '@redux/reducers/cart.slice'
import { FormattedMessage } from 'react-intl'
import { DB_ProjectStateType } from '_backend/functions/src/constants/DB_TYPES'
import { ViberShareButton, FacebookShareButton, WhatsappShareButton, ViberIcon, WhatsappIcon, FacebookIcon } from 'react-share'

export const AddToCartModal: FC<{
  showAddToCartModal: boolean
  thumbnailURL?: string
  projectID?: string
}> = ({ showAddToCartModal, thumbnailURL, projectID }) => {

  const dispatch = useAppDispatch()
  const activeProjectSettings = useAppSelector(state => state.editor.editorState.ACTIVE_EDITOR_STATE)

  const [thumbnailLoaded, setThumbnailLoaded] = useState<boolean>(false)

  const onGoToCheckout = () => {
    setThumbnailLoaded(true)
    router.push("/checkout")
    setTimeout(() => {
      dispatch({
        type: ACTIONS_EDITOR.SHOW_ADD_TO_CART_MODAL,
        payload: {
          show: false
        },
      })
      setThumbnailLoaded(false)
    }, 1000)
  }
  const router = useRouter()

  return (
    <Modal
      open={showAddToCartModal}
      closable={false}
      centered
      onCancel={() => {
        dispatch({
          type: ACTIONS_EDITOR.SHOW_ADD_TO_CART_MODAL,
          payload: {
            show: false
          },
        })
      }}
      footer={
        <div className={style.addToCartModalFooter}>
          <Button
            type="secondary"
            style={{ width: "100%" }}
            disabled={!!thumbnailURL}
            onClick={() => {
              dispatch({
                type: ACTIONS_EDITOR.SHOW_ADD_TO_CART_MODAL,
                payload: {
                  showModal: false
                },
              })
              onGoToCheckout()
            }}
          >
            {thumbnailLoaded ? <ArtBagCheck /> : <ArtBagIcon />}
            &nbsp;
            <FormattedMessage
              defaultMessage="Go to checkout"
              description="Added to cart modal bottom"
            />
          </Button>
          <Button
            type="primary"
            style={{ width: "100%" }}
            onClick={() => {
              dispatch({
                type: ACTIONS_EDITOR.SHOW_ADD_TO_CART_MODAL,
                payload: {
                  showModal: false
                },
              })
              router.push("/gallery")
            }}
          >
            <ArtGrid />
            &nbsp;
            <FormattedMessage
              defaultMessage="Continue shopping"
              description="Added to cart modal bottom"
            />
          </Button>


        </div>
      }
    >
      <div className={style.addToCartModal}>
        <div className={style.modalHeader}>
          <h4>Added to cart!</h4>
        </div>
        <div className={style.modalBody}>
          <div className={style.modalBodyImage}>
            <Div
              className={`${style.modalBodyImageContainer}`}
              style={{
                height: '50vh',
                width: '100%',
                display: thumbnailURL ? 'grid' : 'inherit',
                placeItems: thumbnailURL ? 'center' : 'inherit',
                // border: "12px solid linear-gradient(180deg, rgba(2,0,36,1) 0%, rgba(70,0,0,1) 67%, rgba(0,0,0,1) 67%, rgba(128,0,0,1) 100%);",
              }}
            >
              {
                !!activeProjectSettings &&
                <div style={{ boxShadow: "0 5px 10px 4px rgb(0,0,0,0.2)" }}>
                  <CanvasRenderComponent maxCanvasSize={400} editorPrintSettings={activeProjectSettings} />
                </div>
              }
              {!activeProjectSettings && (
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
  const dispatch = useAppDispatch()
  const [copyButtonPressed, setCopyButtonPressed] = useState<boolean>(false)
  const editorState: EditorStateType = useAppSelector((state: RootReducerType) => state.editor.editorState)
  const activeProjectState: DB_ProjectStateType | null = useAppSelector((state: RootReducerType) => state.editor.editorState.ACTIVE_EDITOR_STATE)
  const activeProjectID: string | null | undefined = activeProjectState?.projectID
  const cartID = useAppSelector(state => state.cart.cartID)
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
    toaster.error("Could not save project")
    setLoading(false)
    setTimeout(() => {
      dispatch({ type: ACTIONS_EDITOR.SHOW_EMAIL_MODAL, payload: false })
    }, 1000)
  }
  const onSubmitEmail: SubmitHandler<FormValues> = (data) => {
    setLoading(true)
    const formData = new FormData()
    if (activeProjectID) {
      // Already a user project, just save
      formData.append("projectID", activeProjectID)

    }
    if (cartID) {
      formData.append("cartID", cartID)
    }

    // Still an inspiration (user did not drop an image)
    // Clone the inspiration into a project and update the settings
    formData.append("authorEmail", data.email)
    formData.append("editorSettings", JSON.stringify(editorState.ACTIVE_EDITOR_STATE))
    axios.post(BACKEND_PATH.SET_EMAIL_REMINDER, formData).then((res: any) => {
      setRedux_CartState(res.data)
      onSaveSuccess();
    }).catch((error: any) => {
      onSaveFail(error)

    })

  }

  return (
    <Modal
      open={showEmailReminderModal}
      closable={false}
      onCancel={() => {
        dispatch({ type: ACTIONS_EDITOR.SHOW_EMAIL_MODAL, payload: false })
      }}
      footer={
        <div className={"flex flex-row justify-center"}>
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
            <FormattedMessage
              defaultMessage={'Cancel'}
              description={'Cancel'}
            />
          </Button>
          <button
            type="submit"
            form="hook-form"
            className={`${styles.submitButton}`}
          >
            {copyButtonPressed ? <FormattedMessage
              defaultMessage={"Reminder set"}
              description={"reminder set"} /> : <FormattedMessage
              defaultMessage={"Set reminder"}
              description={"set reminder"} />}
            &nbsp;
            {copyButtonPressed ? (
              <ArtBellRingingIcon size={25}/>
            ) : (
              isLoading ?
                <div style={{ transform: 'rotate(90deg)' }}>
                  <img
                    src="/loading.svg"
                    style={{ height: '20px', width: '20px', color:"black" }}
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
          <h4 className='w-full flex justify-center'>
            <FormattedMessage
              defaultMessage={'Save for later'}
              description={'Save for later'}
            />
            &nbsp; <ArtSaveIcon size={30} />
          </h4>
        </div>
        <div className={style.modalBody}>
          {
            !!activeProjectState &&
            <div style={{ boxShadow: "0 5px 10px 4px rgb(0,0,0,0.2)" }}>
              <CanvasRenderComponent maxCanvasSize={400} editorPrintSettings={activeProjectState} />
            </div>
          }
          <div className={style.modalBodyText}>
            <br />
            <p><FormattedMessage
              defaultMessage={'Write your email and set reminder to come back later!'}
              description={'Write your email and set reminder to come back later!'}
            />
            </p>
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
              placeholder='example@artsifai.com'
              {...register('email', { required: true })}
            />
            {errors.email && (
              <span className={'error'}>
                <FormattedMessage
                  defaultMessage={'Please enter a valid email'}
                  description={'Please enter a valid email'}
                />
              </span>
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
  const dispatch = useAppDispatch()
  const editorState: EditorStateType = useAppSelector(
    state => state.editor.editorState
  )
  const projectID = useAppSelector(state => state.editor.pageState.projectID)
  const sharableLink = 'https://www.artsifai.com/edit/projectID=' + projectID

  const [copyButtonPressed, setCopyButtonPressed] = useState<boolean>(false)

  const handleOnCopyPressed = () => {
    navigator.clipboard.writeText(sharableLink)
    setCopyButtonPressed(true)
    setTimeout(() => {
      dispatch({ type: ACTIONS_EDITOR.SHOW_SHARE_MODAL, payload: false })
      setCopyButtonPressed(false)
    }, 1000)
  }

  return (
    <Modal
      open={showShareModal}
      closable={false}
      onCancel={() => {
        dispatch({ type: ACTIONS_EDITOR.SHOW_SHARE_MODAL, payload: false })
      }}
      footer={
        <div className="flex flex-row justify-center w-full">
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
            {copyButtonPressed ?
              <FormattedMessage
                defaultMessage={'Copied'}
                description={'Copied'}
              />
              :
              <FormattedMessage
                defaultMessage={'Copy link'}
                description={'Copy link'}
              />
            }
            &nbsp;
            {copyButtonPressed ? (
              <ArtClipboardCheckIcon size={25} />
            ) : (
              <ArtClipboardIcon size={25} />
            )}
          </Button>
        </div>
      }
    >
      <div className={style.addToCartModal}>
        <div className={style.modalHeader}>
          <div className='flex flex-row w-full justify-center items-center' style={{ fontSize: "30px", fontWeight: "500" }}>
            <span>
              <FormattedMessage
                defaultMessage={'Share Project'}
                description={'Share Project'}
              />
              &nbsp;
            </span>
            <ArtShareIcon size={30} />
          </div>
        </div>
        <div className={style.modalBody}>
          <div className={style.modalBodyText}>
            <p>
              <FormattedMessage
                defaultMessage={'Copy the link and share it with friends!'}
                description={'Share this link with friends'} />
              <br />
              <FormattedMessage
                defaultMessage={'It will be '}
                description={'It will be '} />
              &nbsp;
              <u>
                <FormattedMessage
                  defaultMessage={'valid for a week'}
                  description={'valid for a week'} />
              </u>
              &nbsp;
              <FormattedMessage
                defaultMessage={'from the latest change'}
                description={'from the latest change'} />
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
        <div className='w-full flex flex-row justify-center gap-3 my-3'>
          <ViberShareButton url={sharableLink}>
            <ViberIcon size={32} round={true} />
          </ViberShareButton>
          <WhatsappShareButton url={sharableLink} >
            <WhatsappIcon size={32} round={true} />
          </WhatsappShareButton>
          <FacebookShareButton url={sharableLink} >
            <FacebookIcon size={32} round={true} />
          </FacebookShareButton>
        </div>
      </div>
    </Modal>
  )
}
