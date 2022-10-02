import { ArtMinusIcon, ArtPlusIcon } from "./artsifai_icons";
import { FC } from "react";
import styles from '@styles/ArtsifaiDesign.module.scss'

const Adder: FC<{ onUpdate?: () => void }> = ({ onUpdate }) => {
    return (
        <span className={styles.adderContainer}>
            <span className={styles.adderBtn}>
                <ArtMinusIcon size={16} />
            </span>
            0
            <span className={styles.adderBtn}>
                <ArtPlusIcon size={16} />
            </span>
        </span>
    )
}

export default Adder;