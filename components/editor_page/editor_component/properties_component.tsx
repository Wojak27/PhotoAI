import { useState, FC, useEffect } from 'react'
import { BsFillCartPlusFill, BsChevronRight, BsBack, BsFillGearFill } from 'react-icons/bs'
import {
  FaAdjust,
  FaBorderAll,
  FaPaintBrush,
  FaCat,
  FaMagic,
  FaInfo,
} from 'react-icons/fa'
import { AiFillQuestionCircle, AiFillSave } from 'react-icons/ai'
import { TiArrowRightThick } from 'react-icons/ti'
import { MdTextFields, MdPhotoSizeSelectLarge } from 'react-icons/md'

// Local imports
import { EDITOR_MODES } from '@constants/projectConstants'

// Styles
import styles from '@styles/Editor.module.scss'
import { useDispatch, useSelector } from 'react-redux'
import { onCreateFinalInspiration } from '@redux/reducers/editor.slice'
import { ACTIONS_EDITOR, ModalHooksType } from '@redux/types'
import { generateEditorProperties } from '../../helper_components'
import {
  showInspirationModal,
  dropOnChange,
  onDropdownSelectionChange,
  saveUserStateToFirebase,
  selectionOnClicked,
  setFirebaseState,
  createInspirationModal,
  addToCart,
} from '@redux/editor.thunk'
import { ChosenEditorType, EditorMode, GenericPropsFunctionType } from '@/types/componentTypes'
import { useRouter } from 'next/router'
import initColorModal from '@components/modals/color_picker_modal'
import { useModalHooks } from '@providers/modal_provider'

const PropertiesComponent: FC<{}> = () => {
  const [defaultOpen, setDefaultOpen] = useState<number>(0)
  const isDesktop = useSelector(
    (state: any) => state.editor.pageState.isDesktop
  )
  const colorModal: ModalHooksType = useModalHooks()
  const editorState: any = useSelector((state: any) => state.editor.editorState)
  const session: any = useSelector((state: any) => state.editor.pageState.session)
  const chosenEditor: ChosenEditorType = useSelector((state: any) => state.editor.editorState.chosenEditor)
  const pageType: EditorMode = useSelector((state: any) => state.editor.pageState.mode)
  const items = generateEditorProperties(
    editorState.FIREBASE_STATE,
    selectionOnClicked,
    dropOnChange,
    setFirebaseState,
    onDropdownSelectionChange,
    session,
    chosenEditor,
    pageType,
  )
  const show = useSelector(
    (state: any) => state.editor.editorState.canvasState.imageDropped
  )
  return (
    <>
      <PropertiesMobileComponent
        defaultOpen={defaultOpen}
        items={items}
        show={show}
      />
    </>
  )
}

const PropertiesDesktopComponent: React.FC<{
  defaultOpen: number
  items: Array<any>
  show: boolean
}> = ({ defaultOpen, items, show }) => {


  return (
    <div className={`${styles.propertiesContainer} ${show && styles.active}`}>
      <div className={styles.listContainer}>
        <ListHeader />
        <ListBody items={items} />
        <ListFooter />
      </div>
    </div>
  )
}

const ListHeader: FC<{}> = () => {
  const mode = useSelector((state: any) => state.editor.pageState.mode)
  const projectID = useSelector(
    (state: any) => state.editor.editorState.projectID
  )
  const chosenEditor = useSelector(
    (state: any) => state.editor.editorState.chosenEditor.type
  )
  const session = useSelector((state: any) => state.editor.pageState.session)
  const isInspirationCreator = mode === EDITOR_MODES.INSPIRATION_CREATOR

  const dispatch = useDispatch()
  return (
    <div className={`${styles.listHeaderContainer} `}>
      {/* <div
        className={`${styles.listHeader}  ${isInspirationCreator && styles.isInspirationCreator
          }`}
      >
        <h1>
          Customize your
          {isInspirationCreator ? ' INSPIRATION' : ' style'}
        </h1>
        <p>ID: {projectID} </p>
      </div> 
      */}
      <div style={{
        display: 'flex',
        justifyContent: "flex-end",
      }}>
        <div className={styles.headerTabsContainer}>
          {/* <div className={`${styles.headerTabs} ${chosenEditor === "inspiration" ? styles.active : ""}`}
            onClick={() => dispatch({ type: ACTIONS_EDITOR.CHANGE_CHOSEN_EDITOR, payload: "inspiration" })}>
            Inspiration
            <span className={`${styles.border} ${chosenEditor === "inspiration" ? styles.active : ""}`}></span>
          </div> */}
          <div className={`${styles.headerTabs} `}
            style={{
              paddingLeft: "15px",
              paddingRight: "15px",
              width: "auto",
              backgroundColor:"white",
              border: "1px solid blue",
              color:"grey",
            }}
            onClick={() => dispatch({ type: ACTIONS_EDITOR.CHANGE_CHOSEN_EDITOR, payload: chosenEditor === "pro" ? "inspiration" : "pro" })}>
            <AiFillSave size={20} />
            &nbsp; Save
            {/* <span className={`${styles.border} ${chosenEditor === "pro" ? styles.active : ""}`}></span> */}
          </div>
          <div className={`${styles.headerTabs} `}
            onClick={() => dispatch({ type: ACTIONS_EDITOR.CHANGE_CHOSEN_EDITOR, payload: chosenEditor === "pro" ? "inspiration" : "pro" })}>
            <FaInfo size={20} />
            {/* <span className={`${styles.border} ${chosenEditor === "pro" ? styles.active : ""}`}></span> */}
          </div>
          <div className={`${styles.headerTabs} ${chosenEditor === "pro" ? styles.active : ""}`}
            onClick={() => dispatch({ type: ACTIONS_EDITOR.CHANGE_CHOSEN_EDITOR, payload: chosenEditor === "pro" ? "inspiration" : "pro" })}>
            <BsFillGearFill size={20} />
            {/* <span className={`${styles.border} ${chosenEditor === "pro" ? styles.active : ""}`}></span> */}
          </div>
        </div>
      </div>
    </div>
  )
}

