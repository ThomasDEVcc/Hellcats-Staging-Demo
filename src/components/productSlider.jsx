import Image from "next/image";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { Component } from "react";
import styles from "../styles/items.module.css";


function ProductsSliderArrow(props) {
    const { direction, onClick } = props;
    return (
      <div className={styles.products_arrow + ` products_arrow_${direction}`} onClick={onClick}>
        <Image objectFit="contain" layout="fill" src={`${process.env.NEXT_PUBLIC_PREFIX}/images/v2/products_slider_arrow.png`} alt={direction} />
      </div>
    );
  }
  const product_slider_options = {
    arrows: true,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    dots: true,
    dotsClass: "product-dots",
    infinite: true,
    speed: 700,
    autoplaySpeed: 7000,
    nextArrow: <ProductsSliderArrow direction={"right"} />,
    prevArrow: <ProductsSliderArrow direction={"left"} />,
  };
  export class ProductSlider extends Component {
    render() {
      let images_array = this.props.images_array;
      if (images_array.length === 1) {
        return (
          <div className={styles.product_single}>
            <Image priority fill style={{objectFit:"contain"}} alt="" src={`${process.env.NEXT_PUBLIC_PREFIX}/assets/marketplace${images_array[0]}`} unoptimized />
          </div>
        );
      }
      return (
        <div className={styles.product_slider}>
          <Slider {...product_slider_options}>
            {images_array.map((image, index) => (
              <div key={index}>
                <Image priority fill style={{objectFit:"contain"}} alt="" src={`${process.env.NEXT_PUBLIC_PREFIX}/assets/marketplace${image}`} unoptimized />
              </div>
            ))}
          </Slider>
        </div>
      );
    }
  }
  