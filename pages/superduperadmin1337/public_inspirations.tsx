import Protected from 'components/admin/protected'
import { Button } from 'components/artsifai_design/buttons'
import AdminGalleryPageSection, { addInspirationToColumnHelper } from 'components/gallery_section'
import { makeGalleryPublic, saveGalleryDraft } from '@redux/reducers/admin/inspirations.slice'
import style from "@styles/Gallery.module.scss"
import { v4 as uuidv4 } from 'uuid';
import { Tabs, message } from 'antd';
import { FC, useCallback, useEffect } from 'react'
import { AuthType, useFirestoreHooks, useSession } from '@providers/auth_provider'
import { FIRESTORE_COLLECTION } from '@backend_constants'
import { ACTIONS_INSPIRATIONS } from '@redux/actions'
import { useAppDispatch, useAppSelector } from '@redux/store'
import { InspirationGallery as AllInspirationsGallery } from '@admin_pages/all_inspirations'
import { getGalleryPageData } from '@functions/gallery'
import React, { useState } from 'react';
import { Table } from 'antd';
import type { TableColumnsType } from 'antd';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, arrayMove, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import type { DragEndEvent } from '@dnd-kit/core';
import { useDrawerHooks } from '@providers/right_drawer_provider'
import { useRouter } from 'next/router'
import { Modal } from 'antd'
import { GalleryItemType, GalleryPageType } from '@backend_types'

const { TabPane } = Tabs

export default function PublicInspirationsPage_ADMIN() {
  const subGalleries = useAppSelector(
    state => state.inspirations.templateGallery
  ) as GalleryPageType
  const subGalleriesFinal = useAppSelector(
    state => state.inspirations.finalGallery
  ) as GalleryPageType
  const dispatch = useAppDispatch()

  useEffect(() => {
    const getGalleryData = async () => {

      dispatch({
        type: ACTIONS_INSPIRATIONS.SET_DRAFT_GALLERY,
        payload: { gallery: await getGalleryPageData(FIRESTORE_COLLECTION.ADMIN_TABLES.PAGES.PUBLIC_COLLECTION_DRAFT) },
      })
      dispatch({
        type: ACTIONS_INSPIRATIONS.SET_GALLERY,
        payload: { gallery: await getGalleryPageData(FIRESTORE_COLLECTION.TEMPLATES.PAGES.PUBLIC_COLLECTION) },
      })
    }
    getGalleryData()
  }, [])

  return (
    <Protected>
      <Tabs
        defaultActiveKey="1"
        onChange={() => {
        }}
      >
        <TabPane tab="Draft" key="1">
          <div className={style.container}>
            <span
              style={{ display: 'flex', gap: '50px', paddingBottom: '50px' }}
            >
              <Button
                type="warning"
                onClick={() => {
                  saveGalleryDraft()
                }}
              >
                Save gallery draft
              </Button>
              <Button
                type="danger"
                onClick={() => {
                  saveGalleryDraft()
                  makeGalleryPublic()
                }}
              >
                Save and make PUBLIC
              </Button>
            </span>


            {
              Object.entries(subGalleries)
                .sort((a: any, b: any) => a[1].order - b[1].order)
                .map(([key, value]: any) => {
                  const gallery = subGalleries[key]
                  if (gallery.name === "main-section") {
                    return (
                      <AdminGalleryMainSection key={gallery.id} sectionID={gallery.id} subgGalleries={subGalleries} />
                    )
                  }
                  return (
                    <AdminGalleryPageSection key={gallery.id} sectionID={gallery.id} />
                  )
                })
            }
            {
              Object.keys(subGalleries).length > 0 ?
                // @ts-ignore
                Object.values(subGalleries)[0].inspirations.length !== 0 &&
                <Button
                  type="primary"
                  onClick={() => {
                    const id = uuidv4()
                    dispatch({
                      type: ACTIONS_INSPIRATIONS.CREATE_SUB_GALLERY,
                      payload: {
                        sectionName: id,
                        id: id,
                        name: id,
                        order: Object.keys(subGalleries).length + 1,
                      },
                    })
                  }}
                >
                  Create section
                </Button>
                :
                <Button
                  type="primary"
                  onClick={() => {
                    const id = uuidv4()
                    dispatch({
                      type: ACTIONS_INSPIRATIONS.CREATE_SUB_GALLERY,
                      payload: {
                        sectionName: id,
                        id: id,
                        name: "main-section",
                        order: 0,
                      },
                    })
                  }}
                >
                  Create Main Section
                </Button>
            }
          </div>
        </TabPane>
        <TabPane tab="Public" key="2">
          <div className={style.container}>
            {Object.entries(subGalleriesFinal)
              .sort((a: any, b: any) => a[1].order - b[1].order)
              .map(([key, value]: any) => {
                const gallery = subGalleriesFinal[key]
                return (
                  <AdminGalleryPageSection
                    key={gallery.id}
                    sectionID={gallery.id}
                    isPublic={true}
                  />
                )
              })}
          </div>
        </TabPane>
      </Tabs>
    </Protected>
  )
}




