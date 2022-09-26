import { FC, useCallback, useEffect, useState } from 'react'
import { event } from "nextjs-google-analytics";
import { Select } from 'antd'

// Styles
import styles from '@styles/Editor.module.scss'
import { onDropdownSelectionChange, onHandleImageDrop } from '@redux/editor.thunk'
import { useDispatch, useSelector } from 'react-redux'
import Div from '../../../layout'
import { useRouter } from 'next/router'
import { ROUTER_PATH } from '@constants/routes'
import {
  FlexRow,
  ImageHolder,
  ItemHolderVertical,
} from './editor_menu_generator'
import { ACTIONS_EDITOR, FramesType } from '@redux/types'
import { RootReducerType } from '@redux/reducers/RootReducer'
import { Button } from '@components/artsifai_design/buttons'
import { ArtCloudArrowDownIcon } from '@components/artsifai_design/artsifai_icons'
import { useDropzone } from 'react-dropzone';

const { Option } = Select

export type FrameTypesType = {
  id: string
  name: string
  frames?: FramesType[]
}

const framesOtherArray: FramesType[] = [
  {
    id: 'wood_black',
    order: 1,
    name: 'Dark Wood',
    price: 400,
    svgURL: '/frame_wood_black.svg',
    color: '#000',
  },
  {
    id: 'wood_yellow',
    order: 2,
    name: 'Light Wood',
    price: 300,
    svgURL: '/frame_wood_yellow.svg',
    color: '#faf2b9',
  },
  {
    id: 'wood_white',
    order: 3,
    name: 'white Wood',
    price: 300,
    svgURL: '/frame_wood_white.svg',
    color: '#f2f2ed',
  },
]

const framesNoneObject: FramesType = {
  id: 'none',
  order: 0,
  name: 'None',
  price: 0,
  svgURL: '',
  color: 'white',
}

const framesBorderArray: FramesType[] = [
  {
    id: 'wood_black',
    order: 1,
    name: 'Dark Wood',
    price: 400,
    svgURL: '/frame_wood_black.svg',
    color: '#000',
  },
  {
    id: 'wood_yellow',
    order: 2,
    name: 'Light Wood',
    price: 300,
    svgURL: '/frame_wood_yellow.svg',
    color: '#faf2b9',
  },
  {
    id: 'wood_white',
    order: 3,
    name: 'white Wood',
    price: 300,
    svgURL: '/frame_wood_white.svg',
    color: '#f2f2ed',
  },
]

const frameTypes: FrameTypesType[] = [
  {
    id: 'none',
    name: 'None',
  },
  {
    id: 'solid',
    name: 'Solid',
    frames: framesBorderArray,
  },
  {
    id: 'other',
    name: 'Other',
    frames: framesOtherArray,
  },
]

