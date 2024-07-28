import React, { useRef, useState } from 'react';
import { Table, Modal, Image } from 'antd';
import { ExpandAltOutlined } from '@ant-design/icons';
import { is } from 'cypress/types/bluebird';
import Skeleton from 'react-loading-skeleton';


export type ProcessedImageType = { thumbUrl: string, url: string }
export interface StyleTableData {
    key: string;
    styleName: string;
    sourceImage: string;
    isFavorite: boolean;
    processedImages: ProcessedImageType[];
}



const StyleComparisonTable: React.FC<{ tableData: StyleTableData[] }> = ({ tableData }) => {
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [selectedImages, setSelectedImages] = useState<ProcessedImageType[]>([]);
    const previewContainerRef = useRef<HTMLDivElement>(null);

    const showModal = (images: ProcessedImageType[]) => {
        setSelectedImages(images);
        setIsModalVisible(true);
    };

    const handleCancel = () => {
        setIsModalVisible(false);
    };

    const columns = [
        {
            title: 'Style Name',
            dataIndex: 'styleName',
            key: 'styleName',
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
                            onClick={() => showModal(images)}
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
                open={isModalVisible}
                onCancel={handleCancel}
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
        </div>
    );
};

export default StyleComparisonTable;