interface InspirationData {
  src: string;
  buttonText: string;
  data: {
    inspirationID: string;
    projectID: string;
    title: string;
    description: string;
    id: string;
    name: string;
    inspirationName: string;
    price: {
      SEK: number;
      EUR: number;
    };
    inspirationHoverImage: string | null;
  };
}

interface RowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  'data-row-key': string;
}

const Row = ({ children, ...props }: RowProps) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: props['data-row-key'],
  });

  const style: React.CSSProperties = {
    ...props.style,
    transform: transform ? `translate3d(0, ${transform.y}px, 0)` : undefined,
    transition,
    ...(isDragging ? { position: 'relative', zIndex: 9999 } : {}),
  };

  return (
    <tr {...props} ref={setNodeRef} style={style} {...attributes} {...listeners}>
      {children}
    </tr>
  );
};

const AdminGalleryMainSection: FC<{ sectionID: string, isPublic?: boolean, subgGalleries?: GalleryPageType }> = ({ sectionID, isPublic = false, subgGalleries }) => {
  const sectionName: string = useAppSelector(state => state.inspirations[isPublic ? "finalGallery" : "templateGallery"][sectionID]?.name)
  const dataSource = useAppSelector(state => state.inspirations[isPublic ? "finalGallery" : "templateGallery"][sectionID]?.inspirations)

  const {
    onHideDrawer,
    onShowDrawer,
    onSetDrawerContent,
    onSetDrawerSize,
    onSetDrawerTitle,
  } = useDrawerHooks()

  const router = useRouter()
  const session = useSession()
  const pathIncludesAdmin = () => {
    return router.pathname.includes("superduperadmin1337")
  }


  const testDrawer = () => {
    console.log("Section ID", sectionID, "Section Name", sectionName)
    onSetDrawerTitle('All created inspirations')
    onSetDrawerContent(
      <AllInspirationsGallery
        maxSize={200}
        reloadToken={uuidv4()}
        inEditorText="Add to gallery"
        showAllTemplates={true}
        inEditorCallback={session && pathIncludesAdmin() === true ?
          (event: any) => {
            addInspirationToColumnHelper(event, sectionID, onHideDrawer, dispatch)
            saveGalleryDraft()
          } :
          () => console.log("You need to be an admin to add inspirations to the gallery")}
        deleteCallback={() => { }}
      />
    )
    onSetDrawerSize('100vw')
    onShowDrawer()
  }



  const [deleteTemplateDialog, setDeleteTemplateDialog] = useState({
    show: false,
    inspirationID: "",
    inspirationName: "",
  })
  const checkInspirationInGalleries = (
    inspirationID: string,
    origStorageID: string | undefined,
    galleries: GalleryPageType
  ): string[] => {
    const presentInGalleries: string[] = [];

    for (const [galleryKey, gallery] of Object.entries(galleries)) {
      for (const inspiration of gallery.inspirations) {
        if (
          inspiration.data.inspirationID === inspirationID ||
          inspiration.data.origStorageID === inspirationID ||
          inspiration.data.inspirationID === origStorageID ||
          inspiration.data.origStorageID === origStorageID
        ) {
          presentInGalleries.push(gallery.name || galleryKey);
          break; // Move to next gallery after finding a match
        }
      }
    }

    return presentInGalleries;
  };

  const onShowDeleteDialog = (item: GalleryItemType) => {
    const inspirationID = item.data.inspirationID;
    const origStorageID = item.data.origStorageID;
    if (subgGalleries) {
      const [, ...remainingGalleries] = Object.entries(subgGalleries);
      const galleriesWithoutFirst = Object.fromEntries(remainingGalleries);
      const presentInGalleries = checkInspirationInGalleries(inspirationID, origStorageID, galleriesWithoutFirst);

      if (presentInGalleries.length > 0 && !presentInGalleries.includes("main-section")) {
        const galleryList = presentInGalleries.join(', ');
        const messageContent = `Cannot delete inspiration "${item.data.name}" (ID: ${inspirationID}) as it's present in the following galleries: ${galleryList}`;

        message.error({
          content: messageContent,
          duration: 5, // Display for 5 seconds
          style: {
            marginTop: '20vh', // Adjust as needed
          },
        });

        return; // Prevent dialog from showing
      }
    }

    setDeleteTemplateDialog({
      show: true,
      inspirationID,
      inspirationName: item.data.name,
    });
  };
  const columns: TableColumnsType<InspirationData> = [
    {
      title: 'Image',
      dataIndex: 'src',
      key: 'src',
      render: (src) => <img src={src} alt="Inspiration" style={{ width: 50, height: 50 }} />,
    },
    {
      title: 'Name',
      dataIndex: ['data', 'name'],
      key: 'name',
    },
    {
      title: 'Price (SEK)',
      dataIndex: ['data', 'price', 'SEK'],
      key: 'priceSEK',
    },
    {
      title: 'Price (EUR)',
      dataIndex: ['data', 'price', 'EUR'],
      key: 'priceEUR',
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Button type="primary" onClick={() => onShowDeleteDialog(record)}>{"Delete"}</Button>
      ),
    },
  ];

  const sensors = useSensors(useSensor(PointerSensor, {
    activationConstraint: { distance: 1 },
  }));
  const dispatch = useAppDispatch();

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (active.id !== over?.id) {
      const activeIndex = dataSource.findIndex((i: any) => i.data.id === active.id);
      const overIndex = dataSource.findIndex((i: any) => i.data.id === over?.id);
      const newOrdering = arrayMove(dataSource, activeIndex, overIndex);
      dispatch({
        type: ACTIONS_INSPIRATIONS.REORDER_GALLERY_SECTION,
        payload: {
          sectionID,
          inspirations: newOrdering,
        },
      });


    }
  };


  return (
    <div className='flex flex-col'>
      {
        dataSource &&
        <>
          <h2 className='text-center'>{sectionName}</h2>
          <DndContext sensors={sensors} onDragEnd={onDragEnd} collisionDetection={closestCenter}>
            <SortableContext items={dataSource.map((item: any) => item.data.id)} strategy={verticalListSortingStrategy}>
              <Table
                components={{
                  body: {
                    row: Row,
                  },
                }}
                rowKey={(record) => record.data.id}
                columns={columns}
                dataSource={dataSource}
              />
            </SortableContext>
          </DndContext>
        </>
      }
      <Button onClick={testDrawer} type='primary'>Add Template</Button>
      <Modal
        title="Delete Template From Main Section"
        open={deleteTemplateDialog.show}
        onCancel={() => setDeleteTemplateDialog({ show: false, inspirationID: "", inspirationName: "" })}
        footer={
          <>
            <Button type="info" onClick={onHideDrawer}>No</Button>
            <Button type="primary" onClick={() => {
              dispatch({ type: ACTIONS_INSPIRATIONS.REMOVE_INSPIRATION_FROM_GALLERY, payload: { inspirationId: deleteTemplateDialog.inspirationID, sectionId: sectionID } })
              setDeleteTemplateDialog({ show: false, inspirationID: "", inspirationName: "" })
              saveGalleryDraft()
            }}>Yes</Button></>
        }
      >
        <p>Are you sure you want to delete "{deleteTemplateDialog.inspirationName}" template ?</p>

      </Modal>
    </div>
  );
};

PublicInspirationsPage_ADMIN.auth = true

