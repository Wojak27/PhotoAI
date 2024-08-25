import { FIRESTORE_COLLECTION } from '@backend_constants';
import { PriceType } from '@backend_types';
import { Button } from 'components/artsifai_design';
import { Button as AntButton, InputRef } from 'antd';
import { getDB } from '@lib/firebase/firebaseConfig';
import { SearchOutlined, CloseCircleFilled } from '@ant-design/icons';
import { Input, Switch, Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { collection, getDocs, query, where } from 'firebase/firestore';
import React, { useEffect, useRef, useState } from 'react';
import { DB_ProjectStateType } from '_backend/functions/src/constants/DB_TYPES';

const columns: ColumnsType<TemplateTableItemType> = [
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
        render: (_: any, record: TemplateTableItemType) =>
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

export type TemplateTableItemType = {
    inspirationID: string;
    thumbnail: string;
    inspirationName: string;
    price: PriceType;
    key: string;
    isFinal: boolean;
    usedIn?: string[];
    deleteCallback: (inspirationID: string, isFinal: boolean) => void;
    viewProject: (id: string) => void;
    hasTranslations: boolean;
    translationsCount: number;
};

const AllInspirationsTable: React.FC<{
    deleteDialog: (inspirationID: string, isFinal: boolean) => void;
    viewProject: (id: string) => void;
}> = ({ deleteDialog, viewProject }) => {
    const [tableData, setTableData] = useState<TemplateTableItemType[]>([]);
    const [searchText, setSearchText] = useState<{ [key: string]: string }>({});
    const searchInputRef = useRef<{ [key: string]: InputRef | null }>({});

    const getInspirations = async () => {
        const q = query(
            collection(
                getDB(),
                FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.INSPIRATION
            )
        );
        const querySnapshot = await getDocs(q);
        const newData: TemplateTableItemType[] = [];

        for (const doc of querySnapshot.docs) {
            const data = doc.data() as DB_ProjectStateType;
            if (data.inspirationID && data.thumbnail && data.inspirationName && data.price) {
                // Check for existing translations
                const translationsQuery = query(
                    collection(getDB(), FIRESTORE_COLLECTION.TRANSLATIONS._),
                    where('objectID', '==', data.origStorageID)
                );
                const translationsSnapshot = await getDocs(translationsQuery);

                const hasTranslations = !translationsSnapshot.empty;
                const translationsCount = translationsSnapshot.size;

                newData.push({
                    key: doc.id,
                    thumbnail: data.thumbnail,
                    inspirationID: data.inspirationID,
                    inspirationName: data.inspirationName,
                    isFinal: data.isFinal || false,
                    price: data.price,
                    deleteCallback: deleteDialog,
                    viewProject: viewProject,
                    hasTranslations,
                    translationsCount,
                });
            }
        }
        setTableData(newData);
    };

    useEffect(() => {
        getInspirations();
    }, []);

    const handleSearch = (value: string, dataIndex: string) => {
        setSearchText({
            ...searchText,
            [dataIndex]: value,
        });
    };

    const handleReset = (dataIndex: string) => {
        setSearchText((prevSearchText) => ({
            ...prevSearchText,
            [dataIndex]: '',
        }));
        if (searchInputRef.current[dataIndex]) {
            searchInputRef.current[dataIndex]!.input!.value = '';
        }
    };

    const getColumnSearchProps = (dataIndex: keyof TemplateTableItemType) => ({
        filterDropdown: ({ setSelectedKeys, selectedKeys }: any) => (
            <Input
                ref={(node) => {
                    if (node) {
                        searchInputRef.current[dataIndex] = node;
                    }
                }}
                placeholder={`Search ${dataIndex}`}
                value={selectedKeys[0]}
                onChange={(e) => {
                    setSelectedKeys(e.target.value ? [e.target.value] : []);
                    handleSearch(e.target.value, dataIndex);
                    // Reset other search fields
                    Object.keys(searchText).forEach((key) => {
                        if (key !== dataIndex) {
                            handleReset(key);
                        }
                    });
                }}
                style={{ width: 200, marginBottom: 8, display: 'inline-flex' }}
                suffix={
                    selectedKeys[0] ? (
                        <CloseCircleFilled
                            onClick={() => handleReset(dataIndex)}
                            style={{ cursor: 'pointer' }}
                        />
                    ) : (
                        <SearchOutlined />
                    )
                }
            />
        ),
        filterIcon: (filtered: boolean) => (
            <SearchOutlined style={{ color: filtered ? '#1890ff' : undefined }} />
        ),
        onFilter: (value: string, record: TemplateTableItemType) =>
            record && record[dataIndex]?.toString().toLowerCase().includes((value as string).toLowerCase()),
        filteredValue: searchText[dataIndex] ? [searchText[dataIndex]] : null,
    });

    const columns: ColumnsType<TemplateTableItemType> = [
        {
            title: '',
            key: 'thumbnail',
            dataIndex: 'thumbnail',
            width: 50,
            render: (url: string) => <img src={url} height={200} width={200} alt="Inspiration thumbnail" />,
        },
        // @ts-ignore
        {
            title: 'Template Name',
            width: 100,
            dataIndex: 'inspirationName',
            key: 'inspirationName',
            ...getColumnSearchProps('inspirationName'),
        },
        // @ts-ignore
        {
            title: 'Template ID',
            width: 100,
            dataIndex: 'inspirationID',
            key: 'inspirationID',
            sorter: (a: TemplateTableItemType, b: TemplateTableItemType) =>
                a.inspirationID.localeCompare(b.inspirationID),
            ...getColumnSearchProps('inspirationID'),
        },
        {
            title: 'Is Final',
            width: 100,
            dataIndex: 'isFinal',
            key: 'isFinal',
            render: (value: boolean) => <b>{value ? "IS FINAL" : ""}</b>,
        },
        {
            title: 'Translations',
            width: 100,
            dataIndex: 'translationsCount',
            key: 'translations',
            render: (count: number, record: TemplateTableItemType) => (
                <span style={{ color: record.hasTranslations ? 'green' : 'red' }}>
                    {record.hasTranslations ? `${count} translation(s)` : 'No translations'}
                </span>
            ),
        },
        {
            title: '',
            key: 'operation',
            width: 100,
            render: (_: any, record: TemplateTableItemType) => (
                <div style={{
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "flex-end",
                }}>
                    <Button type='danger' onClick={() => record.viewProject(record.inspirationID)}>
                        View Template
                    </Button>
                    <Button
                        onClick={() => record.deleteCallback(record.inspirationID, record.isFinal)}
                        type="danger-light"
                    >
                        Delete
                    </Button>
                </div>
            ),
        },
    ];

    return (
        <div style={{
            width: "100%",
            height: "100%",
            display: "flex",
            justifyContent: "center"
        }}>
            <div style={{ width: "1400px", maxWidth: "100%" }}>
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