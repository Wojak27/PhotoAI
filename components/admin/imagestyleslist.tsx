import React, { useState, useEffect } from 'react';
import { Checkbox, Input, Modal, Spin, Switch, Upload, message } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';
import { AuthType, useFirestoreHooks } from '@providers/auth_provider';
import { FIRESTORE_COLLECTION } from '@backend_constants';
import StyleComparisonTable, { ProcessedImageType, StyleTableData } from './stylecomparisontable';
import { ArtPlusIcon } from '@components/artsifai_design/artsifai_icons';
import { DB_ImageType, DB_StyleImageExamplesType, DB_StyleImageObjectType } from '@db_types';
import { ADMIN_BACKEND_PATHS } from '@constants/routes';
import axios from 'axios';
import { useDocument, useCollectionData } from 'react-firebase-hooks/firestore'
import { getDB, getFirebaseToken } from '@lib/firebase/firebaseConfig';
import { API_StyleCreation_CreateImageStyle } from '@redux/api_endpoints/style_management.api.endpoint';

interface PreviewImage {
    file: File;
    preview: string;
}

export interface StyleTableDataRaw {
    styleID: string
    styleData: DB_StyleImageObjectType
    styleExamples: DB_StyleImageExamplesType
}

export const TEST_IMAGES_LIMIT = 30;
const MAX_DIMENSION = 1024;

