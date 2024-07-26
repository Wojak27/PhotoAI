import React, { useState, useEffect } from 'react';
import { Modal, message } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';
import { AuthType, useFirestoreHooks } from '@providers/auth_provider';
import { FIRESTORE_COLLECTION } from '@backend_constants';
import StyleComparisonTable, { StyleTableData } from './stylecomparisontable';
import { ArtPlusIcon } from '@components/artsifai_design/artsifai_icons';
import { set } from 'lodash';

interface PreviewImage {
    file: File;
    preview: string;
}

const ImageStyles: React.FC = () => {
    const [isModalVisible, setIsModalVisible] = useState(false);

    const [styleTableData, setStyleTableData] = useState<StyleTableData[]>([]);

    useEffect(() => {
        setStyleTableData(dummyData);
    }, []);
    const [testImages, setTestImages] = useState<string[]>([
        "/20230104_Landing Page_Header_1.jpg",
    ]);
    const [newImages, setNewImages] = useState<PreviewImage[]>([]);
    const { getDocumentFromFirebase }: AuthType = useFirestoreHooks();

    const onShowModal = () => {
        // setIsModalVisible(true);
    };

    useEffect(() => {
        fetchTestImages();
    }, []);

    const fetchTestImages = async () => {
        const doc = await getDocumentFromFirebase(FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.TEST_IMAGES);
        if (doc && doc.images) {
            setTestImages(doc.images);
        }
    };

    const showModal = () => {
        setIsModalVisible(true);
    };

    const handleTestImageCancel = () => {
        setIsModalVisible(false);
        setNewImages([]);
    };

    const handleTestImageFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (files) {
            const newPreviewImages: PreviewImage[] = Array.from(files).map(file => ({
                file,
                preview: URL.createObjectURL(file)
            }));
            setNewImages(prevImages => [...prevImages, ...newPreviewImages]);
        }
    };

    const handleTestImagesUpload = async () => {
        if (testImages.length + newImages.length > 20) {
            message.error('Maximum of 20 test images allowed.');
            return;
        }

        try {

            message.success('Images uploaded successfully.');
        } catch (error) {
            console.error("Error uploading files: ", error);
            message.error('Failed to upload images.');
        }
    };

    const handleRemove = async (url: string) => {

    };

    return (
        <div style={{ padding: '24px' }}>
            <h2>Image Styles</h2>
            <button
                onClick={showModal}
                style={{
                    marginBottom: '20px',
                    backgroundColor: "blue",
                    padding: "0.5em",
                    color: "white",
                    borderRadius: "5px",
                    border: "none",
                    cursor: "pointer"
                }}
            >
                Manage Test Images
            </button>

            {testImages.length > 0 ? (
                <div style={{
                    overflowX: 'auto',
                    whiteSpace: 'nowrap',
                    marginBottom: '20px',
                    padding: '10px',
                    border: '1px solid #e8e8e8',
                    borderRadius: '5px'
                }}>
                    {testImages.map((url, index) => (
                        <div key={index} style={{ display: 'inline-block', marginRight: '10px' }}>
                            <img
                                src={url}
                                alt={`Test Image ${index + 1}`}
                                style={{ width: '100px', height: '100px', objectFit: 'cover' }}
                            />
                        </div>
                    ))}
                </div>
            ) : (
                <div style={{ marginBottom: '20px', padding: '10px', border: '1px solid #e8e8e8', borderRadius: '5px' }}>
                    <p>No test images available. Please add some using the "Manage Test Images" button.</p>
                </div>
            )}
            <StyleComparisonTable tableData={styleTableData} />

            {
                testImages.length > 0 &&
                <button
                    style={{ position: 'fixed', right: '50px', bottom: '50px', fontSize: '30px', backgroundColor: "purple", padding: "0.5em", borderRadius: "50%", color: "white" }}
                    onClick={onShowModal}
                >
                    <ArtPlusIcon />
                </button>}

            <Modal
                title="Manage Test Images"
                visible={isModalVisible}
                onCancel={handleTestImageCancel}
                footer={null}
                width={800}
            >
                <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleTestImageFileSelect}
                    style={{ marginBottom: '20px' }}
                />
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
                    {newImages.map((image, index) => (
                        <div key={index} style={{ position: 'relative', width: '120px' }}>
                            <img
                                src={image.preview}
                                alt={`New Image ${index + 1}`}
                                style={{ width: '100%', height: '120px', objectFit: 'cover' }}
                            />
                            <DeleteOutlined
                                onClick={() => setNewImages(newImages.filter((_, i) => i !== index))}
                                style={{
                                    position: 'absolute',
                                    top: '5px',
                                    right: '5px',
                                    backgroundColor: 'rgba(255, 255, 255, 0.7)',
                                    padding: '5px',
                                    borderRadius: '50%',
                                    cursor: 'pointer'
                                }}
                            />
                        </div>
                    ))}
                </div>
                {newImages.length > 0 && (
                    <button
                        onClick={handleTestImagesUpload}
                        style={{
                            backgroundColor: "green",
                            padding: "0.5em",
                            color: "white",
                            borderRadius: "5px",
                            border: "none",
                            cursor: "pointer"
                        }}
                    >
                        Confirm Upload
                    </button>
                )}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', marginTop: '20px' }}>
                    {testImages.map((url, index) => (
                        <div key={index} style={{ position: 'relative', width: '120px' }}>
                            <img
                                src={url}
                                alt={`Test Image ${index + 1}`}
                                style={{ width: '100%', height: '120px', objectFit: 'cover' }}
                            />
                            <DeleteOutlined
                                onClick={() => handleRemove(url)}
                                style={{
                                    position: 'absolute',
                                    top: '5px',
                                    right: '5px',
                                    backgroundColor: 'rgba(255, 255, 255, 0.7)',
                                    padding: '5px',
                                    borderRadius: '50%',
                                    cursor: 'pointer'
                                }}
                            />
                        </div>
                    ))}
                </div>
            </Modal>
        </div>
    );
};

