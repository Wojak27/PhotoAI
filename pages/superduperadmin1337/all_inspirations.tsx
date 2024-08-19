import Protected from 'components/admin/protected'
import { useState, useEffect } from 'react'
import { Button } from 'components/artsifai_design'
import { useRouter } from 'next/router'
import { ROUTER_PATH } from '@constants/routes'
import { LoadingOutlined } from '@ant-design/icons'
import axios from 'axios'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { getDB } from '@lib/firebase/firebaseConfig'
import { API_DeleteFinalInspiration_FromID } from '@redux/reducers/admin/inspirations.slice'
import { useModalHooks, ModalProviderType } from '@providers/modal_provider'
import { ADMIN_PATHS } from '@constants/admin'
import { FIRESTORE_COLLECTION } from '@backend_constants'
import AllInspirationsTable, { TemplateTableItemType } from 'components/admin/all_inspirations_table'
import { Modal, Select, message } from 'antd'
import { ARTSIFAI_GalleryItemComponent } from 'components/artsifai_design/gallery_components'
import { DB_Gallery_Subsection, DB_ProjectStateType } from '_backend/functions/src/constants/DB_TYPES'
import useMediaQuery from '@hooks/mediaquery'
import { set } from 'lodash'
import { getGalleryPageData } from '@functions/gallery'
import { GalleryPageType } from '@backend_types'
const { Option } = Select;

function AllInspirationsPage() {
  const router = useRouter()
  const modalHooks: ModalProviderType = useModalHooks()

  const checkInspirationInGalleries = (
    inspirationID: string,
    galleries: GalleryPageType,
    galleryType: 'draft' | 'final'
  ): string[] => {
    const presentInGalleries: string[] = [];
    for (const [galleryKey, gallery] of Object.entries(galleries)) {
      if (gallery.inspirations.some(inspiration =>
        inspiration.data.inspirationID === inspirationID
      )) {
        presentInGalleries.push(`${gallery.name || galleryKey} (${galleryType})`);
      }
    }
    return presentInGalleries;
  };

  const onShowDeleteDialog = async (inspirationID: string, isFinal: boolean) => {
    let loadingModal: any;

    const showLoadingModal = () => {
      loadingModal = Modal.info({
        title: 'Checking Galleries',
        content: 'Please wait while we check the galleries...',
        icon: <LoadingOutlined />,
        okButtonProps: { style: { display: 'none' } }
      });
    };

    const hideLoadingModal = () => {
      if (loadingModal) {
        loadingModal.destroy();
      }
    };

    const checkGalleries = async () => {
      showLoadingModal();
      try {
        // Fetch both draft and final galleries
        const draftGalleriesResult = await getGalleryPageData(FIRESTORE_COLLECTION.ADMIN_TABLES.PAGES.PUBLIC_COLLECTION_DRAFT);
        const finalGalleriesResult = await getGalleryPageData(FIRESTORE_COLLECTION.TEMPLATES.PAGES.PUBLIC_COLLECTION);

        // Check if the results are valid GalleryPageType objects
        if (!draftGalleriesResult || 'notFound' in draftGalleriesResult) {
          throw new Error('Failed to fetch draft galleries');
        }
        if (!finalGalleriesResult || 'notFound' in finalGalleriesResult) {
          throw new Error('Failed to fetch final galleries');
        }

        // Now TypeScript knows these are GalleryPageType
        const draftGalleries: GalleryPageType = draftGalleriesResult;
        const finalGalleries: GalleryPageType = finalGalleriesResult;

        // Check inspiration presence in both gallery types
        const presentInDraft = checkInspirationInGalleries(inspirationID, draftGalleries, 'draft');
        const presentInFinal = checkInspirationInGalleries(inspirationID, finalGalleries, 'final');

        // Combine results
        const allPresentGalleries = [...presentInDraft, ...presentInFinal];

        if (allPresentGalleries.length > 0) {
          const galleryList = allPresentGalleries.map(gallery => `• ${gallery}`).join('\n');
          const messageContent = (
            <div>
              <p>Cannot delete inspiration:</p>
              <p><strong>{inspirationID}</strong></p>
              <p>It's present in the following galleries:</p>
              <pre style={{ whiteSpace: 'pre-wrap', wordWrap: 'break-word' }}>
                {galleryList}
              </pre>
            </div>
          );
          Modal.error({
            title: 'Unable to Delete Inspiration',
            content: messageContent,
            okText: 'OK',
            width: 500, // Adjust this value as needed
          });
          return false;
        }

        console.log("allPresentGalleries", allPresentGalleries);
        return true;
      } catch (error) {
        console.error('Error checking galleries:', error);
        message.error('An error occurred while checking galleries. Please try again.');
        return false;
      } finally {
        hideLoadingModal();
      }
    };

    const canDelete = isFinal ? await checkGalleries() : true;

    if (canDelete) {
      Modal.confirm({
        title: 'Delete Inspiration',
        content: (
          <div>
            <p>Are you sure you want to delete this inspiration?</p>
            <p>This action cannot be undone.</p>
          </div>
        ),
        onOk: () => {
          return API_DeleteFinalInspiration_FromID(inspirationID).then(() => {
            // Handle successful deletion (e.g., refresh gallery list)
            message.success('Inspiration deleted successfully');
          }).catch((error) => {
            console.error('Error deleting inspiration:', error);
            message.error('Failed to delete inspiration. Please try again.');
          });
        },
        onCancel: () => {
          // Do nothing, modal will close automatically
        },
        okText: 'Yes',
        cancelText: 'No',
        okButtonProps: { type: 'primary' },
        cancelButtonProps: { type: 'default' },
      });
    }
  };

  const editFinalInspiration = (item: any) => {
    router.push(
      ROUTER_PATH.CREATE_INSPIRATION + '/e?projectID=' + item.data.inspirationID
    )
  }

  const viewProject = (inspirationID: string) => {
    router.push(
      ROUTER_PATH.CREATE_INSPIRATION + "/e?projectID=" + inspirationID
    )
  }

  return (
    <Protected>
      <div
        style={{
          display: 'grid',
          placeItems: 'center',
          justifyContent: 'center',
          width: '100vw',
          marginBottom: "30px"
        }}
      >
      </div>
      <AllInspirationsTable deleteDialog={onShowDeleteDialog} viewProject={viewProject} />
    </Protected>
  )
}

