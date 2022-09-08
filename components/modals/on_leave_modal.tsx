import { Button } from '@components/artsifai_design'
import { useModalHooks } from '@providers/modal_provider'
import { Spinner } from 'react-bootstrap'
import { FooterCallbacksType } from '@/types/componentTypes'
import { ModalHooksType } from '@redux/types'
import { onDeleteCurrentProject } from '@redux/editor.thunk'

const showLeaveModal = (
  modalHooks: ModalHooksType,
  router: any,
  goToPath: string
) => {
  modalHooks.onSetModalTitle('Changes not saved')
  modalHooks.onSetModalSize('sm')
  modalHooks.onSetModalContent(
    <div
      style={{
        display: 'flex',
        height: '200px',
        width: '100%',
        alignContent: 'center',
      }}
    ></div>
  )
  modalHooks.onSetModalFooter(
    <div>
      <Button type="primary" onClick={() => modalHooks.onShowModal(false)}>
        Cancel
      </Button>
      <Button
        type="primary"
        onClick={() => {
          onDeleteCurrentProject()
          router.push(goToPath)
        }}
      >
        Save and continue
      </Button>
    </div>
  )
  modalHooks.onShowModal(true)
}

export default showLeaveModal
