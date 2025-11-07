import Image from "next/legacy/image";
// import { useEffect, useState } from "react";
import styles from "../styles/items.module.css";
import closeImg from "../../public/images/close.svg";
import { ProductSlider } from "./productSlider";
import FullWidthNumberForm from "./fullWidthNumberForm.jsx";
import { useMediaQuery } from "react-responsive";
import closeLeftArrow from "../../public/images/staking/closeLeftArrow.png";
import SelectSize from "./SelectSize";

import { useDispatch } from "react-redux";
import { addToCart } from "../redux/slices/cartSlice";
import { useRouter } from "next/router";

import { Notify } from 'notiflix/build/notiflix-notify-aio';

export default function MerchMarketplaceModal(props) {
  // const [totalSupplyPhysicalItem, settotalSupplyPhysicalItem] = useState(0);
  const { setShowMarketplaceModal, merchItemSize, setMerchItemSize, images_array } = props;
  const { item } = props.props;
  const Desktop = useMediaQuery({ query: "(min-width: 769px)" });
  const Mobile = useMediaQuery({ query: "(max-width: 768.9px)" });
  let formattedDescription = item.description;
  let itemMaxAmountCap = item.ticket_cap;

  const dispatch = useDispatch();
  const router = useRouter();

  function handleAddToCart(event) {
    event.preventDefault();
    let itemQuantity = parseInt(event.target.item_amount.value);
    let parsed_Details = JSON.parse(item.tickets_bought);
    if (itemQuantity > parsed_Details[merchItemSize]?.amount) {
      Notify.failure('Not enough items left in stock, please adjust!');
      return;
    }
    if(typeof parsed_Details[merchItemSize]?.amount === 'undefined'){
      Notify.failure('Please select a size!');
      return;
    }

    let product = {
      item: item,
      itemQuantity: itemQuantity,
    };
    let options = {
      itemSize: merchItemSize,
    };
    dispatch(addToCart({ product,options }));

    if(Desktop){
      setShowMarketplaceModal(false);
    }else{
      Notify.success('Added to cart successfully!');
    }
  }

  // useEffect(() => {
  //   let parsed_Details = JSON.parse(item.tickets_bought);
  //   let count = 0;
  //   Object.keys(parsed_Details).forEach((key) => {
  //     count += parsed_Details[key]?.amount;
  //   });
  //   settotalSupplyPhysicalItem(count);
  // }, [item]);

  return (
    <div className={styles.MarketplaceModal + " " + styles.MarketplaceFiftyFifty}>
      {Mobile && (
        <>
          <div className={styles.MarketplaceModalMobileTopSection}>
            <button
              className={styles.stakeCloseBtn}
              onClick={() => {
                setShowMarketplaceModal(false);
              }}
            >
              <Image src={closeLeftArrow} width="11px" height="17px" alt="Close" />
            </button>
            <h3>{item.title}</h3>
          </div>
          <div className={styles.MarketplaceModalMobileInfoSection + " "+styles.MerchModalMobileInfoSection}>
            <div>
              <div>
                <h4>Price</h4>
                <b>{item.price}&nbsp;$TMT</b>
              </div>
            </div>

            {/* <div>
              <div>
                <h4>Items Left:</h4>
                <b>{totalSupplyPhysicalItem}&nbsp;items</b>
              </div>
            </div> */}
          </div>
        </>
      )}
      <div className={styles.MarketplaceModalLeft}>
        <ProductSlider images_array={images_array} />
      </div>
      <div className={styles.MarketplaceModalRight}>
        {Desktop && (
          <>
            <button
              className={styles.stakeCloseBtn}
              onClick={() => {
                setShowMarketplaceModal(false);
              }}
            >
              <Image src={closeImg} width="24px" height="24px" alt="Close" />
            </button>
            <div>
              <h3>{item.title}</h3>
            </div>
            <div className={styles.MarketplaceModalRightSectionContainer}>
              <div className={styles.MarketplaceModalRightSectionLeft}>
                <form className={styles.MarketplacePriceBid} onSubmit={handleAddToCart}>
                  <div>
                    <h4>
                      Price: <b>{item.price}&nbsp;$TMT</b>
                    </h4>
                  </div>
                  {/* <div>
                    <h4>
                      Items Left: <b>{totalSupplyPhysicalItem}&nbsp;items</b>
                    </h4>
                  </div> */}
                  <div className={styles.sizeAndQuantity}>
                    <SelectSize item={item} setMerchItemSize={setMerchItemSize} merchItemSize={merchItemSize} />
                    <FullWidthNumberForm ticket_cap={itemMaxAmountCap} />
                  </div>

                  <button className="red_button">ADD TO CART</button>
                </form>
                <div className={styles.stakingModalDescription}>
                  <h5>Description</h5>
                  <p className="defaultParagraph">{formattedDescription}</p>
                </div>
              </div>
            </div>
          </>
        )}

        {Mobile && (
          <>
            <div className={styles.stakingModalDescription}>
              <h5>Description</h5>
              <p className="defaultParagraph">{formattedDescription}</p>
            </div>

            <form className={styles.MarketplacePriceBid} onSubmit={handleAddToCart}>
              <div className={styles.sizeAndQuantity}>
                <SelectSize item={item} setMerchItemSize={setMerchItemSize} merchItemSize={merchItemSize} />

                <FullWidthNumberForm ticket_cap={itemMaxAmountCap} />
              </div>
              <button className="red_button">ADD TO CART</button>
              <button className="red_button" onClick={(e)=>{e.preventDefault() ; router.push("/cart")}}>GO TO CART</button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
