import { useState, FC, useEffect } from 'react'
import Cropper from 'react-cropper'
import 'cropperjs/dist/cropper.css'

// Local imports
import { EDITOR_MODES } from '@constants/projectConstants'

// Styles
import styles from '@styles/Editor.module.scss'
import { EditorMenuGenerator } from './editor_menu_components/editor_menu_generator'
import {
  API_Editor_GetInspirationThumbnail_FromID,
  API_Editor_SaveCurrentEditorState_To_Database,
  API_Editor_CreateFinalInspiration_FromID,
  API_Editor_CloneFinalInspiration,
  API_Editor_GetInspirationProjectFromID,
  API_Editor_ShareProject,
} from '@redux/api_endpoints/editor.api.endpoint'
import { CanvasUnits, GenericPropsFunctionType } from '@/types/componentTypes'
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
} from 'components/artsifai_design/artsifai_icons'
import { Modal } from 'antd'
import { Button } from 'components/artsifai_design/buttons'
import { Spinner } from 'react-bootstrap'
import { ROUTER_PATH } from '@constants/routes'
import { RootReducerType } from '@redux/reducers/RootReducer'
import { EditText } from 'react-edit-text'
import {
  PriceType,
  LocalizationReducerType,
  CartReduxStateType,
} from '_backend/functions/src/constants/types'
import { setRedux_CartState } from '@redux/reducers/cart.slice'
import { toaster } from '@functions/functions'
import {
  API_Cart_AddCurrentProjectToCart,
  API_Cart_GetCartItems,
} from '@redux/api_endpoints/cart.api.endpoint'
import { ACTIONS_EDITOR } from '@redux/actions'
import {
  addInspirationProject_ToLocalArray,
  onGetOriginalImageFromURL,
  onShowAddToCartModal,
} from '@redux/helper_functions/editor.helper'
import { useAppSelector, useAppDispatch } from '@redux/store'
import { DB_ProjectStateType } from '_backend/functions/src/constants/DB_TYPES'
import { FormattedMessage } from 'react-intl'
import { FileUploader } from 'react-drag-drop-files'
import axios_ from '@functions/axios'
import { ADMIN_BACKEND_PATHS } from '../../../constants/routes'
import { AiOutlineCheckCircle } from 'react-icons/ai'

const PropertiesComponent: FC<{}> = () => {
  const defaultOpen: number = 0

  const editorFirebaseState = useAppSelector(
    (state) => state.editor.editorState.ACTIVE_EDITOR_STATE
  )
  const items = EditorMenuGenerator(editorFirebaseState)

  const [isAdmin, setIsAdmin] = useState<boolean>(false)
  useEffect(() => {
    if (editorFirebaseState?.projectID) {
      if (isAdmin !== false) {
        setIsAdmin(false)
      }
    } else {
      if (isAdmin !== true) {
        setIsAdmin(true)
      }
    }
  }, [editorFirebaseState])

  const show = true
  return (
    <>
      <AdaptivePropertiesComponent
        defaultOpen={defaultOpen}
        items={items}
        show={show}
        isAdmin={isAdmin}
      />
    </>
  )
}

