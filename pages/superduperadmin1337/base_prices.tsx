import React, { useState, useEffect } from 'react';
import { Table, Form, Input, Button, Modal, Select, Tabs, notification } from 'antd';
import { doc, getDoc, getDocs, setDoc, collection } from "firebase/firestore";
import { getDB } from '@lib/firebase/firebaseConfig';
import Protected from '@components/admin/protected';
import { FIRESTORE_COLLECTION } from '@backend_constants';
import { toaster } from '@functions/functions';
import { CurrencyType, PriceType } from '@backend_types';
import { DB_StyleObjectType } from '@db_types';
import Column from 'antd/lib/table/Column';

interface BasePrice {
    key: string;
    price: number;
    currency: string;
}


interface StylePrice {
    key: string;
    styleName: string;
    stylePrice: PriceType;
}

interface ExchangeRate {
    key: string;
    rate: number;
}

const db = getDB();
const { TabPane } = Tabs;

function BasePrices() {
    const [basePrices, setBasePrices] = useState<BasePrice[]>([]);
    const [exchangeRates, setExchangeRates] = useState<ExchangeRate[]>([]);
    const [loading, setLoading] = useState(false);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [form] = Form.useForm();
    const [exchangeForm] = Form.useForm();
    const [styles, setStyles] = useState<DB_StyleObjectType[]>([]);
    const [stylePrices, setStylePrices] = useState<StylePrice[]>([]);

    const fetchStyles = async () => {
        setLoading(true);
        const stylesCollection = collection(db, FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.STYLES_ALL);
        const stylesSnapshot = await getDocs(stylesCollection);
        const stylesData: DB_StyleObjectType[] = stylesSnapshot.docs.map((doc) => {
            return {
                styleID: doc.id,
                ...doc.data(),
            } as DB_StyleObjectType;
        });
        setStyles(stylesData);
        setLoading(false);
    };

    const calculateStylePrices = () => {
        const stylePricesData: StylePrice[] = styles.map((style) => {
            let stylePrice: PriceType;
            if (exchangeRates.length === 0) {
                stylePrice = {
                    //@ts-ignore
                    'SEK': style.currencies || 0,
                };
            } else {
                stylePrice = exchangeRates.reduce((acc, exchangeRate) => {
                    const currency = exchangeRate.key.replace('SEK_', '');
                    const rate = exchangeRate.rate;
                    const priceInSEK = style.currencies?.['SEK'] || 0;
                    const price = priceInSEK * rate;
                    acc[currency] = price;
                    return acc;
                }, {} as PriceType);
            }
            return {
                key: style.styleID,
                styleName: style.styleName,
                stylePrice,
            };
        });
        setStylePrices(stylePricesData);
    };



    useEffect(() => {
        fetchStyles();
        fetchExchangeRates();
    }, []);

    useEffect(() => {
        calculateStylePrices();
    }, [styles, exchangeRates]);


    const fetchBasePrices = async () => {
        setLoading(true);
        const basePricesCollection = collection(db, FIRESTORE_COLLECTION.BASE_PRICES._);
        const basePricesSnapshot = await getDocs(basePricesCollection);
        const basePricesData: BasePrice[] = basePricesSnapshot.docs.map((doc) => {
            const data = doc.data();
            const currency = Object.keys(data)[0];
            return {
                key: doc.id,
                price: data[currency],
                currency: currency,
            } as BasePrice;
        });
        setBasePrices(basePricesData);
        setLoading(false);
    };


    const fetchExchangeRates = async () => {
        setLoading(true);
        const exchangeRatesCollection = collection(db, FIRESTORE_COLLECTION.EXCHANGE_RATES._);
        const exchangeRatesSnapshot = await getDocs(exchangeRatesCollection);
        const exchangeRatesData: ExchangeRate[] = exchangeRatesSnapshot.docs.map((doc) => ({
            key: doc.id,
            ...doc.data(),
        }) as ExchangeRate);
        setExchangeRates(exchangeRatesData);
        setLoading(false);
    };

    useEffect(() => {
        fetchBasePrices();
        fetchExchangeRates();
    }, []);

    const onFinish = async (values: BasePrice) => {
        const docRef = doc(collection(db, FIRESTORE_COLLECTION.BASE_PRICES._), values.key);
        const newData = {
            [values.currency]: values.price,
        };

        try {
            await setDoc(docRef, newData);
            toaster.success('Success: Base price has been added successfully.');
            form.resetFields();
            setIsModalVisible(false);
            fetchBasePrices();
        } catch (error) {
            console.error("Error writing document: " + error);
            toaster.error('Error: Failed to add base price. Please try again.');
        }
    };

    const onExchangeFinish = async (values: ExchangeRate) => {
        if (!/^SEK_.+$/.test(values.key)) {
            toaster.error('Error: Currency should be in the format SEK_<currency>.');
            return;
        }

        const docRef = doc(collection(db, FIRESTORE_COLLECTION.EXCHANGE_RATES._), values.key);
        const newData = {
            rate: values.rate,
        };

        try {
            await setDoc(docRef, newData);
            toaster.success('Success: Exchange rate has been added successfully.');
            exchangeForm.resetFields();
            setIsModalVisible(false);
            fetchExchangeRates();
        } catch (error) {
            console.error("Error writing document: " + error);
            toaster.error('Error: Failed to add exchange rate. Please try again.');
        }
    };

    const basePriceColumns = [
        { title: 'Document ID', dataIndex: 'key', key: 'key', },
        { title: 'Price', dataIndex: 'price', key: 'price', },
        { title: 'Currency', dataIndex: 'currency', key: 'currency', },
    ];

    const exchangeRateColumns = [
        { title: 'Currency', dataIndex: 'key', key: 'key', },
        { title: 'Exchange Rate', dataIndex: 'rate', key: 'rate', },
    ];

    const showModal = () => {
        setIsModalVisible(true);
    };

    const handleCancel = () => {
        setIsModalVisible(false);
    };

    return (
        <Protected>
            <div>
                <button
                    onClick={showModal}
                    className="inline-flex items-center px-4 py-2 bg-blue-500 text-white border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                    Add Price / Exchange Rate
                </button>

                <Modal title="Add Price" visible={isModalVisible} onCancel={handleCancel} footer={null}>
                    <Tabs defaultActiveKey="1">
                        <TabPane tab="Add Price" key="1">
                            <Form form={form} onFinish={onFinish}>
                                <Form.Item
                                    name="key"
                                    rules={[{ required: true, message: 'Please input the document id!' }]}
                                >
                                    <Input placeholder="Document ID" />
                                </Form.Item>
                                <Form.Item
                                    name="price"
                                    rules={[{ required: true, message: 'Please input the price!' }]}
                                >
                                    <Input type="number" placeholder="Price" />
                                </Form.Item>
                                <Form.Item
                                    name="currency"
                                    rules={[{ required: true, message: 'Please input the currency!' }]}
                                >
                                    <Select placeholder="Select a currency">
                                        <Select.Option value="SEK">SEK</Select.Option>
                                        <Select.Option value="EUR">EUR</Select.Option>
                                        {/* Add more currencies as options here */}
                                    </Select>
                                </Form.Item>
                                <Form.Item>
                                    <button
                                        type="submit"
                                        className="inline-flex items-center px-4 py-2 bg-blue-500 text-white border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                    >
                                        Submit
                                    </button>

                                </Form.Item>
                            </Form>
                        </TabPane>
                        <TabPane tab="Add Exchange Rate" key="2">
                            <Form form={exchangeForm} onFinish={onExchangeFinish}>
                                <Form.Item
                                    name="key"
                                    rules={[{ required: true, message: 'Please input the currency in the format SEK_<currency>!' }]}
                                >
                                    <Input placeholder="Currency (SEK_<currency>)" />
                                </Form.Item>
                                <Form.Item
                                    name="rate"
                                    rules={[{ required: true, message: 'Please input the exchange rate!' }]}
                                >
                                    <Input type="number" placeholder="Exchange Rate" />
                                </Form.Item>
                                <Form.Item>
                                    <button
                                        type="submit"
                                        className="inline-flex items-center px-4 py-2 bg-blue-500 text-white border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                    >
                                        Submit
                                    </button>

                                </Form.Item>
                            </Form>
                        </TabPane>
                        <TabPane tab="Style Prices" key="3">
                            <Table dataSource={stylePrices} loading={loading}>
                                <Column title="Style Name" dataIndex="styleName" key="styleName" />
                                {exchangeRates.map((exchangeRate) => {
                                    const currency = exchangeRate.key.replace('SEK_', '');
                                    return (
                                        <Column
                                            title={currency}
                                            key={currency}
                                            render={(text, record: StylePrice) => (
                                                <>
                                                    {/* @ts-ignore */}
                                                    <p>{record.stylePrice.find((p) => p.currency === currency)?.price.toFixed(2)}</p>
                                                </>
                                            )}
                                        />
                                    );
                                })}
                            </Table>
                        </TabPane>
                    </Tabs>
                </Modal>
                <Tabs defaultActiveKey="1">
                    <TabPane tab="Base Prices" key="1">
                        <Table columns={basePriceColumns} dataSource={basePrices} loading={loading} />
                    </TabPane>
                    <TabPane tab="Exchange Rates" key="2">
                        <Table columns={exchangeRateColumns} dataSource={exchangeRates} loading={loading} />
                    </TabPane>
                    <TabPane tab="Style Prices" key="3">
                        <Table columns={exchangeRateColumns} dataSource={exchangeRates} loading={loading} />
                    </TabPane>
                </Tabs>
            </div>
        </Protected>
    );
};

BasePrices.auth = true
export default BasePrices;


