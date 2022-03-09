import React, { useEffect, useState, FC } from "react";
import { NextPage } from "next";
import styles from "../../styles/Editor.module.scss";
import PropertiesComponent from "../../components/properties_component";
import EditorComponent from "../../components/editor_component";
import { useRouter } from "next/router";
import { doc, getDoc, collection, getFirestore } from "firebase/firestore";
import { createFirebaseApp, getDB } from "@lib/firebase/firebaseConfig";

export async function getServerSideProps(context: any) {
  const { id, cookieid } = context.query;
  createFirebaseApp();

  // The id needs to be included within those props
  const modes: Array<string> = ["full", "bg", "text"];
  if (!modes.includes(id as string)) {
    return {
      notFound: true,
    };
  }

  // TODO: If there is an already started session, get user data
  // TODO: if there is no session, start a new editor with default settings
  const docRef = doc(getDB(), "defaultEditorSettings", id as string);
  const docSnap = await getDoc(docRef);
  console.log(docSnap.data());

  if (!docSnap.exists()) {
    return {
      notFound: true,
    };
  }

  return {
    props: { editorSettings: docSnap.data() }, // will be passed to the page component as props
  };
}

const Editor: NextPage<{ editorSettings: any }> = ({ editorSettings }) => {
  const router = useRouter();

  const getItems = () => {
    let items: any = [];
    for (const [key, value] of Object.entries(editorSettings)) {
      console.log(`${key}: ${value}`);
      let obj = {
        title: key,
        children: (
          <ItemHolder>
            <>
              {Array.isArray(value)
                ? value.map((child: any, indexc: number) => {
                    return (
                      // <div key={`${indexc}`} className={styles.listSubItem}>
                      //   {child}
                      // </div>
                      <ImageHolder
                        imageUrl={"https://picsum.photos/100/100"}
                        onClick={() => {}}
                      />
                    );
                  })
                : value}
            </>
          </ItemHolder>
        ),
      };
      items.push(obj);
    }
    return items;
  };

  console.log("Editor: ", editorSettings);

  return (
    <div className={styles.container}>
      <EditorComponent />
      <PropertiesComponent items={getItems()} />
    </div>
  );
};

const ItemHolder: FC<{ children?: any }> = ({ children }) => {
  return <div className={styles.editorItemContent}>{children}</div>;
};

const ImageHolder: FC<{ imageUrl: string; onClick: () => void }> = ({
  imageUrl,
  onClick,
}) => {
  return (
    <div
      className={`${styles.prefImageHolder} `}
      style={{ backgroundImage: `url(${imageUrl})` }}
    ></div>
  );
};

export default Editor;