const ListHeader: FC<{}> = () => {
  const activeEditorState = useAppSelector(
    (state) => state.editor.editorState.ACTIVE_EDITOR_STATE
  )

  const dispatch = useAppDispatch()

  const showEmailSignupModal = () =>
    dispatch({
      type: ACTIONS_EDITOR.SHOW_EMAIL_MODAL,
      payload: true,
    })

  const onHandleSaveClicked = async () => {
    // Check the EDITOR_MODE if no image has been dropped, clone the existing inspiration
    if (!activeEditorState?.email) {
      showEmailSignupModal()
    }
  }
  const onHandleShare = async () => {
    // Check the EDITOR_MODE if no image has been dropped, clone the existing inspiration
    const projectID = await API_Editor_ShareProject()
    if (projectID) {
      dispatch({
        type: ACTIONS_EDITOR.SHOW_SHARE_MODAL,
        payload: { show: true, projectID: projectID },
      })
      return
    }
    toaster.error('Could not share project')
    return
  }
  return (
    <div className={`${styles.listHeaderContainer} `}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
        }}
      >
        <div
          className={`${styles.headerTabs} `}
          style={{
            paddingLeft: '15px',
            paddingRight: '15px',
            width: '100%',
            fontSize: '20px',
            marginRight: '15px',
            color: 'grey',
            display: 'flex',
            justifyContent: 'center',
          }}
          onClick={onHandleShare}
        >
          <FormattedMessage
            defaultMessage="Share"
            description="Editor Share button text"
          />
          &nbsp;
          <ArtShareIcon size={25} />
        </div>
        <div
          className={`${styles.headerTabs} `}
          style={{
            paddingLeft: '15px',
            paddingRight: '15px',
            width: '100%',
            fontSize: '20px',
            marginRight: '15px',
            color: 'grey',
            display: 'flex',
            justifyContent: 'center',
          }}
          onClick={onHandleSaveClicked}
        >
          {activeEditorState?.email ? (
            <>
              <FormattedMessage
                defaultMessage="Saved"
                description="Editor Saved button text"
              />
              &nbsp;
              <AiOutlineCheckCircle size={25} />
            </>
          ) : (
            <>
              <FormattedMessage
                defaultMessage="Save"
                description="Editor Save button text"
              />
              &nbsp;
              <ArtSaveIcon size={30} />
            </>
          )}
        </div>
      </div>
    </div>
  )
}

const AdaptivePropertiesComponent: React.FC<{
  defaultOpen: number
  items: Array<any>
  show: boolean
  isAdmin: boolean
}> = ({ defaultOpen, items, show, isAdmin }) => {
  const [current, setCurrent] = useState<number>(defaultOpen)
  const isDesktop = useAppSelector((state) => state.editor.pageState.isDesktop)

  const editorState = useAppSelector((state) => state.editor.editorState)
  const pageState = useAppSelector((state) => state.editor.pageState)

  const { canvasHeight }: CanvasUnits = useCanvasUniformSize(null, editorState)

  const onCloneClicked = async () => {
    const url = await API_Editor_CloneFinalInspiration(
      editorState.ACTIVE_EDITOR_STATE?.inspirationID || ''
    )
    if (url) {
      const editorSettings = await API_Editor_GetInspirationProjectFromID(url)
      if (editorSettings) {
        addInspirationProject_ToLocalArray(editorSettings)
        Router.push(ROUTER_PATH.CREATE_INSPIRATION + '/e?projectID=' + url)
      }
    }
  }
  if (!items) return <></>

  if (
    editorState.ACTIVE_EDITOR_STATE?.isFinal &&
    pageState.mode === EDITOR_MODES.INSPIRATION_CREATOR
  ) {
    return (
      <FinalInspirationProperties
        onCloneClicked={() => onCloneClicked()}
        inspirationSettings={editorState.ACTIVE_EDITOR_STATE}
      />
    )
  }

  return (
    <div
      className={`${isDesktop
        ? styles.propertiesContainer
        : styles.mobilePropertiesContainer
        } ${show && styles.active} h-[100%]`}
      style={{
        // height: isDesktop ? canvasHeight : "auto",
        height: canvasHeight,
      }}
    >
      {isDesktop && <div>
        <h4 className={`mt-[-50px] ml-4`}>
          <b>
            {editorState.ACTIVE_EDITOR_STATE?.inspirationName}
          </b>
          &nbsp;
          <FormattedMessage
            defaultMessage="Template"
          />
        </h4>
      </div>}
      <div className={styles.listContainer}>
        {!isDesktop && <div>
          <h4 className='p-2'>
            <b>
              {editorState.ACTIVE_EDITOR_STATE?.inspirationName}
            </b>
            &nbsp;
            <FormattedMessage
              defaultMessage="Template"
            />
          </h4>
        </div>}
        <div
          className={`${styles.tabContainer}`}
          style={{
            justifyContent: 'space-between',
          }}
        >
          {items.length === 1 && <></>}
          {items.length > 1 &&
            items.map((item, index) => {

              return ((item.icon === "MdPhotoSizeSelectLarge" && isAdmin) ||
                (item.icon === "FaAdjust" && isAdmin))
                && <div className="flex flex-col flex-1 h-full w-full items-center"
                  onClick={() => setCurrent(index)}
                >
                  <div
                    className={`flex flex-row h-full w-full items-center ${index === current && styles.tabActive}`} style={{ cursor: "pointer" }} >

                    <div
                      key={index}
                      className={`${styles.tab} ${index === current && styles.tabActive
                        }`}

                    >
                      {!item.icon && item.title}
                      {console.log("item: ", item)}
                      {item.icon &&
                        getIcon(item.icon, { size: index === current ? 24 : 18 })}

                    </div>
                    {
                      (item.icon === "MdPhotoSizeSelectLarge" && isAdmin) &&
                      <div className='h-full w-full flex flex-row items-center text-gray-400'>
                        <span>
                          <FormattedMessage
                            defaultMessage={"Select Poster Size"} />
                        </span>
                      </div>
                    }
                    {
                      (item.icon === "FaAdjust" && isAdmin) &&
                      <div className='h-full w-full flex flex-row items-center text-gray-400'>
                        <span>
                          <FormattedMessage
                            defaultMessage={"Adjustments"} />
                        </span>
                      </div>
                    }

                  </div>
                  <span
                    className={`${styles.tabLine} ${index === current && styles.active
                      }`}
                    style={{
                      marginTop: '5px',
                    }}
                  />
                </div>
            })}
        </div>
        {false && items[current]?.order !== 0 && (
          <span
            style={{
              fontWeight: 'bold',
              fontSize: '15px',
            }}
          >
            {items.length > 1 && items[current]?.title}
          </span>
        )}
        <div className={`${styles.tabContent} ${styles.listSubItemContainer}`}>
          <div
            className={`${isDesktop ? styles.listContainer : styles.tabContentItem
              }`}
          >
            {items[current]?.children}
          </div>
        </div>

        <ListHeader />
        <ListFooter />
      </div>
    </div >
  )
}

