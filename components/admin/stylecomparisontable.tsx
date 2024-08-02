import React, { useEffect, useRef, useState } from 'react';
import { Table, Modal, Image, message, Form, Input, Select, Button } from 'antd';
import { ExpandAltOutlined } from '@ant-design/icons';
import { is } from 'cypress/types/bluebird';
import Skeleton from 'react-loading-skeleton';
import { render } from 'react-dom';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { FIRESTORE_COLLECTION } from '@backend_constants';
import { getDB } from '@lib/firebase/firebaseConfig';
import { DB_StyleImageObjectType } from '@db_types';
import { API_StyleCreation_DeleteImageStyle } from '@redux/api_endpoints/style_management.api.endpoint';
import { PriceType } from '@backend_types';
import { TEST_IMAGES_LIMIT } from './imagestyleslist';


export type ProcessedImageType = { thumbUrl: string, url: string }
export interface StyleTableData {
    key: string;
    styleName: string;
    sourceImage: string;
    price: PriceType | null;
    isFavorite: boolean;
    processedImages: ProcessedImageType[];
}



const StyleComparisonTable: React.FC<{ tableData: StyleTableData[] }> = ({ tableData }) => {
    const [isAddStyleModalVisible, setIsAddStyleModalVisible] = useState(false);
    const [deleteModalProps, setDeleteModalProps] = useState<{ visible: boolean, styleID: string, styleName: string }>({ visible: false, styleID: '', styleName: '' });
    const [selectedImages, setSelectedImages] = useState<ProcessedImageType[]>([]);
    const previewContainerRef = useRef<HTMLDivElement>(null);
    const [editModalProps, setEditModalProps] = useState<{ open: boolean, documentId: string, styleName: string }>({ open: false, documentId: '', styleName: '' });

    const showAddStyleModal = (images: ProcessedImageType[]) => {
        setSelectedImages(images);
        setIsAddStyleModalVisible(true);
    };

    const handleAddStyleCancel = () => {
        setIsAddStyleModalVisible(false);
    };

    const handleDelete = (styleID: string, styleName: string) => {
        setDeleteModalProps({ visible: true, styleID: styleID, styleName: styleName });
    }
    const handleEditImageStyle = (styleID: string, styleName: string) => {
        setEditModalProps({ open: true, documentId: styleID, styleName: styleName });
    }

    const toggleIsFavorite = async (key: string) => {
        try {
            // 1. Get a reference to the document
            const docRef = doc(getDB(), FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.IMAGE_STYLES, key);

            // 2. Fetch the current document
            const docSnap = await getDoc(docRef);

            if (!docSnap.exists()) {
                throw new Error('Document not found');
            }

            const document = docSnap.data() as DB_StyleImageObjectType;

            if (document.currencies === undefined) {
                message.error('Please set the price for this style first');
                return;
            }
            // 3. Update the isFavorite value
            await updateDoc(docRef, {
                isFavorite: !document.isFavorite
            });
            message.success('Updated successfully');
            return
        } catch (error) {
            console.error('Error toggling favorite status:', error);
            message.error('Failed to update favorite status');
            throw error;
        }

    }
    //give me emoji star if isFavorite is true
    const columns = [
        {
            title: 'Style Name',
            dataIndex: 'styleName',
            key: 'styleName',
            render: (text: string, record: StyleTableData) => (
                <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', flexDirection: "column" }}>
                    <span><b>Name:</b>{record.isFavorite && <span>⭐</span>}&nbsp;{text}</span>
                    <span><b>Price:</b> {record.price ? "SEK: " + record.price["SEK"] : "not set"}</span>

                </div>
            ),
        },
        {
            title: 'Actions',
            dataIndex: 'styleName',
            key: 'styleName',
            render: (text: string, record: StyleTableData) => (
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexDirection: "column" }}>
                    {record && <span onClick={() => toggleIsFavorite(record.key)} className={`border-2 py-1 px-2 rounded-lg w-full text-center cursor-pointer`}>{record.isFavorite ? "Undo Favorite" : "Make Favorite"}</span>}
                    {<span onClick={() => handleEditImageStyle(record.key, record.styleName)} className={`py-1 px-2 rounded-lg w-full text-center bg-blue-500 text-white cursor-pointer`}>Edit Style 📝</span>}
                    {!record.isFavorite && <span onClick={() => handleDelete(record.key, record.styleName)} className={`py-1 px-2 w-full text-center rounded-lg bg-red-900 text-white cursor-pointer`}>Delete Style 🗑️</span>}
                </div>
            ),
        },
        {
            title: 'Source Style',
            dataIndex: 'sourceImage',
            key: 'sourceImage',
            render: (text: string) => (
                <Image
                    src={text}
                    alt="Source Style"
                    width={200}
                    height={200}
                    style={{ objectFit: 'cover' }}
                />
            ),
        },
        {
            title: 'Processed Test Images',
            dataIndex: 'processedImages',
            key: 'processedImages',
            render: (images: ProcessedImageType[]) => (
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    {images.slice(0, TEST_IMAGES_LIMIT).map((img, index) => (
                        img.thumbUrl && img.thumbUrl !== '' ?
                            <Image
                                key={index}
                                src={img.thumbUrl}
                                alt={`Processed Image ${index + 1}`}
                                width={200}
                                height={200}
                                style={{ objectFit: 'cover' }}
                                preview={{
                                    getContainer: () => previewContainerRef.current as HTMLElement,
                                    src: img.url,
                                }}
                            /> : <Skeleton width={200} height={200} />
                    ))}
                    {images.length > TEST_IMAGES_LIMIT && (
                        <ExpandAltOutlined
                            onClick={() => showAddStyleModal(images)}
                            style={{ fontSize: '24px', cursor: 'pointer' }}
                        />
                    )}
                </div>
            ),
        },
    ];

    return (
        <div style={{ padding: '24px' }}>
            <h2>Style Comparison Table</h2>
            <Table pagination={{ position: ["topLeft", "bottomLeft"] }} columns={columns} dataSource={tableData} style={{ overflow: "auto" }} />
            <div
                ref={previewContainerRef}
                style={{
                    position: 'fixed',
                    top: '50%',
                    left: '50%',
                    zIndex: 1000,
                }}
            />
            <Modal
                title="All Processed Images"
                open={isAddStyleModalVisible}
                onCancel={handleAddStyleCancel}
                footer={null}
                width={800}
            >
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center' }}>
                    {selectedImages.map((img, index) => (
                        img.thumbUrl && img.thumbUrl !== '' ?
                            <Image
                                key={index}
                                src={img.thumbUrl}
                                alt={`Processed Image ${index + 1}`}
                                width={150}
                                height={150}
                                style={{ objectFit: 'cover' }}
                            /> : <Skeleton width={150} height={150} />
                    ))}
                </div>
            </Modal>

            <Modal
                title="Delete Style"
                open={deleteModalProps.visible}
                okButtonProps={{ danger: true }}
                onOk={async () => {
                    // delete style
                    const result = await API_StyleCreation_DeleteImageStyle(deleteModalProps.styleID);
                    if (result) {
                        message.success('Style deleted successfully');
                    } else {
                        message.error('Failed to delete style');
                    }
                    setDeleteModalProps({ visible: false, styleID: '', styleName: '' });
                }
                }
                onCancel={() => setDeleteModalProps({ visible: false, styleID: '', styleName: '' })}
            >
                <p>Are you sure you want to delete {deleteModalProps.styleName} style?</p>
            </Modal>
            <EditImageStyleModal visible={editModalProps.open} onCancel={() => setEditModalProps({ open: false, documentId: '', styleName: '' })} styleID={editModalProps.documentId} />
        </div>
    );
};

