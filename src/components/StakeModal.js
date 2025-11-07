/* eslint-disable @next/next/no-img-element */
import { useEffect } from "react";
import styles from "../styles/items.module.css";

export default function StakeModal(props) {
  const setShowStakedModal = props.setShowStakedModal;
  useEffect(() => {
    const hide_modal = setTimeout(() => setShowStakedModal(false), 2000);

    return () => {
      clearTimeout(hide_modal);
    };
  }, [setShowStakedModal]);

  if (props.title === "stake_all") {
    return (
      <div className={styles.stakeModal}>
        <div className={styles.latestItemContainer + " " + styles.stakeConfirmation}>
          <div>
            <p className="defaultParagraph"> </p>
            <h6>ALL NFTS STAKED SUCCESSFULLY</h6>
            <p className="defaultParagraph"> </p>
          </div>
        </div>
      </div>
    );
  } else {
    return (
      <div className={styles.stakeModal}>
        <div className={styles.latestItemContainer + " " + styles.stakeConfirmation}>
          <div>
            <h4 className={styles.latestItemTitle}>{props.title}</h4>
            <picture>
              <img alt="" src={props.img} />
            </picture>
            <h6>STAKED SUCCESSFULLY</h6>
          </div>
        </div>
      </div>
    );
  }
}