const FinalInspirationProperties: FC<{
  onCloneClicked: () => void
  inspirationSettings: DB_ProjectStateType
}> = ({ onCloneClicked, inspirationSettings }) => {
  const [showModal, setShowModal] = useState<boolean>(false)
  return (
    <div
      style={{
        width: '500px',
        maxWidth: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        margin: '20px',
        padding: '20px',
        backgroundColor: 'lightcyan',
      }}
    >
      <h2>{inspirationSettings.inspirationName} </h2>
      <br />
      <span>
        <b>InspirationID:</b>
        <br />
        <span>{inspirationSettings.inspirationID}</span>
      </span>
      <br />
      <span>
        <b>Files in:</b>
        <br />
        <span>{inspirationSettings.origStorageID}</span>
      </span>
      <br />
      <span>
        This is a final inspiration which means it cannot be edited, however you
        can clone it and start a new project
      </span>
      <br />
      <div className="flex justify-center w-full py-2">
        {inspirationSettings.inspirationHoverImage &&
          inspirationSettings.inspirationHoverImage.includes(
            inspirationSettings.inspirationID!
          ) ? (
          <img
            height={200}
            width={200}
            src={inspirationSettings.inspirationHoverImage}
          />
        ) : (
          <b>
            <u>!!! There is no hover thumbnail for this inspiration !!!</u>
          </b>
        )}
      </div>
      <Button onClick={onCloneClicked}>CREATE NEW PROJECT</Button>
      <Button
        type="link"
        onClick={() => {
          setShowModal(true)
        }}
      >
        {inspirationSettings.inspirationHoverImage &&
          inspirationSettings.inspirationHoverImage.includes(
            inspirationSettings.inspirationID!
          )
          ? 'Change hover thumbnail'
          : 'Add hover thumbnail'}
      </Button>
      <NewHoverThumbModalComponent
        inspirationID={inspirationSettings.inspirationID!}
        onCancel={() => {
          setShowModal(false)
        }}
        onSubmit={() => {
          setShowModal(false)
        }}
        show={showModal}
      />
    </div>
  )
}

