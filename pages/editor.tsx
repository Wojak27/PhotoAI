import React from "react";
import { NextPage } from "next";
import styles from "../styles/Editor.module.scss";
import PropertiesComponent from "../components/properties_component";
import EditorComponent from "../components/editor_component";

const Editor: NextPage = () => {
  const items = [
    {
      title: "Title1",
      children: [
        <div className={styles.listSubItem}>Test test</div>,
        <div className={styles.listSubItem}>Test test</div>,
      ],
    },
    {
      title: "General",
      children: [<div className={styles.listSubItem}>Test test</div>],
    },
    {
      title: "General",
      children: [
        <div className={styles.listSubItem}>Test test</div>,
        <div className={styles.listSubItem}>Test test</div>,
        <div className={styles.listSubItem}>Test test</div>,
      ],
    },
    {
      title: "General",
      children: [
        <div className={styles.listSubItem}>Test test</div>,
        <div className={styles.listSubItem}>Test test</div>,
        <div className={styles.listSubItem}>Test test</div>,
        <div className={styles.listSubItem}>Test test</div>,
      ],
    },
    {
      title: "General",
      children: [
        <div className={styles.listSubItem}>Test test</div>,
        <div className={styles.listSubItem}>Test test2</div>,
        <div className={styles.listSubItem}>Test test</div>,
        <div className={styles.listSubItem}>Test test2</div>,
        <div className={styles.listSubItem}>Test test</div>,
        <div className={styles.listSubItem}>Test test2</div>,
        <div className={styles.listSubItem}>Test test</div>,
        <div className={styles.listSubItem}>Test test2</div>,
      ],
    },
  ];
  return (
    <div className={styles.container}>
      <EditorComponent />
      <PropertiesComponent items={items} />
    </div>
  );
};

export default Editor;