interface EditModalProps {
    visible: boolean;
    onCancel: () => void;
    styleID: string;
}

const EditImageStyleModal: React.FC<EditModalProps> = ({ visible, onCancel, styleID: styleID }) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchDocument = async () => {
            if (visible) {
                try {
                    const docRef = doc(getDB(), FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.IMAGE_STYLES, styleID);
                    const docSnap = await getDoc(docRef);
                    if (docSnap.exists()) {
                        const data = docSnap.data() as DB_StyleImageObjectType;
                        form.setFieldsValue({
                            styleName: data.styleName,
                            currency: data.currencies?.SEK ? 'SEK' : undefined,
                            amount: data.currencies?.SEK,
                        });
                    }
                } catch (error) {
                    console.error('Error fetching document:', error);
                    message.error('Failed to fetch document');
                }
            }
        };

        fetchDocument();
    }, [visible, styleID, form]);

    const handleSubmit = async (values: any) => {
        setLoading(true);
        try {
            const docRef = doc(getDB(), FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.IMAGE_STYLES, styleID);
            await updateDoc(docRef, {
                styleName: values.styleName,
                currencies: {
                    SEK: parseInt(values.amount),
                },
            });
            message.success('Document updated successfully');
            onCancel();
        } catch (error) {
            console.error('Error updating document:', error);
            message.error('Failed to update document');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            open={visible}
            title="Edit Style"
            onCancel={onCancel}
            footer={null}
            className="max-w-md"
        >
            <Form form={form} onFinish={handleSubmit} layout="vertical">
                <Form.Item
                    name="styleName"
                    label="Style Name"
                    rules={[{ required: true, message: 'Please enter the style name' }]}
                >
                    <Input className="w-full" />
                </Form.Item>
                <Form.Item
                    name="currency"
                    label="Currency"
                    rules={[{ required: true, message: 'Please select a currency' }]}
                >
                    <Select className="w-full">
                        <Select.Option value="SEK">SEK</Select.Option>
                    </Select>
                </Form.Item>
                <Form.Item
                    name="amount"
                    label="Amount"
                    rules={[{ required: true, message: 'Please enter the amount' }]}
                >
                    <Input type="number" className="w-full" />
                </Form.Item>
                <Form.Item>
                    <div className="flex justify-end space-x-2">
                        <Button onClick={onCancel}>Cancel</Button>
                        <Button className='bg-blue-600' type="primary" htmlType="submit" loading={loading}>
                            Save
                        </Button>
                    </div>
                </Form.Item>
            </Form>
        </Modal>
    );
};


export default StyleComparisonTable;