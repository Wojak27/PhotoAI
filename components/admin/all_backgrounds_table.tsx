import { FIRESTORE_COLLECTION } from '@backend_constants';
import { DB_Background_Type, DB_ProjectStateType, PriceType } from '@backend_types';
import { Button } from '@components/artsifai_design';
import { getDB } from '@lib/firebase/firebaseConfig';
import { Switch, Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { collection, getDocs, query } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';

const columns: ColumnsType<BackgroundTableItemType> = [
    {
        title: '',
        key: 'thumbnail',
        dataIndex: 'thumbnail',
        fixed: 'right',
        width: 50,
        render: (url) => <img src={url} height={200} width={200} />,
    },
    {
        title: 'File Name',
        width: 100,
        dataIndex: 'fileName',
        key: 'fileName',
        fixed: 'left',
    },
    {
        title: 'File location',
        width: 100,
        dataIndex: 'filePath',
        key: 'filePath',
        fixed: 'left',
    },
    {
        title: 'File link',
        width: 100,
        dataIndex: 'fileLink',
        key: 'fileLink',
        fixed: 'left',
    },
    {
        title: 'Is Public',
        width: 100,
        dataIndex: 'isPublic',
        key: 'isPublic',
        fixed: 'left',
        render: (value: boolean) => <b>{value ? "IS PUBLIC" : "NOT PUBLIC"}</b>
    },
    {
        title: '',
        key: 'operation',
        fixed: 'right',
        width: 100,
        render: (_: any, record: BackgroundTableItemType) =>
            <div style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-end",
            }}>
                <Button onClick={() => record.deleteCallback(record.fileName)} type="danger-light">Delete</Button>,
                <Button onClick={() => record.publicateToggleCallback(record.fileName)} type="primary">
                    {
                        record.isPublic ? "Make private" : "Make public"
                    }
                    </Button>,
            </div>
    },
];


export type BackgroundTableItemType = DB_Background_Type & {
    thumbnail:string
    key: string
    deleteCallback: (fileName: string) => void
    publicateToggleCallback: (fileName:string) => void
}


const AllBackgroundTable: React.FC<{  publicateToggleCallback: (backgroundName: string) => void, deleteDialog: (backgroundName: string) => void, viewProject: (id: string) => void }> = ({ publicateToggleCallback, deleteDialog, viewProject }) => {
    const [tableData, setTableData] = useState<BackgroundTableItemType[]>([])

    const getInspirations = async () => {
        setTableData([])
        const q = query(
            collection(
                getDB(),
                FIRESTORE_COLLECTION.ADMIN_BACKGROUND_COLLECTION
            )
        )
        const querySnapshot = await getDocs(q)
        querySnapshot.forEach((doc) => {
            // doc.data() is never undefined for query doc snapshots
            const data: DB_Background_Type = doc.data() as DB_Background_Type
            setTableData((p: any) => [
                ...p,
                {
                    filePath: data.filePath,
                    fileLink: data.fileLink,
                    thumbnail: data.fileLink,
                    isPublic: data.isPublic,
                    fileName: data.fileName,
                    deleteCallback: deleteDialog,
                    publicateToggleCallback:publicateToggleCallback
                },
            ])
        })
    }
    useEffect(() => {
        getInspirations()
    }, [])

    return (
        <div style={{
            width: "100%",
            height: "100%",
            display: "flex",
            justifyContent: "center"
        }}>
            <div
                style={{
                    width: "1400px",
                    maxWidth: "100%"
                }}
            >

                <Table
                    columns={columns}
                    dataSource={tableData}
                />
            </div>

        </div>
    );
};

export default AllBackgroundTable;