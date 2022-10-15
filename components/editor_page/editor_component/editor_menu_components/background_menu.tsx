import { FC } from 'react'
import { event } from "nextjs-google-analytics";
import { ColorPicker } from '@components/ColorPicker'

// Styles
import { ImageHolder, ItemHolderList, ItemHolderVertical } from './editor_menu_generator'
import { onImageDropped, onSelectionBoxClicked, onSet_Current_Local_EditorState } from '@redux/helper_functions/editor.helper';
import { useAppSelector } from '@redux/store';

const BackgroundMenu: FC<{}> = () => {
  const key = 'background'
  const activeEditorState = useAppSelector(
    state => state.editor.editorState.ACTIVE_EDITOR_STATE
  )
  const value = activeEditorState?.background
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
    <ItemHolderList>
      {Object.entries(value.options)
        .sort((a: any, b: any) =>
          b[0] === 'color' ? -1 : b[0] === 'original' ? 1 : 0
        )
        .map((child: any, indexc: any) => {
          return child[0] === 'original' ? (
            <ImageHolder
              imageUrl={activeEditorState?.style?.options?.none?.value}
              onClick={() => {
                event("style_clicked", {
                  category: "Editor engagement",
                  label: "Clicked on style: " + key + " " + child[0],
                  title: key + " " + child[0]
                });
                onSelectionBoxClicked(key, child[0])
              }}
              key={`${indexc}`}
              selected={activeEditorState[key]?.selected === child[0]}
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
              selected={activeEditorState[key]?.selected === child[0]}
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
                  onImageDropped(key, child[0])
                  // selectionOnClicked(key, child[0])
                }}
                key={`${indexc}`}
                selected={activeEditorState[key]?.selected === child[0]}
                title={getName(child[0])}
                currencies={child[1]}
              />
            )
          )
        })}
      <ColorPicker
        show={activeEditorState[key]?.selected === 'color'}
        color={activeEditorState.background?.options.color.value}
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
  )
}

export default BackgroundMenu
