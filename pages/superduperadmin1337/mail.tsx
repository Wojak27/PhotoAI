import Protected from "@components/admin/protected"
import { ADMIN_BACKEND_PATH } from "@constants/routes"
import { getFirebaseToken } from "@lib/firebase/firebaseConfig"
import { useModalHooks } from "@providers/modal_provider"
import { ModalHooksType } from "@redux/types"
import { Button, Form, Input, List } from "antd"
import axios from "axios"
import { FC, useEffect, useState } from "react"
import { TiPlusOutline } from "react-icons/ti"

function Mail() {

    const newEmailModal: ModalHooksType = useModalHooks()
    const [emailData, setEmailData] = useState<any>()

    useEffect(() => {
        const getMessages = async () => {
            console.log("Get new mail")
            const header = await getFirebaseToken()
            axios.get(ADMIN_BACKEND_PATH.GET_EMAILS, header).then((res: any) => {
                console.log("res", res)
                setEmailData(res.data.docs)
            })
        }
        getMessages()
    }, [])

    const layout = {
        labelCol: { span: 2 },
    };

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
    return (
        <Protected>
            <div style={{ display: "grid", placeItems: "center" }}>
                <div style={{ width: "700px" }}>
                    <h3 style={{marginBottom:"20px"}}>
                        <u>
                            Sent messages:
                        </u>
                    </h3>
                    <List
                        itemLayout="horizontal"
                        dataSource={emailData}
                        renderItem={(item: any) => (
                            <List.Item>
                                <List.Item.Meta
                                    title={<span style={{ display: "flex", gap: "10px" }}><b>Title:</b> {item.message.subject}</span>}
                                    description={`Send to: ${item.to}`}
                                />
                                <b>
                                    Message:
                                </b>
                                <br />
                                {item.message.text}
                            </List.Item>
                        )}
                    />
                </div>
            </div>
            <Button type="primary" icon={<TiPlusOutline />} size={'large'} shape="circle" style={{ position: "fixed", right: "50px", bottom: "50px" }} onClick={onShowNewEmailModal} />
        </Protected>
    )
}


Mail.auth = true

export default Mail

