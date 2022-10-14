import { useState, FC } from 'react'


// Local imports
import { EDITOR_MODES } from '@constants/projectConstants'

// Styles
import styles from '@styles/Editor.module.scss'
import { useDispatch, useSelector } from 'react-redux'
import { EditorMenuGenerator } from './editor_menu_components/editor_menu_generator'
import {
  ADMIN_onShowInspirationModal,
  API_Editor_CurrentEditorState_To_Database,
  API_Editor_CreateFinalInspiration,
} from '@redux/api_endpoints/editor.api.endpoint'
import {
  CanvasUnits,
  ChosenEditorType,
  EditorMode,
  GenericPropsFunctionType,
  ModalHooksType,
} from '@/types/componentTypes'
import Router, { useRouter } from 'next/router'
import useCanvasUniformSize from '@hooks/useCanvasUniformSize'
import {
  ArtAdjustIcon,
  ArtAngleRightIcon,
  ArtBackIcon,
  ArtBagAddIcon,
  ArtBagIcon,
  ArtBorderIcon,
  ArtCatIcon,
  ArtMagicIcon,
  ArtPaintBrushIcon,
  ArtQuestionIcon,
  ArtSaveIcon,
  ArtShareIcon,
  ArtTextIcon,
} from '@components/artsifai_design/artsifai_icons'
import { Modal } from 'antd'
import { Button } from '@components/artsifai_design/buttons'
import { ADMIN_PATHS } from '@constants/admin'
import { Spinner } from 'react-bootstrap'
import axios_retry from '@functions/axios'
import { ADMIN_BACKEND_PATH, BACKEND_PATH, ROUTER_PATH } from '@constants/routes'
import { RootReducerType } from '@redux/reducers/RootReducer'
import { EditText } from 'react-edit-text'
import { PriceType, DB_ProjectStateType, LocalizationReducerType, CartStateType, RESPONSE_TYPE_PROJECT_ADDED } from '_backend/functions/src/constants/types'
import { setRedux_CartState } from '@redux/reducers/cart.slice'
import { toaster } from '@functions/functions'
import { API_Cart_AddCurrentProjectToCart } from '@redux/api_endpoints/cart.api.endpoint'
import { ACTIONS_EDITOR } from '@redux/actions'
import { onShowAddToCartModal } from '@redux/helper_functions/editor.helper'

const PropertiesComponent: FC<{}> = () => {
  const defaultOpen: number = 0

  const editorFirebaseState: any = useSelector(
    (state: any) => state.editor.editorState.FIREBASE_STATE
  )
  const items = EditorMenuGenerator(
    editorFirebaseState
  )

  const show = true;
  return (
    <>
      <AdaptivePropertiesComponent
        defaultOpen={defaultOpen}
        items={items}
        show={show}
      />
    </>
  )
}

