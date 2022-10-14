import { FC, useCallback, useEffect, useState } from 'react'
import { event } from "nextjs-google-analytics";
import { Select } from 'antd'

// Styles
import styles from '@styles/Editor.module.scss'
import { useDispatch, useSelector } from 'react-redux'
import { useRouter } from 'next/router'
import { ROUTER_PATH } from '@constants/routes'
import {
  ItemHolderVertical,
} from './editor_menu_generator'
import { RootReducerType } from '@redux/reducers/RootReducer'
import { ArtCloudArrowDownIcon } from '@components/artsifai_design/artsifai_icons'
import { useDropzone } from 'react-dropzone';
import { onDropdownSelectionChange, onHandleImageDrop } from '@redux/helper_functions/editor.helper';

const { Option } = Select

export type FrameTypesType = {
  id: string
  name: string
}


const fileTypes = ["JPG", "PNG", "GIF"];

const AddToCartMenu: FC<{}> = ({ }) => {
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
      </>
    </ItemHolderVertical >
  )
}

export default AddToCartMenu