export function NewHoverThumbModalComponent({
  inspirationID,
  onCancel,
  onSubmit,
  show,
}: {
  inspirationID: string
  onCancel: () => void
  onSubmit: () => void
  show: boolean
}) {
  const [image, setImage] = useState<any>(null)
  const [croppedImage, setCroppedImage] = useState<any>(null)
  const [cropData, setCropData] = useState('#')
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const getCropData = () => {
    if (typeof croppedImage !== 'undefined') {
      setCropData(croppedImage.getCroppedCanvas().toDataURL())
    }
  }

  const onAddClicked = async () => {
    setIsLoading(true)
    const thumbnailImage = await onGetOriginalImageFromURL(cropData)
    const formData = new FormData()
    formData.append('image', thumbnailImage, thumbnailImage.name)
    try {
      await axios_.post(
        ADMIN_BACKEND_PATHS.UPLOAD_INSPIRATION_HOVER_IMAGE +
        '/' +
        inspirationID,
        formData
      )
      toaster.success('Hover image uploaded')
    } catch (e) {
      toaster.error('Something went wrong uploading hover image')
    }
    setIsLoading(false)
    onSubmit()
  }
  return (
    <>
      <Modal
        centered
        open={show}
        title="New hover thumbnail"
        footer={
          <span>
            {!isLoading && (
              <>
                <Button type="link" onClick={onCancel}>
                  Cancel
                </Button>
                {cropData !== '#' && (
                  <Button onClick={onAddClicked}>Add Hover Thumbnail</Button>
                )}
              </>
            )}
          </span>
        }
      >
        {!image ? (
          'Uplad the new hover image for this inspiration'
        ) : (
          <div className="flex flex-col w-full">
            <Cropper
              style={{ height: 400, width: '100%' }}
              zoomTo={0.5}
              aspectRatio={1}
              preview=".img-preview"
              src={image}
              viewMode={1}
              minCropBoxHeight={10}
              minCropBoxWidth={10}
              background={false}
              responsive={true}
              zoomable={true}
              autoCropArea={1}
              checkOrientation={false} // https://github.com/fengyuanchen/cropperjs/issues/671
              onInitialized={(instance) => {
                setCroppedImage(instance)
              }}
              guides={true}
            />
            <div>
              <div className="box" style={{ width: '50%', float: 'right' }}>
                <h4>Preview</h4>
                <div
                  className="img-preview"
                  style={{ width: '100%', float: 'left', height: '300px' }}
                />
              </div>
              <div
                className="box"
                style={{ width: '50%', float: 'right', height: '300px' }}
              >
                <h4>Crop</h4>
                <img
                  style={{ width: '100%', height: 'auto' }}
                  src={cropData}
                  alt="cropped"
                />
              </div>
            </div>
            <br style={{ clear: 'both' }} />
            <button
              style={{
                float: 'right',
                border: '1px solid black',
                marginBottom: '10px',
              }}
              onClick={getCropData}
            >
              Crop Image
            </button>
          </div>
        )}
        <FileUploader
          multiple={false}
          handleChange={(file: any) => {
            setImage(URL.createObjectURL(file))
          }}
          name="file"
          types={['JPEG', 'PNG', 'GIF', 'JPG']}
        />
      </Modal>
    </>
  )
}

