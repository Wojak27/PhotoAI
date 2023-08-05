import React, { useState, useEffect } from 'react';
import { Table, Form, Input, Button, Modal, Select, Tabs, notification, Space, Popconfirm } from 'antd';
import { doc, getDoc, getDocs, setDoc, collection, addDoc, deleteDoc } from "firebase/firestore";
import { getDB } from '@lib/firebase/firebaseConfig';
import Protected from '@components/admin/protected';
import { FIRESTORE_COLLECTION } from '@backend_constants';
import { toaster } from '@functions/functions';
import { DefaultCurrencies, CurrencyType, PriceType, DB_EXCHANGE_RATES_TYPE } from '@backend_types';
import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';
import { DB_StyleObjectType } from '@db_types';
import { FaExclamationCircle } from 'react-icons/fa';
import { type } from 'os';


interface BasePriceCurrency {
    currency: string;
    price: number;
}
type ModalMode = "add" | "edit";

const ModalModes = {
    add: "add" as ModalMode,
    edit: "edit" as ModalMode
}
interface BasePrice {
    key: string;
    currencies: BasePriceCurrency[]
}

const initialBasePrice: BasePrice = {
    key: '',
    currencies: DefaultCurrencies.map((currency: string) => {
        return {
            currency: currency,
            price: 100
        }
    })
}

interface CurrencyError {
    currency: string;
    error: string;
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
    const [editedBasePrice, setBasePrice] = useState<BasePrice | undefined>(initialBasePrice)
    const [activeCurrencies, setActiveCurrencies] = useState<string[]>([]);
    const [currencyError, setCurrencyError] = useState<CurrencyError[]>([]);
    const [currentModalTab, setCurrentModalTab] = useState<number>(1);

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

    function getAvailabeCurrencies() {
        const availableCurrencies = exchangeRates.map((exchangeRate) => {
            const currency = exchangeRate.key.replace('SEK_', '');
            return currency;
        }
        );
        availableCurrencies.push('SEK');
        return availableCurrencies;
    }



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
            // console.log("item data", data); //{SEK: '399'}
            const currencies: { [currency: string]: number } = data;
            const c: any = [];

            Object.keys(currencies).map((currency) => {
                c.push({
                    currency: currency,
                    price: currencies[currency],
                })
            })


            const obj = {
                key: doc.id,
                currencies: c,
            }


