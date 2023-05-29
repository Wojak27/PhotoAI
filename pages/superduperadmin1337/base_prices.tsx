import React, { useState, useEffect } from 'react';
import { Table, Form, Input, Button, Modal, Select, Tabs, notification, Space, Popconfirm } from 'antd';
import { doc, getDoc, getDocs, setDoc, collection, addDoc, deleteDoc } from "firebase/firestore";
import { getDB } from '@lib/firebase/firebaseConfig';
import Protected from '@components/admin/protected';
import { FIRESTORE_COLLECTION } from '@backend_constants';
import { toaster } from '@functions/functions';
import { Currencies, CurrencyType, PriceType } from '@backend_types';
import { DB_StyleObjectType } from '@db_types';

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
    const [chosenCurrency, setChosenCurrency] = useState<CurrencyType>('SEK');
    const [editedBasePrice, setBasePrice] = useState<BasePrice>();

    function handleCurrentCurrencyChange(value: CurrencyType) {
        setChosenCurrency(value);
    }
    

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

        // Add the swedish price to the end of the array
        for (const style in stylePricesData) {
            stylePricesData[style].stylePrice['SEK'] = styles[style].currencies?.['SEK'] || 0;
        }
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
        const docRef = doc(db, FIRESTORE_COLLECTION.BASE_PRICES._, values.key);
        const newData = {
            [values.currency]: values.price,
        };

        try {
            if((await getDoc(docRef)).exists() && !editedBasePrice) {
                toaster.error('Error: Base price already exists. Please edit the existing base price.');
                return;
            }
            await setDoc(docRef, newData);
            toaster.success('Success: Base price has been added successfully.');
            form.resetFields();
            setBasePrice(undefined)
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


    const setBasePriceToEdit = (record: BasePrice) => {
        form.setFieldsValue(record)
        setBasePrice(record);
    };

    const setBasePriceModalVisible = (visible: boolean) => {
        setIsModalVisible(visible);
    };

    const deleteBasePrice = async (key: string) => {
        try {
            await deleteDoc(doc(collection(db, "basePrices"), key));
            toaster.success('Success Base price has been deleted successfully.');
            fetchBasePrices();
        } catch (error) {
            console.error("Error deleting document: ", error);
            toaster.error('Error Failed to delete base price. Please try again.');
        }
    };

    const basePriceColumns = [
        { title: 'Document ID', dataIndex: 'key', key: 'key', },
        { title: 'Price', dataIndex: 'price', key: 'price', },
        { title: 'Currency', dataIndex: 'currency', key: 'currency', },
        {
            title: 'Action', key: 'action',
            render: (text: any, record: BasePrice) => (
                <Space size="middle">
                    <a onClick={() => {
                        setBasePriceToEdit(record);
                        setBasePriceModalVisible(true);
                    }}>Edit</a>
                    <Popconfirm title="Sure to delete?" onConfirm={() => deleteBasePrice(record.key)}>
                    <a>Delete</a>
                    </Popconfirm>
                </Space>
            ),
        }
    ];

    const stylePricesColumns = [
        { title: 'StyleID', dataIndex: 'styleName', key: 'styleName', },
        {
            title: 'Price', dataIndex: 'stylePrice', key: 'stylePrice',
            render: (stylePrice: PriceType) => {
                return (
                    <div>
                        {chosenCurrency}: {stylePrice[chosenCurrency]}
                    </div>
                );
            }
        },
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

                <Modal title="Add Price" open={isModalVisible} onCancel={handleCancel} footer={null}>
                    <Tabs defaultActiveKey="1">
                        <TabPane tab="Add Price" key="1">
                            <Form form={form} onFinish={onFinish}>
                                <Form.Item
                                    name="key"
                                    rules={[{ required: true, message: 'Please input the document id!' }]}
                                >
                                    <Input placeholder="Document ID" disabled={editedBasePrice!! ? true: false}/>
                                </Form.Item>
                                <Form.Item
                                    name="price"
                                    rules={[{ required: true, message: 'Please input the price!' }]}
                                >
                                    <Input type="number" placeholder="Price"  />
                                </Form.Item>
                                <Form.Item
                                    name="currency"
                                    rules={[{ required: true, message: 'Please input the currency!' }]}
                                >
                                    <Select placeholder="Select a currency"  disabled={editedBasePrice!! ? true: false} >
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
                        <Select
                            defaultValue={chosenCurrency}
                            style={{ width: 120 }}
                            onChange={handleCurrentCurrencyChange}
                            options={
                                Currencies.map((currency: string) => {
                                    return { label: currency, value: currency };
                                })}
                        />
                        <Table columns={stylePricesColumns} dataSource={stylePrices} loading={loading} />
                    </TabPane>
                </Tabs>
            </div>
        </Protected>
    );
};

BasePrices.auth = true
export default BasePrices;