export const InspirationGallery: React.FC<{
  maxSize?: number
  inEditorText?: string
  inEditorCallback?: Function
  deleteCallback: Function
  showAllTemplates?: boolean
  reloadToken?: string
}> = ({ maxSize, inEditorCallback, inEditorText, deleteCallback, showAllTemplates, reloadToken }) => {
  const [firstRow, setFirstRow] = useState<TemplateTableItemType[]>([])

  useEffect(() => {
    setFirstRow([]);

    const getInspirations = async () => {
      let templates: any[] = [];

      if (!showAllTemplates) {
        console.log("showAllTemplates false");
        const mainGallery = query(
          collection(getDB(), FIRESTORE_COLLECTION.ADMIN_TABLES.PAGES.PUBLIC_COLLECTION_DRAFT),
          where("name", "==", "main-section")
        );
        const mainGallerySnapshot = await getDocs(mainGallery);
        const data = mainGallerySnapshot.docs.map(doc => doc.data() as DB_Gallery_Subsection);
        console.log("data", data);

        const allowedInspirations = data[0].inspirations;

        const inspirationsRef = collection(
          getDB(),
          FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.INSPIRATION
        );
        const q1 = query(inspirationsRef, where('inspirationID', 'in', allowedInspirations));
        const q2 = query(inspirationsRef, where('origStorageID', 'in', allowedInspirations));

        const [snapshot1, snapshot2] = await Promise.all([getDocs(q1), getDocs(q2)]);

        const processSnapshot = (snapshot: any) => {
          snapshot.forEach((doc: any) => {
            const data = doc.data() as DB_ProjectStateType;
            if (data.isFinal) {
              templates.push({
                src: data.thumbnail,
                buttonText: 'Mybutton',
                data: { ...data, inspirationID: doc.id },
              });
            }
          });
        };

        processSnapshot(snapshot1);
        processSnapshot(snapshot2);

        // Remove duplicates
        templates = Array.from(new Set(templates.map(item => JSON.stringify(item)))).map(item => JSON.parse(item));
      } else {
        console.log("showAllTemplates true");
        const q = query(
          collection(
            getDB(),
            FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.INSPIRATION
          )
        );
        const querySnapshot = await getDocs(q);

        const finalTemplates = querySnapshot.docs.filter(doc => doc.data().isFinal);

        for (const doc of finalTemplates) {
          const data = doc.data() as DB_ProjectStateType;

          // Check for existing translations
          const translationsQuery = query(
            collection(getDB(), FIRESTORE_COLLECTION.TRANSLATIONS._),
            where('objectID', '==', data.origStorageID)
          );
          const translationsSnapshot = await getDocs(translationsQuery);

          const hasTranslations = !translationsSnapshot.empty;
          const translationsCount = translationsSnapshot.size;

          templates.push({
            src: data.thumbnail,
            buttonText: 'Mybutton',
            data: { ...data, inspirationID: doc.id, hasTranslations, translationsCount },
          });
        }
      }

      setFirstRow(templates);
    };

    getInspirations();
  }, [showAllTemplates, reloadToken]);

  const isDesktop = useMediaQuery('(min-width: 768px)')

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        paddingRight: '2vw',
        paddingLeft: '2wv',
        gap: '20px',
      }}
    >
      {firstRow.map((item: any, index) => (
        <div style={{ display: 'flex', flexDirection: 'column' }} key={index}>
          <ARTSIFAI_GalleryItemComponent
            item={item}
            key={index}
            maxSize={!!isDesktop ? 300 : 250}
            inEditorText={inEditorText}
            inEditorCallback={inEditorCallback}
          />
          <Button onClick={() => deleteCallback(item)} type="danger">
            Delete Inspiration
          </Button>
          <div style={{ marginTop: '5px', color: item.data.hasTranslations ? 'green' : 'red' }}>
            {item.data.hasTranslations
              ? `${item.data.translationsCount} translation(s) found`
              : 'No translations found'}
          </div>
        </div>
      ))}
      {firstRow.length < 1 && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100vh',
            width: '100%',
          }}
        >
          <p>No Inspirations yet</p>
        </div>
      )}
    </div>
  )
}

AllInspirationsPage.auth = true
export default AllInspirationsPage
