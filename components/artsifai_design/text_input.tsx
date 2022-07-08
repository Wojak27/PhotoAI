import { Input } from 'antd'
import React from 'react'
import { BiSearchAlt } from 'react-icons/bi'

export default function InputSearch({ searchCallback, value }: { searchCallback: (value: string) => void, value: string }) {
    const [timer, setTimer] = React.useState(null)
    let update: any;


    const inputChanged = (text: string) => {

        clearTimeout(update);
        update = setTimeout(() => searchCallback(text), 1000);
    }


    return (
        <Input size="large" placeholder="Ex: abstract" prefix={<BiSearchAlt size={30} />}
            onChange={(e: any) => inputChanged(e.target.value)} />
    )
}
