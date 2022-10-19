import { FC, useCallback, useEffect, useState } from 'react'
import { event } from "nextjs-google-analytics";
import { Select } from 'antd'

// Styles
import styles from '@styles/Editor.module.scss'
import { useRouter } from 'next/router'
import { ROUTER_PATH } from '@constants/routes'
import {
  ItemHolderVertical,
} from './editor_menu_generator'
import { RootReducerType } from '@redux/reducers/RootReducer'
import { ArtCloudArrowDownIcon } from '@components/artsifai_design/artsifai_icons'
import { useDropzone } from 'react-dropzone';
import { onDropdownSelectionChange, onHandleImageDrop } from '@redux/helper_functions/editor.helper';
import { useAppSelector, useAppDispatch } from '@redux/store';

const { Option } = Select

export type FrameTypesType = {
  id: string
  name: string
}


const fileTypes = ["JPG", "PNG", "GIF"];

const AddToCartMenu: FC<{}> = ({ }) => {
  const activeProjectState = useAppSelector(
    state => state.editor.editorState.ACTIVE_EDITOR_STATE
  )

  const inputChange = (file: any) => {
    // What happens when user uploads an image
    setDragEnter(false)
    onHandleImageDrop(file)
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

        <div className={`${styles.textsContainer} rounded-xl`}>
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
              activeProjectState &&
              activeProjectState.dropdown &&
              activeProjectState.dropdown.selected &&
              activeProjectState.dropdown['options'][
                activeProjectState.dropdown.selected
              ].text
            }
            onChange={(item: any) => {
              onDropdownSelectionChange("dropdown", item)
            }}
          >
            {activeProjectState?.dropdown &&
              Object.keys(activeProjectState.dropdown.options).map(
                (item: string, indexd: number) => {
                  // @ts-ignore
                  const value: any = activeProjectState?.dropdown.options[item].value
                  return (
                    <Option value={item} key={indexd}>
                      {value.text}
                    </Option>
                  )
                }
              )}
          </Select>
        </div>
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
        </div>
        <UserImagesMiniGallery />
      </>
    </ItemHolderVertical >
  )
}

const UserImagesMiniGallery: FC<{ show?: boolean }> = ({ show }) => {
  const localUserProjects = useAppSelector(state => state.editor.editorState.USER_PROJECTS)
  const list = [1, 2, 3, 4, 54, 56, 6, 6]
  return (
    <div className='w-full h-full scrolling-auto rounded-xl overflow-hidden'>
      <div className='w-full bg-yellow-100 h-full min-h-500px box-border border-dotted border-2 border-gray-50 grid rounded-xl grid-cols-3 row-gap-2 col-gap-4'>
        {
          localUserProjects.map((item) => {
            return (
              <div style={{
                borderRadius: "20px",
                margin: "5px",
                height: "100px", width: "100px", display: "grid", placeItems: "center", overflow: "hidden"
              }}>
                <img src={item.style.options.none.value}
                  style={{ objectFit: "cover" }}
                  height={100}
                  width={100} />
              </div>
            )
          })
        }
      </div>
    </div>
  )
}

export default AddToCartMenu
