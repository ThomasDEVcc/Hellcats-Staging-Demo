import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  cart: [],
};

const cart = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart: (state, action) => {
      if (process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT === "development") console.log(action.payload);

      const itemExists = state.cart.find(
        (item) => item.product?.item.id === action.payload.product.item.id && JSON.stringify(item.options) === JSON.stringify(action.payload.options)
      );
      if (itemExists) {
        itemExists.product.itemQuantity = itemExists.product.itemQuantity + action.payload.product.itemQuantity;
      } else {
        state.cart.push({ ...action.payload });
      }
    },
    removeFromCart: (state, action) => {
      if (process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT === "development") console.log(action.payload);
      const index = state.cart.findIndex(
        (item) => item.product.id === action.payload.product.id && 
        JSON.stringify(item.options) === JSON.stringify(action.payload.options) &&
        JSON.stringify(item) === JSON.stringify(action.payload)
      );
      state.cart.splice(index, 1);
    },
    deleteCart: (state) => {
      state.cart = [];
    },
  },
});
export const { addToCart, removeFromCart, deleteCart } = cart.actions;

export default cart.reducer;
