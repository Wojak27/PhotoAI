import { FC } from 'react'
import { ColorPicker } from '@components/ColorPicker'
import { event } from '@providers/gdpr_provider';

// Styles
import { ImageHolder, ItemHolderList } from './editor_menu_generator'
import { onSelectionBoxClicked, onSet_Current_Local_EditorState } from '@redux/helper_functions/editor.helper';
import { useAppDispatch, useAppSelector } from '@redux/store';
import { ACTIONS_EDITOR } from '@redux/actions';
import { FormattedMessage } from 'react-intl';
import { toaster } from '@functions/functions';
import { DB_FOREGROUND_TYPE, DB_StyleObjectType } from '@db_types';

const BackgroundMenu: FC<{}> = () => {
  const key = 'background'
  const ACTIVE_CANVAS_STATE = useAppSelector(
    state => state.editor.editorState.ACTIVE_EDITOR_STATE
  )
  const value = ACTIVE_CANVAS_STATE?.background
  if (!value) return null

  if (!(ACTIVE_CANVAS_STATE?.background && ACTIVE_CANVAS_STATE?.style)) return <></>
  const backgroundItems = ACTIVE_CANVAS_STATE.background.options
  const dispatch = useAppDispatch()

  const styles_list: DB_FOREGROUND_TYPE | undefined = ACTIVE_CANVAS_STATE?.style

  return (
    <div style={{ overflow: "hidden", width: "100%" }}>
      <div className='flex flex-row justify-evenly bg-white-50 w-full' style={{ overflow: "auto" }}>

        <ImageHolder
          title={
            <span className='text-lg'>
              <FormattedMessage
                defaultMessage={'Remove'}
                description={'Background remove button'}
              />
            </span>
          }
          imageUrl={backgroundItems.deeplab.value !== "NO_SEGMENTATION" ? backgroundItems.deeplab.value : undefined}
          onClick={
            backgroundItems.deeplab.value !== "NO_SEGMENTATION" ?
              () => {
                event("style_clicked", {
                  category: "Editor engagement",
                  label: "Clicked on style: " + "background" + " " + "deeplab",
                  title: key + " " + "deeplab"
                });
                onSelectionBoxClicked('background', "deeplab")
                onSet_Current_Local_EditorState('background', {
                  option1: "deeplab",
                  data: {
                    ...backgroundItems.deeplab,
                    active: !backgroundItems.deeplab?.active,
                  },
                })
              }
              : () => {
                toaster.info(
                  <FormattedMessage
                    defaultMessage={'Could not find background to remove'}
                    description={'No valid object detected'}
                  />
                )
              }
          }
          color={"black"}
          showColorPicker={false}
          currencies={backgroundItems.deeplab.currencies}
          computed={false}
          selected={!!backgroundItems.deeplab?.active}
        />
        <ImageHolder
          title={
            <span className='text-lg'>
              <FormattedMessage
                defaultMessage={'Depth'}
                description={'Background'}
              />
            </span>
          }
          imageUrl={backgroundItems.midas_small?.value ? backgroundItems.midas_small.value : undefined}
          onClick={
            backgroundItems.midas_small?.value !== "NO_SEGMENTATION" ?
              () => {
                event("style_clicked", {
                  category: "Editor engagement",
                  label: "Clicked on style: " + "background" + " " + "depth",
                  title: key + " " + "depth"
                });
                onSelectionBoxClicked('background', "depth")
                onSet_Current_Local_EditorState('background', {
                  option1: "deeplab",
                  data: {
                    ...backgroundItems.deeplab,
                    active: false,
                  },
                })
                onSet_Current_Local_EditorState('background', {
                  option1: "midas_small",
                  data: {
                    ...backgroundItems.midas_small,
                    active: !backgroundItems.midas_small?.active,
                  },
                })
                if(!backgroundItems.midas_small || !backgroundItems.midas_small.value){
                  // Create new request for processing
                  toaster.info("Need to implement new request for processing")
                }
              }
              : () => {
                toaster.info(
                  <FormattedMessage
                    defaultMessage={'Could not find background to remove'}
                    description={'No valid object detected'}
                  />
                )
              }
          }
          color={"black"}
          showColorPicker={false}
          currencies={backgroundItems.midas_small?.currencies}
          computed={false}
          selected={backgroundItems.midas_small?.active || false}
        />

      </div>
      <div style={{ height: "80%" }} className="h-full overflow-auto">

        <ItemHolderList style={{ margin: "0px", marginTop: "0" }} className={`overlay ${(!backgroundItems.deeplab?.active && !backgroundItems.midas_small?.active) && "active"}`}>

            {
              backgroundItems.midas_small?.active ?
              "" :
          <div className='flex flex-row justify-start bg-white-50 w-full h-full rounded-3xl'>
            <ImageHolder
              imageSize={150}
              imageUrl={backgroundItems?.svgurl?.value ? backgroundItems.svgurl.value : '/svg_mask_background.jpg'}
              onClick={() => {
                event("style_clicked", {
                  category: "Editor engagement",
                  label: "Clicked on style: svg_outline",
                  title: "SVG outline"
                });
                onSet_Current_Local_EditorState('background', {
                  option1: 'svgurl',
                  data: {
                    ...backgroundItems.svgurl,
                    active: !backgroundItems.svgurl.active,
                  },
                })
              }}
              selected={backgroundItems.svgurl?.active ? true : false}
              title={""}
            />
              <div className='flex flex-column items-end justify-start w-full h-full p-3' style={{ alignItems: "flex-start", height: "100%", justifyContent: "flex-start" }}>
              <h6>
                <FormattedMessage
                  defaultMessage={'Apply outline'}
                  description={'Apply outline'}
                />
              </h6>
              <span>
                <FormattedMessage
                  defaultMessage={'Apply the outline around the object in the image'}
                  description={'Apply the outline around the object in the image'}
                /></span>
            </div>
          </div>
            }
          {/* <div className='flex flex-row justify-start bg-white-50 w-full h-full rounded-3xl'
            onClick={() => {
              event("style_clicked", {
                category: "Editor engagement",
                label: "Clicked on style: " + backgroundItems.original[0],
                title: key + " " + backgroundItems.original[0]
              });
              onSelectionBoxClicked(key, "original")
            }}>
            <ImageHolder
              imageSize={150}
              imageUrl={foregroundItems.none?.value}
              onClick={() => { }}
              title={""}
              selected={activeEditorState[key]?.selected === "original"}
              computed={false}
            />
            <div className='flex flex-column items-end justify-start w-full h-full p-3' style={{ alignItems: "flex-start", height: "100%", justifyContent: "flex-start" }}>
              <h6>
                <FormattedMessage
                  defaultMessage={'Use original image'}
                  description={'Use original image'}
                /></h6>
              <span>
                <FormattedMessage
                  defaultMessage={'Use the original image as background'}
                  description={'Use the original image as background'}
                /></span>
            </div>
          </div> */}


          <div className='flex flex-row justify-start bg-white-50 w-full h-full rounded-3xl' onClick={() => {
            event("style_clicked", {
              category: "Editor engagement",
              label: "Clicked on style: " + key + " " + " external api image background" + " " + backgroundItems.background1.value,
              title: key + " " + "api image background"
            });
            dispatch({
              type: ACTIONS_EDITOR.SET_DRAWER_OPEN,
              payload: "background1"
            })

          }}>
            <ImageHolder
              imageSize={150}
              imageUrl={backgroundItems.background1.value}
              onClick={() => { }}
              selected={ACTIVE_CANVAS_STATE[key]?.selected === "background1"}
              title={""}
            />
            <div className='flex flex-column items-end justify-start w-full h-full p-3' style={{ alignItems: "flex-start", height: "100%", justifyContent: "flex-start" }}>
              <h6>
                <FormattedMessage
                  defaultMessage={'Background image'}
                  description={'Background image'}
                /></h6>
              <span>
                <FormattedMessage
                  defaultMessage={'Find a background you like!'}
                  description={'Find a background you like!'}
                /></span>
            </div>
          </div>
          <div className='flex flex-row justify-start bg-white-50 w-full h-full rounded-3xl' onClick={() => {
            event("style_clicked", {
              category: "Editor engagement",
              label: "Clicked on style: " + key + " " + " external api image background" + " " + backgroundItems.background2?.value,
              title: key + " " + "api image background"
            });
            dispatch({
              type: ACTIONS_EDITOR.SET_DRAWER_OPEN,
              payload: "background2"
            })

          }}>
            <ImageHolder
              imageSize={150}
              imageUrl={backgroundItems.background2 ? (styles_list.options[backgroundItems.background2.value as string] as DB_StyleObjectType)?.value : undefined}
              onClick={() => { }}
              selected={ACTIVE_CANVAS_STATE[key]?.selected === "background2"}
              title={""}
            />
            <div className='flex flex-column items-end justify-start w-full h-full p-3' style={{ alignItems: "flex-start", height: "100%", justifyContent: "flex-start" }}>
              <h6>
                <FormattedMessage
                  defaultMessage={'Background image'}
                  description={'Background image'}
                /></h6>
              <span>
                <FormattedMessage
                  defaultMessage={'Find a background you like!'}
                  description={'Find a background you like!'}
                /></span>
            </div>
          </div>
          <div className='flex flex-row justify-start bg-white-50 w-full h-full rounded-3xl pb-4'>
            <ImageHolder
              imageSize={100}
              color={backgroundItems.color.value || '#ffffff'}
              onChangeColorCallback={(color: any) => {

                onSelectionBoxClicked(key, 'color')
                onSet_Current_Local_EditorState('background', {
                  option1: 'color',
                  data: color.hex,
                  value: true,
                })
              }}
              selected={ACTIVE_CANVAS_STATE[key].selected === "color"}
              onClick={() => {
                event("style_clicked", {
                  category: "Editor engagement",
                  label: "Clicked on style: " + key + " " + "background color",
                  title: key + " " + "color"
                });
                onSelectionBoxClicked(key, "color")
              }}
              showColorPicker={false}
              title={""}
            />
            <div className='flex flex-column items-end justify-start w-full h-full p-3' style={{ alignItems: "flex-start", height: "100%", justifyContent: "flex-start" }}>
              <h6>
                <FormattedMessage
                  defaultMessage={'Use color'}
                  description={'Use color'}
                /></h6>
              <span>
                <FormattedMessage
                  defaultMessage={'Pick background color'}
                  description={'Pick background color'}
                /></span>
            </div>
          </div>
          <ColorPicker
            show={ACTIVE_CANVAS_STATE[key]?.selected === 'color'}
            color={ACTIVE_CANVAS_STATE.background?.options.color.value}
            onChange={(color: any) => {
              onSet_Current_Local_EditorState('background', {
                option1: 'color',
                data: color.hex,
                value: true,
              })
            }}
            onClose={(color: string) => { }}
          />
        </ItemHolderList>
      </div>
    </div>
  )
}

export default BackgroundMenu