const ListFooter: React.FC<{}> = ({ }) => {
  const dispatch = useAppDispatch()
  const mode = useAppSelector((state) => state.editor.pageState.mode)
  const router = useRouter()
  const onShowInspirationPreviewModal: GenericPropsFunctionType = async () => {
    await API_Editor_GetInspirationThumbnail_FromID(
      router.asPath.includes('inspiration_creator') ? false : true
    )
  }
  const cartObject = useAppSelector((state: RootReducerType) => state.cart)
  const activeEditorState = useAppSelector(
    (state: RootReducerType) => state.editor.editorState.ACTIVE_EDITOR_STATE
  )
  const templateSettings = useAppSelector(
    (state: RootReducerType) => state.editor.editorState.EDITOR_TEMPLATE
  )
  const projectID: string | undefined =
    activeEditorState?.projectID || activeEditorState?.inspirationID!

  const onHandleSaveToCart = async () => {
    if (!activeEditorState) return
    dispatch({
      type: ACTIONS_EDITOR.SET_IS_ADD_TO_CART_LOADING,
      payload: true,
    })
    if (
      activeEditorState.projectID &&
      router.asPath.includes('_bg') &&
      !router.query.duplicate &&
      Object.keys(cartObject.items).includes(activeEditorState.projectID)
    ) {
      try {
        await API_Editor_SaveCurrentEditorState_To_Database(
          projectID,
          activeEditorState,
          false
        )
        await API_Cart_GetCartItems()
      } catch (e) {
        return toaster.error(
          <FormattedMessage
            defaultMessage={'Could not save changes'}
            description={'Could not save changes'}
          />
        )
      }
      dispatch({
        type: ACTIONS_EDITOR.SET_IS_ADD_TO_CART_LOADING,
        payload: false,
      })
      toaster.success(
        <FormattedMessage
          defaultMessage={'Cart updated'}
          description={
            'Please add an image to the canvas before saving to cart'
          }
        />
      )
      router.push('/checkout')
      return
    }
    if (
      activeEditorState.projectID &&
      !router.asPath.includes('_bg') &&
      Object.keys(cartObject.items).includes(activeEditorState.projectID)
    ) {
      activeEditorState.inspirationID = templateSettings?.inspirationID || ''
      activeEditorState.inspirationName =
        templateSettings?.inspirationName || ''
      try {
        const newCartState: CartReduxStateType | undefined =
          await API_Cart_AddCurrentProjectToCart({
            currentProjectID: projectID || '',
            currentProjectObject: activeEditorState!,
            duplicate: true,
          })
        if (!newCartState) {
          dispatch({
            type: ACTIONS_EDITOR.SET_IS_ADD_TO_CART_LOADING,
            payload: false,
          })
          throw new Error('Something went wrong while saving project')
        }
        onShowAddToCartModal()
        dispatch({
          type: ACTIONS_EDITOR.SET_IS_ADD_TO_CART_LOADING,
          payload: false,
        })
        return setRedux_CartState(newCartState)
      } catch (e: any) {
        dispatch({
          type: ACTIONS_EDITOR.SET_IS_ADD_TO_CART_LOADING,
          payload: false,
        })
        return toaster.error(
          <FormattedMessage
            defaultMessage={'Something went wrong while saving project'}
            description={'Something went wrong while saving project'}
          />
        )
      }
    }
    // Check the EDITOR_MODE if no image has been dropped, clone the existing inspiration
    try {
      if (projectID.includes('_bg')) {
        activeEditorState.inspirationID = templateSettings?.inspirationID || ''
        activeEditorState.inspirationName =
          templateSettings?.inspirationName || ''
      }
      const newCartState: CartReduxStateType | undefined =
        await API_Cart_AddCurrentProjectToCart({
          currentProjectID: projectID || '',
          currentProjectObject: activeEditorState!,
        })
      if (!newCartState) {
        dispatch({
          type: ACTIONS_EDITOR.SET_IS_ADD_TO_CART_LOADING,
          payload: false,
        })
        throw new Error('Something went wrong while saving project')
      }
      onShowAddToCartModal()
      dispatch({
        type: ACTIONS_EDITOR.SET_IS_ADD_TO_CART_LOADING,
        payload: false,
      })
      return setRedux_CartState(newCartState)
    } catch (e: any) {
      dispatch({
        type: ACTIONS_EDITOR.SET_IS_ADD_TO_CART_LOADING,
        payload: false,
      })
      return toaster.error(
        <FormattedMessage
          defaultMessage={'Something went wrong while saving project'}
          description={'Something went wrong while saving project'}
        />
      )
    }
  }

  const thumbnailURL = useAppSelector(
    (state) => state.editor.editorState.ACTIVE_EDITOR_STATE?.thumbnail
  )

  const [errors, setErrors] = useState<{
    inspirationName: boolean
  }>({
    inspirationName: false,
  })

  var timeoutHandle: any

  const [textValue, setTextValue] = useState<string>(
    activeEditorState?.inspirationName || ''
  )
  const onInspirationNameChange = (e: any) => {
    setTextValue(e.target.value)
    clearTimeout(timeoutHandle)

    timeoutHandle = window.setTimeout(() => {
      dispatch({
        type: ACTIONS_EDITOR.UPDATE_INSPIRATION_NAME,
        payload: textValue,
      })
    }, 2000)
  }
  const onSaveNewFinalInspirationClicked = async () => {
    if (
      !activeEditorState?.inspirationName ||
      activeEditorState.inspirationName === ''
    ) {
      setErrors((p) => ({ ...p, inpirationName: true }))
      toaster.error('No inspiration name set')
      return
    }
    setErrors((p) => ({ ...p, inspirationName: false }))

    const inspirationURL = await API_Editor_CreateFinalInspiration_FromID(
      textValue
    )
    if (inspirationURL) {
      router.push(
        ROUTER_PATH.CREATE_INSPIRATION + '/e?projectID=' + inspirationURL
      )
    }
  }

  const propertiesCallbacks = {
    seeInspirationPreview:
      mode === EDITOR_MODES.INSPIRATION_CREATOR
        ? onShowInspirationPreviewModal
        : undefined,
  }
  const originalImage = activeEditorState?.style?.options.none?.value

  const [showInspirationModal, setShowInspirationModal] =
    useState<boolean>(false)

  return (
    <span className="sticky bottom-0 w-full">
      {mode !== EDITOR_MODES.INSPIRATION_CREATOR && (
        <AddToCartButton addToCart={onHandleSaveToCart} />
      )}
      {
        // Only show the print button if the user is logged in
        mode === EDITOR_MODES.INSPIRATION_CREATOR && (
          <CreateInspirationButton
            seePreview={() => {
              const isFinal = !Router.asPath.includes('inspiration_creator')
              if (!activeEditorState) return
              API_Editor_SaveCurrentEditorState_To_Database(
                projectID,
                activeEditorState,
                isFinal
              ).then(() => {
                propertiesCallbacks.seeInspirationPreview!()
                setShowInspirationModal(true)
              })
            }}
          />
        )
      }
      <Modal
        open={showInspirationModal}
        title={'Create Inspiration'}
        onCancel={() => setShowInspirationModal(false)}
        footer={
          <span className="flex-row justify-end">
            <Button type="primary" onClick={onSaveNewFinalInspirationClicked}>
              Save new Inspiration
            </Button>
          </span>
        }
      >
        <div className="flex-col">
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
                  style={{
                    height: '100%',
                    width: '100%',
                    objectFit: 'contain',
                  }}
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
                  style={{
                    height: '100%',
                    width: '100%',
                    objectFit: 'contain',
                  }}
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
          <EditText
            value={textValue}
            placeholder={'No inspiration name set'}
            onChange={(e: any) => onInspirationNameChange(e)}
            style={{ border: '1px solid black' }}
          />
          {errors.inspirationName && (
            <span className="error-span">Inspiration name is not set</span>
          )}
        </div>
      </Modal>
    </span>
  )
}

