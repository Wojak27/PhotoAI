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
            title: 'Created at',
            dataIndex: 'created_at',
            key: 'created_at',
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
        // {
        //     title: 'Tags',
        //     key: 'tags',
        //     dataIndex: 'tags',
        //     render: (_: any, { tags }: any) => (
        //         <>
        //             {tags.map((tag: any) => {
        //                 let color = tag === "DELIVERED" ? 'green' : tag === "PENDING" ? 'geekblue' : "red";
        //                 if (tag === 'loser') {
        //                     color = 'volcano';
        //                 }
        //                 return (
        //                     <Tag color={color} key={tag}>
        //                         {tag.toUpperCase()}
        //                     </Tag>
        //                 );
        //             })}
        //         </>
        //     ),
        // },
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

    // const data: DataType[] = [
    //     {
    //         key: '1',
    //         name: 'John Brown',
    //         age: 32,
    //         address: 'New York No. 1 Lake Park',
    //         tags: ['nice', 'developer'],
    //     },
    //     {
    //         key: '2',
    //         name: 'Jim Green',
    //         age: 42,
    //         address: 'London No. 1 Lake Park',
    //         tags: ['loser'],
    //     },
    //     {
    //         key: '3',
    //         name: 'Joe Black',
    //         age: 32,
    //         address: 'Sidney No. 1 Lake Park',
    //         tags: ['cool', 'teacher'],
    //     },
    // ];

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

    const getMessages = async (params: any = {}) => {
        const header = await getFirebaseToken()
        axios.get(ADMIN_BACKEND_PATHS.GET_EMAILS + "/" + ((params?.pagination?.current || 1) - 1) + "?pageSize=" + (pagination.pageSize || 10), header).then((res: any) => {
            const data = res.data.docs.res.map((item: any, index: number) => {
                return {
                    key: item.id,
                    to: item.data.to,
                    title: item.data.message.subject,
                    message: item.data.message.text,
                    data: item.data,
                    tags: item.data.delivery?.state === "SUCCESS" ? ["DELIVERED"] : item.data.delivery?.state === "PENDING" ? ["PENDING"] : item.data.delivery?.state === "ERROR" ? ["ERROR"] : ["PENDING"],
                }
            })
            setPagination((p: any) => {
                return {
                    ...params.pagination,
                    total: res.data.docs.total
                    // 200 is mock data, you should read it from server
                    // total: data.totalCount,
                }
            });
        })
    }

    const layout = {
        labelCol: { span: 2 },
    };

    const onResendEmail = async (email: any) => {
        const promise = new Promise(async (resolve: any, reject: any) => {
            const formData = new FormData()
            formData.append("recipient", email.to)
            formData.append("message", email.message)
            formData.append("title", email.title)
            const header = await getFirebaseToken()
            await axios.post(ADMIN_BACKEND_PATHS.RESEND_EMAIL + "/" + email.key, formData, header)
            getMessages()
            resendEmailModal.onHideModal()
        })
        return promise
    }

    const onResendEmailModal = (email: any) => {
        resendEmailModal.onSetModalTitle("DELETE EMAIL")
        resendEmailModal.onSetModalContent(
            <span>
                Do you want to resend email: {email.message.subject}
            </span>
        )
        resendEmailModal.onSetModalFooter(
            <>
                <Button type="primary" onClick={() => { resendEmailModal.onHideModal() }}>
                    No
                </Button>
                <Button type="default" onClick={() => { onResendEmail(email) }}>
                    Yes
                </Button>
            </>
        )

        resendEmailModal.onShowModal()
    }

    const onDeleteEmail = async (id: string) => {
        const promise = new Promise(async (resolve: any, reject: any) => {
            const header = await getFirebaseToken()
            await axios.delete(ADMIN_BACKEND_PATHS.DELETE_EMAIL + "/" + id, header)
            getMessages()
            deleteEmailModal.onHideModal()
        })
        return promise
    }

    const onDeleteEmailModal = (email: any) => {
        deleteEmailModal.onSetModalTitle("DELETE EMAIL")
        deleteEmailModal.onSetModalContent(
            <span>
                Do you want to delete email: {email.message.subject}
            </span>
        )
        deleteEmailModal.onSetModalFooter(
            <>
                <Button type="primary" onClick={() => { deleteEmailModal.onHideModal() }}>
                    No
                </Button>
                <Button type="default" onClick={() => { onDeleteEmail(email.key) }}>
                    Yes
                </Button>
            </>
        )

        deleteEmailModal.onShowModal()
    }

    const sendNewEmail = (values: any) => {
        values = values.user
        const promise = new Promise(async (resolve: any, reject: any) => {
            const recipient = values.recipient
            const title = values.title
            const message = values.message
            const formData = new FormData()
            formData.append("recipient", recipient)
            formData.append("title", title)
            formData.append("message", message)
            const headers = await getFirebaseToken()
            axios.post(ADMIN_BACKEND_PATHS.SEND_EMAIL, formData, headers).then((res: any) => {
                newEmailModal.onHideModal()
                getMessages()
            }).catch((error: any) => {
                console.log("Error sending email:", error)
            })
        })
        return promise
    }

    const onShowNewEmailModal = () => {
        newEmailModal.onSetModalTitle("Create new Email")
        newEmailModal.onSetModalContent(
            <Form {...layout} name="nest-messages" onFinish={sendNewEmail}>
                <Form.Item name={['user', 'recipient']} label="Email" rules={[{ type: 'email', required: true }]}>
                    <Input />
                </Form.Item>
                <Form.Item name={['user', 'title']} label="Title" rules={[{ required: true }]}>
                    <Input />
                </Form.Item>
                <Form.Item name={['user', 'message']} label="Message" rules={[{ required: true }]}>
                    <Input.TextArea />
                </Form.Item>
                <Form.Item wrapperCol={{ offset: 0 }}>
                    <Button type="primary" htmlType="submit">
                        Submit
                    </Button>
                </Form.Item>
            </Form>
        )
        newEmailModal.onShowModal()
    }

    const handleTableChange = (
        params: any
    ) => {
        getMessages({
            pagination: params,
        });
    };



    return (
        <Protected>
            <Table columns={columns} dataSource={tableData} loading={loading} pagination={pagination} onChange={handleTableChange} />
            <Button type="primary" icon={<ArtPlusIcon />} size={'large'} shape="circle" style={{ position: "fixed", right: "50px", bottom: "50px" }} onClick={onShowNewEmailModal} />
        </Protected>
    )
}


Orders.auth = true

export default Orders

