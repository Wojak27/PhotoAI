import React, { useEffect, useState } from "react";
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
  console.log("Editor: ", editorSettings);

  const getItems = () => {
    let items: any = [];
    for (const [key, value] of Object.entries(editorSettings)) {
      console.log(`${key}: ${value}`);
      let obj = {
        title: key,
        children: Array.isArray(value)
          ? value.map((child: any, indexc: number) => {
              return (
                <div key={`${indexc}`} className={styles.listSubItem}>
                  {child}
                </div>
              );
            })
          : value,
      };
      items.push(obj);
    }
    return items;
  };

  console.log("Editor: ", editorSettings);

  /*
  const items = [
    {
      title: "Title1",
      children: [
        <div key="1" className={styles.listSubItem}>
          Test test
        </div>,
        <div key="2" className={styles.listSubItem}>
          Test test
        </div>,
      ],
    },
    {
      title: "General",
      children: [
        <div key="3" className={styles.listSubItem}>
          Test test
        </div>,
      ],
    },
    {
      title: "General",
      children: [
        <div key="4" className={styles.listSubItem}>
          Test test
        </div>,
        <div key="5" className={styles.listSubItem}>
          Test test
        </div>,
        <div key="6" className={styles.listSubItem}>
          Test test
        </div>,
      ],
    },
    {
      title: "General",
      children: [
        <div key="7" className={styles.listSubItem}>
          Test test
        </div>,
        <div key="8" className={styles.listSubItem}>
          Test test
        </div>,
        <div key="9" className={styles.listSubItem}>
          Test test
        </div>,
        <div key="10" className={styles.listSubItem}>
          Test test
        </div>,
      ],
    },
    {
      title: "General",
      children: [
        <div key="11" className={styles.listSubItem}>
          Test test
        </div>,
        <div key="12" className={styles.listSubItem}>
          Test test2
        </div>,
        <div key="13" className={styles.listSubItem}>
          Test test
        </div>,
        <div key="14" className={styles.listSubItem}>
          Test test2
        </div>,
        <div key="15" className={styles.listSubItem}>
          Test test
        </div>,
        <div key="16" className={styles.listSubItem}>
          Test test2
        </div>,
        <div key="17" className={styles.listSubItem}>
          Test test
        </div>,
        <div key="18" className={styles.listSubItem}>
          Test test2
        </div>,
      ],
    },
  ];*/

  return (
    <div className={styles.container}>
      <EditorComponent />
      <PropertiesComponent items={getItems()} />
    </div>
  );
};

export default Editor;
