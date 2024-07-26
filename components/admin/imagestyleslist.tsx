import React, { useState, useEffect } from 'react';
import { Modal, message } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';
import { AuthType, useFirestoreHooks } from '@providers/auth_provider';
import { FIRESTORE_COLLECTION } from '@backend_constants';
import firebase from '@lib/firebase/firebaseConfig';
import StyleComparisonTable from './stylecomparisontable';

interface PreviewImage {
    file: File;
    preview: string;
}

const ImageStyles: React.FC = () => {
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [testImages, setTestImages] = useState<string[]>([
        "/20230104_Landing Page_Header_1.jpg",
    ]);
    const [newImages, setNewImages] = useState<PreviewImage[]>([]);
    const { getDocumentFromFirebase }: AuthType = useFirestoreHooks();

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

    const handleCancel = () => {
        setIsModalVisible(false);
        setNewImages([]);
    };

    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (files) {
            const newPreviewImages: PreviewImage[] = Array.from(files).map(file => ({
                file,
                preview: URL.createObjectURL(file)
            }));
            setNewImages(prevImages => [...prevImages, ...newPreviewImages]);
        }
    };

    const handleUpload = async () => {
        if (testImages.length + newImages.length > 20) {
            message.error('Maximum of 20 test images allowed.');
            return;
        }

        try {
            const uploadPromises = newImages.map(async (image) => {
                const storageRef = firebase.storage().ref();
                const fileRef = storageRef.child(`test-images/${image.file.name}`);
                await fileRef.put(image.file);
                return fileRef.getDownloadURL();
            });

            const newUrls = await Promise.all(uploadPromises);
            const updatedImages = [...testImages, ...newUrls];

            await firebase.firestore().doc(FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.TEST_IMAGES).set({ images: updatedImages });

            setTestImages(updatedImages);
            setNewImages([]);
            setIsModalVisible(false);
            message.success('Images uploaded successfully.');
        } catch (error) {
            console.error("Error uploading files: ", error);
            message.error('Failed to upload images.');
        }
    };

    const handleRemove = async (url: string) => {
        try {
            const storageRef = firebase.storage().refFromURL(url);
            await storageRef.delete();

            const updatedImages = testImages.filter(img => img !== url);
            await firebase.firestore().doc(FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.TEST_IMAGES).set({ images: updatedImages });

            setTestImages(updatedImages);
            message.success('Image removed successfully.');
        } catch (error) {
            console.error("Error removing file: ", error);
            message.error('Failed to remove image.');
        }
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
            <StyleComparisonTable />

            <Modal
                title="Manage Test Images"
                visible={isModalVisible}
                onCancel={handleCancel}
                footer={null}
                width={800}
            >
                <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileSelect}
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
                        onClick={handleUpload}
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