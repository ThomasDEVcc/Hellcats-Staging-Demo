//frontend
// check if wallet is owner of the NFT
// ask for payment
// let user know that the payment is being processed & wait for the transaction to be mined

// if user is owner & payment is confirmed, move the OG metadata&image to the 'trash' folder
// copy the unrevealed metadata inside the public folder and name it as the NFT tokenID
// set nft status as unrevealed && trigger oneplanet API to update metadata

import { useEffect, useState } from "react";
import styles from "../styles/Upgrade.module.css";
import { CatsList, CatsListLoop } from "../components/CatsList";
import SelectAllButton from "../components/SelectAllButton";
import Link from "next/link";
import { useMediaQuery } from "react-responsive";
import UpgradePopUp from "../components/upgradePopup";
import { useDemoAccount } from "@/contexts/DemoWalletContext";
import MainLayout from "../layouts/main";

export default function Upgrade() {
  const { address: wallet } = useDemoAccount();

  const [fileNamesArray, setFileNamesArray] = useState([]);

  const [originalCatsArray, setOriginalCatsArray] = useState([]);
  const [upgradeCatsArray, setUpgradeCatsArray] = useState([]);

  const [selectedCatsToTransferCount, setSelectedCatsToTransferCount] = useState(0);
  const [selectedCatsToUpgradeCount, setSelectedCatsToUpgradeCount] = useState(0);
  const [activeTab, setActiveTabState] = useState(1);
  const [upgradePopUp, setUpgradePopUp] = useState(false);

  const Desktop = useMediaQuery({ query: "(min-width: 1100px)" });

  function setActiveTab(tab) {
    if (!Desktop) {
      setActiveTabState(tab);
    }
  }

  let transferButtonDisabled = selectedCatsToTransferCount > 0 ? "" : styles.disabled;
  let upgradeButtonDisabled = selectedCatsToUpgradeCount > 0 ? "" : styles.disabled;
  let upgradeAreaDisabled = upgradeCatsArray.length > 0 ? "" : styles.disabled;

  useEffect(() => {
    if (wallet?.length === 42) {
      if (process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT === "development") console.log("get nfts to upgrade with wallet " + wallet);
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
      setUpgradeCatsArray([]);
      let tempOriginalCatsArray = [];
      for (let key of Object.keys(fileNamesArray)) {
        let element = fileNamesArray[key];
        if (element.status === "revealed") {
          tempOriginalCatsArray.push({ ...element, selected: false });
        }
      }
      setOriginalCatsArray(tempOriginalCatsArray);
    } else {
      setOriginalCatsArray([]);
      setUpgradeCatsArray([]);
      console.log("fileNamesArray is empty");
    }
  }, [fileNamesArray]);

  useEffect(() => {
    if (upgradeCatsArray.length > 0) {
      let tempSelectedCatsCount = 0;
      upgradeCatsArray.map((element) => {
        if (element.selected) {
          tempSelectedCatsCount++;
        }
      });
      setSelectedCatsToUpgradeCount(tempSelectedCatsCount);
    } else {
      setSelectedCatsToUpgradeCount(0);
    }
  }, [upgradeCatsArray]);

  useEffect(() => {
    if (originalCatsArray.length > 0) {
      let tempSelectedCatsCount = 0;
      originalCatsArray.map((element) => {
        if (element.selected) {
          tempSelectedCatsCount++;
        }
      });
      setSelectedCatsToTransferCount(tempSelectedCatsCount);
    } else {
      setSelectedCatsToTransferCount(0);
    }
  }, [originalCatsArray]);

  function transferCatsToTransfer() {
    //find out which cats are selected
    //send them to the upgrade section
    setActiveTab(2);
    let selectedCats = [];
    for (let key of Object.keys(originalCatsArray)) {
      let element = originalCatsArray[key];
      if (element?.selected) {
        //deselect element and then push it
        element.selected = false;
        selectedCats.push(element);
      }
    }

    setOriginalCatsArray(originalCatsArray.filter((n) => !selectedCats.includes(n)));
    setUpgradeCatsArray([...upgradeCatsArray, ...selectedCats]);
  }

  function sendBackToWallet() {
    let selectedCats = [];

    //find out which cats are selected in the upgrade area
    //send them back to the OriginalCats section
    for (let key of Object.keys(upgradeCatsArray)) {
      let element = upgradeCatsArray[key];
      if (element.selected) {
        //deselect element and then push it
        console.log(element);
        element.selected = false;
        selectedCats.push(element);
      }
    }
    setUpgradeCatsArray(upgradeCatsArray.filter((n) => !selectedCats.includes(n)));
    setOriginalCatsArray([...originalCatsArray, ...selectedCats]);
  }

  return (
    <MainLayout>
      <div>
        {upgradePopUp ? <UpgradePopUp wallet={wallet} upgradeCatsArray={upgradeCatsArray} setUpgradePopUp={setUpgradePopUp} /> : null}
        <div className={styles.contentMain}>
          <div className={styles.containerInner}>
            <h1 className={styles.titleMain}>Upgrade</h1>
          </div>
          {/* /.containerInner */}

          <div className={styles.upgradeBlock}>
            <div className={styles.upgradeBlockHeader}>
              <div className={styles.containerInner}>
                <div className={styles.leftPart} onClick={() => setActiveTab(1)}>
                  <div className={`${styles.UpgradeAreaTitle} ${activeTab == 1 ? `${styles.active}` : ``}`}>
                    <span className={styles.titleNumber}>1</span>
                    <div className={styles.titleText}>
                      <h2 className={styles.titleHeading}>My wallet</h2>
                      <h5 className={styles.titleSubHeading}>Select your HellCats and transfer them to upgrade section</h5>
                    </div>
                    {/* /.titleText */}
                    <span className={styles.clickableAreaMobile}></span>
                  </div>
                  {/* /.UpgradeAreaTitle */}
                </div>
                {/* /.leftPart */}

                <div className={styles.middlePart}>
                  <div className={styles.upgradeUnrevealedSwitcher}>
                    <h3 className={styles.tab1 + " " + styles.tab + " " + styles.active}>Upgrade System</h3>
                    <Link href="/reveal">
                      <h3 className={styles.tab2 + " " + styles.tab}>My Unrevealed NFTS</h3>
                    </Link>
                  </div>
                  {/* /.upgradeUnrevealedSwitcher */}
                </div>
                {/* /.middlePart */}

                <div className={styles.rightPart} onClick={() => setActiveTab(2)}>
                  <div className={`${styles.UpgradeAreaTitle}  ${activeTab == 2 ? `${styles.active}` : `${upgradeAreaDisabled}`}`}>
                    <div className={styles.titleText}>
                      <div className={styles.titleHeading}>Cats To Upgrade</div>
                      <div className={styles.titleSubHeading}>Select the HellCats you want to upgrade</div>
                    </div>
                    {/* /.titleText */}
                    <span className={styles.titleNumber}>2</span>
                    <span className={styles.clickableAreaMobile}></span>
                  </div>
                  {/* /.UpgradeAreaTitle */}
                </div>
                {/* /.rightPart */}
              </div>
              {/* /.containerInner */}
            </div>
            {/* /.upgradeBlockHeader */}

            <div className={styles.UpgradeBlockContent}>
              <div className={styles.containerInner}>
                <div className={styles.upgradeAreaWrapper}>
                  <div className={`${styles.walletContentPart} ${styles.ContentPart} ${activeTab == 1 ? `${styles.active}` : ``}`}>
                    <div className={styles.contentPartHeader}>
                      <button onClick={transferCatsToTransfer} className={styles.buttonPrimary + " " + styles.button + " " + transferButtonDisabled}>
                        Transfer to upgrade ({selectedCatsToTransferCount})
                      </button>
                      <SelectAllButton count={selectedCatsToTransferCount} setCatsArray={setOriginalCatsArray} catsArray={originalCatsArray} />
                    </div>
                    {/* /.contentPartHeader */}

                    <div className={styles.contentPartBody}>
                      {wallet?.length > 0 ? (
                        <CatsList setOriginalCatsArray={setOriginalCatsArray} originalCatsArray={originalCatsArray} />
                      ) : (
                        <div className={styles.noContent}>
                          <h2 className={styles.emptyWallet}>Wallet not connected</h2>
                        </div>
                      )}
                      {/* /.catsList */}
                    </div>
                    {/* /.contentPartBody */}
                  </div>
                  {/* /.walletContentPart */}

                  <div
                    className={`${styles.upgradeContentPart} ${styles.ContentPart} ${upgradeAreaDisabled} ${
                      activeTab == 2 ? `${styles.active}` : ""
                    }`}
                  >
                    <div className={styles.contentPartHeader}>
                      <button
                        onClick={sendBackToWallet}
                        className={styles.buttonSecondary + " " + styles.button1 + " " + styles.button + " " + upgradeButtonDisabled}
                      >
                        Send back to wallet&nbsp;({selectedCatsToUpgradeCount})
                      </button>
                      <button
                        onClick={() => setUpgradePopUp(true)}
                        className={styles.buttonPrimary + " " + styles.button2 + " " + styles.button + " " + upgradeButtonDisabled}
                      >
                        Upgrade now ({selectedCatsToUpgradeCount})
                      </button>
                      <SelectAllButton count={selectedCatsToUpgradeCount} setCatsArray={setUpgradeCatsArray} catsArray={upgradeCatsArray} />
                    </div>
                    {/* /.contentPartHeader */}

                    <div className={styles.contentPartBody}>
                      {upgradeCatsArray.length > 0 && <CatsListLoop setCatsArray={setUpgradeCatsArray} catsArray={upgradeCatsArray} />}
                    </div>
                    {/* /.contentPartBody */}
                  </div>
                  {/* /.upgradeContentPart */}
                </div>
                {/* /.upgradeAreaWrapper */}
              </div>
              {/* /.containerInner */}
            </div>
            {/* /.UpgradeBlockContent */}
          </div>
          {/* /.upgradeBlock */}
        </div>
        {/* /.contantMain */}
      </div>
    </MainLayout>
  );
}
