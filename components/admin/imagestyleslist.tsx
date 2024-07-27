import React, { useState, useEffect } from 'react';
import { Modal, message } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';
import { AuthType, useFirestoreHooks } from '@providers/auth_provider';
import { FIRESTORE_COLLECTION } from '@backend_constants';
import StyleComparisonTable, { StyleTableData } from './stylecomparisontable';
import { ArtPlusIcon } from '@components/artsifai_design/artsifai_icons';
import { DB_ImageType } from '@db_types';
import { ADMIN_BACKEND_PATHS } from '@constants/routes';
import axios from 'axios';
import { getFirebaseToken } from '@lib/firebase/firebaseConfig';

interface PreviewImage {
    file: File;
    preview: string;
}

const TEST_IMAGES_LIMIT = 12;

const ImageStyles: React.FC = () => {
    const [isModalVisible, setIsModalVisible] = useState(false);

    const [styleTableData, setStyleTableData] = useState<StyleTableData[]>([]);
    const [testImages, setTestImages] = useState<DB_ImageType[]>([]);
    const [newImages, setNewImages] = useState<PreviewImage[]>([]);
    const { getDocumentFromFirebase }: AuthType = useFirestoreHooks();


    useEffect(() => {
        setStyleTableData(dummyData);
    }, []);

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

    const showManageTestImagesModal = async () => {
        try {
            const currentTestImages: PreviewImage[] = await Promise.all(
                testImages.map(async (image: DB_ImageType) => {
                    const response = await fetch(image.imageSrc);
                    const blob = await response.blob();
                    return {
                        file: new File([blob], image.name, { type: blob.type }),
                        preview: image.imageSrc
                    };
                })
            );

            setNewImages(currentTestImages);
            setIsModalVisible(true);
        } catch (error) {
            console.error('Error preparing images for modal:', error);
            // Handle the error appropriately, maybe show an error message to the user
        }
    };

    const handleTestImageModalCancel = () => {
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

    const handleTestImagesModalUpload = async () => {
        if (newImages.length > TEST_IMAGES_LIMIT) {
            message.error(`You can only have a maximum of ${TEST_IMAGES_LIMIT} test images.`);
            return;
        }

        try {
            const formData = new FormData();
            newImages.forEach(image => {
                formData.append(image.file.name, image.file);
            });
            const headers = await getFirebaseToken();
            await axios.post(ADMIN_BACKEND_PATHS.UPDATE_TEST_IMAGES, formData, headers)
            message.success('Images uploaded successfully.');
            fetchTestImages();
            handleTestImageModalCancel();
        } catch (error) {
            console.error("Error uploading files: ", error);
            message.error('Failed to upload images.');
        }
    };

    return (
        <div style={{ padding: '24px' }}>
            <h2>Test Images</h2>
            <button
                onClick={showManageTestImagesModal}
                style={{
                    border: "none",
                    cursor: "pointer"
                }}
                className='mb-4 bg-blue-600 py-2 px-4 text-white rounded-md'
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
                    borderRadius: '5px',
                    overflow: 'auto'
                }}>
                    {testImages.map((testImage: DB_ImageType, index: number) => (
                        <div key={index} style={{ display: 'inline-block', marginRight: '10px' }}>
                            <img
                                src={testImage.imageSrc}
                                alt={`Test Image ${index + 1}`}
                                style={{ width: '150px', height: '150px', objectFit: 'cover' }}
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
                onCancel={handleTestImageModalCancel}
                footer={null}
                width={800}
            >
                {
                    newImages.length < TEST_IMAGES_LIMIT &&
                    <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleTestImageFileSelect}
                        style={{ marginBottom: '20px' }}
                    />
                }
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
                        onClick={handleTestImagesModalUpload}
                        style={{
                            backgroundColor: "green",
                            padding: "0.5em",
                            color: "white",
                            borderRadius: "5px",
                            border: "none",
                            cursor: "pointer"
                        }}
                    >
                        Confirm Changes
                    </button>
                )}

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