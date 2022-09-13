import { useState, FC, useEffect } from 'react'


// Local imports
import { EDITOR_MODES } from '@constants/projectConstants'

// Styles
import styles from '@styles/Editor.module.scss'
import { useDispatch, useSelector } from 'react-redux'
import { onCreateFinalInspiration } from '@redux/reducers/editor.slice'
import { ACTIONS_EDITOR, ModalHooksType } from '@redux/types'
import { EditorMenuGenerator } from './editor_menu_components/editor_menu_generator'
import {
  onShowInspirationModal,
  onDropdownChange,
  onDropdownSelectionChange,
  onSaveUserStateToFirebase,
  onSelectionBoxClicked,
  onSetLocalFirebaseState,
  onCreateInspirationModal,
  onAddToCart,
  onShowAddToCartModal as showAddToCartModal,
} from '@redux/editor.thunk'
import {
  ChosenEditorType,
  EditorMode,
  GenericPropsFunctionType,
} from '@/types/componentTypes'
import { useRouter } from 'next/router'
import useCanvasUniformSize, { CanvasUnits } from '@hooks/useCanvasUniformSize'
import {
  ArtAdjustIcon,
  ArtAngleRightIcon,
  ArtBackIcon,
  ArtBagIcon,
  ArtBorderIcon,
  ArtCatIcon,
  ArtMagicIcon,
  ArtPaintBrushIcon,
  ArtPhotoSizeSelectIcon,
  ArtQuestionIcon,
  ArtSaveIcon,
  ArtShareIcon,
  ArtTextIcon,
} from '@components/artsifai_design/artsifai_icons'

const PropertiesComponent: FC<{}> = () => {
  const defaultOpen: number = 0
  const session: any = useSelector(
    (state: any) => state.editor.pageState.session
  )
  const chosenEditor: ChosenEditorType = useSelector(
    (state: any) => state.editor.editorState.chosenEditor
  )
  const pageType: EditorMode = useSelector(
    (state: any) => state.editor.pageState.mode
  )
  const editorFirebaseState: any = useSelector(
    (state: any) => state.editor.editorState.FIREBASE_STATE
  )
  const items = EditorMenuGenerator(
    session,
    chosenEditor,
    pageType,
    editorFirebaseState
  )
  const show = useSelector(
    (state: any) => state.editor.editorState.canvasState.imageDropped
  )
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
  const projectID = useSelector((state: any) => state.editor.editorState.projectID)
  const firebaseState = useSelector((state: any) => state.editor.editorState.FIREBASE_STATE)
  const chosenEditor = useSelector(
    (state: any) => state.editor.editorState.chosenEditor.type
  )

  const dispatch = useDispatch()

  const showEmailSignupModal = () =>
    dispatch({
      type: ACTIONS_EDITOR.SHOW_EMAIL_MODAL,
      payload: true,
    })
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
          onClick={() => dispatch({ type: ACTIONS_EDITOR.SHOW_SHARE_MODAL, payload: true })}>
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
          onClick={() => onSaveUserStateToFirebase(projectID, firebaseState).then(() => {
            showEmailSignupModal();
          })}>
          Save
          &nbsp;
          <ArtSaveIcon size={30} />
        </div>
      </div>

    </div>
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
        <span style={{
          fontWeight: "bold",
          fontSize: "15px",
        }}>
          {
            items.length > 1 &&
            items[current]?.title}
        </span>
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
    onShowInspirationModal(canvasProperties.canvasAspectRatio, modalHooks)
  }

  const onShowAddToCartModal: GenericPropsFunctionType = async () => {
    showAddToCartModal()
  }

  const thumbnailURL = useSelector(
    (state: any) => state.editor.editorState.FIREBASE_STATE.thumbnail
  )
  useEffect(() => {
    if (thumbnailURL) {
      onCreateInspirationModal(router, modalHooks)
    }
  }, [thumbnailURL])

  const session = useSelector((state: any) => state.editor.pageState.session)

  const propertiesCallbacks = {
    seeInspirationPreview:
      mode === EDITOR_MODES.INSPIRATION_CREATOR && session
        ? onShowInspirationPreviewModal
        : undefined,
    createInspiration:
      mode === EDITOR_MODES.INSPIRATION_CREATOR && session
        ? onCreateFinalInspiration
        : undefined,
  }
  const projectID = useSelector((state: any) => state.editor.editorState.projectID)
  const firebaseState = useSelector((state: any) => state.editor.editorState.FIREBASE_STATE)


  return (
    <>
      {mode === EDITOR_MODES.EDITOR && (
        <AddToCartButton
          addToCart={onShowAddToCartModal}
          saveForLaterCallback={() => {
            onSaveUserStateToFirebase(projectID, firebaseState).then(() => {
              showEmailSignupModal();
            })
          }}
        />
      )}
      {
        // Only show the print button if the user is logged in
        mode === EDITOR_MODES.INSPIRATION_CREATOR && session && (
          <CreateInspirationButton
            seePreview={() => {
              onSaveUserStateToFirebase(projectID, firebaseState).then(() => {
                propertiesCallbacks.seeInspirationPreview!();
              })
            }}
          />
        )
      }
    </>
  )
}

const CreateInspirationButton: FC<{
  seePreview: any
}> = ({ seePreview }) => {
  return (
    <>
      <div
        className={styles.listFooter}
        onClick={seePreview}
        style={{ backgroundColor: 'blue' }}
      >
        See preview
      </div>
    </>
  )
}

const AddToCartButton: FC<{
  saveForLaterCallback: any
  addToCart: any
}> = ({ saveForLaterCallback, addToCart }) => {
  const isDesktop = useSelector((state: any) => state.editor.pageState.isDesktop)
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
        {/* <div className={styles.priceCont}>
          <div style={{
            height: "100%",
            display: "grid",

          }}>
            <BsFillCartPlusFill size={20} />
          </div>
          <div className={styles.cartPrice}>€ &nbsp;49</div>
        </div> */}
        <div className={styles.addToCart}>
          <AddToCartIcon />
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
      return <ArtPhotoSizeSelectIcon {...properties} />
    case 'FaMagic':
      return <ArtMagicIcon {...properties} />
    default:
      return <ArtQuestionIcon {...properties} />
  }
}

export default PropertiesComponent
