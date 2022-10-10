import { ArtMinusIcon, ArtPlusIcon } from "./artsifai_icons";
import { FC } from "react";
import styles from '@styles/ArtsifaiDesign.module.scss'

const Adder: FC<{ value: number; onUpdate: (new_value: number) => void }> = ({
  value,
  onUpdate,
}) => {
  return (
    <span className={styles.adderContainer} onClick={() => onUpdate(value - 1)}>
      <span className={styles.adderBtn}>
        <ArtMinusIcon size={16} />
      </span>
      {value}
      <span className={styles.adderBtn} onClick={() => onUpdate(value + 1)}>
        <ArtPlusIcon size={16} />
      </span>
    </span>
  )
}

export default Adder;