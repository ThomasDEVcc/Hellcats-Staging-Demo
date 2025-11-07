import Link from "next/link";
import { withRouter } from "next/router";
import styles from "../styles/tabs.module.css";
import Image from "next/image";
import { useState } from "react";
import { useMediaQuery } from "react-responsive";
import DashboardTab from "./dashboardTab";
import WalletTab from "./walletTab.jsx";
import StakedTab from "./stakedTab.jsx";
import MarketplaceTab from "./marketplaceTab.jsx";
import PurchasedTab from "./purchasedTab.jsx";
/* eslint-disable react/no-unstable-nested-components  */
function Tabs({ router, props }) {
  const Desktop = useMediaQuery({ query: "(min-width: 1000px)" });
  const Mobile = useMediaQuery({ query: "(max-width: 999.9px)" });

  var {
    query: { tab },
  } = router;
  let isTabDashboard = tab === "dashboard" || tab == null;
  let isTabWallet = tab === "wallet";
  let isTabStaked = tab === "staked";
  let isTabMarketplace = tab === "marketplace";
  let isTabPurchased = tab === "purchased";

  if (
    isTabDashboard === false &&
    isTabWallet === false &&
    isTabStaked === false &&
    isTabMarketplace === false &&
    isTabPurchased === false
  ) {
    isTabDashboard = true;
    router.push("?tab=dashboard");
  }

  function TabHeadLink(props) {
    const setMobileMenuVisible = props.setMobileMenuVisible;
    const MobileMenuVisible = props.MobileMenuVisible;
    function MobileMenuItemOnClicker(backend_name) {
      if (backend_name === "dashboard") {
        isTabDashboard = tab === "dashboard" || tab == null;
        router.push("?tab=dashboard", undefined, { shallow: true });
      }
      if (backend_name === "wallet") {
        isTabWallet = tab === "wallet";
        router.push("?tab=wallet", undefined, { shallow: true });
      }
      if (backend_name === "staked") {
        isTabStaked = tab === "staked";
        router.push("?tab=staked", undefined, { shallow: true });
      }
      if (backend_name === "marketplace") {
        isTabMarketplace = tab === "marketplace";
        router.push("?tab=marketplace", undefined, { shallow: true });
      }
      if (backend_name === "purchased") {
        isTabPurchased = tab === "purchased";
        router.push("?tab=purchased", undefined, { shallow: true });
      }
    }
    if (props.type === "desktop") {
      return (
        <div className={props.active || null}>
          <Link legacyBehavior href={{ query: { tab: props.backend_name } }}>
            <a>
              <span>
                <Image
                  alt=""
                  width={20}
                  height={20}
                  src={`${process.env.NEXT_PUBLIC_PREFIX}/images/staking/${props.backend_name}.svg`}
                />
              </span>
              <h5>{props.user_friendly_name}</h5>
            </a>
          </Link>
        </div>
      );
    } else if (props.type === "mobile") {
      if (props.active) {
        return;
      }
      return (
        <div onClick={() => MobileMenuItemOnClicker(props.backend_name)}>
          <span>
            <Image
              alt=""
              width={25}
              height={25}
              src={`${process.env.NEXT_PUBLIC_PREFIX}/images/staking/${props.backend_name}.svg`}
            />
          </span>
          <h5>{props.user_friendly_name}</h5>
        </div>
      );
    } else if (props.type === "mobile_active") {
      return (
        <div onClick={() => setMobileMenuVisible(!MobileMenuVisible)}>
          <span>
            <Image
              alt=""
              width={25}
              height={25}
              src={`${process.env.NEXT_PUBLIC_PREFIX}/images/staking/${props.backend_name}.svg`}
            />
          </span>
          <h5>{props.user_friendly_name}</h5>
        </div>
      );
    }
  }

  function DesktopSidebar() {
    return (
      <div className={styles.tabContainer}>
        <div className={styles.tabHead}>
          <TabHeadLink
            type="desktop"
            active={`${isTabDashboard ? "activeTab" : ""}`}
            backend_name="dashboard"
            user_friendly_name="DASHBOARD"
          />
          <TabHeadLink
            type="desktop"
            active={`${isTabWallet ? "activeTab" : ""}`}
            backend_name="wallet"
            user_friendly_name="MY WALLET"
          />
          <TabHeadLink
            type="desktop"
            active={`${isTabStaked ? "activeTab" : ""}`}
            backend_name="staked"
            user_friendly_name="MY STAKED NFTS"
          />
          <TabHeadLink
            type="desktop"
            active={`${isTabMarketplace ? "activeTab" : ""}`}
            backend_name="marketplace"
            user_friendly_name="MARKETPLACE"
          />
          <TabHeadLink
            type="desktop"
            active={`${isTabPurchased ? "activeTab" : ""}`}
            backend_name="purchased"
            user_friendly_name="PURCHASED ITEMS"
          />
        </div>
        <div className={styles.tabBody}>
          {isTabDashboard && <DashboardTab props={props} />}
          {isTabWallet && <WalletTab />}
          {isTabStaked && <StakedTab />}
          {isTabMarketplace && <MarketplaceTab />}
          {isTabPurchased && <PurchasedTab />}
        </div>
      </div>
    );
  }
  function MobileSite() {
    return (
      <div className={styles.tabContainer}>
        <MobileMenu />

        <div className={styles.tabBody}>
          {isTabDashboard && <DashboardTab props={props} />}
          {isTabWallet && <WalletTab />}
          {isTabStaked && <StakedTab />}
          {isTabMarketplace && <MarketplaceTab />}
          {isTabPurchased && <PurchasedTab />}
        </div>
      </div>
    );

    function MobileMenu() {
      const [MobileMenuVisible, setMobileMenuVisible] = useState(false);
      const contentClassname = MobileMenuVisible ? `${styles["MobileMenuVisible"]} ${styles.select}` : styles.select;

      return (
        <div className={contentClassname}>
          {isTabDashboard && (
            <TabHeadLink
              type="mobile_active"
              setMobileMenuVisible={setMobileMenuVisible}
              MobileMenuVisible={MobileMenuVisible}
              backend_name="dashboard"
              active={`${isTabStaked ? "activeTab" : ""}`}
              user_friendly_name="DASHBOARD"
            />
          )}
          {isTabWallet && (
            <TabHeadLink
              type="mobile_active"
              setMobileMenuVisible={setMobileMenuVisible}
              MobileMenuVisible={MobileMenuVisible}
              backend_name="wallet"
              active={`${isTabStaked ? "activeTab" : ""}`}
              user_friendly_name="MY WALLET"
            />
          )}
          {isTabStaked && (
            <TabHeadLink
              type="mobile_active"
              setMobileMenuVisible={setMobileMenuVisible}
              MobileMenuVisible={MobileMenuVisible}
              backend_name="staked"
              active={`${isTabStaked ? "activeTab" : ""}`}
              user_friendly_name="MY STAKED NFTS"
            />
          )}
          {isTabMarketplace && (
            <TabHeadLink
              type="mobile_active"
              setMobileMenuVisible={setMobileMenuVisible}
              MobileMenuVisible={MobileMenuVisible}
              backend_name="marketplace"
              active={`${isTabStaked ? "activeTab" : ""}`}
              user_friendly_name="MARKETPLACE"
            />
          )}
          {isTabPurchased && (
            <TabHeadLink
              type="mobile_active"
              setMobileMenuVisible={setMobileMenuVisible}
              MobileMenuVisible={MobileMenuVisible}
              backend_name="purchased"
              active={`${isTabStaked ? "activeTab" : ""}`}
              user_friendly_name="PURCHASED ITEMS"
            />
          )}
          {MobileMenuVisible && (
            <>
              <TabHeadLink
                type="mobile"
                active={`${isTabDashboard ? "activeTab" : ""}`}
                backend_name="dashboard"
                user_friendly_name="DASHBOARD"
              />
              <TabHeadLink
                type="mobile"
                active={`${isTabWallet ? "activeTab" : ""}`}
                backend_name="wallet"
                user_friendly_name="MY WALLET"
              />
              <TabHeadLink
                type="mobile"
                active={`${isTabStaked ? "activeTab" : ""}`}
                backend_name="staked"
                user_friendly_name="MY STAKED NFTS"
              />
              <TabHeadLink
                type="mobile"
                active={`${isTabMarketplace ? "activeTab" : ""}`}
                backend_name="marketplace"
                user_friendly_name="MARKETPLACE"
              />
              <TabHeadLink
                type="mobile"
                active={`${isTabPurchased ? "activeTab" : ""}`}
                backend_name="purchased"
                user_friendly_name="PURCHASED ITEMS"
              />
            </>
          )}
        </div>
      );
    }
  }

  return (
    <>
      {Desktop && <DesktopSidebar />}
      {Mobile && <MobileSite />}
    </>
  );
}

export default withRouter(Tabs);
