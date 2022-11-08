import { FIRESTORE_COLLECTION } from '@backend_constants';
import { DB_ProjectStateType, PriceType } from '@backend_types';
import { Button } from '@components/artsifai_design';
import { getDB } from '@lib/firebase/firebaseConfig';
import { Switch, Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { collection, getDocs, query } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';

const columns: ColumnsType<InspirationTableItemType> = [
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
        dataIndex: 'fileLoc',
        key: 'fileLoc',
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
        render: (value: boolean) => <b>{value ? "IS PUBLIC" : ""}</b>
    },
    {
        title: '',
        key: 'operation',
        fixed: 'right',
        width: 100,
        render: (_: any, record: InspirationTableItemType) =>
            <div style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-end",
            }}>
                <Button onClick={() => record.deleteCallback(record.fileName)} type="danger-light">Delete</Button>,
            </div>
    },
];


export type InspirationTableItemType = {
    inspirationID: string,
    thumbnail: string,
    fileName: string,
    price: PriceType,
    key: string,
    isPublic: string,
    deleteCallback: (fileName: string) => void
}


const AllBackgroundTable: React.FC<{ deleteDialog: (inspirationID: string) => void, viewProject: (id: string) => void }> = ({ deleteDialog, viewProject }) => {
    const [fixedTop, setFixedTop] = useState(false);
    const [tableData, setTableData] = useState<InspirationTableItemType[]>([])

    const getInspirations = async () => {
        const q = query(
            collection(
                getDB(),
                FIRESTORE_COLLECTION.ADMIN_BACKGROUND_COLLECTION
            )
        )
        const querySnapshot = await getDocs(q)
        querySnapshot.forEach((doc) => {
            // doc.data() is never undefined for query doc snapshots
            const data: DB_ProjectStateType = doc.data() as DB_ProjectStateType
            setTableData((p: any) => [
                ...p,
                {
                    thumbnail: data.thumbnail,
                    inspirationID: data.inspirationID,
                    inspirationName: data.inspirationName,
                    isFinal: data.isFinal,
                    price: data.price,
                    deleteCallback: deleteDialog,
                    viewProject: viewProject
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