import axios from 'axios'
import { ADMIN_BACKEND_PATH, BACKEND_PATH } from '@constants/routes'

export function isTouchDevice() {
  if (typeof window === 'undefined') {
    return false
  }
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0
}

export function loadImage(URL: string, retries = 5): Promise<any> {
  const promise = new Promise((resolve, reject) => {
    function waitForImageToLoad(imageElement: any) {
      return new Promise((resolve) => {
        imageElement.onload = resolve
      })
    }
    var img = new Image()
    img.onerror = () => {
      if (retries > 0) {
        setTimeout(() => {
          retries--
          img.src = URL
        }, 2000)
      } else {
        alert('image not found')
        reject()
      }
    }
    const removeImage = () => {
      img.remove()
    }
    img.src = URL
    waitForImageToLoad(img).then(() => {
      // Image have loaded.
      resolve(removeImage())
    })
  })
  return promise
}

export const helloWorld = async (): Promise<string> => {
  const promise = new Promise<string>(async (resolve: any, reject: any) => {
    const res = await axios.get(BACKEND_PATH.HELLO_WORLD)
    if (res) {
      resolve(res)
    }
    reject('Token not found')
  })
  return promise
}



export const getBearerToken = async (): Promise<string> => {
  const promise = new Promise<string>(async (resolve: any, reject: any) => {
    const token: string = await axios.get(ADMIN_BACKEND_PATH.GET_TOKEN)
    if (token) {
      resolve(token)
    }
    reject('Token not found')
  })
  return promise
}
