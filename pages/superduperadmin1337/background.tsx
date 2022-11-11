import Protected from '@admin-components/protected'
import { useState, useEffect, ChangeEvent, BaseSyntheticEvent } from 'react'
import AllBackgroundTable from '@components/admin/all_backgrounds_table'
import axios_ from '@functions/axios'
import { ADMIN_BACKEND_PATHS } from '@constants/routes'
import { toaster } from '@functions/functions'

function BackgroundPage() {

  const [currentValue, setCurrentValue] = useState(null)

  function handleChange(evt: BaseSyntheticEvent) {
    console.log(evt.target.files[0].name)
    setCurrentValue(evt.target.files[0]);
  }

  const uploadFile = async()=>{
    if(!currentValue)return
    const formData = new FormData()
    formData.append("svgFile", currentValue)
    try{
      await axios_.post(ADMIN_BACKEND_PATHS.UPLOAD_SVG_BACKGROUND, formData)
      toaster.success("File uploaded")
    }catch(error:any){
      toaster.error("Error uploading file")
    }
  }

  const toggleFilePublic = async(fileName:string)=>{
    try{
      await axios_.get(ADMIN_BACKEND_PATHS.TOGGLE_PUBLIC_BACKGROUND+"/"+fileName)
      toaster.success("File updated")
    }catch(error:any){
      toaster.error("Error toggling file")
    }
  }
  return (
    <Protected>
      {
        currentValue &&
        <span>
          <img
                      src={URL.createObjectURL(currentValue)}
                      width="100px"
                      height="100px"
                    />
        <button onClick={uploadFile} style={{border:"1px solid black"}}>Upload</button>
        </span>
      }
      <div
        style={{
          display: 'grid',
          placeItems: 'center',
          justifyContent: 'center',
          width: '100vw',
          marginBottom: "30px"
        }}
      >
        <label htmlFor="svg">Upload an svg file here:</label>

        <input type="file"
          id="avatar" name="svg"
          accept="image/svg+xml" multiple={false} onChange={(evt) => handleChange(evt)}></input>
      </div>
      <AllBackgroundTable deleteDialog={() => { }} viewProject={() => { }} publicateToggleCallback={toggleFilePublic} />
    </Protected>
  )
}

BackgroundPage.auth = true
export default BackgroundPage