const ListHeader: FC<{}> = () => {
  const currentProjectState = useSelector((state: RootReducerType) => state.editor.editorState.ACTIVE_EDITOR_STATE)

  const projectID: string | undefined = currentProjectState?.projectID || currentProjectState?.inspirationID

  const dispatch = useDispatch()

  const showEmailSignupModal = (thumbnailURL: string, newProjectID: string) =>
    dispatch({
      type: ACTIONS_EDITOR.SHOW_EMAIL_MODAL,
      payload: {
        show: true,
        thumbnailURL: thumbnailURL,
        projectID: newProjectID
      }
    })




  const onHandleSave = async () => {
    // Check the EDITOR_MODE if no image has been dropped, clone the existing inspiration
    try {
      const response: RESPONSE_TYPE_PROJECT_ADDED | undefined =
        await API_Cart_AddCurrentProjectToCart({
          currentProjectID: projectID || "",
          currentProjectObject: currentProjectState || {},

        })
      const newCartState = response?.cartState
      const thumbnailURL = response?.thumbnailURL
      const newProjectID = response?.newProjectURL
      if (!newCartState || !newProjectID || !thumbnailURL) {
        return toaster.error("Something went wrong while saving project")
      }
      setRedux_CartState(newCartState)
      showEmailSignupModal(thumbnailURL, newProjectID)
    }
    catch (e: any) {
      return toaster.error("Something went wrong while saving project")
    }
  }
  const onHandleShare = async () => {
    // Check the EDITOR_MODE if no image has been dropped, clone the existing inspiration
    API_Editor_CurrentEditorState_To_Database(projectID, currentProjectState, false).then(() => {
      dispatch({ type: ACTIONS_EDITOR.SHOW_SHARE_MODAL, payload: true })
    })
  }
  return (
    <div className={`${styles.listHeaderContainer} `}>
      <div style={{
        display: 'flex',
        justifyContent: "flex-end",
      }}>
        <div className={`${styles.headerTabs} `}
          style={{
            paddingLeft: "15px",
            paddingRight: "15px",
            width: "100%",
            fontSize: "20px",
            marginRight: "15px",
            color: "grey",
            display: "flex",
            justifyContent: "center",
          }}
          onClick={onHandleShare}>
          Share
          &nbsp;
          <ArtShareIcon size={25} />
        </div>
        <div className={`${styles.headerTabs} `}
          style={{
            paddingLeft: "15px",
            paddingRight: "15px",
            width: "100%",
            fontSize: "20px",
            marginRight: "15px",
            color: "grey",
            display: "flex",
            justifyContent: "center",
          }}
          onClick={onHandleSave}>
          Save
          &nbsp;
          <ArtSaveIcon size={30} />
        </div>
      </div>

    </div >
  )
}

const AdaptivePropertiesComponent: React.FC<{
  defaultOpen: number
  items: Array<any>
  show: boolean
}> = ({ defaultOpen, items, show }) => {
  if (!items) return <></>
  const [current, setCurrent] = useState<number>(defaultOpen)
  const isDesktop = useSelector(
    (state: any) => state.editor.pageState.isDesktop
  )

  const editorState = useSelector((state: any) => state.editor.editorState)

  const { canvasWidth, canvasHeight, canvasPhysicalHeight, canvasPhysicalWidth }: CanvasUnits = useCanvasUniformSize(editorState)

  console.log(canvasWidth, canvasHeight, canvasPhysicalHeight, canvasPhysicalWidth)

  return (
    <div
      className={`${isDesktop ? styles.propertiesContainer : styles.mobilePropertiesContainer} ${show && styles.active}`}
      style={{
        height: canvasHeight,
      }}
    >
      <div className={styles.listContainer}>
        <div className={`${styles.tabContainer}`}
          style={{
            justifyContent: "space-between"
          }}
        >
          {
            items.length === 1 &&
            <></>
          }
          {
            items.length > 1 &&
            items.map((item, index) => (
              <div
                key={index}
                className={`${styles.tab} ${index === current && styles.tabActive}`}
                onClick={() => setCurrent(index)}
              >
                {!item.icon && item.title}
                {item.icon && getIcon(item.icon, { size: index === current ? 24 : 18 })}
                <span
                  className={`${styles.tabLine} ${index === current && styles.active
                    }`}
                  style={{
                    marginTop: "5px"
                  }}
                />
              </div>
            ))}
        </div>
        {
          items[current]?.order !== 0 &&
          <span style={{
            fontWeight: "bold",
            fontSize: "15px",
          }}>
            {
              items.length > 1 &&
              items[current]?.title}
          </span>}
        <div className={`${styles.tabContent} ${styles.listSubItemContainer}`}>
          <div className={`${isDesktop ? styles.listContainer : styles.tabContentItem}`}>
            {items[current]?.children}
          </div>
        </div>

        <ListHeader />
        <ListFooter />
      </div>
    </div>
  )
}

