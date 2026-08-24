import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext();

function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => {
    const savedCart = localStorage.getItem("monarch-cart");

    return savedCart ? JSON.parse(savedCart) : [];
  });

  useEffect(() => {
    localStorage.setItem(
      "monarch-cart",
      JSON.stringify(cartItems)
    );
  }, [cartItems]);

  function addToCart(product, variant, quantity) {
    const existingItemIndex = cartItems.findIndex(
      (item) =>
        item.productId === product.id &&
        item.variantId === (variant?.id || null)
    );

    if (existingItemIndex !== -1) {
      setCartItems((currentItems) => {
        const updatedItems = [...currentItems];

        updatedItems[existingItemIndex] = {
          ...updatedItems[existingItemIndex],
          quantity:
            updatedItems[existingItemIndex].quantity + quantity,
        };

        return updatedItems;
      });

      return;
    }

    const cartItem = {
      id: `${product.id}-${variant?.id || "default"}`,
      productId: product.id,
      variantId: variant?.id || null,
      productName: product.name,
      category: product.category,
      price: Number(product.price),
      imageUrl:
        variant?.image_url ||
        product.images?.[0]?.image_url ||
        product.image_url ||
        null,
      variantName: variant?.variant_name || null,
      variantValue: variant?.variant_value || null,
      quantity,
    };

    setCartItems((currentItems) => [
      ...currentItems,
      cartItem,
    ]);
  }

  function updateQuantity(itemId, quantity) {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }

    setCartItems((currentItems) =>
      currentItems.map((item) =>
        item.id === itemId
          ? { ...item, quantity }
          : item
      )
    );
  }

  function removeFromCart(itemId) {
    setCartItems((currentItems) =>
      currentItems.filter((item) => item.id !== itemId)
    );
  }

  function clearCart() {
    setCartItems([]);
  }

  const itemCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const subtotal = cartItems.reduce(
    (total, item) =>
      total + item.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        itemCount,
        subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}

export default CartProvider;