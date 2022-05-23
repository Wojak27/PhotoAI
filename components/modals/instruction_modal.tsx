import { useModalHooks } from '@providers/modal_provider'
import { Spinner } from 'react-bootstrap'

const InspirationInstructionModal = (thumbnailURL: string, defaultImage: string, onSetModalTitle: Function, onSetModalContent: Function) => {
  onSetModalTitle('Create Inspiration')
  onSetModalContent(
    <div
      style={{
        display: 'flex',
        height: '500px',
        width: '100%',
        alignContent: 'center',
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignContent: 'center',
        }}
      >
        {defaultImage && (
          <img
            src={defaultImage}
            style={{ height: '100%', width: '100%', objectFit: 'contain' }}
          />
        )}
      </div>
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignContent: 'center',
        }}
      >
        {thumbnailURL !== '' ? (
          <img src={thumbnailURL} style={{ height: '100%', width: '100%', objectFit:'contain' }} />
        ) : (
          defaultImage && (
            <div
              style={{
                height: '100%',
                width: '100%',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: '100%',
                  position: 'relative',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <img
                  src={defaultImage}
                  style={{
                    height: '100%',
                    width: '100%',
                    objectFit: 'contain',
                    position: 'absolute',
                    top: '0',
                    left: '0',
                  }}
                />
                <div
                  style={{
                    height: '100%',
                    width: '100%',
                    backgroundColor: 'rgba(0,0,0,0.7)',
                    position: 'absolute',
                    top: '0',
                    left: '0',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <Spinner animation="border" variant="primary" />
                </div>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  )
}

export default InspirationInstructionModal
