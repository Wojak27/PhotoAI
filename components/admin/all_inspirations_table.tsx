import { FIRESTORE_COLLECTION } from '@backend_constants';
import { PriceType } from '@backend_types';
import { Button } from 'components/artsifai_design';
import { getDB } from '@lib/firebase/firebaseConfig';
import { Switch, Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { collection, getDocs, query } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { DB_ProjectStateType } from '_backend/functions/src/constants/DB_TYPES';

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
        title: 'Inspiration Name',
        width: 100,
        dataIndex: 'inspirationName',
        key: 'inspirationName',
        fixed: 'left',
    },
    {
        title: 'Inspiration ID',
        width: 100,
        dataIndex: 'inspirationID',
        key: 'inspirationID',
        fixed: 'left',
        sorter: (a, b) => a.inspirationID.localeCompare(b.inspirationID),
    },
    {
        title: 'Is Final',
        width: 100,
        dataIndex: 'isFinal',
        key: 'isFinal',
        fixed: 'left',
        render: (value: boolean) => <b>{value ? "IS FINAL" : ""}</b>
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
                <Button type='danger' onClick={() => record.viewProject(record.inspirationID)}>View inspiration</Button>,
                {/* <Button onClick={() => { }}>Duplicate and start new project</Button>, */}
                <Button onClick={() => {
                    console.log(record)
                    record.deleteCallback(record.inspirationID, record.isFinal || false)
                }} type="danger-light">Delete</Button>,
            </div>
    },
];


export type InspirationTableItemType = {
    inspirationID: string,
    thumbnail: string,
    inspirationName?: string,
    price: PriceType,
    key: string,
    isFinal?: boolean,
    usedIn?: string[],
    deleteCallback: (inspirationID: string, isFinal: boolean) => void
    viewProject: (id: string) => void
}


const AllInspirationsTable: React.FC<{ deleteDialog: (inspirationID: string, isFinal: boolean) => void, viewProject: (id: string) => void }> = ({ deleteDialog, viewProject }) => {
    const [fixedTop, setFixedTop] = useState(false);
    const [tableData, setTableData] = useState<InspirationTableItemType[]>([])

    const getInspirations = async () => {
        const q = query(
            collection(
                getDB(),
                FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.INSPIRATION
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
                    sortDirections={['descend', 'ascend']}
                />
            </div>

        </div>
    );
};

export default AllInspirationsTable;