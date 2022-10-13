import axios_retry from '@functions/axios';
import { ADMIN_BACKEND_PATH, BACKEND_PATH } from '@constants/routes'
import { toast } from 'react-toastify';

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
    const res = await axios_retry.get(BACKEND_PATH.HELLO_WORLD)
    if (res) {
      resolve(res)
    }
    reject('Token not found')
  })
  return promise
}

export type ToasterType = {
  error: (text: string) => void
  success: (text: string) => void
  warning: (text: string) => void
  info: (text: string) => void
}

export const toaster: ToasterType = {
  error: (text: string) => {
    toast.error(text, {
      position: 'top-center',
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: false,
      draggable: false,
      progress: undefined,
    })
  },
  success: (text: string) => {
    toast.success(text, {
      position: 'top-center',
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: false,
      draggable: false,
      progress: undefined,
    })

  },
  warning: (text: string) => {
    toast.warning(text, {
      position: 'top-center',
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: false,
      draggable: false,
      progress: undefined,
    })
  },
  info: (text: string) => {
    toast.info(text, {
      position: 'top-center',
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: false,
      draggable: false,
      progress: undefined,
    })
  }
}