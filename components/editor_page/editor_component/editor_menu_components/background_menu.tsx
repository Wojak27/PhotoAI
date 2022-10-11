import { FC } from 'react'
import { event } from "nextjs-google-analytics";
import { ColorPicker } from '@components/ColorPicker'

// Styles
import { onDropdownChange, onSelectionBoxClicked } from '@redux/editor.thunk'
import { useDispatch, useSelector } from 'react-redux'
import { onSet_Current_Local_EditorState } from '@redux/editor.thunk'
import { ImageHolder, ItemHolderVertical } from './editor_menu_generator'

const BackgroundMenu: FC<{}> = () => {
  const key = 'background'
  const firebaseState = useSelector(
    (state: any) => state.editor.editorState.FIREBASE_STATE
  )
  const value = firebaseState[key]
  if (!value) return null

  const getName = (key: string) => {
    switch (key) {
      case 'deeplab':
        return 'Remove background'
      case 'original':
        return 'Original Background'
      case 'color':
        return 'Color Background'
      case 'background1':
        return 'Search image'
      case 'svgurl':
        return 'Foreground Border'
    }
  }

  return (
    <ItemHolderVertical>
      {Object.entries(value.options)
        .sort((a: any, b: any) =>
          b[0] === 'color' ? -1 : b[0] === 'original' ? 1 : 0
        )
        .map((child: any, indexc: any) => {
          return child[0] === 'original' ? (
            <ImageHolder
              imageUrl={firebaseState?.style?.options?.none?.value}
              onClick={() => {
                event("style_clicked", {
                  category: "Editor engagement",
                  label: "Clicked on style: " + key + " " + child[0],
                  title: key + " " + child[0]
                });
                onSelectionBoxClicked(key, child[0])
              }}
              key={`${indexc}`}
              selected={firebaseState[key]?.selected === child[0]}
              title={getName(child[0])}
            />
          ) : child[0] === 'svgurl' ? (
            <>
              <ImageHolder
                imageUrl={'/svg_mask_background.jpg'}
                onClick={() => {
                  event("style_clicked", {
                    category: "Editor engagement",
                    label: "Clicked on style: svg_outline",
                    title: "SVG outline"
                  });
                  onSet_Current_Local_EditorState('background', {
                    option1: 'svgurl',
                    data: {
                      ...child[1],
                      active: !child[1].active,
                    },
                  })
                }}
                key={`${indexc}`}
                selected={child[1]?.active ? true : false}
                title={getName(child[0])}
              />
            </>
          ) : child[0] === 'color' ? (
            <ImageHolder
              color={child[1].value || '#ffffff'}
              onChangeColorCallback={(color: any) => {

                onSelectionBoxClicked(key, 'color')
                onSet_Current_Local_EditorState('background', {
                  option1: 'color',
                  data: color.hex,
                  value: true,
                })
              }}
              onClick={() => {
                event("style_clicked", {
                  category: "Editor engagement",
                  label: "Clicked on style: " + key + " " + child[0],
                  title: key + " " + child[0]
                });
                onSelectionBoxClicked(key, child[0])
              }}
              showColorPicker={false}
              selected={firebaseState[key]?.selected === child[0]}
              title={getName(child[0])}
            />
          ) : child[0] === 'deeplab' ? (
            <ImageHolder
              imageUrl={child[1].image}
              onClick={() => {
                event("style_clicked", {
                  category: "Editor engagement",
                  label: "Clicked on style: " + "background" + " " + child[0],
                  title: key + " " + child[0]
                });
                if (child[1].value === '') {
                  onSelectionBoxClicked('background', child[0])
                }
                onSet_Current_Local_EditorState('background', {
                  option1: child[0],
                  data: {
                    ...child[1],
                    active: child[1].active === false ? true : false,
                  },
                })
              }}
              currencies={child[1].currencies}
              key={`${indexc}`}
              selected={child[1].active ? true : false}
              title={getName(child[0])}
            />
          ) : (
            child[0] !== 'none' && (
              <ImageHolder
                imageUrl={child[1].value}
                onClick={() => {
                  event("style_clicked", {
                    category: "Editor engagement",
                    label: "Clicked on style: " + key + " " + child[0],
                    title: key + " " + child[0]
                  });
                  onDropdownChange(key, child[0])
                  // selectionOnClicked(key, child[0])
                }}
                key={`${indexc}`}
                selected={firebaseState[key]?.selected === child[0]}
                title={getName(child[0])}
                currencies={child[1]}
              />
            )
          )
        })}
      <ColorPicker
        show={firebaseState[key]?.selected === 'color'}
        color={firebaseState[key]?.options[firebaseState[key]?.selected].value}
        onChange={(color: any) => {
          onSet_Current_Local_EditorState('background', {
            option1: 'color',
            data: color.hex,
            value: true,
          })
        }}
        onClose={(color: string) => { }}
      />
    </ItemHolderVertical>
  )
}

export default BackgroundMenu
