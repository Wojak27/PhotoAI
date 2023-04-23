// pages/AdminPanel.tsx

import React, { useState, useEffect } from "react";
import { Table, Input, Button, Popconfirm, Form, Modal, InputNumber, DatePicker, Select } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import firebase from "firebase/app";
import "firebase/firestore";
import { getDB } from "@lib/firebase/firebaseConfig";
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, query, updateDoc } from "firebase/firestore";
import { FIRESTORE_COLLECTION } from "@backend_constants";
import { DB_Discount } from "@db_types";
import { toaster } from "@functions/functions";
import Protected from "@components/admin/protected";

const db = getDB();

async function updateDiscount(key: string, row: DB_Discount): Promise<boolean> {
    const discountDoc = doc(collection(db, FIRESTORE_COLLECTION.DISCOUNTS._), key);
    const existingDoc = await getDoc(discountDoc);
    if (existingDoc.exists()) {
        await updateDoc(discountDoc, row);
        console.log(`Discount ${key} updated successfully`);
        return true;
    } else {
        console.error(`Discount ${key} does not exist`);
        return false;
    }
}

// Add a new discount document to Firestore
async function addDiscount(discount: DB_Discount): Promise<boolean> {
    try {
        const docRef = await addDoc(collection(db, FIRESTORE_COLLECTION.DISCOUNTS._), discount);
        console.log(`Discount added with ID: ${docRef.id}`);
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
        console.log(`Discount ${key} deleted successfully`);
        return true;
    } else {
        console.error(`Discount ${key} does not exist`);
        return false;
    }
}

function AdminPanel(): JSX.Element {
    const [form] = Form.useForm();
    const [discountCodes, setDiscountCodes] = useState<any>([]);
    const [editingKey, setEditingKey] = useState("");
    const [isModalVisible, setIsModalVisible] = useState(false);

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

    const remove = async (key: any) => {
        const newData = discountCodes.filter((item: any) => item.key !== key);

        // Remove the discount code from Firestore
        const success = await deleteDiscount(key);

        if (!success) {
            toaster.error("Failed to delete discount code");
        } else {
            toaster.success("Discount code deleted successfully");
        }

        setDiscountCodes(newData);
    };

    const showModal = () => {
        setIsModalVisible(true);
    };

    const handleCancel = () => {
        setIsModalVisible(false);
    };

    const handleAddNew = async (newCodeData: DB_Discount) => {
        setIsModalVisible(false);

        // Add a new discount code to Firestore
        console.log("Adding new discount code: ", newCodeData)
        const success = await addDiscount(newCodeData);
        if (!success) {
            toaster.error("Failed to add discount code");
        } else {
            toaster.success("Discount code added successfully");
        }

        // Fetch the updated discount codes
        fetchData();
    };

    const columns = [
        {
            title: "Code",
            dataIndex: "code",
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
            title: "operation",
            dataIndex: "operation",
            render: (_: any, record: any) => {
                const editable = isEditing(record);
                return (<div>
                        <Popconfirm title="Sure to delete?" onConfirm={() => remove(record.key)}>
                            <a style={{ marginLeft: 8 }}>Delete</a>
                        </Popconfirm>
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
                <DiscountModal visible={isModalVisible} onCancel={handleCancel} onSubmit={handleAddNew} />
            </div>
        </Protected>
    );
};

AdminPanel.auth = true

export default AdminPanel;

interface DiscountModalProps {
    visible: boolean;
    onCancel: () => void;
    onSubmit: (discount: DB_Discount) => void;
}

const DiscountModal: React.FC<DiscountModalProps> = ({ visible, onCancel, onSubmit }) => {
    const [form] = Form.useForm();
    const [discountType, setDiscountType] = useState<"currency" | "percentage">("percentage");

    const handleDiscountTypeChange = (value: "currency" | "percentage") => {
        setDiscountType(value);
    };

    const handleSubmit = () => {
        form
            .validateFields()
            .then((values) => {
                const discount: DB_Discount = {
                    code: values.name,
                    type: discountType,
                    value: discountType === "percentage" ? values.percentValue : values.currencyValue,
                    startDate: values.startDate.toDate(),
                    endDate: values.endDate.toDate(),
                    currency: values.currency || null,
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
                <Form.Item label="Name" name="name" rules={[{ required: true }]}>
                    <Input />
                </Form.Item>
                <Form.Item label="Discount Type" name="discountType" rules={[{ required: true }]}>
                    <Select defaultValue="percentage" onChange={handleDiscountTypeChange}>
                        <Select.Option value="percent">Percentage</Select.Option>
                        <Select.Option value="currency">Currency</Select.Option>
                    </Select>
                </Form.Item>
                {discountType === "percentage" ? (
                    <Form.Item label="Percentage Value" name="percentValue" rules={[{ required: true }]}>
                        <Input type="number" min={1} max={100} suffix="%" />
                    </Form.Item>
                ) : (
                    <Form.Item label="Currency Value" name="currencyValue" rules={[{ required: true }]}>
                        <Input type="number" min={0} />
                    </Form.Item>
                )}
                <Form.Item label="Start Date" name="startDate" rules={[{ required: true }]}>
                    <DatePicker />
                </Form.Item>
                <Form.Item label="End Date" name="endDate" rules={[{ required: true }]}>
                    <DatePicker />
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

