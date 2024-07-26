import React, { useState } from 'react';
import { Table, Modal, Image } from 'antd';
import { ExpandAltOutlined } from '@ant-design/icons';

interface StyleData {
    key: string;
    styleName: string;
    sourceImage: string;
    processedImages: string[];
}

const dummyData: StyleData[] = [
    {
        key: '1',
        styleName: 'Vintage',
        sourceImage: '/pick1_a.jpg',
        processedImages: [
            "/20230104_Landing Page_Header_1.jpg",
            "/20230104_Landing Page_Header_1.jpg",
            "/20230104_Landing Page_Header_1.jpg",
        ],
    },
    {
        key: '2',
        styleName: 'Old',
        sourceImage: '/pick1_a.jpg',
        processedImages: [
            "/20230104_Landing Page_Header_1.jpg",
            "/20230104_Landing Page_Header_1.jpg",
            "/20230104_Landing Page_Header_1.jpg",
        ],
    },
    {
        key: '3',
        styleName: 'Oldschool',
        sourceImage: '/pick1_a.jpg',
        processedImages: [
            "/20230104_Landing Page_Header_1.jpg",
            "/20230104_Landing Page_Header_1.jpg",
            "/20230104_Landing Page_Header_1.jpg",
        ],
    }
];

const StyleComparisonTable: React.FC = () => {
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [selectedImages, setSelectedImages] = useState<string[]>([]);

    const showModal = (images: string[]) => {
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
                    width={100}
                    height={100}
                    style={{ objectFit: 'cover' }}
                />
            ),
        },
        {
            title: 'Processed Test Images',
            dataIndex: 'processedImages',
            key: 'processedImages',
            render: (images: string[]) => (
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    {images.slice(0, 3).map((img, index) => (
                        <Image
                            key={index}
                            src={img}
                            alt={`Processed Image ${index + 1}`}
                            width={50}
                            height={50}
                            style={{ objectFit: 'cover' }}
                        />
                    ))}
                    {images.length > 3 && (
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
            <Table columns={columns} dataSource={dummyData} />
            <Modal
                title="All Processed Images"
                visible={isModalVisible}
                onCancel={handleCancel}
                footer={null}
                width={800}
            >
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center' }}>
                    {selectedImages.map((img, index) => (
                        <Image
                            key={index}
                            src={img}
                            alt={`Processed Image ${index + 1}`}
                            width={150}
                            height={150}
                            style={{ objectFit: 'cover' }}
                        />
                    ))}
                </div>
            </Modal>
        </div>
    );
};

export default StyleComparisonTable;