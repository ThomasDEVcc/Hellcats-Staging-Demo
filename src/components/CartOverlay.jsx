import Image from 'next/image'
import left_arrow from "../../public/images/v2/products_slider_arrow.png";
import cartIcon from "../../public/images/cart.svg";
import CartItems from "./CartItems";
import { CheckoutCartButton } from "./CartItems";
import Link from "next/link";
import { useSelector } from "react-redux";


export default function Cart(props) {
  const cart = useSelector((state) => state.cart);
  const totalPriceOfItems = cart.reduce((accumulator, item) => accumulator + item.product.itemQuantity * item.product.item.price, 0);

  return (
    <div className="cartContainer">
      <div className="cartInnerContainer">
        <div className="cartHeader">
          <button onClick={() => props?.setCartVisible((prevState) => !prevState)}>
            <Image alt="Back icon" src={left_arrow} />
          </button>
          <Image alt="Cart icon" src={cartIcon} />
          <h2>Cart total</h2>
        </div>
        <div className="cartItems">
          <CartItems itemTypeToReturn="cartItemOverlay" />
        </div>
      </div>
      <div className="cartFooter">
        <div>
          <h5>Subtotal</h5>
          <h5>{totalPriceOfItems} TMT</h5>
        </div>
        <Link legacyBehavior href="/cart">
          <button className="white_button redImageToWhiteHover" onClick={() => props?.setCartVisible((prevState) => !prevState)}>
            <span><Image width={18} height={13} alt="Checkout" src={cartIcon} /></span>
            <span>VIEW CART</span>
          </button>
        </Link>
        <CheckoutCartButton />
      </div>
    </div>
  );
}