const CreateInspirationButton: FC<{
  seePreview: any
}> = ({ seePreview }) => {
  const firebaseState: DB_ProjectStateType | null = useAppSelector(
    (state: RootReducerType) => state.editor.editorState.ACTIVE_EDITOR_STATE
  )
  const localization: LocalizationReducerType = useAppSelector(
    (state: RootReducerType) => state.localization
  )
  return (
    <>
      <div
        className={styles.listFooter}
        onClick={seePreview}
        style={{ backgroundColor: 'blue' }}
      >
        Price:{' '}
        {firebaseState?.price && firebaseState.price[localization.currency]}{' '}
        {localization.currency}
        &nbsp; See preview
      </div>
    </>
  )
}

const AddToCartButton: FC<{
  addToCart: any
}> = ({ addToCart }) => {
  const ACTIVE_EDITOR_STATE: DB_ProjectStateType | null = useAppSelector(
    (state: RootReducerType) => state.editor.editorState.ACTIVE_EDITOR_STATE
  )
  if (!ACTIVE_EDITOR_STATE) return <></>
  const cart = useAppSelector((state: RootReducerType) => state.cart)
  const isDesktop = useAppSelector((state) => state.editor.pageState.isDesktop)
  const price: PriceType | undefined = useAppSelector(
    (state: RootReducerType) =>
      state.editor.editorState.ACTIVE_EDITOR_STATE?.price
  )
  const localization: LocalizationReducerType = useAppSelector(
    (state: RootReducerType) => state.localization
  )
  const isAddToButtonLoading = useAppSelector(
    (state) => state.editor.pageState.isElementLoading.isAddToCartLoading
  )
  const router = useRouter()
  return (
    <div
      style={{
        display: 'flex',
        width: '100%',
        padding: isDesktop ? '0px' : '10px',
      }}
    >
      {/* <a href="#" onClick={() => {
        saveForLaterCallback();
      }}>
        {' '}
        Save for later{' '}
      </a> */}
      <button
        className={`${styles.listFooter} rounded-xl`}
        onClick={addToCart}
        style={{
          boxSizing: 'border-box',
        }}
        disabled={isAddToButtonLoading}
      >
        <div className={`${styles.addToCart} w-full justify-evenly`}>
          <span className="flex">
            {isAddToButtonLoading ? (
              <Spinner animation={'border'} />
            ) : (
              <AddToCartIcon />
            )}
            {router.asPath.includes('_bg') &&
              !router.query.duplicate &&
              ACTIVE_EDITOR_STATE?.projectID &&
              Object.keys(cart.items).includes(ACTIVE_EDITOR_STATE.projectID) ? (
              <FormattedMessage
                defaultMessage="Save changes"
                description="Editor Update user project"
              />
            ) : (
              <FormattedMessage
                defaultMessage="Add to cart"
                description="Editor Save to cart button text"
              />
            )}
          </span>
          &nbsp;
          {price && price[localization.currency]}{' '}
          {price && localization.currency}
        </div>
      </button>
    </div>
  )
}

