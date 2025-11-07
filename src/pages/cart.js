import styles from "../styles/Cart.module.css";
import { useMediaQuery } from "react-responsive";
import CartItems, { CheckoutCartButton } from "../components/CartItems";
import cartIcon from "../../public/images/cart.svg";
import Image from "next/image";
import { useSelector } from "react-redux";
import { ClientOnly } from "./_app";

export default function CartPage() {
  const Mobile = useMediaQuery({ query: "(max-width: 998.9px)" });
  const Desktop = useMediaQuery({ query: "(min-width: 999px)" });

  return (
    <div className={styles.Cart_container}>
      <ClientOnly>
        {Desktop && <CartDesktop />}
        {Mobile && <CartMobile />}
      </ClientOnly>
    </div>
  );
}

function CartDesktop() {
  const cart = useSelector((state) => state.cart);
  const totalItemsCount = cart.reduce((accumulator, item) => accumulator + item.product.itemQuantity, 0);
  const totalPriceOfItems = cart.reduce((accumulator, item) => accumulator + item.product.itemQuantity * item.product.item.price, 0);

  return (
    <div className={styles.CartDesktopContainer}>
      <h1>CART</h1>
      <h3>
        <Image alt="Cart icon" src={cartIcon} /> MY CART
      </h3>
      <div className={styles.CartDesktopInnerContainer}>
        <div>
          <div className={styles.CartDesktopTableContainer}>
            <table cellPadding={0} cellSpacing={0}>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Quantity</th>
                  <th>Size</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                <CartItems itemTypeToReturn="cartItemDesktop" />
              </tbody>
            </table>
            <div className={styles.belowTable}>
              <div>{totalItemsCount} Items</div>
              <div>{totalPriceOfItems} TMT</div>
            </div>
          </div>
        </div>
        <div>
          <div>
            <h2>CART TOTAL</h2>
            <CartFooter />
          </div>
        </div>
      </div>
    </div>
  );
}

function CartMobile() {
  return (
    <div className={styles.CartMobileContainer}>
      <h1>CART</h1>
      <div className={styles.CartMobileMiddleContainer}>
        <h3>
          <Image alt="Cart icon" src={cartIcon} /> MY CART
        </h3>
        <div className={styles.CartMobileInnerContainer}>
          <CartItems itemTypeToReturn="cartItemMobile" />
        </div>
        <CartFooter />
      </div>
    </div>
  );
}

function CartFooter() {
  const cart = useSelector((state) => state.cart);
  const totalItemsCount = cart.reduce((accumulator, item) => accumulator + item.product.itemQuantity, 0);
  const totalPriceOfItems = cart.reduce((accumulator, item) => accumulator + item.product.itemQuantity * item.product.item.price, 0);
  return (
    <div className={styles.CartFooter}>
      <div className={styles.CartFooterRow}>
        <div>
          <h5>
            Taxes & Shipping <span>(USDC)</span>
          </h5>
        </div>
        <div>
          <h5>TBD </h5>
        </div>
      </div>

      <div className={styles.CartFooterRow + " " + styles.redRow}>
        <div>
          <h5>{totalItemsCount} Items</h5>
        </div>
        <div>
          <h5>{totalPriceOfItems} TMT</h5>
        </div>
      </div>

      <CheckoutCartButton />
    </div>
  );
}
