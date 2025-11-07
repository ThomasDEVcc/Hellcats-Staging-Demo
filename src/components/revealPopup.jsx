import styles from "../styles/Upgrade.module.css";
import twitter from "../../public/images/twitter.svg";
import Image from "next/image";

/*eslint-disable @next/next/no-img-element */

export default function RevealPopup(props) {
  const { revealData, setShowRevealPopup } = props;
  return (
    <div className={styles.popup}>
      <div className={styles.popupInnerTable}>
        <div className={styles.popupInnerCell}>
          <div className={styles.popupBox}>
            <span className={styles.closeIcon}></span>

            <div className={styles.upgradeData}>
              <div className={styles.dataHeading}>
                Congratulations, <span className={styles.customText}>revealed successfully</span>
              </div>

              <div className={styles.sliderUpgradeData}>
                <div className={styles.swiperWrapper}>
                  <div className={`${styles.sliderUpgradeData} ${styles.mySwiper} ${styles.swiper}  `}>
                    <div className={styles.swiperWrapper}>
                      {revealData.map((item, index) => {
                        return <Slide key={index} revealData={item} />;
                      })}
                      {/*<!-- /.swiper-slide -->*/}
                    </div>
                  </div>
                  {/*<!-- /.swiper -->*/}
                  <span className={`${styles.leftArrowCustom} ${styles.sliderArrow}`}></span>
                  <span className={`${styles.rightArrowCustom} ${styles.sliderArrow} `}></span>
                  <div className={styles.swiperPagination}></div>
                </div>
                {/*<!-- /.swiperWrapper -->*/}
              </div>
              {/*<!-- /.sliderUpgradeData -->*/}
              <div className={styles.finishUpgrade}>
                <a href={process.env.NEXT_PUBLIC_TWITTER_LINK} className={`${styles.buttonSecondary} ${styles.button} ${styles.spreadWord}`}>
                  <span
                    style={{
                      filter: "brightness(0) saturate(100%) invert(14%) sepia(74%) saturate(6478%) hue-rotate(347deg) brightness(77%) contrast(103%)",
                      marginRight: "10px",
                    }}
                  >
                    <Image src={twitter} alt="twitter" />{" "}
                  </span>
                  Spread the word
                </a>
                <button onClick={() => setShowRevealPopup(false)} className={`${styles.buttonPrimary} ${styles.button}`}>
                  Finish Upgrade
                </button>
              </div>
              {/*<!-- /.finishUpgrade -->*/}
            </div>
            {/*<!-- /.upgradeData -->*/}
          </div>
          {/*<!-- /.popupBox -->*/}
        </div>
        {/*<!-- /.popupInnerCell -->*/}
      </div>
      {/*<!-- /.popupInnerTable -->*/}
    </div>
  );
}

function Slide(props) {
  const { revealData } = props;
  let parsed_metadata;
  try {
    parsed_metadata = JSON.parse(revealData.new_metadata);
  } catch (error) {
    console.log(error);
  }

  return (
    <div className={styles.swiperSlide}>
      <div className={styles.upgradeDataBox}>
        <div className={styles.boxInner}>
          <div className={styles.contentTitleMobile}>{parsed_metadata.name}</div>

          <div className={styles.boxImage}>
            <img src={parsed_metadata.image} alt="hellcat" style={{ maxWidth: "100%", maxHeight: "100%", height: "100%" }} />
          </div>
          {/*<!-- /.boxImage -->*/}

          <div className={styles.boxContent}>
            <div className={styles.contentTitle}>{parsed_metadata.name}</div>
            <TraitsList traits={parsed_metadata.attributes} />
            {/*<!-- /.contentList --->*/}
          </div>
          {/*<!-- /.boxContent -->*/}
        </div>
        {/*<!-- /.boxInner -->*/}
      </div>
      {/*<!-- /.upgradeDataBox -->*/}
    </div>
  );
}

function TraitsList(props) {
  const { traits } = props;
  return (
    <ul className={styles.contentList}>
      {traits.map((item, index) => {
        return (
          <li key={index}>
            <p className={styles.itemLabel}>{item.trait_type}</p>
            <div className={styles.itemValue}>{item.value}</div>
          </li>
        );
      })}
    </ul>
  );
}
