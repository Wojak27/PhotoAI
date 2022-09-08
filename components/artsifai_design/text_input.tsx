import { Input } from 'antd'
import React from 'react'
import { ArtSearchIcon } from './artsifai_icons';

export default function InputSearch({ searchCallback, value }: { searchCallback: (value: string) => void, value: string }) {
    const [timer, setTimer] = React.useState(null)
    let update: any;


    const inputChanged = (text: string) => {

        clearTimeout(update);
        update = setTimeout(() => searchCallback(text), 1000);
    }


    return (
        <Input size="large" placeholder="Ex: abstract" prefix={<ArtSearchIcon size={30} />}
            onChange={(e: any) => inputChanged(e.target.value)} />
    )
}