export const AddToCartIcon: FC<{ size?: number }> = ({ size }) => {
  return (
    <div
      style={{
        position: 'relative',
        height: '30px',
        width: '30px',
      }}
    >
      <ArtBagIcon
        size={size || 30}
        style={{
          position: 'absolute',
          top: '0',
          left: '0',
        }}
        className="animate-pulse"
      />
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

export const ListBody: React.FC<{
  items: Array<any>
  callbackClick?: Function
  currentRow?: number
}> = ({ items, callbackClick, currentRow }) => {
  const chosenEditor = useAppSelector(
    (state) => state.editor.editorState.chosenEditor.type
  )
  const chosenIndex =
    typeof currentRow === 'number'
      ? currentRow
      : useAppSelector(
        (state) =>
          state.editor.editorState.chosenEditor.currentRow[chosenEditor]
      )
  const dispatch = useAppDispatch()

  let handleClick = callbackClick
    ? callbackClick
    : (index: number) => {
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
    <div
      className={`${styles.listItem}`}
      onClick={!isOpen ? openCallback : () => { }}
    >
      <span className={styles.listItemTitle}>
        <span
          className={`${styles.listItemContent}  ${isOpen && styles.active} `}
        >
          <ArtAngleRightIcon
            size={13}
            className={isOpen ? styles.rotate90 : ''}
          />
          <span
            style={{
              fontWeight: '600',
              fontFamily: 'AlbertSans',
            }}
          >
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
