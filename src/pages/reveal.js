//frontend
// check if wallet is owner of the NFT
// if yes, delete the unrevealed metadata
// move the new images + metadata to the public folder
// set nft status as revealed && trigger oneplanet API to update metadata
// let user know everthing is okay
import { useEffect, useState } from "react";
import styles from "../styles/Upgrade.module.css";
import LogoSmall from "../../public/images/upgrade/logo-small.png";
import Image from "next/image";
import { CatsListLoop } from "../components/CatsList";
import SelectAllButton from "../components/SelectAllButton";
import RevealPopup from "../components/revealPopup";
import sleep from "../lib/sleep";
import { Notify } from "notiflix/build/notiflix-notify-aio";
import { useDemoAccount } from "@/contexts/DemoWalletContext";
import MainLayout from "../layouts/main";

export default function RevealPage() {
  const { address: wallet } = useDemoAccount();
  const [revealCatsArray, setRevealCatsArray] = useState([]);
  const [fileNamesArray, setFileNamesArray] = useState([]);
  const [selectedCatsToRevealCount, setSelectedCatsToRevealCount] = useState(0);
  const [showRevealPopup, setShowRevealPopup] = useState(false);
  const [revealData, setRevealData] = useState([]);

  async function revealNow() {
    // find selected cats from revealCatsArray
    // loop through them and add to catsToRevealArray
    // send catsToRevealArray to the backend

    let catsToRevealArray = [];
    for (let key of Object.keys(revealCatsArray)) {
      let element = revealCatsArray[key];
      if (element.selected) {
        catsToRevealArray.push(element);
      }
    }
    if (catsToRevealArray.length > 0) {
      sendRevealCatsArrayToBackend(catsToRevealArray);
    } else {
      Notify.warning("Please select at least one cat to reveal!");
    }
  }

  async function sendRevealCatsArrayToBackend(catsToRevealArray) {
    const response = await fetch(`${process.env.NEXT_PUBLIC_WHOLEPATH_FETCH}/api/revealCats`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ catsToRevealArray, wallet }),
    });
    const data = await response.json();
    setRevealData(data);
    console.log(data);
    //search inside data
    // for each element inside data
    //get its token_id and remove it from the fileNamesArray
    //after that, set fileNamesArray to the new array
    let tempFileNamesArray = [];
    for (let key of Object.keys(fileNamesArray)) {
      let element = fileNamesArray[key];
      let found = false; 
      for (let key2 of Object.keys(data)) {
        let element2 = data[key2];
        if (element.token_id === element2.token_id) {
          found = true;
          break;
        }
      }
      if (!found) {
        tempFileNamesArray.push(element);
      }
    }
    setFileNamesArray(tempFileNamesArray);
    await sleep(2000);
    setShowRevealPopup(true);
  }

  useEffect(() => {
    if (wallet?.length === 42) {
      if (process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT === "development") console.log("get nfts to reveal with wallet " + wallet);
      const controller = new AbortController();
      const signal = controller.signal;

      //fetching all NFTs from the DB
      fetch(`${process.env.NEXT_PUBLIC_WHOLEPATH_FETCH}/api/getNFTsFromDatabase?wallet=${wallet}`, { signal })
        .then((response) => response.json())
        .then((data) => {
          if (data?.nfts?.length > 0) {
            let nfts = data.nfts;
            let tempFileNamesArray = [];
            for (let key of Object.keys(nfts)) {
              let element = nfts[key];
              let name = element.name;
              let staked = element.staked;
              let status = element.nft_status;
              let token_id = element.token_id;
              let image = `${process.env.NEXT_PUBLIC_PREFIX}/nft-assets/${element.collection}/images/${element.nft_metadata_number}.webp`;

              if (status === "not_revealed") {
                image = `${process.env.NEXT_PUBLIC_PREFIX}/nft-assets/${element.collection}/images/unrevealed_troublemaker.webp`;
              }
              if (status === "upgraded") continue;
              if (element.collection != "hellcats") continue;
              tempFileNamesArray.push({ image, name, staked, status, token_id });
            }
            setFileNamesArray(tempFileNamesArray);
          }
        })
        .catch((error) => {
          // Ignore abort errors
          if (error.name !== 'AbortError') {
            console.log(error);
          }
        });

      return () => controller.abort();
    } else {
      //if wallet is not connected
      setFileNamesArray([]);
    }
  }, [wallet]);

  useEffect(() => {
    if (fileNamesArray.length > 0) {
      //check if element status is revealed
      setRevealCatsArray([]);
      let tempOriginalCatsArray = [];
      for (let key of Object.keys(fileNamesArray)) {
        let element = fileNamesArray[key];
        if (element.status === "not_revealed") {
          tempOriginalCatsArray.push({ ...element, selected: false });
        }
      }
      setRevealCatsArray(tempOriginalCatsArray);
    } else {
      console.log("fileNamesArray is empty");
    }
  }, [fileNamesArray]);

  useEffect(() => {
    if (revealCatsArray.length > 0) {
      let tempSelectedCatsCount = 0;
      revealCatsArray.map((element) => {
        if (element.selected) {
          tempSelectedCatsCount++;
        }
      });
      setSelectedCatsToRevealCount(tempSelectedCatsCount);
    } else {
      setSelectedCatsToRevealCount(0);
    }
  }, [revealCatsArray]);

  return (
    <MainLayout>
      {showRevealPopup && <RevealPopup revealData={revealData} setShowRevealPopup={setShowRevealPopup} />}
      <div>
        <div className={styles.contentMain}>
          <div className={styles.containerInner}>
            <h1 className={`${styles.titleMain} ${styles.custom}`}>Reveal?</h1>
          </div>
          {/*.containerInner */}

          <div className={`${styles.upgradeBlock} ${styles.custom}`}>
            <div className={styles.upgradeBlockHeader}>
              <div className={styles.containerInner}>
                <div className={styles.leftPart}>
                  <div className={`${styles.UpgradeAreaTitle} ${styles.active}`}>
                    <span className={styles.titleNumber}>
                      <Image src={LogoSmall} alt="HC" style={{ maxWidth: "100%", maxHeight: "100%" }} />
                    </span>
                    {/*.titleNumber */}
                    <div className={styles.titleText}>
                      <div className={styles.titleHeading}>My unrevealed NFTS</div>
                      <div className={styles.titleSubHeading}>Select your unrevealed cats and transfer them to the reveal section</div>
                    </div>
                    {/*.titleText */}
                    <span className={styles.clickableAreaMobile}></span>
                  </div>
                  {/*.UpgradeAreaTitle */}
                </div>
                {/*.leftPart */}
              </div>
              {/*.containerInner */}
            </div>
            {/*.upgradeBlockHeader */}

            <div className={`${styles.UpgradeBlockContent} ${styles.custom}`}>
              <div className={styles.containerInner}>
                <div className={styles.upgradeAreaWrapper}>
                  <div className={`${styles.walletContentPart} ${styles.ContentPart} ${styles.active}`}>
                    <div className={styles.contentPartHeader}>
                      <span className={styles.totalNfts}>Total unrevealed: {revealCatsArray?.length} NFTs</span>
                      <button onClick={revealNow} className={`${styles.buttonPrimary} ${styles.button}`}>
                        Reveal now ({selectedCatsToRevealCount})
                      </button>
                      <SelectAllButton count={selectedCatsToRevealCount} setCatsArray={setRevealCatsArray} catsArray={revealCatsArray} />
                    </div>
                    {/*.contentPartHeader */}

                    <div className={`${styles.contentPartBody} ${styles.dataScrollbar}`}>
                      <CatsListLoop setCatsArray={setRevealCatsArray} catsArray={revealCatsArray} />
                    </div>
                    {/*.contentPartBody */}
                  </div>
                  {/*.walletContentPart */}
                </div>
                {/*.upgradeAreaWrapper */}
              </div>
              {/*.containerInner */}
            </div>
            {/*.UpgradeBlockContent */}
          </div>
          {/*.upgradeBlock */}
        </div>
        {/*.contantMain */}
      </div>
    </MainLayout>
  );
}
