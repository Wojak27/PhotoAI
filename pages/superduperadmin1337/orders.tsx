import { ModalHooksType } from "@/types/componentTypes"
import Protected from "components/admin/protected"
import { ArtPlusIcon, ArtReloadIcon, ArtTrashIcon } from "components/artsifai_design/artsifai_icons"
import { ADMIN_BACKEND_PATHS } from "@constants/routes"
import { getFirebaseToken } from "@lib/firebase/firebaseConfig"
import { useModalHooks } from "@providers/modal_provider"
import { Button, Form, Input, List, Space, Table, Tag } from "antd"
import { ColumnsType, TablePaginationConfig } from "antd/lib/table"
import { FilterValue, SorterResult } from "antd/lib/table/interface"
import axios from "axios"
import { FC, useEffect, useState } from "react"
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection, query } from 'firebase/firestore';
import { getDB } from '../../lib/firebase/firebaseConfig';
import { FIRESTORE_COLLECTION } from '../../_backend/functions/src/constants/routes_firestore';
import { DB_Order_Type } from '../../_backend/functions/src/constants/DB_TYPES';
import { BillingAddress, GELATTO_ORDER_RESPONSE_TYPE } from "@backend_types"
import { timeSince } from "@functions/functions"

function Orders() {

    const newEmailModal: ModalHooksType = useModalHooks()
    const deleteEmailModal: ModalHooksType = useModalHooks()
    const resendEmailModal: ModalHooksType = useModalHooks()

    interface DataType {
        key: string;
        order_id: string;
        klarna_reference: string;
        created_at: string;
        originalAmount: number;
        purchaseCurrency: string,
        purchaseCountry:string,
        orderLines: any
        locale:string
        shipping_reference: BillingAddress
        gelattoResponse: GELATTO_ORDER_RESPONSE_TYPE

    }

    const columns: ColumnsType<DataType> = [
        {
            title: 'Order ID',
            dataIndex: 'order_id',
            key: 'order_id',
            render: text => <span>{text}</span>,
        },
        {
            title: 'Klarna reference',
            dataIndex: 'klarna_reference',
            key: 'klarna_reference',
        },
        {
            title: 'Created',
            dataIndex: 'created_at',
            key: 'created_at',
            render:text=><span>{text ? timeSince(Date.parse(text)) + " ago" : "NaN"}</span>
        },
        {
            title: 'Original Amount',
            dataIndex: 'originalAmount',
            key: 'originalAmount',
        },
        {
            title: 'Currency',
            dataIndex: 'purchaseCurrency',
            key: 'purchaseCurrency',
        },
         {
            title: 'Purchase country',
            dataIndex: 'purchaseCountry',
            key: 'purchaseCountry',
        },
        {
            title: 'Locale',
            dataIndex: 'locale',
            key: 'locale',
        },
        {
            title: 'Order Lines',
            dataIndex: "orderLines",
            key: 'orderLines',
            render: (_: any, record: any) => (
                <Space size="middle">
                    <Button onClick={() => { }}>Show order details</Button>
                </Space>
            ),
        },
        {
            title: 'Shipping reference',
            dataIndex: "shipping_reference",
            key: 'shipping_reference',
            render: (_: any, record: any) => (
                <Space size="middle">
                    <Button onClick={() => { }}>Show shipping details</Button>
                </Space>
            ),
        },
        {
            title: 'Gelatto response',
            dataIndex: "gelattoResponse",
            key: 'gelattoResponse',
            render: (_: any, record: any) => (
                <Space size="middle">
                    {
                        _ ? 
                        <Button onClick={() => { }}>Show details</Button>
                        : "No response"
                    }
                </Space>
            ),
        },
    ];

    const [orders, loading, error] = useCollection(query(collection(getDB(), FIRESTORE_COLLECTION.USER_TABLES.ORDERS.USER_ORDERS)))
    console.log("orders: ", orders)

    const [tableData, setTableData] = useState<DataType[]>([])
    useEffect(() => {
        if (!orders) return
        setTableData([])
        console.log("fdata: ", orders)
        orders.forEach((doc) => {
            const data: DB_Order_Type = doc.data() as any
            setTableData((p: any) => [
                ...p,
                {
                    key: data.order_id,
                    order_id: data.order_id,
                    klarna_reference: data.klarna_reference,
                    created_at: data.created_at,
                    originalAmount: data.original_order_amount,
                    purchaseCurrency: data.purchase_currency,
                    purchaseCountry: data.purchase_country,
                    orderLines: data.order_lines,
                    shipping_reference: data.shipping_address,
                    gelattoResponse: data.gelattoOrderResponse,
                    locale:data.locale
                },
            ])
        })
    }, [orders])
    const [pagination, setPagination] = useState<TablePaginationConfig>({
        current: 1,
        pageSize: 10,
    });

    const layout = {
        labelCol: { span: 2 },
    };

    return (
        <Protected>
            <Table columns={columns} dataSource={tableData} loading={loading} pagination={pagination} onChange={()=>{}} />
            <Button type="primary" icon={<ArtPlusIcon />} size={'large'} shape="circle" style={{ position: "fixed", right: "50px", bottom: "50px" }} onClick={()=>{}} />
        </Protected>
    )
}


Orders.auth = true

export default Orders

