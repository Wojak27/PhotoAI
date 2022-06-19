import Protected from "@components/admin/protected"
import { ADMIN_BACKEND_PATH } from "@constants/routes"
import { getFirebaseToken } from "@lib/firebase/firebaseConfig"
import { useModalHooks } from "@providers/modal_provider"
import { ModalHooksType } from "@redux/types"
import { Button, Form, Input, List, Space, Table, Tag } from "antd"
import { ColumnsType, TablePaginationConfig } from "antd/lib/table"
import { FilterValue, SorterResult } from "antd/lib/table/interface"
import axios from "axios"
import { Params } from "next/dist/server/router"
import { FC, useEffect, useState } from "react"
import { TiPlusOutline } from "react-icons/ti"
import { IoReloadOutline } from "react-icons/io5"
import { BsFillTrashFill } from 'react-icons/bs'

function Mail() {

    const newEmailModal: ModalHooksType = useModalHooks()
    const deleteEmailModal: ModalHooksType = useModalHooks()
    const resendEmailModal: ModalHooksType = useModalHooks()

    interface DataType {
        key: string;
        title: string;
        to: string;
        data:any;
        message: string;
        tags: string[];
    }

    const columns: ColumnsType<DataType> = [
        {
            title: 'To',
            dataIndex: 'to',
            key: 'to',
            render: text => <a>{text}</a>,
        },
        {
            title: 'Title',
            dataIndex: 'title',
            key: 'title',
        },
        {
            title: 'Message',
            dataIndex: 'message',
            key: 'message',
        },
        {
            title: 'Tags',
            key: 'tags',
            dataIndex: 'tags',
            render: (_: any, { tags }: any) => (
                <>
                    {tags.map((tag: any) => {
                        let color = tag === "DELIVERED" ? 'green' : tag === "PENDING" ? 'geekblue' : "red";
                        if (tag === 'loser') {
                            color = 'volcano';
                        }
                        return (
                            <Tag color={color} key={tag}>
                                {tag.toUpperCase()}
                            </Tag>
                        );
                    })}
                </>
            ),
        },
        {
            title: 'Action',
            key: 'action',
            render: (_: any, record: any) => (
                <Space size="middle">
                    <Button color="red" type="primary" style={{ backgroundColor: "red", borderColor: "red" }} onClick={()=>onDeleteEmailModal(record)}><BsFillTrashFill color={"white"} size={20} /> &nbsp; Delete</Button>
                    <Button color="blue" type="dashed" style={{ borderColor: "blue" }}  onClick={()=>onResendEmailModal(record)}><IoReloadOutline color={"blue"} size={20}/>&nbsp; Resend</Button>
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

    const [emailData, setEmailData] = useState<DataType[]>([])

    const [loading, setLoading] = useState(false);
    const [pagination, setPagination] = useState<TablePaginationConfig>({
        current: 1,
        pageSize: 10,
    });

    const getMessages = async (params: Params = {}) => {
        setLoading(true)
        console.log("Get new mail", params)
        const header = await getFirebaseToken()
        axios.get(ADMIN_BACKEND_PATH.GET_EMAILS + "/" + ((params?.pagination?.current || 1) - 1) + "?pageSize=" + (pagination.pageSize || 10), header).then((res: any) => {
            console.log("res", res)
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
            setEmailData(data)
            setLoading(false);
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
    useEffect(() => {
        getMessages()
    }, [])

    const layout = {
        labelCol: { span: 2 },
    };

    const onResendEmail = async(email:any)=>{
        const promise = new Promise(async (resolve:any, reject:any)=>{
            const formData = new FormData()
            formData.append("recipient", email.to)
            formData.append("message", email.message)
            formData.append("title", email.title)
            const header = await getFirebaseToken()
            await axios.post(ADMIN_BACKEND_PATH.RESEND_EMAIL+"/"+email.key, formData, header )
            getMessages()
            resendEmailModal.onHideModal()
        })
        return promise
    }

    const onResendEmailModal = (email: any) => {
        console.log("Resend email:", email)
        resendEmailModal.onSetModalTitle("DELETE EMAIL")
        resendEmailModal.onSetModalContent(
            <span>
                Do you want to resend email: {email.message.subject}
            </span>
        )
        resendEmailModal.onSetModalFooter(
            <>
            <Button type="primary" onClick={()=>{resendEmailModal.onHideModal()}}>
                No
            </Button>
            <Button type="default" onClick={()=>{onResendEmail(email)}}>
                Yes
            </Button>
            </>
        )
        
        resendEmailModal.onShowModal()
    }

    const onDeleteEmail = async(id:string)=>{
        const promise = new Promise(async (resolve:any, reject:any)=>{
            const header = await getFirebaseToken()
            await axios.delete(ADMIN_BACKEND_PATH.DELETE_EMAIL+"/"+id, header )
            getMessages()
            deleteEmailModal.onHideModal()
        })
        return promise
    }

    const onDeleteEmailModal = (email: any) => {
        console.log("Delete email:", email)
        deleteEmailModal.onSetModalTitle("DELETE EMAIL")
        deleteEmailModal.onSetModalContent(
            <span>
                Do you want to delete email: {email.message.subject}
            </span>
        )
        deleteEmailModal.onSetModalFooter(
            <>
            <Button type="primary" onClick={()=>{deleteEmailModal.onHideModal()}}>
                No
            </Button>
            <Button type="default" onClick={()=>{onDeleteEmail(email.key)}}>
                Yes
            </Button>
            </>
        )
        
        deleteEmailModal.onShowModal()
    }

    const sendNewEmail = (values: any) => {
        console.log("values: ", values)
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
            axios.post(ADMIN_BACKEND_PATH.SEND_EMAIL, formData, headers).then((res: any) => {
                console.log("Email sent: ", res)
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
        console.log("Params:", params)
        getMessages({
            pagination: params,
        });
    };



    return (
        <Protected>
            <Table columns={columns} dataSource={emailData} loading={loading} pagination={pagination} onChange={handleTableChange} />
            <Button type="primary" icon={<TiPlusOutline />} size={'large'} shape="circle" style={{ position: "fixed", right: "50px", bottom: "50px" }} onClick={onShowNewEmailModal} />
        </Protected>
    )
}


Mail.auth = true

export default Mail