const ListFooter: React.FC<{}> = ({ }) => {
  const dispatch = useDispatch()
  const mode = useSelector((state: any) => state.editor.pageState.mode)
  const showEmailSignupModal = () =>
    dispatch({
      type: ACTIONS_EDITOR.SHOW_EMAIL_MODAL,
      payload: true,
    })
  const canvasProperties = useSelector(
    (state: any) => state.editor.editorState.canvasState.canvasProperties
  )
  const modalHooks: ModalHooksType = useSelector(
    (state: any) => state.editor.editorState.hooks.modalHooks
  )
  const router = useRouter()
  const onShowInspirationPreviewModal: GenericPropsFunctionType = async () => {
    await ADMIN_onShowInspirationModal(canvasProperties.canvasAspectRatio, router.asPath.includes("inspiration_creator") ? false : true)
  }
  const currentProjectState = useSelector((state: RootReducerType) => state.editor.editorState.ACTIVE_EDITOR_STATE)
  const projectID: string | undefined = currentProjectState?.projectID || currentProjectState?.inspirationID

  const onHandleSaveToCart = async () => {

    // Check the EDITOR_MODE if no image has been dropped, clone the existing inspiration
    try {
      const response: RESPONSE_TYPE_PROJECT_ADDED | undefined =
        await API_Cart_AddCurrentProjectToCart({
          currentProjectID: projectID || "",
          currentProjectObject: currentProjectState || {},

        })
      const newCartState = response?.cartState
      const thumbnailURL = response?.thumbnailURL
      const newProjectID = response?.newProjectURL
      if (!newCartState || !newProjectID || !thumbnailURL) {
        return toaster.error("Something went wrong while saving project")
      }
      if (!newCartState) {
        return toaster.error("Something went wrong while saving project")
      }
      setRedux_CartState(newCartState)
      onShowAddToCartModal()
    }
    catch (e: any) {
      return toaster.error("Something went wrong while saving project")
    }

  }

  const thumbnailURL = useSelector(
    (state: any) => state.editor.editorState.FIREBASE_STATE.thumbnail
  )

  const onSave = () => {
    dispatch({
      type: ACTIONS_EDITOR.SET_PROJECT_SAVED,
      payload: { saved: true },
    })
    modalHooks.onHideModal()
    API_Editor_CreateFinalInspiration()
    router.push(ADMIN_PATHS.ALL_INSPIRATIONS)
  }
  const onSaveAndClose = () => {
    dispatch({
      type: ACTIONS_EDITOR.SET_PROJECT_SAVED,
      payload: { saved: true },
    })
    modalHooks.onHideModal()
    API_Editor_CreateFinalInspiration()
    router.push(ADMIN_PATHS.ALL_INSPIRATIONS)
  }

  const onSaveAndClone = async () => {
    dispatch({
      type: ACTIONS_EDITOR.SET_PROJECT_SAVED,
      payload: { saved: true },
    })
    API_Editor_CreateFinalInspiration()
    let formData: FormData | undefined = new FormData()
    formData.append("fromFinalInspiration", "true")
    const new_inspiration: {
      data: {
        clonedProjectID: {
          clonedProjectID: string
        }
      }
    } = await axios_retry.post(ADMIN_BACKEND_PATH.CLONE_PROJECT_FROM_ID + "/" + projectID, formData)
    if (new_inspiration.data) {
      router.push(ROUTER_PATH.CREATE_INSPIRATION + "/inspiration_creator?projectID=" + new_inspiration.data.clonedProjectID.clonedProjectID)
    }
  }


  const propertiesCallbacks = {
    seeInspirationPreview:
      mode === EDITOR_MODES.INSPIRATION_CREATOR
        ? onShowInspirationPreviewModal
        : undefined,
    createInspiration:
      mode === EDITOR_MODES.INSPIRATION_CREATOR
        ? API_Editor_CreateFinalInspiration
        : undefined,
  }
  const firebaseState: DB_ProjectStateType = useSelector((state: any) => state.editor.editorState.FIREBASE_STATE)
  const originalImage = firebaseState.style?.options.none?.value

  const [showInspirationModal, setShowInspirationModal] = useState<boolean>(false);

  return (
    <>
      {mode !== EDITOR_MODES.INSPIRATION_CREATOR && (
        <AddToCartButton
          addToCart={onHandleSaveToCart}
        />
      )}
      {
        // Only show the print button if the user is logged in
        mode === EDITOR_MODES.INSPIRATION_CREATOR && (
          <CreateInspirationButton
            seePreview={() => {
              const isFinal = !Router.asPath.includes("inspiration_creator")
              console.log("includes inspiration creator: ", Router.asPath.includes("inspiration_creator"), "is Final: ", isFinal)
              API_Editor_CurrentEditorState_To_Database(projectID, firebaseState, isFinal).then(() => {
                propertiesCallbacks.seeInspirationPreview!();
                setShowInspirationModal(true)
              })
            }}
          />
        )
      }
      <Modal visible={showInspirationModal} title={
        "Create Inspiration"
      }
        onCancel={
          () => setShowInspirationModal(false)
        }
        footer={<span className='flex-row justify-end'>
          <Button type="primary" onClick={onSave}>
            Save and exit
          </Button>
          <Button type="primary" onClick={onSaveAndClose}>
            Save and continue
          </Button>
          <Button type="primary" onClick={onSaveAndClone}>
            Save and clone
          </Button>
        </span>}
      >
        <div className='flex-col'>
          <div
            style={{
              display: 'flex',
              height: '500px',
              width: '100%',
              alignContent: 'center',
            }}
          >
            <div
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignContent: 'center',
              }}
            >
              {originalImage && (
                <img
                  src={originalImage}
                  style={{ height: '100%', width: '100%', objectFit: 'contain' }}
                />
              )}
            </div>
            <div
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignContent: 'center',
              }}
            >
              {thumbnailURL !== '' &&
                thumbnailURL !== undefined &&
                thumbnailURL !== null ? (
                <img
                  src={thumbnailURL}
                  style={{ height: '100%', width: '100%', objectFit: 'contain' }}
                />
              ) : (
                originalImage && (
                  <div
                    style={{
                      height: '100%',
                      width: '100%',
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    <div
                      style={{
                        height: '100%',
                        width: '100%',
                        position: 'relative',
                        display: 'grid',
                        placeItems: 'center',
                      }}
                    >
                      <img
                        src={originalImage}
                        style={{
                          height: '100%',
                          width: '100%',
                          objectFit: 'contain',
                          position: 'absolute',
                          top: '0',
                          left: '0',
                        }}
                      />
                      <div
                        style={{
                          height: '100%',
                          width: '100%',
                          backgroundColor: 'rgba(0,0,0,0.7)',
                          position: 'absolute',
                          top: '0',
                          left: '0',
                          display: 'grid',
                          placeItems: 'center',
                        }}
                      >
                        <Spinner animation="border" variant="primary" />
                      </div>
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
          <span>Inspiration Name:</span>
          <EditText value={firebaseState.inspirationName || "No inspiration name set"} onChange={(e: any) => dispatch({ type: ACTIONS_EDITOR.SET_ACTIVE_EDITOR_STATE, payload: { inspirationName: e.target.value } })} style={{ border: "1px solid black" }} />
        </div>
      </Modal>
    </>
  )
}

const CreateInspirationButton: FC<{
  seePreview: any
}> = ({ seePreview }) => {
  const firebaseState: DB_ProjectStateType | null = useSelector((state: RootReducerType) => state.editor.editorState.ACTIVE_EDITOR_STATE)
  const localization: LocalizationReducerType = useSelector((state: RootReducerType) => state.localization)
  return (
    <>
      <div
        className={styles.listFooter}
        onClick={seePreview}
        style={{ backgroundColor: 'blue' }}
      >
        Price: {firebaseState?.price && firebaseState.price[localization.currency]} {localization.currency}
        &nbsp;
        See preview
      </div>
    </>
  )
}

const AddToCartButton: FC<{
  addToCart: any
}> = ({ addToCart }) => {
  const isDesktop = useSelector((state: any) => state.editor.pageState.isDesktop)
  const price: PriceType | undefined = useSelector((state: RootReducerType) => state.editor.editorState.ACTIVE_EDITOR_STATE?.price)
  const localization: LocalizationReducerType = useSelector((state: RootReducerType) => state.localization)
  return (
    <div
      style={{
        display: "flex",
        width: "100%",
        padding: isDesktop ? "0px" : "10px",
      }}
    >
      {/* <a href="#" onClick={() => {
        saveForLaterCallback();
      }}>
        {' '}
        Save for later{' '}
      </a> */}
      <div className={styles.listFooter} onClick={addToCart}
        style={{
          boxSizing: "border-box",
        }}
      >
        <div className={styles.addToCart}>
          <AddToCartIcon />
          {price && price[localization.currency]} {price && localization.currency}
          &nbsp;
          Save to cart
        </div>
      </div>
    </div>
  )
}

export const AddToCartIcon: FC<{ size?: number }> = ({ size }) => {
  return (
    <div style={{
      position: "relative",
      height: "30px",
      width: "30px",
    }}>
      <ArtBagIcon size={size || 30} style={{
        position: "absolute",
        top: "0",
        left: "0",
      }} />
      {/* <FiPlus size={20}
        style={{
          position: "absolute",
          top: "9px",
          left: "5px",
        }}
      /> */}
    </div>
  )
}

export const ListBody: React.FC<{ items: Array<any>; callbackClick?: Function, currentRow?: number }> = ({
  items,
  callbackClick,
  currentRow
}) => {
  const chosenEditor = useSelector((state: any) => state.editor.editorState.chosenEditor.type)
  const chosenIndex = typeof (currentRow) === "number" ? currentRow : useSelector((state: any) => state.editor.editorState.chosenEditor.currentRow[chosenEditor])
  const dispatch = useDispatch()

  let handleClick = callbackClick ? callbackClick : (index: number) => {
    dispatch({
      type: ACTIONS_EDITOR.SET_EDITOR_INDEX,
      payload: {
        type: chosenEditor,
        index: index,
      },
    })
  }

  return (
    <div className={styles.listBody}>
      {items.map((listItem, index) => {
        return (
          <ListItem
            title={listItem.title}
            icon={listItem.icon}
            data-type={(listItem.name = 'colors' ? 'colors' : '')}
            key={index}
            isOpen={index === chosenIndex}
            openCallback={() => handleClick(index)}
          >
            {listItem.children}
          </ListItem>
        )
      })}
    </div>
  )
}

const ListItem: React.FC<{
  title: string
  icon: string
  isOpen: boolean
  openCallback: () => void
  children: any
}> = ({ title, icon, isOpen, openCallback, children }) => {
  return (
    <div className={`${styles.listItem}`} onClick={!isOpen ? openCallback : () => { }}>
      <span className={styles.listItemTitle}>
        <span
          className={`${styles.listItemContent}  ${isOpen && styles.active} `}
        >
          <ArtAngleRightIcon size={13} className={isOpen ? styles.rotate90 : ''} />
          <span style={{
            fontWeight: "600",
            fontFamily: "AlbertSans"
          }}>
            {icon && getIcon(icon, { size: 15 })} {title}
          </span>
        </span>
        <div className={styles.listSubItemContainer}>
          {isOpen && <span className={styles.listSubItem}> {children}</span>}
        </div>
      </span>
    </div>
  )
}

const getIcon = (name: string, properties: any) => {
  switch (name) {
    case 'FaAdjust':
      return <ArtAdjustIcon {...properties} />
    case 'FaPaintBrush':
      return <ArtPaintBrushIcon {...properties} />
    case 'FaBorderAll':
      return <ArtBorderIcon {...properties} />
    case 'BsBack':
      return <ArtBackIcon {...properties} />
    case 'FaCat':
      return <ArtCatIcon {...properties} />
    case 'MdTextFields':
      return <ArtTextIcon {...properties} />
    case 'MdPhotoSizeSelectLarge':
      return <ArtBagAddIcon {...properties} size={30} />
    case 'FaMagic':
      return <ArtMagicIcon {...properties} />
    default:
      return <ArtQuestionIcon {...properties} />
  }
}

export default PropertiesComponent
