import Image from "next/image";
import delete_cart from "../../public/images/deleteCart.png";
import { useSelector, useDispatch } from "react-redux";
import { removeFromCart } from "../redux/slices/cartSlice";
import dynamic from "next/dynamic";
const MerchModal = dynamic(() => import("./merchModal"), { ssr: false });
import { useState, useEffect } from "react";
import stylesModal from "../styles/items.module.css";
import lock from "../../public/images/lock.png";
import { Notify } from "notiflix/build/notiflix-notify-aio";
import { useDemoAccount } from "@/contexts/DemoWalletContext";

export default function CartItems(props) {
  const cart = useSelector((state) => state.cart);

  let itemTypeToReturn = props.itemTypeToReturn;
  return (
    <>
      {Object.keys(cart).map((key) => {
        return <CartItem key={key} itemTypeToReturn={itemTypeToReturn} cartItemObject={cart[key]} />;
      })}
    </>
  );
}

function CartItem(props) {
  const { itemTypeToReturn, cartItemObject } = props;
  let key = cartItemObject?.product?.item?.id;
  if (itemTypeToReturn === "cartItemOverlay") {
    return <CartItemForOverlay key={key} cartItemObject={cartItemObject} />;
  }
  if (itemTypeToReturn === "cartItemDesktop") {
    return <CartItemForCartPageDesktop key={key} cartItemObject={cartItemObject} />;
  }
  if (itemTypeToReturn === "cartItemMobile") {
    return <CartItemForCartPageMobile key={key} cartItemObject={cartItemObject} />;
  }
}

function CartItemForCartPageDesktop(props) {
  const { cartItemObject } = props;
  let item = cartItemObject?.product?.item;
  let itemQuantity = cartItemObject?.product?.itemQuantity;
  let itemSize = cartItemObject?.options?.itemSize;
  let totalItemPrice = item?.price * itemQuantity;

  let images_array = item?.image.split(",");
  const dispatch = useDispatch();

  function deleteItem(e) {
    e.preventDefault();
    dispatch(removeFromCart({ product: { item: item, itemQuantity: itemQuantity }, options: { itemSize } }));
  }
  /*eslint-disable @next/next/no-img-element */
  return (
    <tr>
      <td>
        <div className="cartItemContainer cartItemContainerForCartpageDesktop">
          <div className="cartItem">
            <div className="cartItemLeft">
              <picture>
                <img alt="" src={`${process.env.NEXT_PUBLIC_PREFIX}/assets/marketplace${images_array[0]}`} width={135} height={135} />
              </picture>
            </div>
            <div className="cartItemRight">
              <h4>{item?.title}</h4>
              <p className="defaultParagraph">{item?.description}</p>
            </div>
          </div>
          <button onClick={deleteItem}>
            <Image src={delete_cart} width={23} height={23} alt="Delete item" />
          </button>
        </div>
      </td>
      <td>
        <h5>{item?.price + " " + item?.currency}</h5>
      </td>
      <td>{itemQuantity}</td>
      <td>{itemSize}</td>
      <td>
        <h5>{totalItemPrice} TMT</h5>
      </td>
    </tr>
  );
}

