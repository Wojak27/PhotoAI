// pages/AdminPanel.tsx
import React, { useState, useEffect, useCallback } from "react";
import { Table, Input, Button, Popconfirm, Form, Modal, InputNumber, DatePicker, Select, Checkbox } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import "firebase/firestore";
import { getDB } from "@lib/firebase/firebaseConfig";
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, query, updateDoc, where } from "firebase/firestore";
import { FIRESTORE_COLLECTION } from "@backend_constants";
import { DB_Discount } from "@db_types";
import { toaster } from "@functions/functions";
import Protected from "@components/admin/protected";
import dayjs from "dayjs";
import { parse } from "path";

const db = getDB();

// Add a new discount document to Firestore
async function addDiscount(discount: DB_Discount): Promise<boolean> {
    try {
        const docRef = await addDoc(collection(db, FIRESTORE_COLLECTION.DISCOUNTS._), discount);
        return true;
    } catch (e) {
        console.error("Error adding discount: ", e);
        return false;
    }
}

// Delete a discount document from Firestore
async function deleteDiscount(key: string): Promise<boolean> {
    const discountDoc = doc(collection(db, FIRESTORE_COLLECTION.DISCOUNTS._), key);
    const existingDoc = await getDoc(discountDoc);
    if (existingDoc.exists()) {
        await deleteDoc(discountDoc);
        return true;
    } else {
        console.error(`Discount ${key} does not exist`);
        return false;
    }
}

