import { Link } from "react-router-dom";

import { useCart } from "../context/CartContext";

function Cart() {
  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    subtotal,
  } = useCart();

  if (cartItems.length === 0) {
    return (
      <main className="cart-page">
        <div className="empty-cart">
          <p className="eyebrow">YOUR BAG</p>

          <h1>Your bag is empty.</h1>

          <p>
            Discover something exceptional from
            The Monarch Collection.
          </p>

          <Link
            to="/shop"
            className="btn btn-secondary"
          >
            Explore Collection
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="cart-page">
      <div className="cart-heading">
        <p className="eyebrow">YOUR BAG</p>
        <h1>Shopping Bag</h1>
      </div>

      <div className="cart-layout">
        <section className="cart-items">
          {cartItems.map((item) => (
            <article
              key={item.id}
              className="cart-item"
            >
              <div className="cart-item-image">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.productName}
                  />
                ) : (
                  <div className="image-placeholder">
                    MONARCH
                  </div>
                )}
              </div>

              <div className="cart-item-info">
                <p className="product-category">
                  {item.category}
                </p>

                <h2>{item.productName}</h2>

                {item.variantValue && (
                  <p className="cart-variant">
                    {item.variantName}:{" "}
                    {item.variantValue}
                  </p>
                )}

                <p className="cart-item-price">
                  ₦{item.price.toLocaleString()}
                </p>

                <div className="cart-item-actions">
                  <div className="quantity-selector">
                    <button
                      onClick={() =>
                        updateQuantity(
                          item.id,
                          item.quantity - 1
                        )
                      }
                    >
                      −
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      onClick={() =>
                        updateQuantity(
                          item.id,
                          item.quantity + 1
                        )
                      }
                    >
                      +
                    </button>
                  </div>

                  <button
                    className="remove-button"
                    onClick={() =>
                      removeFromCart(item.id)
                    }
                  >
                    Remove
                  </button>
                </div>
              </div>

              <div className="cart-item-total">
                ₦
                {(
                  item.price * item.quantity
                ).toLocaleString()}
              </div>
            </article>
          ))}
        </section>

        <aside className="cart-summary">
          <p className="eyebrow">SUMMARY</p>

          <div className="summary-row">
            <span>Subtotal</span>
            <strong>
              ₦{subtotal.toLocaleString()}
            </strong>
          </div>

          <div className="summary-row">
            <span>Delivery</span>
            <span>Calculated at checkout</span>
          </div>

          <div className="summary-total">
            <span>Total</span>
            <strong>
              ₦{subtotal.toLocaleString()}
            </strong>
          </div>

          <Link
            to="/checkout"
            className="btn btn-primary checkout-button"
          >
            Proceed to Checkout
          </Link>
        </aside>
      </div>
    </main>
  );
}

export default Cart;