const fileTypes = ["JPG", "PNG", "GIF"];
const FrameMenu: FC<{}> = ({ }) => {
  const key = 'dropdown'
  const editorFirebaseState = useSelector(
    (state: any) => state.editor.editorState.FIREBASE_STATE
  )
  console.log('editorFirebaseState', editorFirebaseState)

  const router = useRouter()

  const editFinalInspiration = (item: any) => {
    console.log('Going to edit inspiration:', item.data.inspirationID)
    router
      .push(ROUTER_PATH.SAVED_CREATOR + '/projectID=' + item.data.inspirationID)
      .then(() => { })
  }
  const inspirationRow = useSelector(
    (state: any) => state.editor.editorState.inspirationsRow
  )

  const dispatch = useDispatch()
  const chosenFrame: FramesType | null = useSelector(
    (state: RootReducerType) => state.editor.orderSettings?.chosenFrame
  )

  const onFrameSelected = (frame: FramesType | null, type: string) => {
    if (!frame) {
      const selectedFrame: FramesType = { ...framesNoneObject, type: 'none' }
      dispatch({
        type: ACTIONS_EDITOR.SET_CHOSEN_FRAME,
        payload: selectedFrame,
      })
      return
    }
    const selectedFrame: FramesType = { ...frame, type: type }
    dispatch({ type: ACTIONS_EDITOR.SET_CHOSEN_FRAME, payload: selectedFrame })
  }

  const inputChange = (file: any) => {
    // What happens when user uploads an image
    setDragEnter(false)
    dispatch(onHandleImageDrop(file))
  }
  const onImageDrop = (e: any) => {
    // What happens if user drag and drops an image
    // Goes to inputChange
    e.stopPropagation()
    e.preventDefault()
    inputChange(e.dataTransfer.files[0])
  }

  const onInputChange = (e: any) => {
    console.log("On input change: ", e)
    // What happens if user inputs an image through the input
    // Goes to inputChange
    e.stopPropagation()
    e.preventDefault()
    // inputChange(URL.createObjectURL(e.target.files[0]));
    inputChange(e.target.files[0])
  }

  const imageDropped: boolean = useSelector((state: RootReducerType) => state.editor.editorState.canvasState.imageDropped)
  const [dragEnter, setDragEnter] = useState<boolean>(false)

  const onDragEnter = () => setDragEnter(true)
  const onDragExit = () => setDragEnter(false)
  const onMouseLeave = () => setDragEnter(false)

  const onDrop = useCallback(acceptedFiles => {
    // Do something with the files
    console.log("On drop triggered: ", acceptedFiles)
    onImageDrop(acceptedFiles)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop })

  return (
    <ItemHolderVertical>
      <>
        {/* <Div
          style={{
            width: '100%',
            marginBottom: '10px',
            border: '1px solid #ccc',
          }}
        >
          <klarna-placement
            data-key="credit-promotion-badge"
            data-locale="en-SE"
            data-purchase-amount="4000"
          ></klarna-placement> 
      </Div> */}
        {
          !imageDropped &&
          <div
            className='border-2 rounded-xl flex-row justify-content-center antialiased text-sm p-3'
            style={{
              width: "100%",
              backgroundColor: "#023047",
              color: "white",
              opacity: dragEnter ? "0.7" : "1",
              cursor: "pointer",
            }}
            onDrop={onImageDrop}
            onDragOver={onDragEnter}
            onDragStart={onDragEnter}
            onDragExit={onDragExit}
            onDragLeave={onDragExit}
          >
            <input {...getInputProps()} />
            <div
              className='border-2 border-dotted border-white-900 rounded-xl flex-row justify-content-center antialiased text-sm p-1'
              style={{
                height: "50px",
                width: "100%",
                backgroundColor: "#023047",
                color: "white",
                pointerEvents: "none"
              }}
              {...getRootProps()}
            >
              <ArtCloudArrowDownIcon size={20} className="animate-bounce duration-300" />
              {
                dragEnter ?
                  <span>
                    Drop Here!
                  </span> :
                  <span>
                    Drop YOUR image here!
                  </span>}
            </div>
          </div>}
        <div className={styles.textsContainer}>
          {/* <span>{key}</span> */}
          <span
            style={{
              marginBottom: '10px',
            }}
          >
            Size
          </span>
          <Select
            dropdownStyle={{
              borderRadius: '10px',
            }}
            bordered={false}
            value={
              editorFirebaseState &&
              editorFirebaseState[key] &&
              editorFirebaseState[key].selected &&
              editorFirebaseState[key]['options'][
                editorFirebaseState[key].selected
              ].text
            }
            onChange={(item: any) => {
              onDropdownSelectionChange(key, item)
            }}
          >
            {editorFirebaseState[key] &&
              Object.keys(editorFirebaseState[key].options).map(
                (item: string, indexd: number) => {
                  const value = editorFirebaseState[key].options[item]
                  return (
                    <Option value={item} key={indexd}>
                      {value.text}
                    </Option>
                  )
                }
              )}
          </Select>
        </div>
        <Div
          style={{
            width: '100%',
          }}
        >
          <div
            style={{
              marginBottom: '10px',
            }}
          >
            Add a frame
          </div>
          <div
            style={{
              display: 'flex',
              width: '100%',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
            }}
          >
            {frameTypes.map((frameType: FrameTypesType) => {
              return (
                <Button
                  type="secondary-small"
                  style={{
                    fontFamily: 'AlbertSans',
                    border: `1px solid #023047`,
                    color:
                      chosenFrame?.type === frameType.id
                        ? 'white'
                        : styles.primaryColor,
                    flex: '1',
                    display: 'grid',
                    placeItems: 'center',
                    height: '50px',
                  }}
                  onClick={() =>
                    onFrameSelected(
                      (frameType.frames && frameType.frames[0]) || null,
                      frameType.id
                    )
                  }
                  active={chosenFrame?.type === frameType.id}
                >
                  {frameType.name}
                </Button>
              )
            })}
          </div>
          <br />
          {frameTypes.map((frameType: FrameTypesType, i: number) => {
            if (frameType.id === 'none') {
              frameType.frames = frameTypes[1].frames
            }
            if (!frameType.frames) return
            return (
              <FlexRow
                show={
                  (chosenFrame && chosenFrame.type === frameType.id) || false
                }
              >
                {frameType.frames.map((frame: FramesType, indexc: any) => {
                  return (
                    <ImageHolder
                      imageUrl={frame.svgURL}
                      onClick={() => {
                        event("frame_clicked", {
                          category: "Editor engagement",
                          label: "Clicked on style: " + frame + " " + frameType.id,
                          title: key + " " + frameType.id
                        });
                        onFrameSelected(frame, frameType.id)
                      }}
                      key={`${indexc}`}
                      selected={chosenFrame?.id === frame.id}
                      computed={false}
                      title={
                        <div
                          style={{
                            display: 'inline-grid',
                          }}
                        >
                          <span>{frame.name}</span>
                          <span>+{frame.price}kr</span>
                        </div>
                      }
                      isLoading={false}
                    ></ImageHolder>
                  )
                })}
              </FlexRow>
            )
          })}
        </Div>
      </>
    </ItemHolderVertical >
  )
}

export default FrameMenu