function DiscountPanel(): JSX.Element {
    const [form] = Form.useForm();
    const [discountCodes, setDiscountCodes] = useState<any>([]);
    const [editingKey, setEditingKey] = useState("");
    const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
    const [modalData, setModalData] = useState<any>(undefined); // [isEditMode, data
    const [isEditMode, setIsEditMode] = useState(false);
    const [canMakeMain, setCanMakeMain] = useState(false);

    // find if there is a main discount code in the list
    useEffect(() => {
        const mainDiscount = discountCodes.find((discount: DB_Discount) => discount.main);
        if (mainDiscount) {
            setCanMakeMain(false);
        } else {
            setCanMakeMain(true);
        }
    }, [discountCodes]);

    useEffect(() => {
        // Fetch discount codes from Firestore
        fetchData();
    }, []);

    const fetchData = async () => {
        const discountCodesRef = query(collection(db, FIRESTORE_COLLECTION.DISCOUNTS._));
        const snapshot = await getDocs(discountCodesRef);
        const codes = snapshot.docs.map((doc) => ({
            key: doc.id,
            ...doc.data(),
        }));

        setDiscountCodes(codes);
    };

    const isEditing = (record: any) => record.key === editingKey;


    const cancel = () => {
        setEditingKey("");
    };

    const removeDiscount = async (key: any) => {
        const newDiscountsList = discountCodes.filter((item: any) => item.key !== key);

        // Remove the discount code from Firestore
        const success = await deleteDiscount(key);

        if (!success) {
            toaster.error("Failed to delete discount code");
        } else {
            toaster.success("Discount code deleted successfully");
        }

        setDiscountCodes(newDiscountsList);
    };

    const showModal = () => {
        setIsModalVisible(true);
        setModalData(undefined);
        console.log("showModal")
    };

    const hideModal = () => {
        setIsModalVisible(false);
        setModalData(undefined);
    };

    const handleCancel = () => {
        setIsModalVisible(false);
        setModalData(undefined);
    };

    const handleAddNew = async (newCodeData: DB_Discount) => {
        setModalData(undefined);

        // Add a new discount code to Firestore
        const success = await addDiscount(newCodeData);
        if (!success) {
            toaster.error("Failed to add discount code");
        } else {
            toaster.success("Discount code added successfully");
        }
        setIsModalVisible(false);
        // Fetch the updated discount codes
        fetchData();
    };

    const handleEdit = (key: any) => {
        const editedData = discountCodes.find((item: any) => item.key === key);
        console.log(editedData);
        editedData.value = parseInt(editedData.value);
        setModalData(editedData);
        setIsModalVisible(true);
    }



    // This function updates a discount document in Firestore
    async function editDiscount(discount: DB_Discount): Promise<boolean> {
        try {
            // get the collection
            const discountCollection = collection(db, FIRESTORE_COLLECTION.DISCOUNTS._);

            // construct the query
            const q = query(discountCollection, where("code", "==", discount.code));

            // get the documents matching the query
            const querySnapshot = await getDocs(q);

            // there should be only one document in your case, get the first one
            if (!querySnapshot.empty) {
                const docSnapshot = querySnapshot.docs[0];

                // get the document reference
                const docRef = doc(db, FIRESTORE_COLLECTION.DISCOUNTS._, docSnapshot.id);

                // update the document
                await updateDoc(docRef, discount);
                hideModal();
                await fetchData();
                return true;
            } else {
                console.error("No matching discount found");
                return false;
            }
        } catch (e) {
            console.error("Error updating discount: ", e);
            return false;
        }
    }



    const columns = [
        {
            title: "Code",
            dataIndex: "code",
        },
        {
            title: "Text",
            dataIndex: "text",
            render: (text: string) => (
                <div style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {text}
                </div>
            ),
        },
        {
            title: "Discount",
            dataIndex: "value",
        },
        {
            title: "Type",
            dataIndex: "type",
        },
        {
            title: "Start date",
            dataIndex: "startDate",
            render: (_: any, record: any) => {
                return (<div>
                    {record.startDate.toDate().toLocaleDateString()}
                </div>);
            }
        },
        {
            title: "End date",
            dataIndex: "endDate",
            render: (_: any, record: any) => {
                return (<div>
                    {record.endDate.toDate().toLocaleDateString()}
                </div>);
            }
        },
        {
            title: "Main Page",
            dataIndex: "main",
            render: (_: any, record: any) => {
                return (<Checkbox checked={record.main || false} disabled={true} />);
            }
        },
        {
            title: "operation",
            dataIndex: "operation",
            render: (_: any, record: any) => {
                const editable = isEditing(record);
                return (<div className="flex flex-row justify-start">
                    <Popconfirm title="Sure to delete?" onConfirm={() => removeDiscount(record.key)}>
                        <div className="border-1 border-red-800 text-red-800">
                            <a style={{ marginLeft: 8 }} className="">Delete</a>
                        </div>
                    </Popconfirm>
                    <div className="border-1 border-green-800 text-green-800">
                        <a style={{ marginLeft: 8 }} onClick={() => handleEdit(record.key)}>Edit</a>
                    </div>
                </div>);
            },
        },
    ];

    const mergedColumns = columns.map((col) => {

        return {
            ...col,
            onCell: (record: any) => ({
                record,
                dataIndex: col.dataIndex,
                title: col.title,
                editing: isEditing(record),
            }),
        };
    });

    return (
        <Protected>
            <div>
                <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={showModal}
                    style={{ marginBottom: 16 }}
                    className="bg-blue-500 hover:bg-blue-700"
                >
                    Add a discount code
                </Button>
                <Table
                    components={{
                        body: {
                            cell: EditableCell,
                        },
                    }}
                    bordered
                    dataSource={discountCodes}
                    columns={mergedColumns}
                    rowClassName="editable-row"
                    pagination={{
                        onChange: cancel,
                    }}
                />
                <DiscountModal
                    visible={isModalVisible}
                    onCancel={handleCancel}
                    onSubmit={modalData!! ? editDiscount : handleAddNew}
                    isEditMode={isEditMode}
                    initialData={modalData}
                    canMakeMain={canMakeMain}
                />
            </div>
        </Protected>
    );
};

DiscountPanel.auth = true

export default DiscountPanel;

interface DiscountModalProps {
    visible: boolean;
    onCancel: () => void;
    onSubmit: (discount: DB_Discount) => void;
    isEditMode?: boolean;
    initialData?: DB_Discount;
    canMakeMain?: boolean;
}


