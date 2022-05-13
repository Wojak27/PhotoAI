import React, { FC, ReactNode } from "react";
import style from "../../styles/ArtsifaiDesign.module.scss";

const ListItem: FC<{
  extra: ReactNode;
  key?: any;
  actions: Array<ReactNode>;
  title: string;
  children: any;
}> = ({ extra, actions, title, children }) => {
  return (
    <div className={style.listItem}>
      <div className={style.extra}>{extra}</div>
      <div className={style.meta}>
          <div className={style.title}>
              {title}
              </div>
        {children}
        <div className={style.actionHolder}>
          {actions.map((action, index) => {
            return (<span key={index}>{action}</span>);
          })}
        </div>
      </div>
    </div>
  );
};
export default ListItem;
