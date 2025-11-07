/* eslint-disable @next/next/no-img-element */
import styles from "../styles/items.module.css";
import useDimensions from "react-cool-dimensions";

export function LatestItem(props) {
  const { observe, width } = useDimensions();

  return (
    <div className={styles.latestItemContainer}>
      <div>
        <h4 className={styles.latestItemTitle}>{props.title}</h4>
        <picture ref={observe} style={{maxHeight: width || "unset" }} >
        <img ref={observe} style={{maxHeight: width || "unset" }} 
            alt=""
            src={`${process.env.NEXT_PUBLIC_PREFIX}/assets/marketplace${props.img}`}
          />
        </picture>
        <h4 className={styles.latestItemSubtitle}>{props.subtitle}</h4>
      </div>
    </div>
  );
}
