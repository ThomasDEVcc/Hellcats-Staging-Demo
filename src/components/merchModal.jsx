import Image from "next/legacy/image";
import styles from "../styles/items.module.css";
import closeImg from "../../public/images/close.svg";
import { useRef, useState } from "react";
import handleMerchBuy from "../lib/handleMerchBuy";
import { useDispatch } from "react-redux";
import { deleteCart } from "../redux/slices/cartSlice";
import { Notify } from "notiflix/build/notiflix-notify-aio";
import USDCbutton from "@/components/sharedComponents/USDCbutton";

export default function MerchModal(props) {
  const dispatch = useDispatch();
  const { setShowCheckoutModal, userTotalTMT, cart, wallet } = props;
  const [shippingTaxesCost, setShippingTaxesCost] = useState();
  const totalItemsPrice = cart.reduce((accumulator, item) => accumulator + item.product.itemQuantity * item.product.item.price, 0);
  const [transactionHash, setTransactionHash] = useState();

  const SubmitButton = useRef(null);
  const checkoutButton = useRef(null);

  function handleClick() {
    if (checkoutButton.current.disabled) return;
    if (!transactionHash) return;

    checkoutButton.current.disabled = true;
    setTimeout(() => {
      checkoutButton.current.disabled = false;
    }, 3000);
  }
  function handleSelectChange(e) {
    const country = e.target.value;
    let usdcAmount = 55;
    if (country === "asia") {
      usdcAmount = 55;
    } else if (country === "europe") {
      usdcAmount = 40;
    } else if (country === "america") {
      usdcAmount = 20;
    }
    setShippingTaxesCost(usdcAmount);
  }
  async function handleFormSubmit(e) {
    e.preventDefault();
    const form = e.target;

    const userFormData = {
      email: form.email.value,
      first_name: form.first_name.value,
      last_name: form.last_name.value,
      street_address: form.street_address.value,
      town_city: form.town_city.value,
      zip_code: form.zip_code.value,
      country: form.country.value,
      state_county: form.state_county.value,
      region: form.region.value,
    };
    if (userFormData.region === "default") {
      Notify.warning("Please select a region");
      return;
    }
    const handleMerchBuyResponse = await handleMerchBuy(userFormData, cart, wallet);
    if (handleMerchBuyResponse) {
      Notify.success("Your order has been placed! Thank you for your support!");
      dispatch(deleteCart());
      await new Promise((resolve) => setTimeout(resolve, 3000));
      window.location.href = process.env.NEXT_PUBLIC_PREFIX;
    } else {
      Notify.failure("Order failed! If you have paid, please contact us on Discord! Thank you for your support!");
      handleMerchBuyResponse != undefined && Notify.failure(handleMerchBuyResponse);
    }
  }
  return (
    <div className={styles.shippingModal}>
      <h2>Checkout</h2>
      <button
        className={styles.stakeCloseBtn}
        onClick={() => {
          setShowCheckoutModal(false);
        }}
      >
        <Image src={closeImg} width="24px" height="24px" alt="Close" />
      </button>
      <div className={styles.shippingModalOuterContainer}>
        <div className={styles.shippingContainer}>
          <h3>SHIPPING INFORMATION</h3>
          <form action="?" onSubmit={handleFormSubmit}>
            <button ref={SubmitButton} style={{ display: "none" }}></button>
            <div className={styles.oneInputContainer}>
              <div>
                <div className={styles.inputContainer}>
                  <label htmlFor="email">Email *</label>
                  <input autoFocus type="email" required id="email" name="email" placeholder="hellcats@gmail.com" />
                </div>
              </div>
            </div>
            <div className={styles.dualInputContainer}>
              <div>
                <div className={styles.inputContainer}>
                  <label htmlFor="first_name">First name *</label>
                  <input type="text" required id="first_name" name="first_name" placeholder="Billing First name" />
                </div>
              </div>
              <div>
                <div className={styles.inputContainer}>
                  <label htmlFor="last_name">Last name *</label>
                  <input type="text" required id="last_name" name="last_name" placeholder="Billing Last name" />
                </div>
              </div>
            </div>
            <div className={styles.dualInputContainer}>
              <div>
                <div className={styles.inputContainer}>
                  <label htmlFor="street_address">Street address *</label>
                  <input type="text" required id="street_address" name="street_address" placeholder="Shipping address" />
                </div>
              </div>
              <div>
                <div className={styles.inputContainer}>
                  <label htmlFor="town_city">Town / City *</label>
                  <input type="text" required id="town_city" name="town_city" placeholder="Shipping City" />
                </div>
              </div>
            </div>
            <div className={styles.trioInputContainer}>
              <div>
                <div className={styles.inputContainer}>
                  <label htmlFor="zip_code">Zip Code *</label>
                  <input type="text" required id="zip_code" name="zip_code" placeholder="10001" />
                </div>
              </div>
              <div>
                <div className={styles.inputContainer}>
                  <label htmlFor="country">Country *</label>
                  <input type="text" required id="country" name="country" placeholder="United States (US)" />
                </div>
              </div>
              <div>
                <div className={styles.inputContainer}>
                  <label htmlFor="state_country">State / County *</label>
                  <input type="text" required id="state_county" name="state_county" placeholder="New York (NY)" />
                </div>
              </div>
            </div>

            <div className={styles.oneInputContainer}>
              <div>
                <div className={styles.inputContainer}>
                  <label>Region</label>
                  <div>
                    <select name="region" id="region" required onChange={handleSelectChange}>
                      <option hidden value="default">
                        Select region for shipping & taxes
                      </option>
                      <option value="asia">Asia - 55 USDC</option>
                      <option value="america">America - 20 USDC</option>
                      <option value="europe">Europe - 40 USDC</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
            <h5>Note: All shipping details are confidential and are not shared.</h5>
          </form>
        </div>
        <div className={styles.yourOrderContainer}>
          <h3>YOUR ORDER</h3>
          <div className={styles.yourOrderInnerContainer}>
            <div>
              <h4>Product</h4>
              <h4>Subtotal</h4>
            </div>
            <div className={styles.itemsVerticalContainer}>
              {cart.map((item) => {
                let itemTitle = item.product.item.title;
                let itemPrice = item.product.item.price;
                let itemQuantity = item.product.itemQuantity;
                let itemSize = item.options.itemSize;
                return (
                  <div key={item.id}>
                    <h4>
                      {itemTitle} {itemSize} x {itemQuantity}
                    </h4>
                    <h4>{itemPrice * itemQuantity} $TMT</h4>
                  </div>
                );
              })}
            </div>

            <div>
              <h4>Shipping & Taxes Cost</h4>
              <h4>{shippingTaxesCost ? shippingTaxesCost + " USDC" : "TBD"}</h4>
            </div>

            <div className={styles.redSubDiv}>
              <h4>$TMT available</h4>
              <h4>{userTotalTMT} $TMT</h4>
            </div>
            <div className={styles.redSubDiv}>
              <h4>Total purchase cost</h4>
              <h4>{totalItemsPrice} $TMT</h4>
            </div>
            {userTotalTMT >= totalItemsPrice ? (
              <>
                <div className={styles.redSubDiv}>
                  <h4>$TMT left after purchase:</h4>
                  <h4>{userTotalTMT - totalItemsPrice} $TMT</h4>
                </div>
                {/* <button
                ref={checkoutButton}
                  className={styles.stakeButtons + " red_button"}
                  onClick={() => {
                    handleClick();
                  }}
                >
                  PAY WITH $TMT + SHIPPING IN USDC
                </button> */}
                {shippingTaxesCost && (
                  <USDCbutton
                  amountReadOnly={shippingTaxesCost}
                  toAddress={
                    process.env.NEXT_PUBLIC_BUILD_DEVELOPMENT != "development"
                      ? process.env.NEXT_PUBLIC_PRODUCTION_WALLET
                      : process.env.NEXT_PUBLIC_DEVELOPMENT_WALLET
                  }
                  setUsdcTransferHash={setTransactionHash}
                >
                  <button
                    ref={checkoutButton}
                    className={styles.stakeButtons + " red_button"}
                    onClick={() => {
                      handleClick();
                    }}
                  >
                    PAY WITH $TMT + SHIPPING IN USDC
                  </button>
                </USDCbutton>
                ) }
              </>
            ) : (
              <>
                <span>
                  <h4>Not enough $TMT!</h4>
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
