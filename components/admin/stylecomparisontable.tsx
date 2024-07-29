import React, { useRef, useState } from 'react';
import { Table, Modal, Image, message } from 'antd';
import { ExpandAltOutlined } from '@ant-design/icons';
import { is } from 'cypress/types/bluebird';
import Skeleton from 'react-loading-skeleton';
import { render } from 'react-dom';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { FIRESTORE_COLLECTION } from '@backend_constants';
import { getDB } from '@lib/firebase/firebaseConfig';
import { DB_StyleImageObjectType } from '@db_types';
import { API_StyleCreation_DeleteImageStyle } from '@redux/api_endpoints/style_management.api.endpoint';


export type ProcessedImageType = { thumbUrl: string, url: string }
export interface StyleTableData {
    key: string;
    styleName: string;
    sourceImage: string;
    isFavorite: boolean;
    processedImages: ProcessedImageType[];
}



const StyleComparisonTable: React.FC<{ tableData: StyleTableData[] }> = ({ tableData }) => {
    const [isAddStyleModalVisible, setIsAddStyleModalVisible] = useState(false);
    const [deleteModalProps, setDeleteModalProps] = useState<{ visible: boolean, styleID: string, styleName: string }>({ visible: false, styleID: '', styleName: '' });
    const [selectedImages, setSelectedImages] = useState<ProcessedImageType[]>([]);
    const previewContainerRef = useRef<HTMLDivElement>(null);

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
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <span>{text}</span>
                    {record.isFavorite && <span>⭐</span>}
                </div>
            ),
        },
        {
            title: 'Actions',
            dataIndex: 'styleName',
            key: 'styleName',
            render: (text: string, record: StyleTableData) => (
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexDirection: "column" }}>
                    {record && <span onClick={() => toggleIsFavorite(record.key)} className={`border-2 py-1 px-2 rounded-lg cursor-pointer`}>{record.isFavorite ? "Undo Favorite" : "Make Favorite"}</span>}
                    {!record.isFavorite && <span onClick={() => handleDelete(record.key, record.styleName)} className={`py-1 px-2 rounded-lg bg-red-900 text-white cursor-pointer`}>Delete Style 🗑️</span>}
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
                    {images.slice(0, 20).map((img, index) => (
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
                    {images.length > 20 && (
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
        </div>
    );
};

export default StyleComparisonTable;