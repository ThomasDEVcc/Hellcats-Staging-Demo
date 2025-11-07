import styles from "../styles/statsbox.module.css";
import ImageRaw from "next/image";
import statsbox_overlay from "../../public/images/v2/statsbox_overlay.png";
import { useState } from "react";

function Overlay(props) {
  const { overlay_toggle, setOverlayToggle } = props;
  return (
    <span className={styles.statsbox_overlay_container}>
      {overlay_toggle && <span>{props.props.overlay}</span>}
      <ImageRaw
        onMouseEnter={() => {
          setOverlayToggle(true);
        }}
        onMouseLeave={() => {
          setOverlayToggle(false);
        }}
        alt=""
        width={16}
        height={16}
        src={statsbox_overlay}
      />
    </span>
  );
}

export function Statsbox(props) {
  const [overlay_toggle, setOverlayToggle] = useState(false);

  if (props.overlay) {
    return (
      <div className={styles.statsbox}>
        <h4 className={styles.statsboxTitle}>
          {props.title}
          <Overlay props={props} overlay_toggle={overlay_toggle} setOverlayToggle={setOverlayToggle} />
        </h4>
        <h4 className={styles.statsboxValue}>
          {props.value}
          <span>{props.suffix}</span>
        </h4>
      </div>
    );
  }
  return (
    <div className={styles.statsbox}>
      <h4 className={styles.statsboxTitle}>{props.title}</h4>
      <h4 className={styles.statsboxValue}>
        {props.value}
        <span>{props.suffix}</span>
      </h4>
    </div>
  );
}

export function WhiteStatsbox(props) {
  return (
    <div className={styles.WhiteStatsbox}>
      <h4 className={styles.statsboxTitle}>{props.title}</h4>
      <h4 className={styles.statsboxValue}>
        {props.value}
        <span>{props.suffix}</span>
      </h4>
    </div>
  );
}
