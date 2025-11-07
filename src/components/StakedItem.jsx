/* eslint-disable @next/next/no-img-element */
import styles from "../styles/items.module.css";
import { CSSTransitionGroup } from "react-transition-group"; // ES6
import { useState } from "react";
import { useMediaQuery } from "react-responsive";
import UnstakeModal from "./UnstakeModal";

export function StakedItem(props) {
  const Desktop = useMediaQuery({ query: "(min-width: 1000px)" });
  const Mobile = useMediaQuery({ query: "(max-width: 999.9px)" });

  const [showUnstakedModal, setShowUnstakedModal] = useState(false);
  const getStakedData = props.getStakedData;

  return (
    <>
      <div className={styles.latestItemContainer + " " + styles.stakedItem}>
        <div>
          <h4 className={styles.latestItemTitle}>{props.title}</h4>
          <picture>
            <img alt="" src={`${props.img}`} />
          </picture>
          <h5>
            Days staked:
            <b>
              {props.totalDaysInStaking} {props.totalDaysInStaking == 1 ? <>day</> : <>days</>}
            </b>
          </h5>
          <h5>
            $TMT balance: <b>{props.accumulatedPoints}&nbsp;$TMT</b>
          </h5>
          <h5>
            $TMT cap: <b>{props.pointsCap}&nbsp;$TMT</b>
          </h5>
          {props.specialPoints > 0 && (
            <h5>
              Bound $TMT: <b>{props.specialPoints}&nbsp;$TMT</b>
            </h5>
          )}
          <button onClick={() => setShowUnstakedModal(true)}>unStake</button>
        </div>
      </div>

      {Desktop && (
        <CSSTransitionGroup transitionName="animation" transitionEnterTimeout={300} transitionLeaveTimeout={300}>
          {showUnstakedModal && <UnstakeModal title={props.title} getStakedData={getStakedData} setShowUnstakedModal={setShowUnstakedModal} />}
        </CSSTransitionGroup>
      )}
      {Mobile && (
        <>{showUnstakedModal && <UnstakeModal title={props.title} getStakedData={getStakedData} setShowUnstakedModal={setShowUnstakedModal} />}</>
      )}
    </>
  );
}