const DiscountModal: React.FC<DiscountModalProps> = ({ visible, onCancel, onSubmit, isEditMode, initialData, canMakeMain }) => {
    const [form] = Form.useForm();
    const [discountType, setDiscountType] = useState<"currency" | "percent">("percent");

    const handleDiscountTypeChange = (value: "currency" | "percent") => {
        setDiscountType(value);
    };

    useEffect(() => {
        if (!initialData) {
            form.resetFields();
        }
    }, [initialData]);

    const handleSubmit = () => {
        form
            .validateFields()
            .then((values) => {
                const discount: DB_Discount = {
                    code: values.name,
                    text: values.text, // Add this line
                    type: discountType,
                    value: discountType === "percent" ? values.percentValue : values.currencyValue,
                    startDate: values.startDate?.toDate(),
                    endDate: values.endDate?.toDate(),
                    currency: values.currency || null,
                    maxUses: values.maxUses || null,
                    main: values.main || false,
                    uses: 0,
                };
                onSubmit(discount);
                form.resetFields();
            })
            .catch((errorInfo) => {
                console.error("Validation failed:", errorInfo);
            });
    };


    return (
        <Modal title="Add Discount" open={visible} onOk={handleSubmit} onCancel={onCancel}>
            <Form form={form}>
                <Form.Item label="Name" name="name" rules={[{ required: true }]} initialValue={initialData?.code || undefined}>
                    <Input disabled={initialData ? true : false} placeholder={initialData?.code} />
                </Form.Item>
                <Form.Item label="Text" name="text" rules={[{ required: true }]} initialValue={initialData?.text || undefined}>
                    <Input.TextArea />
                </Form.Item>
                <Form.Item label="Discount Type" name="discountType" rules={[{ required: true }]} initialValue={initialData?.type || "percent"}>
                    <Select onChange={handleDiscountTypeChange} disabled={initialData ? true : false}>
                        <Select.Option value="percent">Percentage</Select.Option>
                        <Select.Option value="currency">Currency</Select.Option>
                    </Select>
                </Form.Item>
                {discountType === "percent" ? (
                    <Form.Item label="Percentage Value" name="percentValue" rules={[{ required: true }]} initialValue={initialData?.value || undefined}>
                        <Input type="number" min={1} max={100} suffix="%" />
                    </Form.Item>
                ) : (
                    <Form.Item label="Currency Value" name="currencyValue" rules={[{ required: true }]} initialValue={initialData?.value || undefined} >
                        <Input type="number" min={0} />
                    </Form.Item>
                )}
                {/* @ts-ignore */}
                <Form.Item label="Start Date" name="startDate" rules={[{ required: true }]} initialValue={initialData ? dayjs(initialData.startDate.seconds * 1000) : dayjs()}>
                    <DatePicker className="w-full" />
                </Form.Item>
                {/* @ts-ignore */}
                <Form.Item label="End Date" name="endDate" rules={[{ required: true }]} initialValue={initialData ? dayjs(initialData.endDate.seconds * 1000) : dayjs()} >
                    <DatePicker className="w-full" />
                </Form.Item>
                <Form.Item label="Main Page" name="main" valuePropName="checked" initialValue={initialData?.main || undefined}>
                    <Checkbox disabled={canMakeMain ? false : (initialData?.main === true) ? false : true} />
                </Form.Item>
            </Form>
        </Modal>
    );
};



const EditableCell: React.FC<any> = ({
    editing,
    dataIndex,
    title,
    inputType,
    record,
    index,
    children,
    ...restProps
}) => {
    const inputNode = inputType === "number" ? <InputNumber /> : <Input />;
    return (
        <td {...restProps}>
            {editing ? (
                <Form.Item
                    name={dataIndex}
                    style={{
                        margin: 0,
                    }}
                    rules={[
                        {
                            required: true,
                            message: `Please input ${title}!`,
                        },
                    ]}
                >
                    {inputNode}
                </Form.Item>
            ) : (
                children
            )}
        </td>
    );
};

