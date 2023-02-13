import axios_ from '@functions/axios';
import { ADMIN_BACKEND_PATHS, BACKEND_PATH } from '@constants/routes'
import { toast } from 'react-toastify';
import { ReactNode } from 'react';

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


export type ToasterType = {
  error: (text: ReactNode) => void
  success: (text: ReactNode) => void
  warning: (text: ReactNode) => void
  info: (text: ReactNode) => void
}

export const toaster: ToasterType = {
  error: (text: ReactNode) => {
    toast.error(text, {
      position: 'top-center',
      autoClose: 3000,
      hideProgressBar: true,
      closeOnClick: true,
      pauseOnHover: false,
      draggable: false,
      progress: undefined,
    })
  },
  success: (text: ReactNode) => {
    toast.success(text, {
      position: 'top-center',
      autoClose: 3000,
      hideProgressBar: true,
      closeOnClick: true,
      pauseOnHover: false,
      draggable: false,
      progress: undefined,
    })

  },
  warning: (text: ReactNode) => {
    toast.warning(text, {
      position: 'top-center',
      autoClose: 3000,
      hideProgressBar: true,
      closeOnClick: true,
      pauseOnHover: false,
      draggable: false,
      progress: undefined,
    })
  },
  info: (text: ReactNode) => {
    toast.info(text, {
      position: 'top-center',
      autoClose: 3000,
      hideProgressBar: true,
      closeOnClick: true,
      pauseOnHover: false,
      draggable: false,
      progress: undefined,
    })
  }
}

export function timeSince(date: number) {

  var seconds = Math.floor(((new Date() as any) - date) / 1000);

  var interval = seconds / 31536000;

  if (interval > 1) {
    return Math.floor(interval) + " years";
  }
  interval = seconds / 2592000;
  if (interval > 1) {
    return Math.floor(interval) + " months";
  }
  interval = seconds / 86400;
  if (interval > 1) {
    return Math.floor(interval) + " days";
  }
  interval = seconds / 3600;
  if (interval > 1) {
    return Math.floor(interval) + " hours";
  }
  interval = seconds / 60;
  if (interval > 1) {
    return Math.floor(interval) + " minutes";
  }
  return Math.floor(seconds) + " seconds";
}

export const toBase64 = (file: any) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.readAsDataURL(file);
  reader.onload = () => resolve(reader.result);
  reader.onerror = error => reject(error);
});

interface IResizeImageOptions {
  maxSize: number;
  file: File;
}
export const resizeImageFile = (settings: IResizeImageOptions):Promise<any> => {
  const file = settings.file;
  const maxSize = settings.maxSize;
  const reader = new FileReader();
  const image = new Image();
  const canvas = document.createElement('canvas');
  const dataURItoBlob = (dataURI: string) => {
    const bytes = dataURI.split(',')[0].indexOf('base64') >= 0 ?
        atob(dataURI.split(',')[1]) :
        unescape(dataURI.split(',')[1]);
    const mime = dataURI.split(',')[0].split(':')[1].split(';')[0];
    const max = bytes.length;
    const ia = new Uint8Array(max);
    for (var i = 0; i < max; i++) ia[i] = bytes.charCodeAt(i);
    return new Blob([ia], {type:mime});
  };
  const resize = () => {
    let width = image.width;
    let height = image.height;

    if (width > height) {
        if (width > maxSize) {
            height *= maxSize / width;
            width = maxSize;
        }
    } else {
        if (height > maxSize) {
            width *= maxSize / height;
            height = maxSize;
        }
    }

    canvas.width = width;
    canvas.height = height;
    // @ts-ignore
    canvas.getContext('2d').drawImage(image, 0, 0, width, height);
    let dataUrl = canvas.toDataURL('image/jpeg');
    return dataURItoBlob(dataUrl);
  };

  return new Promise((ok, no) => {
      if (!file.type.match(/image.*/)) {
        no(new Error("Not an image"));
        return;
      }

      reader.onload = (readerEvent: any) => {
        image.onload = () => ok(resize());
        image.src = readerEvent.target.result;
      };
      reader.readAsDataURL(file);
  })    
};