export default ImageStyles;

const dummyData: StyleTableData[] = [
    {
        key: '1',
        styleName: 'Vintage',
        sourceImage: '/pick1_a.jpg',
        isFavorite: true,
        processedImages: [
            "/20230104_Landing Page_Header_1.jpg",
            "/20230104_Landing Page_Header_1.jpg",
            "/20230104_Landing Page_Header_1.jpg",
            "/20230104_Landing Page_Header_1.jpg",
            "/20230104_Landing Page_Header_1.jpg",
            "/20230104_Landing Page_Header_1.jpg",
            "/20230104_Landing Page_Header_1.jpg",
            "/20230104_Landing Page_Header_1.jpg",
            "/20230104_Landing Page_Header_1.jpg",
        ],
    },
    {
        key: '2',
        styleName: 'Old',
        isFavorite: false,
        sourceImage: '/pick1_a.jpg',
        processedImages: [
            "/20230104_Landing Page_Header_1.jpg",
            "/20230104_Landing Page_Header_1.jpg",
            "/20230104_Landing Page_Header_1.jpg",
            "/20230104_Landing Page_Header_1.jpg",
            "/20230104_Landing Page_Header_1.jpg",
            "/20230104_Landing Page_Header_1.jpg",
            "/20230104_Landing Page_Header_1.jpg",
            "/20230104_Landing Page_Header_1.jpg",
            "/20230104_Landing Page_Header_1.jpg",
        ],
    },
    {
        key: '3',
        styleName: 'Oldschool',
        sourceImage: '/pick1_a.jpg',
        isFavorite: false,
        processedImages: [
            "/20230104_Landing Page_Header_1.jpg",
            "/20230104_Landing Page_Header_1.jpg",
            "/20230104_Landing Page_Header_1.jpg",
            "/20230104_Landing Page_Header_1.jpg",
            "/20230104_Landing Page_Header_1.jpg",
            "/20230104_Landing Page_Header_1.jpg",
            "/20230104_Landing Page_Header_1.jpg",
            "/20230104_Landing Page_Header_1.jpg",
            "/20230104_Landing Page_Header_1.jpg",
        ],
    }
];