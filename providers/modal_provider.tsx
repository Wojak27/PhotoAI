import { ModalHooksType } from '@redux/types'
import React, { createContext, useContext, useState } from 'react'
import { Modal } from 'react-bootstrap'

export type ModalSizeType = 'sm' | 'lg' | 'xl' | undefined
export type BackdropType = boolean | 'static'

export type ModalProviderType = {
  onHideModal: () => void
  onShowModal: () => void
  onSetModalContent: (modalContent: React.ReactNode) => void
  onSetModalTitle: (modalTitle: string) => void
  onSetModalFooter: (modalFooter: React.ReactNode) => void
  onSetModalSize: (modalSize: ModalSizeType) => void
  onSetBackdrop: (backdrop: BackdropType) => void
}

const ModalContext = createContext({} as ModalProviderType)

function ModalProvider({
  children,
  defaultSize,
}: {
  children: any
  defaultSize?: ModalSizeType
}) {
  const [modalContent, setModalContent] = useState<React.ReactNode>()
  const [modalFooter, setModalFooter] = useState<React.ReactNode>()
  const [modalTitle, setModalTitle] = useState<string>()
  const [showModal, setShowModal] = useState<boolean>(false)
  const [modalSize, setModalSize] = useState<ModalSizeType>(
    defaultSize ? defaultSize : 'lg'
  )
  const [backdrop, setBackdrop] = useState<BackdropType>(true)

  const onHideModal = () => {
    setShowModal(false)
  }

  const onShowModal = () => {
    setShowModal(true)
  }

  const onSetModalContent = (content: React.ReactNode) => {
    setModalContent(content)
  }

  const onSetModalTitle = (title: string) => {
    setModalTitle(title)
  }

  const onSetModalFooter = (footer: React.ReactNode) => {
    setModalFooter(footer)
  }

  const onSetModalSize = (modalSize: ModalSizeType) => {
    setModalSize(modalSize)
  }

  const onSetBackdrop = (backdrop: BackdropType) => {
    setBackdrop(backdrop)
  }

  return (
    <ModalContext.Provider
      value={{
        onHideModal,
        onShowModal,
        onSetModalContent,
        onSetModalFooter,
        onSetModalTitle,
        onSetModalSize,
        onSetBackdrop,
      }}
    >
      {children}
      <Modal
        size={!modalSize ? 'lg' : modalSize}
        aria-labelledby="contained-modal-title-vcenter"
        centered
        show={showModal}
        onHide={onHideModal}
        backdrop={backdrop}
      >
        <Modal.Header closeButton>
          <Modal.Title id="contained-modal-title-vcenter">
            {modalTitle}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>{modalContent}</Modal.Body>
        <Modal.Footer>{modalFooter}</Modal.Footer>
      </Modal>
    </ModalContext.Provider>
  )
}

export const useModalHooks = (): ModalHooksType => {
  const context = useContext(ModalContext)
  if (context === undefined) {
    throw new Error('signIn must be used within a AuthProvider')
  }
  return { ...context }
}
export default ModalProvider