            return obj as BasePrice;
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
        const newData: any = {}
        values.currencies.map((currency) => {
            if (typeof (currency.price) === 'string') {
                newData[currency.currency] = parseInt(currency.price)
            } else {
                newData[currency.currency] = currency.price
            }
        })
        try {
            if ((await getDoc(docRef)).exists() && modalMode === 'add') {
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
        if (typeof (values.rate) === 'string') {
            values.rate = parseFloat(values.rate)
        }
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
        const currentRecord = Object.assign({}, record);
        form.setFieldsValue(currentRecord);
        setModalMode('edit');
        setCurrentModalTab(1)
        setBasePrice(currentRecord);
    };

    const [exchangeRate, setExchangeRate] = useState<ExchangeRate | undefined>(undefined);

    const setExchangeRateToEdit = (record: ExchangeRate) => {
        const currentRecord = Object.assign({}, record);
        form.setFieldsValue(currentRecord);
        setModalMode('edit');
        setExchangeRate(currentRecord);
        setCurrentModalTab(2)
    };

    const setBasePriceToAdd = () => {
        const currentRecord = {
            key: '',
            currencies: [...DefaultCurrencies.map((currency) => ({
                currency: currency,
                price: undefined,
            }))],
        };
        setModalMode('add');
        form.setFieldsValue(currentRecord);
    };

    const setBasePriceModalVisible = (visible: boolean) => {
        setIsModalVisible(visible);
    };

    const deleteBasePrice = async (key: string) => {
        try {
            await deleteDoc(doc(collection(db, FIRESTORE_COLLECTION.BASE_PRICES._), key));
            toaster.success('Success Base price has been deleted successfully.');
            fetchBasePrices();
        } catch (error) {
            console.error("Error deleting document: ", error);
            toaster.error('Error Failed to delete base price. Please try again.');
        }
    };

    const basePriceColumns = [
        { title: 'Document ID', dataIndex: 'key', key: 'key', },
        {
            title: 'Price', key: 'price',
            render: (text: any, record: BasePrice) => {
                return (
                    <div>
                        {
                            // @ts-ignore
                            record.currencies && record.currencies.map((currency) => {
                                return (
                                    <div>
                                        {currency.price}
                                    </div>
                                );
                            }) || null
                        }
                    </div>
                );
            }
        },
        {
            title: 'Currency', key: 'currency',
            render: (text: any, record: BasePrice) => {
                return (
                    <div>
                        {
                            // @ts-ignore
                            record.currencies ? record.currencies.map((currency) => {
                                return (
                                    <div>
                                        {currency.currency}
                                    </div>
                                );
                            }) : null
                        }
                    </div>
                );
            }
        },
        {
            title: 'Action', key: 'action',
            render: (text: any, record: BasePrice) => (
                <Space size="middle">
                    <a onClick={() => {
                        // console.log("record", record)
                        setBasePriceToEdit(record);
                        setModalMode(ModalModes.edit);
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

    const [modalMode, setModalMode] = useState<ModalMode>(ModalModes.add);

    const exchangeRateColumns:any = [
        { title: 'Exchange', dataIndex: 'key', key: 'key', },
        { title: 'Exchange Rate', dataIndex: 'rate', key: 'rate', },
        {
            title: 'Action', key: 'action',
            render: (text: any, record: ExchangeRate) => (
                <Space size="middle">
                    <a onClick={() => {
                        // console.log("record", record)
                        setExchangeRateToEdit(record);
                        setModalMode(ModalModes.edit);
                        setBasePriceModalVisible(true);
                    }}>Edit</a>
                    <Popconfirm title="Sure to delete?" onConfirm={() => {}}>
                        <a>Delete</a>
                    </Popconfirm>
                </Space>
            )
        }
    ];

    const showModal = () => {
        form.resetFields();
        setBasePrice(initialBasePrice);
        setBasePriceToAdd();
        setIsModalVisible(true);
    };

    const handleCancel = () => {
        setModalMode(ModalModes.add);
        setIsModalVisible(false);
    };

    useEffect(() => {
        getActiveCurrencies(basePrices, exchangeRates);
    }, [basePrices, exchangeRates]);



    const getActiveCurrencies = (basePrices: BasePrice[], exchangeRates: ExchangeRate[]) => {
        let newActiveCurrencies: string[] = ['SEK'];
        let newCurrencyError: CurrencyError[] = [];
        let foundCurrencies: string[] = [];

        // Find out which currencies are being worked on
        basePrices.forEach((item) => {
            item['currencies'].forEach((currencyObj) => {
                if (!foundCurrencies.includes(currencyObj.currency)) {
                    foundCurrencies.push(currencyObj.currency);
                }
            });
        });

        exchangeRates.forEach((item) => {
            const currency = item.key.split('_')[1];
            if (!foundCurrencies.includes(currency)) {
                foundCurrencies.push(currency);
            }
        });

        // Check where currencies are missing
        foundCurrencies.forEach((currency) => {
            if (currency === 'SEK') return;
            let isCurrencyPresentInAllBasePrices = basePrices.every(item => item['currencies'].some(currencyObj => currencyObj.currency === currency));

            let isCurrencyPresentInExchangeRates = exchangeRates.some(exchangeRate => exchangeRate["key"].split('_')[1] === currency);

            if (isCurrencyPresentInAllBasePrices && isCurrencyPresentInExchangeRates) {
                newActiveCurrencies.push(currency);
            } else {
                if (!isCurrencyPresentInAllBasePrices) {
                    newCurrencyError.push({ currency: currency, error: "Missing currency on base price" });
                }

                if (!isCurrencyPresentInExchangeRates) {
                    newCurrencyError.push({ currency: currency, error: `Missing exchange rate for ${currency}` });
                }
            }
        });

        setActiveCurrencies(newActiveCurrencies);
        setCurrencyError(newCurrencyError);
    };


    return (
        <Protected>
            <div>
                <div className='w-full flex justify-between'>
                    <button
                        onClick={showModal}
                        className="inline-flex items-center px-4 py-2 bg-blue-500 text-white border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                        Add Price / Exchange Rate
                    </button>
                    <ActiveCurrenciesButton activeCurrencies={activeCurrencies} currencyError={currencyError} />
                </div>

                <AddPriceModal mode={modalMode} activeKey={currentModalTab} isModalVisible={isModalVisible} form={form} exchangeForm={exchangeForm} editedBasePrice={editedBasePrice} onFinish={onFinish} onExchangeFinish={onExchangeFinish} handleCancel={handleCancel} length={activeCurrencies.length}></AddPriceModal>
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
                                getAvailabeCurrencies().map((currency) => {
                                    return { label: currency, value: currency }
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



function AddPriceModal(props: { isModalVisible: boolean,activeKey:number, handleCancel: () => void, form: any, onFinish: (values: any) => void, editedBasePrice: BasePrice | undefined, exchangeForm: any, onExchangeFinish: (values: any) => void, length: number, mode: "add" | "edit" }) {
    return (<Modal title="Add Price" open={props.isModalVisible} onCancel={props.handleCancel} footer={null}>
        <Tabs defaultActiveKey={props.activeKey.toString()} >
            <TabPane tab="Add Price" key="1">
                <Form form={props.form} onFinish={props.onFinish}>
                    <Form.Item name="key" rules={[{
                        required: true,
                        message: 'Please input the document id!'
                    }]}>
                        <Input placeholder="Document ID" disabled={props.editedBasePrice!! && props.editedBasePrice.key !== "" ? true : false} />
                    </Form.Item>
                    <b>Currencies:</b>
                    <Form.List name="currencies" rules={[{
                        validator: async (_, names) => {
                            if (!names || names.length < props.length) {
                                return Promise.reject(new Error('At least one price per currency'));
                            }

                            for (let name of names) {
                                if (!name.price || !name.currency) {
                                    return Promise.reject(new Error('Please input the price and currency'));
                                }
                            }
                        }
                    }]}>
                        {(fields, {
                            add,
                            remove
                        }, {
                            errors
                        }) => <>
                                {fields.map(({
                                    key,
                                    name,
                                    ...restField
                                }, index) => <Space style={{
                                    display: 'flex',
                                    marginBottom: 8,
                                    width: "100%"
                                }} key={key} align="baseline">

                                        <Form.Item {...restField} noStyle name={[name, 'price']} fieldId='price' validateTrigger={['onChange', 'onBlur']} rules={[{
                                            required: true,
                                            message: 'Please input the price!'
                                        }]}>
                                            <Input placeholder="Price" type='number' />
                                        </Form.Item>
                                        <Form.Item {...restField} name={[name, 'currency']} validateTrigger={['onChange', 'onBlur']} rules={[{
                                            required: true,
                                            message: 'Please input the currency!'
                                        }]} noStyle>

                                            <Select placeholder="Select a currency" disabled={props.editedBasePrice?.key === "" && props.editedBasePrice?.currencies?.length >= index ? true : false}>
                                                {DefaultCurrencies.map(currency => {
                                                    if (props.editedBasePrice?.currencies.find(item => item.currency === currency)) {
                                                        return <Select.Option value={currency} disabled>{currency}</Select.Option>;
                                                    }

                                                    return <Select.Option value={currency}>{currency}</Select.Option>;
                                                })}
                                            </Select>
                                        </Form.Item>

                                        {
                                            props.editedBasePrice?.currencies &&
                                            console.log("Active currencies: ", props.editedBasePrice?.currencies[key]?.currency, !DefaultCurrencies.includes(props.editedBasePrice?.currencies[key]?.currency as CurrencyType))
                                        }
                                        {(props.editedBasePrice?.currencies &&
                                            (props.editedBasePrice?.currencies.length <= key ||
                                                !DefaultCurrencies.includes(props.editedBasePrice?.currencies[key].currency as CurrencyType))) &&
                                            <MinusCircleOutlined className="dynamic-delete-button" onClick={() => remove(name)} />
                                        }
                                    </Space>)}
                                {
                                    props.mode === "edit" &&
                                    <Form.Item>
                                        <Button type="dashed" onClick={() => add()} style={{
                                            width: '100%'
                                        }} icon={<PlusOutlined />} disabled={fields.length === DefaultCurrencies.length ? true : false}>
                                            Add field
                                        </Button>
                                        <Form.ErrorList errors={errors} />
                                    </Form.Item>
                                }
                            </>}
                    </Form.List>
                    <Form.Item>
                        <button type="submit" className="inline-flex items-center px-4 py-2 bg-blue-500 text-white border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                            Submit
                        </button>

                    </Form.Item>
                </Form>
            </TabPane>
            <TabPane tab="Add Exchange Rate" key="2">
                <Form form={props.exchangeForm} onFinish={props.onExchangeFinish}>
                    <Form.Item name="key" rules={[{
                        required: true,
                        message: 'Please input the currency in the format SEK_<currency>!'
                    }]}>
                        <Input placeholder="Currency (SEK_<currency>)" />
                    </Form.Item>
                    <Form.Item name="rate" rules={[{
                        required: true,
                        message: 'Please input the exchange rate!'
                    }]}>
                        <Input type="number" placeholder="Exchange Rate" />
                    </Form.Item>
                    <Form.Item>
                        <button type="submit" className="inline-flex items-center px-4 py-2 bg-blue-500 text-white border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                            Submit
                        </button>

                    </Form.Item>
                </Form>
            </TabPane>
        </Tabs>
    </Modal>);
}





interface Props {
    activeCurrencies: string[];
    currencyError: CurrencyError[];
}

function ActiveCurrenciesButton({ activeCurrencies, currencyError }: Props) {
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [firebaseCurrencies, setFirebaseCurrencies] = useState<string[]>([]);

    useEffect(() => {
        fetchActiveCurrencies((currencies) => setFirebaseCurrencies(currencies));
    }, []);

    const handleAddToFirebase = async (currency: string) => {
        try {
            const db = getDB();
            await setDoc(doc(db, FIRESTORE_COLLECTION.ACTIVE_CURRENCIES._, currency), {});
            setFirebaseCurrencies(prevState => [...prevState, currency]);
        } catch (error) {
            toaster.error(`Error adding currency: ${error}`);
            console.error('Error adding currency:', error);
        }
    };

    const handleRemoveFromFirebase = async (currency: string) => {
        try {
            const db = getDB();
            await deleteDoc(doc(db, FIRESTORE_COLLECTION.ACTIVE_CURRENCIES._, currency));
            setFirebaseCurrencies(prevState => prevState.filter(item => item !== currency));
        } catch (error) {
            console.error('Error removing currency:', error);
        }
    };

    const columns = [
        {
            title: 'Currency',
            dataIndex: 'currency',
            key: 'currency',
        },
        {
            title: 'Action',
            key: 'action',
            render: (text: string, record: { currency: string }) => (
                <Space size="middle">
                    {!firebaseCurrencies.includes(record.currency) && record.currency !== "SEK" &&
                        <Button onClick={() => handleAddToFirebase(record.currency)}>Add to Firebase</Button>}
                    {firebaseCurrencies.includes(record.currency) && record.currency !== "SEK" &&
                        <Button onClick={() => handleRemoveFromFirebase(record.currency)}>Remove from Firebase</Button>}
                </Space>
            ),
        },
    ];

    const dataSource = activeCurrencies.map(currency => ({ currency }));

    return (
        <div>
            <div className="text-sm text-gray-500">Active Currencies</div>
            <Button
                onClick={() => setIsModalVisible(true)}
                className={`max-w-xs min-w-[100px] px-3 py-2 text-sm ${currencyError?.length !== 0 ? 'bg-red-500' : 'bg-green-500'} text-white`}
            >
                {activeCurrencies.join(", ")}
                {currencyError?.length !== 0 && <FaExclamationCircle className="inline ml-2" />}
            </Button>

            <Modal
                title="Currency Information"
                visible={isModalVisible}
                footer={null}
                onCancel={() => setIsModalVisible(false)}
            >
                <Tabs defaultActiveKey="1">
                    <TabPane tab="Active Currencies" key="1">
                        <Table dataSource={dataSource} columns={columns} />
                    </TabPane>
                    <TabPane tab="Error" key="2">
                        {currencyError?.length !== 0 ?
                            currencyError.map((error) => (
                                <div>
                                    <b>{error.currency}</b>
                                    : <span className='text-orange-600'>{error.error}</span>
                                </div>)
                            )
                            : "No errors."}
                    </TabPane>
                </Tabs>
            </Modal>
        </div>
    );
}


export async function fetchActiveCurrencies(callback?: (currencies: CurrencyType[]) => void): Promise<CurrencyType[]> {
    try {
        const db = getDB();
        const snapshot = await getDocs(collection(db, FIRESTORE_COLLECTION.ACTIVE_CURRENCIES._));
        const currencies: CurrencyType[] = [...snapshot.docs.map(doc => doc.id), "SEK"] as CurrencyType[];
        if (callback) callback(currencies)
        return currencies;
    } catch (error) {
        console.error('Error fetching active currencies:', error);
        return [];
    }
};

export async function fetchExchangeRates(callback: (exchangeRates: DB_EXCHANGE_RATES_TYPE) => void):Promise<DB_EXCHANGE_RATES_TYPE | undefined> {
    try {
        const db = getDB();
        const snapshot = await getDocs(collection(db, FIRESTORE_COLLECTION.EXCHANGE_RATES._));
        const exchangeRates: DB_EXCHANGE_RATES_TYPE = snapshot.docs.reduce((obj, item) => ({...obj, [item.id]: item.data()}) ,{}) as DB_EXCHANGE_RATES_TYPE; 
        if (callback) callback(exchangeRates)
        return exchangeRates;
    } catch (error) {
        console.error('Error fetching active currencies:', error);
    }
};