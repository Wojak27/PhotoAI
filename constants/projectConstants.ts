import { EDITOR_MODES_TYPE } from "@/types/componentTypes"

export const EDITOR_MODES: EDITOR_MODES_TYPE = {
  INSPIRATION_CREATOR: 'inspiration_creator',
  INSPIRATION_TEMPLATE: 'inspiration_template',
  EDITOR: 'bg',
}
export const EDITOR_MODES_LIST: any = Object.values(EDITOR_MODES)

export const SLIDER_COLOR: string = 'rgb(0, 149, 255)'


export const AVAILABLE_FONTS: {
        [key: string]: {
          text: string
          value: string
        }
      } = {
        "standard": {
          text:"Arial",
          value: "arial"
        },
        "PermanentMarker":{
          text: "PermanentMarker",
          value:"PermanentMarker"
        },
        "RubikMoonrocks":{
          text: "RubikMoonrocks",
          value: "RubikMoonrocks"
        },
        "ZillaSlab":{
          text:"ZillaSlab",
          value:"ZillaSlab"
        },
        "Barrio":{
          text:"Barrio",
          value:"Barrio"
        },
        "LondrinaSketch":{
          text:"LondrinaSketch",
          value:"LondrinaSketch"
        },
        "Fredericka":{
          text:"Fredericka",
          value:"Fredericka"
        },
        "Monoton":{
          text:"Monoton",
          value:"Monoton"
        },
        "TitanOne":{
          text:"TitanOne",
          value:"TitanOne"
        },
        "OiFont":{
          text:"OiFont",
          value:"OiFont"
        },
        "Fascinate":{
          text:"Fascinate",
          value:"Fascinate"
        },
        "Plaster":{
          text:"Plaster",
          value:"Plaster"
        },
        "PassionOne":{
          text:"PassionOne",
          value:"PassionOne"
        }
      }