const ImageStyles: React.FC = () => {
    const [isModalVisible, setIsModalVisible] = useState(false);

    const [styleTableData, setStyleTableData] = useState<StyleTableData[]>([]);
    const [testImages, setTestImages] = useState<DB_ImageType[]>([]);
    const [newImages, setNewImages] = useState<PreviewImage[]>([]);
    const { getDocumentFromFirebase }: AuthType = useFirestoreHooks();
    const [isUploadModalVisible, setIsUploadModalVisible] = useState(false);
    const [showOriginalColors, setShowOriginalColors] = useState(false);
    const [styleTableDataRaw, setStyleTableDataRaw] = useState<StyleTableDataRaw[]>([]);
    const [snapshotImageStyles, loadingImageStyles, errorImageStyles] = useCollectionData(query(collection(
        getDB(),
        FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.IMAGE_STYLES
    )))
    const [snapshotExamples, loadingExamples, errorExamples] = useCollectionData(query(collection(
        getDB(),
        FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.IMAGE_STYLE_EXAMPLE_IMAGES
    )))

    const [isTableLoading, setIsTableLoading] = useState(true);


    useEffect(() => {
        // setStyleTableData(dummyData);
        fetchTestImages();
    }, []);

    useEffect(() => {
        // Manage the data from the snapshot here
        if ((loadingExamples || loadingImageStyles) && !isTableLoading) {
            setIsTableLoading(true);
            return;
        }
        if ((errorExamples || errorImageStyles) && isTableLoading) {
            setIsTableLoading(false);
            message.error('Failed to load data');
            console.log(errorExamples, errorImageStyles);
            return;
        }
        if (!snapshotImageStyles || !snapshotExamples) {
            return;
        }
        // If we have data from both collections, we can now create the table data
        const imageStyles: { [key: string]: DB_StyleImageObjectType } = {};
        snapshotImageStyles.forEach((doc) => {
            const data: DB_StyleImageObjectType = doc as any
            imageStyles[data.styleID] = data;
        })

        // Assign the examples to the styles
        const styleTableData: StyleTableDataRaw[] = [];
        snapshotExamples.forEach((doc) => {
            const data: DB_StyleImageExamplesType = doc as any
            const styleID = data.styleID;
            try {
                if (imageStyles[styleID]) {
                    styleTableData.push({
                        styleID,
                        styleData: imageStyles[styleID],
                        styleExamples: data
                    })
                }

            } catch (e) {
                console.error(e)
                message.error('Failed to load data for style: ' + styleID);
            }
        })

        // Now we can create the table data
        setStyleTableDataRaw(styleTableData);


    }, [snapshotImageStyles, snapshotExamples, loadingImageStyles, loadingExamples, errorImageStyles, errorExamples])

    useEffect(() => {
        if (!isTableLoading) {
            setIsTableLoading(true);
        }
        const tableData: StyleTableData[] = styleTableDataRaw.map((styleData) => {
            const { styleID, styleData: style, styleExamples } = styleData;
            let processedImages: ProcessedImageType[] = [];
            const styleColorThumb = styleExamples.exampleImagesThumbnail.styleColor;
            const origColorThumb = styleExamples.exampleImagesThumbnail.origColor;
            const styleColor = styleExamples.exampleImages.styleColor;
            const origColor = styleExamples.exampleImages.origColor;
            if (showOriginalColors) {
                processedImages = styleData.styleExamples.processingImages.map(img_name => origColorThumb[img_name] ? { thumbUrl: origColorThumb[img_name].imageSrc, url: origColor[img_name].imageSrc } : { thumbUrl: '', url: '' });
            } else {
                processedImages = styleData.styleExamples.processingImages.map(img_name => styleColorThumb[img_name] ? { thumbUrl: styleColorThumb[img_name].imageSrc, url: styleColor[img_name].imageSrc } : { thumbUrl: '', url: '' });
            }
            console.log("Style Data", styleData);

            return {
                key: styleID,
                price: styleData.styleData.currencies || null,
                styleName: style.styleName,
                sourceImage: style.styleImage || '',
                isFavorite: style.isFavorite,
                processedImages
            }
        })
        setStyleTableData(tableData);
        setIsTableLoading(false);
    }, [styleTableDataRaw, showOriginalColors])



    const fetchTestImages = async () => {
        const doc = await getDocumentFromFirebase(FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.TEST_IMAGES_DOC);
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

    interface ImageFile {
        file: File;
        // Add other properties if needed
    }

    const resizeImage = (file: File): Promise<File> => {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (event: ProgressEvent<FileReader>) => {
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    let width = img.width;
                    let height = img.height;

                    if (width > height) {
                        if (width > MAX_DIMENSION) {
                            height *= MAX_DIMENSION / width;
                            width = MAX_DIMENSION;
                        }
                    } else {
                        if (height > MAX_DIMENSION) {
                            width *= MAX_DIMENSION / height;
                            height = MAX_DIMENSION;
                        }
                    }

                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    ctx?.drawImage(img, 0, 0, width, height);

                    canvas.toBlob((blob) => {
                        if (blob) {
                            resolve(new File([blob], file.name, { type: 'image/jpeg' }));
                        } else {
                            throw new Error('Failed to create blob from canvas');
                        }
                    }, 'image/jpeg');
                };
                img.src = event.target?.result as string;
            };
            reader.readAsDataURL(file);
        });
    };

    const [isTestImageUploadLoading, setIsTestImageUploadLoading] = useState(false);

    const handleTestImagesModalUpload = async (): Promise<void> => {
        if (newImages.length > TEST_IMAGES_LIMIT) {
            message.error(`You can only have a maximum of ${TEST_IMAGES_LIMIT} test images.`);
            return;
        }
        setIsTestImageUploadLoading(true);
        try {
            const formData = new FormData();
            const resizedImages: ImageFile[] = await Promise.all(newImages.map(async (image: ImageFile) => {
                const resizedFile = await resizeImage(image.file);
                return { ...image, file: resizedFile };
            }));

            resizedImages.forEach(image => {
                formData.append(image.file.name, image.file);
            });

            const headers = await getFirebaseToken();
            await axios.post(ADMIN_BACKEND_PATHS.UPDATE_TEST_IMAGES, formData, headers);
            message.success('Images uploaded successfully.');
            fetchTestImages();
            handleTestImageModalCancel();
        } catch (error) {
            console.error("Error uploading files: ", error);
            message.error('Failed to upload images.');
        }
        setIsTestImageUploadLoading(false);
    };

    const handleImageStyleUpload = async (file: File, styleName: string) => {
        console.log('Uploading file:', file);
        const response: boolean = await API_StyleCreation_CreateImageStyle(file, styleName);
        if (response) {
            message.success('Style uploaded successfully.');
        } else {
            message.error('Failed to upload style.');
        };
        setIsUploadModalVisible(false);
    }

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
            <Checkbox checked={showOriginalColors} onChange={() => setShowOriginalColors(p => !p)} >
                Show Original Colors
            </Checkbox>
            <StyleComparisonTable tableData={styleTableData} />

            {
                testImages.length > 0 &&
                <button
                    style={{ position: 'fixed', right: '50px', bottom: '50px', fontSize: '30px', backgroundColor: "purple", padding: "0.5em", borderRadius: "50%", color: "white" }}
                    onClick={() => setIsUploadModalVisible(true)}
                >
                    <ArtPlusIcon />
                </button>}

            <Modal
                title="Manage Test Images"
                open={isModalVisible}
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
                        disabled={isTestImageUploadLoading}
                        onClick={handleTestImagesModalUpload}
                        style={{
                            backgroundColor: "white",
                            padding: "0.5em",
                            borderRadius: "5px",
                            border: "1px solid black",
                            cursor: "pointer",
                            display: "flex",
                            flexDirection: "row",
                        }}
                    >
                        {isTestImageUploadLoading ? <Spin /> : ""}
                        Confirm Changes
                    </button>
                )}
            </Modal>
            <AntdImageUploadModal isOpen={isUploadModalVisible} onClose={() => setIsUploadModalVisible(false)} onUpload={handleImageStyleUpload} />
        </div>
    );
};