const PropertiesMobileComponent: React.FC<{
  defaultOpen: number
  items: Array<any>
  show: boolean
}> = ({ defaultOpen, items, show }) => {
  const [current, setCurrent] = useState<number>(defaultOpen)
  const isDesktop = useSelector(
    (state: any) => state.editor.pageState.isDesktop
  )

  return (
    <div
      className={`${isDesktop ? styles.propertiesContainer : styles.mobilePropertiesContainer} ${show && styles.active}`}
    >
      <div className={styles.listContainer}>
        <div className={`${styles.tabContainer}`}>
          {items.map((item, index) => (
            <div
              key={index}
              className={`${styles.tab} ${index === current && styles.tabActive}`}
              onClick={() => setCurrent(index)}
            >
              {!item.icon && item.title}
              {item.icon && getIcon(item.icon, { size: 20 })}
              <span
                className={`${styles.tabLine} ${index === current && styles.active
                }`}
                />
            </div>
          ))}
        </div>
        <span style={{
          fontWeight: "bold",
          fontSize: "15px",
        }}>
        {items[current]?.title}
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
    showInspirationModal(canvasProperties.canvasAspectRatio, modalHooks)
  }
  const thumbnailURL = useSelector(
    (state: any) => state.editor.editorState.FIREBASE_STATE.thumbnail
  )
  useEffect(() => {
    createInspirationModal(router, modalHooks)
  }, [thumbnailURL])
  const session = useSelector((state: any) => state.editor.pageState.session)
  const propertiesCallbacks = {
    addToCart: addToCart,
    saveForLater: showEmailSignupModal,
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
          addToCart={propertiesCallbacks.addToCart!}
          saveForLaterCallback={() => {
            saveUserStateToFirebase(projectID, firebaseState, session).then(() => {
              propertiesCallbacks.saveForLater!();
            })
          }}
        />
      )}
      {
        // Only show the print button if the user is logged in
        mode === EDITOR_MODES.INSPIRATION_CREATOR && session && (
          <CreateInspirationButton
            seePreview={() => {
              saveUserStateToFirebase(projectID, firebaseState, session).then(() => {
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
  return (
    <>
      {/* <a href="#" onClick={() => {
        saveForLaterCallback();
      }}>
        {' '}
        Save for later{' '}
      </a> */}
      <div className={styles.listFooter} onClick={() => addToCart()}>
        <span className={styles.priceCont}>
          <BsFillCartPlusFill size={20} />
          <span className={styles.cartPrice}>49€</span>
        </span>
        <span className={styles.addToCart}>
          Add to cart
          <TiArrowRightThick size={20} />
        </span>
      </div>
    </>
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
          <BsChevronRight size={13} className={isOpen ? styles.rotate90 : ''} />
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
      return <FaAdjust {...properties} />
    case 'FaPaintBrush':
      return <FaPaintBrush {...properties} />
    case 'FaBorderAll':
      return <FaBorderAll {...properties} />
    case 'BsBack':
      return <BsBack {...properties} />
    case 'FaCat':
      return <FaCat {...properties} />
    case 'MdTextFields':
      return <MdTextFields {...properties} />
    case 'MdPhotoSizeSelectLarge':
      return <MdPhotoSizeSelectLarge {...properties} />
    case 'FaMagic':
      return <FaMagic {...properties} />
    default:
      return <AiFillQuestionCircle {...properties} />
  }
}

export default PropertiesComponent
