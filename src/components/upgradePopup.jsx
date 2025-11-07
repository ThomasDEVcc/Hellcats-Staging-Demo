import styles from "../styles/Upgrade.module.css";
// import TransferUSDC from "../lib/upgradeTransferUSDCawait";

export default function UpgradePopUp(props) {
  const selectedCatsToUpgrade = [];
  const { setUpgradePopUp, upgradeCatsArray, wallet} = props;
  // const [amountWalletContains, setAmountWalletContains] = useState(0);
  for (let key of Object.keys(upgradeCatsArray)) {
    let element = upgradeCatsArray[key];
    if (element.selected) {
      selectedCatsToUpgrade.push(element);
    }
  }

  //fetch to /api/getUSDCBalance with get, send wallet
  //get response and set amountWalletContains to response
  // fetch(process.env.NEXT_PUBLIC_WHOLEPATH_FETCH + "/api/getUSDCbalance?wallet="+wallet, {
  //   method: "GET",
  //   headers: {
  //     "Content-Type": "application/json",
  //   },
  // })
  //   .then((res) => res.json())
  //   .then((data) => {
  //     setAmountWalletContains(parseInt(data?.balance));
  //   })
  //   .catch((err) => {
  //     console.log(err);
  //   });
  const upgradeCostPerNFT = 30;
  const upgradeCostAllNFT = selectedCatsToUpgrade.length * upgradeCostPerNFT;
  // const amountLeftAfterPurchase = amountWalletContains - upgradeCostAllNFT;

  async function startUpgrade() {
    // let result = await TransferUSDC(upgradeCostAllNFT,selectedCatsToUpgrade,wallet);
    const result = ""
    console.log(result);
    if(result?.status == "Mined"){
        //reload page
        window.location.reload();
    }

  }
  return (
    <div className={styles.popup}>
      <div className={styles.popupInnerTable}>
        <div className={styles.popupInnerCell}>
          <div className={styles.popupBox}>
            <span className={styles.closeIcon}></span>
            <div className={styles.popupUpgrade}>
              <div className={styles.popupUpgradeTitle}>Upgrade</div>
              <div className={styles.popupUpgradeBox}>
                {/* <p className="defaultParagraph">Your wallet contains</p>
                <div className={styles.moneyAmount}>{amountWalletContains} USDC</div> */}
                <p className="defaultParagraph">Upgrade cost / NFT</p>
                <div className={styles.moneyAmount}>{upgradeCostPerNFT} USDC</div>
                <p className="defaultParagraph">All NFTs upgrade</p>
                <div className={styles.moneyAmount}>{upgradeCostAllNFT} USDC</div>
                <hr />
                {/* <p className="defaultParagraph">Amount of USDC you will have left after the purchase</p> */}
                {/* {amountLeftAfterPurchase < 0 ? (
                  <div className={`${styles.moneyAmount} ${styles.custom}`}>Not enough USDC</div>
                ) : (
                  <div className={styles.moneyAmount}>{amountLeftAfterPurchase} USDC</div>
                )} */}
                <button onClick={startUpgrade} className={`${styles.button} ${styles.buttonPrimary}`}>
                  Approve Upgrade
                </button>
                <div className={styles.popupBoxReject}>
                  <button
                    onClick={() => {
                      setUpgradePopUp(false);
                    }}
                  >
                    Reject upgrade
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
