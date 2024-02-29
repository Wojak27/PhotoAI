import Protected from "components/admin/protected"
import { ADMIN_BACKEND_PATHS } from "@constants/routes"
import { Button, Space, Table } from "antd"
import { ColumnsType, TablePaginationConfig } from "antd/lib/table"
import { useEffect, useState } from "react"
import { useCollection, useCollectionData } from 'react-firebase-hooks/firestore';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { getDB } from '../../lib/firebase/firebaseConfig';
import { FIRESTORE_COLLECTION } from '../../_backend/functions/src/constants/routes_firestore';
import { DB_OrderFulfillmentType, DB_Order_Type } from '../../_backend/functions/src/constants/DB_TYPES';
import { BillingAddress, GELATO_ORDER_RESPONSE_TYPE } from "@backend_types"
import { timeSince } from "@functions/functions"
import axios_ from "@functions/axios"
import { toaster } from '../../helper_functions/functions';
import { use } from "chai"
import { AuthType, useFirestoreHooks } from "@providers/auth_provider"



export function OrdersTable() {

    interface DataType {
        key: string;
        order_id: string;
        klarna_reference: string;
        created_at: string;
        originalAmount: number;
        purchaseCurrency: string,
        purchaseCountry: string,
        orderLines: any
        locale: string
        shipping_reference: BillingAddress
        gelattoResponse: GELATO_ORDER_RESPONSE_TYPE

    }

    const onRerunOrder = async (order_id: string) => {
        const submited = await API_Order_Rerun_Fulfillment(order_id)
        if (submited) {
            toaster.success("Order rerun submited")
        } else {
            toaster.error("Order rerun submission failed")
        }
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
            render: text => <span>{text ? timeSince(Date.parse(text)) + " ago" : "NaN"}</span>,
            sorter: (a, b) => Date.parse(a.created_at) - Date.parse(b.created_at),
            defaultSortOrder: 'descend',
        },
        {
            title: 'Original Amount',
            dataIndex: 'originalAmount',
            key: 'originalAmount',
            render: text => <span>{parseInt(text) / 100}</span>,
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
            title: 'Order rerun',
            dataIndex: "shipping_reference",
            key: 'Gelatto order rerun',
            render: (_: any, record: any) => (
                <Space size="middle">
                    <Button onClick={() => onRerunOrder(record.order_id)}>Recreate Order </Button>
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
    const [oFulfillment, setOFulfillment] = useState<{ [key: string]: DB_OrderFulfillmentType }>({})

    const getOrderFulfillment = async (order_id: string)=> {
        try {
            // Querying the collection for the specific order ID
            const orderFulfillmentRef = collection(getDB(), FIRESTORE_COLLECTION.USER_TABLES.ORDERS.ORDER_FULFILLMENT);
            const querySnapshot = await getDocs(query(orderFulfillmentRef, where("orderID", "==", order_id)));
            const fulfillmentData: DB_OrderFulfillmentType[] = [];
            querySnapshot.forEach((doc) => {
                // doc.data() is never undefined for query doc snapshots
                console.log(doc.id, " => ", doc.data().orderID, order_id);
                if (doc.data().orderID = order_id) {
                    fulfillmentData.push(doc.data() as DB_OrderFulfillmentType);
                }
            });

            if (fulfillmentData.length === 0) {
                console.log("No data found");
            }

            // Extracting data from the first document
            const orderFulfillmentData: DB_OrderFulfillmentType = querySnapshot.docs[0].data() as DB_OrderFulfillmentType;
            setOFulfillment((p: any) => ({
                ...p,
                [order_id]: orderFulfillmentData
            }))
        } catch (error) {
            console.error("Error fetching order fulfillment data:", error);
        }
    };

    const [tableData, setTableData] = useState<DataType[]>([])
    useEffect(() => {
        if (!orders) return
        setTableData([])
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
                    locale: data.locale
                },
            ])
        })
    }, [orders])




    return (
        <Table columns={columns} dataSource={tableData} loading={loading} sortDirections={["ascend", "descend"]} expandable={{
            expandedRowRender: (record) => {

                return (<span className="flex flex-col">
                    <p><b>Purchase country:</b> {record.purchaseCountry}</p>
                    <p>Projects:</p>
                    {console.log("record", record)}
                    {
                        record.orderLines?.map((item: any, i:number) => {
                            console.log(item)

                            return (<div key={i} className="flex gap-4 items-center border-y-2 p-2">
                                <img src={item.image_url} height={50} width={50} />
                                <p>{item.reference}
                                </p>
                                <p>
                                    <b>Price:
                                    </b>
                                    {item.total_amount / 100}{record.purchaseCurrency}
                                </p>

                                {oFulfillment[record.order_id] ? <a href={(oFulfillment[record.order_id].projectIDs[item.reference] as any).pdfUrl} target="_blank">Download PDF</a> : <p>PDF not ready</p>}
                            </div>)
                        })
                    }
                </span>)
            },
            rowExpandable: (record) => true,
            expandRowByClick: true,
            onExpand: (expanded, record) => getOrderFulfillment(record.order_id),
        }} />
    )


}

function Orders() {
    return (
        <Protected>
            <OrdersTable />
        </Protected>
    )
}

export const API_Order_Rerun_Fulfillment = async (order_id: string): Promise<boolean> => {
    const response = await axios_.get(ADMIN_BACKEND_PATHS.RERUN_ORDER_FULFILLMENT + "/" + order_id)
    if (response.status === 200) {
        return true
    }
    return false
}


Orders.auth = true

export default Orders