export default ImageStyles;

import { PlusOutlined } from '@ant-design/icons';
import type { RcFile, UploadProps } from 'antd/es/upload';
import type { UploadFile } from 'antd/es/upload/interface';
import { collection, query } from 'firebase/firestore';
import { set } from 'lodash';
import { is } from 'cypress/types/bluebird';
import { Spinner } from 'react-bootstrap';

interface AntdImageUploadModalProps {
    isOpen: boolean;
    onClose: () => void;
    onUpload: (file: File, styleName: string) => void;
}

const AntdImageUploadModal: React.FC<AntdImageUploadModalProps> = ({ isOpen, onClose, onUpload }) => {
    const [fileList, setFileList] = useState<UploadFile[]>([]);
    const [previewOpen, setPreviewOpen] = useState(false);
    const [previewImage, setPreviewImage] = useState('');
    const [previewTitle, setPreviewTitle] = useState('');
    const [styleName, setStyleName] = useState('');

    const handleCancel = () => setPreviewOpen(false);

    const handlePreview = async (file: UploadFile) => {
        if (!file.url && !file.preview) {
            file.preview = await getBase64(file.originFileObj as RcFile);
        }
        setPreviewImage(file.url || (file.preview as string));
        setPreviewOpen(true);
        setPreviewTitle(file.name || file.url!.substring(file.url!.lastIndexOf('/') + 1));
    };

    const handleChange: UploadProps['onChange'] = ({ fileList: newFileList }) => {
        setFileList(newFileList);
    };

    const uploadButton = (
        <div>
            <PlusOutlined />
            <div style={{ marginTop: 8 }}>Upload</div>
        </div>
    );

    return (
        <Modal
            open={isOpen}
            title="Create New Style"
            footer={null}
            onCancel={onClose}
        >
            <Input
                placeholder="Enter style name"
                value={styleName}
                onChange={(e) => setStyleName(e.target.value)}
                style={{ marginBottom: 16 }}
            />
            <Upload
                listType="picture-card"
                fileList={fileList}
                onPreview={handlePreview}
                onChange={handleChange}
                accept='image/png, image/jpeg, image/jpg'
                beforeUpload={(file) => {
                    const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png';
                    if (!isJpgOrPng) {
                        message.error('You can only upload JPG/PNG file!');
                    }
                    const isLt2M = file.size / 1024 / 1024 < 2;
                    if (!isLt2M) {
                        message.error('Image must smaller than 2MB!');
                    }
                    return isJpgOrPng && isLt2M;
                }}
            >
                {fileList.length >= 1 ? null : uploadButton}
            </Upload>
            <Modal open={previewOpen} title={previewTitle} footer={null} onCancel={handleCancel}>
                <img alt="example" style={{ width: '100%' }} src={previewImage} />
            </Modal>
            {
                fileList.length > 0 && styleName &&
                <button
                    style={{ backgroundColor: "green", padding: "0.5em", color: "white", borderRadius: "5px", border: "none", cursor: "pointer" }}
                    onClick={() => {
                        onUpload(fileList[0].originFileObj as File, styleName)
                        setFileList([]);
                        setStyleName('');
                    }}
                >
                    Confirm and Process Style
                </button>
            }
        </Modal>
    );
};

const getBase64 = (file: RcFile): Promise<string> =>
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (error) => reject(error);
    });