function CartItemForCartPageMobile(props) {
  const dispatch = useDispatch();
  const { cartItemObject } = props;
  let item = cartItemObject?.product?.item;
  let itemQuantity = cartItemObject?.product?.itemQuantity;
  let itemPrice = item?.price;
  let itemSize = cartItemObject?.options?.itemSize;

  let images_array = item?.image.split(",");

  function deleteItem(e) {
    e.preventDefault();
    dispatch(removeFromCart({ product: { item: item, itemQuantity: itemQuantity }, options: { itemSize } }));
  }
  /*eslint-disable @next/next/no-img-element */

  return (
    <div className="cartItemContainer cartItemContainerForCartpageMobile">
      <div className="cartItem">
        <div className="cartItemLeft">
          <picture>
            <img alt="" src={`${process.env.NEXT_PUBLIC_PREFIX}/assets/marketplace${images_array[0]}`} width={70} height={70} />
          </picture>
        </div>
        <div className="cartItemRight">
          <h4>{item?.title}</h4>
          <div className="selectsOuterContainer">
            <div className="selectsContainer">
              <h5>Quantity</h5>
              {itemQuantity}
            </div>
            <div className="selectsContainer">
              <h5>Size</h5>
              {itemSize}
            </div>
            <h5>{itemPrice} TMT</h5>
          </div>
        </div>
      </div>
      <button onClick={deleteItem}>
        <Image src={delete_cart} width={23} height={23} alt="Delete item" />
      </button>
    </div>
  );
}
function CartItemForOverlay(props) {
  const { cartItemObject } = props;
  let item = cartItemObject?.product?.item;
  let itemQuantity = cartItemObject?.product?.itemQuantity;
  let itemSize = cartItemObject?.options?.itemSize;
  let images_array = item?.image.split(",");
  const dispatch = useDispatch();

  function deleteItem(e) {
    e.preventDefault();
    dispatch(removeFromCart({ product: { item: item, itemQuantity: itemQuantity }, options: { itemSize } }));
  }
  /*eslint-disable @next/next/no-img-element */

  return (
    <div className="cartItemContainer">
      <div className="cartItem">
        <div className="cartItemLeft">
          <picture>
            <img alt="" src={`${process.env.NEXT_PUBLIC_PREFIX}/assets/marketplace${images_array[0]}`} width={70} height={70} />
          </picture>
        </div>
        <div className="cartItemRight">
          <h4>{item?.title}</h4>
          <h5>
            {cartItemObject.product.itemQuantity} X {item?.price}
          </h5>
        </div>
      </div>
      <button onClick={deleteItem}>
        <Image src={delete_cart} width={23} height={23} alt="Delete item" />
      </button>
    </div>
  );
}

export function CheckoutCartButton() {
  const [ShowCheckoutModal, setShowCheckoutModal] = useState(false);
  const [userTotalTMT, setUserTotalTMT] = useState(false);
  const cart = useSelector((state) => state.cart);
  let howManyItemsCanUserBuy = process.env.NEXT_PUBLIC_HOW_MANY_ITEMS_USER_CAN_BUY;
  const merchItemQuantity = cart.reduce((accumulator, item) => accumulator + item.product.itemQuantity, 0);
  const { address: wallet } = useDemoAccount();

  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;

    const getPersonalStats = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_PREFIX}/api/getPersonalStats?wallet=${wallet}&onlyBalance=true`, { signal });
        const data = await response.json();
        if (data >= 0) {
          setUserTotalTMT(data);
        }
      } catch (error) {
        // Ignore abort errors
        if (error.name !== 'AbortError') {
          console.log(error);
        }
      }
    };
    getPersonalStats();

    return () => {
      controller.abort();
    };
  }, [wallet]);
  async function checkoutCart(e) {
    e.preventDefault();
    await fetch(process.env.NEXT_PUBLIC_WHOLEPATH_FETCH + "/api/getUsersMerchPurchasesAmount", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        wallet,
      }),
    })
      .then((response) => response.json())
      .then((response) => {
        let merchQuantity = parseInt(merchItemQuantity);
        if (response.response >= howManyItemsCanUserBuy || response.response + merchQuantity > howManyItemsCanUserBuy) {
          if (response.response == howManyItemsCanUserBuy) {
            Notify.warning(`You have already bought ${response.response} items, you can't buy anymore!`);
          } else if (response.response + merchQuantity > howManyItemsCanUserBuy) {
            if (response.response == 0) {
              Notify.warning(`Too many items in cart, you can only buy ${howManyItemsCanUserBuy} , please modify amount!`);
            } else {
              let howManyItemsCanUserStillBuy = howManyItemsCanUserBuy - response.response;
              if (howManyItemsCanUserStillBuy > 0) {
                Notify.warning(
                  `You have already bought ${response.response} items, you can only buy ${
                    howManyItemsCanUserBuy - response.response
                  } more, please modify amount!`
                );
              } else {
                Notify.warning(`You have already bought ${response.response} items, you can't buy anymore!`);
              }
            }
          }
        } else {
          setShowCheckoutModal(true);
        }
      });
  }
  return (
    <>
      {ShowCheckoutModal && (
        <div className={stylesModal.stakeModal + " " + stylesModal.marketplaceModal}>
          <MerchModal wallet={wallet} cart={cart} userTotalTMT={userTotalTMT} setShowCheckoutModal={setShowCheckoutModal} />
        </div>
      )}
      <button onClick={checkoutCart} className="red_button whiteImageToRedHover">
        <span>
          <Image width={18} height={20} alt="Checkout" src={lock} />
        </span>
        <span>CHECKOUT</span>
      </button>
    </>
  );
}