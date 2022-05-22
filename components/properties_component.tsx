import { useState, FC } from 'react'
import { BsFillCartPlusFill, BsChevronRight, BsBack } from 'react-icons/bs'
import {
  FaAdjust,
  FaBorderAll,
  FaPaintBrush,
  FaCat,
  FaMagic,
} from 'react-icons/fa'
import { AiFillQuestionCircle } from 'react-icons/ai'
import { TiArrowRightThick } from 'react-icons/ti'
import { MdTextFields, MdPhotoSizeSelectLarge } from 'react-icons/md'
// import { useSession } from 'next-auth/react'
import { useRouter } from 'next/router'

// Local imports
import useIsEditorDesktop from '@hooks/useIsEditorDesktop'
import { PropertiesCallbacksType } from '@/types/componentTypes'
import { EditorMode } from '@/types/componentTypes'
import { EDITOR_MODES } from '@constants/projectConstants'

// Styles
import styles from '../styles/Editor.module.scss'

const PropertiesComponent: FC<{
  editorProperties: Array<any>
  editorState: any
  dispatch: any
  propertiesFooterCallbacks: PropertiesCallbacksType
}> = ({
  editorProperties,
  editorState,
  dispatch,
  propertiesFooterCallbacks,
}) => {
  const [defaultOpen, setDefaultOpen] = useState<number>(0)
  const isDesktop = useIsEditorDesktop(editorState)
  return (
    <>
      {isDesktop && (
        <PropertiesDesktopComponent
          items={editorProperties}
          defaultOpen={defaultOpen}
          projectID={editorState.projectID}
          printRef={editorState.refs.printRef}
          show={editorState.imageDropped}
          propertiesFooterCallbacks={propertiesFooterCallbacks}
        />
      )}
      {!isDesktop && (
        <PropertiesMobileComponent
          items={editorProperties}
          defaultOpen={defaultOpen}
          printRef={editorState.refs.printRef}
          show={editorState.imageDropped}
          propertiesFooterCallbacks={propertiesFooterCallbacks}
        />
      )}
    </>
  )
}

const PropertiesDesktopComponent: React.FC<{
  ref?: any
  defaultOpen: number
  items: Array<any>
  projectID?: string
  printRef: any
  show: boolean
  propertiesFooterCallbacks: PropertiesCallbacksType
}> = ({
  ref,
  defaultOpen,
  items,
  projectID,
  printRef,
  show,
  propertiesFooterCallbacks: PropertiesCallbacksType,
}) => {
  const router = useRouter()

  const mode = (
    router.query.projectID
      ? (router.query.projectID as string).split('_')[1]
      : router.query.id
  ) as EditorMode

  const isCompositionCreator = mode === EDITOR_MODES.COMPOSITION_CREATOR

  return (
    <div
      ref={ref}
      className={`${styles.propertiesContainer} ${show && styles.active}`}
    >
      <div className={styles.listContainer}>
        <div
          className={`${styles.listHeader} ${
            isCompositionCreator && styles.isCompositionCreator
          }`}
        >
          <h1>
            Customize your
            {isCompositionCreator ? ' COMPOSITION' : ' style'}
          </h1>
          {/* <p>Change illustration, labels and appearance</p> */}
          <p>ID: {projectID} </p>
        </div>
        <ListBody defaultOpen={defaultOpen} items={items} />
        <ListFooter
          printRef={printRef}
          propertiesCallbacks={PropertiesCallbacksType}
        />
      </div>
    </div>
  )
}

const PropertiesMobileComponent: React.FC<{
  defaultOpen: number
  items: Array<any>
  printRef: any
  show: boolean
  propertiesFooterCallbacks: PropertiesCallbacksType
}> = ({ defaultOpen, items, printRef, show, propertiesFooterCallbacks }) => {
  const [current, setCurrent] = useState<number>(defaultOpen)

  return (
    <div
      className={`${styles.mobilePropertiesContainer} ${show && styles.active}`}
    >
      <div className={styles.tabContainer}>
        {items.map((item, index) => (
          <div
            key={index}
            className={`${styles.tab} ${index === current && styles.tabActive}`}
            onClick={() => setCurrent(index)}
          >
            {!item.icon && item.title}
            {item.icon && getIcon(item.icon, { size: 20 })}
            <span
              className={`${styles.tabLine} ${
                index === current && styles.active
              }`}
            />
          </div>
        ))}
      </div>
      <div className={styles.tabContent}>
        <div className={`${styles.tabContentItem}`}>
          {items[current].children}
        </div>
      </div>
      <ListFooter
        printRef={printRef}
        propertiesCallbacks={propertiesFooterCallbacks}
      />
    </div>
  )
}

const ListFooter: React.FC<{
  printRef: any
  propertiesCallbacks: PropertiesCallbacksType
}> = ({ printRef, propertiesCallbacks }) => {
  // const { data: session, status } = useSession()
  const router = useRouter()
  const mode = (
    router.query.projectID
      ? (router.query.projectID as string).split('_')[1]
      : router.query.id
  ) as EditorMode
  return (
    <>
      {mode === EDITOR_MODES.EDITOR && (
        <AddToCartButton
          addToCart={propertiesCallbacks.addToCart!}
          saveForLaterCallback={propertiesCallbacks.saveForLater!}
        />
      )}
      {
        // Only show the print button if the user is logged in
        mode === EDITOR_MODES.COMPOSITION_CREATOR && (
          // session &&
          <CreateCompositionButton
            seePreview={propertiesCallbacks.seeCompositionPreview!}
            createComposition={propertiesCallbacks.createComposition!}
          />
        )
      }
    </>
  )
}

const CreateCompositionButton: FC<{
  seePreview: () => void
  createComposition: () => void
}> = ({ seePreview, createComposition }) => {
  return (
    <>
      <div
        className={styles.listFooter}
        onClick={seePreview}
        style={{ backgroundColor: 'blue' }}
      >
        See preview
      </div>
      <div className={styles.listFooter} onClick={createComposition}>
        Create composition
      </div>
    </>
  )
}

const AddToCartButton: FC<{
  saveForLaterCallback: Function
  addToCart: Function
}> = ({ saveForLaterCallback, addToCart }) => {
  return (
    <>
      <a href="#" onClick={() => saveForLaterCallback()}>
        {' '}
        Save for later{' '}
      </a>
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

const ListBody: React.FC<{ defaultOpen: number; items: Array<any> }> = ({
  defaultOpen,
  items,
}) => {
  const [current, setCurrent] = useState<number>(defaultOpen)

  const handleClick = (index: number) => {
    setCurrent(index)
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
            isOpen={index === current}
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
    <div className={`${styles.listItem}`} onClick={openCallback}>
      <span className={styles.listItemTitle}>
        <span
          className={`${styles.listItemContent}  ${isOpen && styles.active} `}
        >
          <BsChevronRight size={13} className={isOpen ? styles.rotate90 : ''} />
          <span>
            {icon && getIcon(icon, { size: 15 })} {title}
          </span>
        </span>
      </span>
      {isOpen && <span className={styles.listSubItem}> {children}</span>}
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
