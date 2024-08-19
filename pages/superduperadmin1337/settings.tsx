import Protected from 'components/admin/protected'
import { useState, useEffect } from 'react'
import { Table, Input, Button, Popconfirm, message } from 'antd'
import { PlusOutlined, DeleteOutlined, EditOutlined } from '@ant-design/icons'
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore'
import { toaster } from '@functions/functions'
import { getDB } from '@lib/firebase/firebaseConfig'
import { FIRESTORE_COLLECTION } from '@backend_constants'

function SettingsPage() {
    const [languages, setLanguages] = useState<{ id: string; name: string }[]>([])
    const [newLanguage, setNewLanguage] = useState({ id: '', name: '' })
    const [editingKey, setEditingKey] = useState('')
    const db = getDB()

    useEffect(() => {
        fetchLanguages()
    }, [])

    const fetchLanguages = async () => {
        try {
            const settingsDocRef = doc(db, FIRESTORE_COLLECTION.SETTINGS.LANGUAGES)
            const settingsDocSnap = await getDoc(settingsDocRef)

            if (settingsDocSnap.exists()) {
                const languagesData = settingsDocSnap.data().languages || []
                setLanguages(languagesData)
            } else {
                console.log("No languages document found!")
                setLanguages([])
            }
        } catch (error) {
            toaster.error("Error fetching languages")
            console.error("Error fetching languages:", error)
        }
    }

    const updateLanguagesInFirestore = async (updatedLanguages: { id: string; name: string }[]) => {
        const settingsDocRef = doc(db, FIRESTORE_COLLECTION.SETTINGS.LANGUAGES)
        try {
            await updateDoc(settingsDocRef, { languages: updatedLanguages })
            toaster.success("Languages updated successfully")
        } catch (error) {
            console.error("Error updating languages, attempting to create document:", error)
            try {
                await setDoc(settingsDocRef, { languages: updatedLanguages })
                toaster.success("Languages document created and updated successfully")
            } catch (setDocError) {
                toaster.error("Error creating languages document")
                console.error("Error creating languages document:", setDocError)
                throw setDocError
            }
        }
    }

    const handleAddLanguage = async () => {
        if (newLanguage.id && newLanguage.name) {
            try {
                const updatedLanguages = [...languages, newLanguage]
                await updateLanguagesInFirestore(updatedLanguages)
                setLanguages(updatedLanguages)
                setNewLanguage({ id: '', name: '' })
            } catch (error) {
                console.error("Error adding language:", error)
            }
        }
    }

    const handleDeleteLanguage = async (id: string) => {
        try {
            const updatedLanguages = languages.filter(lang => lang.id !== id)
            await updateLanguagesInFirestore(updatedLanguages)
            setLanguages(updatedLanguages)
        } catch (error) {
            console.error("Error deleting language:", error)
        }
    }

    const handleEditLanguage = async (record: { id: string; name: string }) => {
        try {
            const updatedLanguages = languages.map(lang =>
                lang.id === record.id ? record : lang
            )
            await updateLanguagesInFirestore(updatedLanguages)
            setLanguages(updatedLanguages)
            setEditingKey('')
        } catch (error) {
            console.error("Error updating language:", error)
        }
    }

    const columns = [
        {
            title: 'Language ID',
            dataIndex: 'id',
            key: 'id',
            render: (text: string, record: { id: string; name: string }) => (
                editingKey === record.id ?
                    <Input value={text} disabled />
                    : text
            )
        },
        {
            title: 'Language Name',
            dataIndex: 'name',
            key: 'name',
            render: (text: string, record: { id: string; name: string }) => (
                editingKey === record.id ?
                    <Input
                        value={text}
                        onChange={e => setLanguages(prev =>
                            prev.map(lang => lang.id === record.id ? { ...lang, name: e.target.value } : lang)
                        )}
                    />
                    : text
            )
        },
        {
            title: 'Actions',
            key: 'actions',
            render: (_: any, record: { id: string; name: string }) => (
                editingKey === record.id ? (
                    <span>
                        <Button onClick={() => handleEditLanguage(record)} style={{ marginRight: 8 }}>Save</Button>
                        <Button onClick={() => setEditingKey('')}>Cancel</Button>
                    </span>
                ) : (
                    <span>
                        <Button icon={<EditOutlined />} onClick={() => setEditingKey(record.id)} style={{ marginRight: 8 }} />
                        <Popconfirm title="Are you sure to delete this language?" onConfirm={() => handleDeleteLanguage(record.id)}>
                            <Button icon={<DeleteOutlined />} />
                        </Popconfirm>
                    </span>
                )
            ),
        },
    ]

    return (
        <Protected>
            <div style={{ padding: '20px' }}>
                <h1>Language Settings</h1>
                <div style={{ marginBottom: '20px' }}>
                    <Input
                        placeholder="Language ID"
                        value={newLanguage.id}
                        onChange={e => setNewLanguage(prev => ({ ...prev, id: e.target.value }))}
                        style={{ width: '200px', marginRight: '10px' }}
                    />
                    <Input
                        placeholder="Language Name"
                        value={newLanguage.name}
                        onChange={e => setNewLanguage(prev => ({ ...prev, name: e.target.value }))}
                        style={{ width: '200px', marginRight: '10px' }}
                    />
                    <Button type="primary" icon={<PlusOutlined />} onClick={handleAddLanguage}>
                        Add Language
                    </Button>
                </div>
                <Table columns={columns} dataSource={languages} rowKey="id" />
            </div>
        </Protected>
    )
}

SettingsPage.auth = true
export default SettingsPage