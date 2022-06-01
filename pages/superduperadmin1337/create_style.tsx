import Protected from '@admin-components/protected'
import { useState } from 'react';
import { FileUploader } from 'react-drag-drop-files';

const fileTypes = ["JPEG", "PNG", "GIF"];

function create_style() {

  const [file, setFile] = useState<any>(null);
  const handleChange = (file: any) => {
    setFile(file);
  };
  return (
    <Protected>
      <h1>Hello To Drag & Drop Files</h1>
      <FileUploader
        multiple={true}
        handleChange={handleChange}
        name="file"
        types={fileTypes}
      />
      <p>{file ? `File name: ${file[0].name}` : "no files uploaded yet"}</p>

    </Protected >
  )
}

create_style.auth = true

export default create_style
