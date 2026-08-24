import {useEffect, useState,} from "react";
import { Link } from "react-router-dom";
import {createOrder, initializePayment, getStoreSettings,} from "../services/api";
import { useCart } from "../context/CartContext";

function Checkout() {

  const {
    cartItems,
    subtotal,
  } = useCart();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    country: "Nigeria",
    postalCode: "",
  });

  const [settings, setSettings] =
    useState(null);

  const [
    fulfillmentMethod,
    setFulfillmentMethod,
  ] = useState("delivery");

  const [error, setError] =
    useState("");

  const [submitting, setSubmitting] =
    useState(false);

  useEffect(() => {
    async function loadSettings() {
      try {
        const data =
          await getStoreSettings();

        setSettings(data);
      } catch (error) {
        console.error(error);

        setError(
          "Unable to load delivery options."
        );
      }
    }

    loadSettings();
  }, []);

  function handleChange(event) {
    const {
      name,
      value,
    } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  }

  function handleFulfillmentChange(
    event
  ) {
    const method =
      event.target.value;

    setFulfillmentMethod(method);

    // Clear delivery-specific fields
    // when switching to pickup.
    if (method === "pickup") {
      setFormData((current) => ({
        ...current,
        address: "",
        city: "",
        state: "",
        postalCode: "",
      }));
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (cartItems.length === 0) {
      setError(
        "Your cart is empty."
      );

      return;
    }

    if (!settings) {
      setError(
        "Store settings are still loading."
      );

      return;
    }

    try {
      setSubmitting(true);
      setError("");

      // Create the unpaid order.
      //
      // The backend will calculate the
      // real subtotal + delivery fee.
      const orderData =
        await createOrder({
          customer: formData,

          fulfillmentMethod,

          items: cartItems.map(
            (item) => ({
              productId:
                item.productId,

              variantId:
                item.variantId,

              quantity:
                item.quantity,
            })
          ),
        });

      // Initialize Paystack using the
      // order total calculated by the backend.
      const paymentData =
        await initializePayment(
          orderData.order.id
        );

      // Do not clear the cart here.
      // The customer has not paid yet.

      window.location.href =
        paymentData.authorizationUrl;
    } catch (error) {
      console.error(error);

      setError(
        error.message ||
          "Unable to create your order."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const deliveryFee =
    fulfillmentMethod === "delivery" &&
    settings
      ? Number(settings.delivery_fee)
      : 0;

  const finalTotal =
    subtotal + deliveryFee;

  if (cartItems.length === 0) {
    return (
      <main className="checkout-page">
        <div className="empty-cart">
          <p className="eyebrow">
            YOUR BAG
          </p>

          <h1>
            Your bag is empty.
          </h1>

          <p>
            Add something from the
            collection before checking out.
          </p>

          <Link
            to="/shop"
            className="btn btn-secondary"
          >
            Return to Shop
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="checkout-page">
      <div className="checkout-heading">
        <p className="eyebrow">
          THE MONARCH COLLECTION
        </p>

        <h1>Checkout</h1>
      </div>

      {error && (
        <div className="checkout-error">
          {error}
        </div>
      )}

      {/* =========================================
          FULFILLMENT METHOD
      ========================================= */}

      <section className="checkout-section">
        <h2>
          Fulfillment Method
        </h2>

        <div className="fulfillment-options">
          {/* DELIVERY */}
          <label
            className={
              fulfillmentMethod ===
              "delivery"
                ? "fulfillment-option active"
                : "fulfillment-option"
            }
          >
            <input
              type="radio"
              name="fulfillmentMethod"
              value="delivery"
              checked={
                fulfillmentMethod ===
                "delivery"
              }
              onChange={
                handleFulfillmentChange
              }
            />

            <div>
              <strong>
                Delivery
              </strong>

              <span>
                ₦
                {Number(
                  settings?.delivery_fee ||
                    0
                ).toLocaleString()}
              </span>

              {settings?.delivery_estimate && (
                <small>
                  Estimated delivery:{" "}
                  {
                    settings.delivery_estimate
                  }
                </small>
              )}
            </div>
          </label>

          {/* PICKUP */}
          <label
            className={
              fulfillmentMethod ===
              "pickup"
                ? "fulfillment-option active"
                : "fulfillment-option"
            }
          >
            <input
              type="radio"
              name="fulfillmentMethod"
              value="pickup"
              checked={
                fulfillmentMethod ===
                "pickup"
              }
              onChange={
                handleFulfillmentChange
              }
            />

            <div>
              <strong>
                Pickup
              </strong>

              <span>
                Free
              </span>

              {settings?.pickup_location && (
                <small>
                  {settings.pickup_location}
                </small>
              )}

              {settings?.pickup_hours && (
                <small>
                  {settings.pickup_hours}
                </small>
              )}
            </div>
          </label>
        </div>
      </section>

      <div className="checkout-layout">
        <form
          className="checkout-form"
          onSubmit={handleSubmit}
        >
          {/* =========================================
              CUSTOMER INFORMATION
          ========================================= */}

          <section className="checkout-section">
            <h2>
              Customer Information
            </h2>

            <div className="form-grid">
              <div className="form-field full-width">
                <label htmlFor="fullName">
                  Full Name
                </label>

                <input
                  id="fullName"
                  name="fullName"
                  value={
                    formData.fullName
                  }
                  onChange={
                    handleChange
                  }
                  required
                />
              </div>

              <div className="form-field full-width">
                <label htmlFor="email">
                  Email Address
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  value={
                    formData.email
                  }
                  onChange={
                    handleChange
                  }
                  required
                />
              </div>

              <div className="form-field full-width">
                <label htmlFor="phone">
                  Phone
                </label>

                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={
                    formData.phone
                  }
                  onChange={
                    handleChange
                  }
                  required
                />
              </div>
            </div>
          </section>

          {/* =========================================
              DELIVERY INFORMATION
              Only shown for delivery.
          ========================================= */}

          {fulfillmentMethod ===
            "delivery" && (
            <section className="checkout-section">
              <h2>
                Delivery Information
              </h2>

              <div className="form-grid">
                <div className="form-field full-width">
                  <label htmlFor="address">
                    Delivery Address
                  </label>

                  <input
                    id="address"
                    name="address"
                    value={
                      formData.address
                    }
                    onChange={
                      handleChange
                    }
                    required={
                      fulfillmentMethod ===
                      "delivery"
                    }
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="city">
                    City
                  </label>

                  <input
                    id="city"
                    name="city"
                    value={
                      formData.city
                    }
                    onChange={
                      handleChange
                    }
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="state">
                    State
                  </label>

                  <input
                    id="state"
                    name="state"
                    value={
                      formData.state
                    }
                    onChange={
                      handleChange
                    }
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="country">
                    Country
                  </label>

                  <input
                    id="country"
                    name="country"
                    value={
                      formData.country
                    }
                    onChange={
                      handleChange
                    }
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="postalCode">
                    Postal Code
                  </label>

                  <input
                    id="postalCode"
                    name="postalCode"
                    value={
                      formData.postalCode
                    }
                    onChange={
                      handleChange
                    }
                  />
                </div>
              </div>
            </section>
          )}

          {/* =========================================
              PICKUP INFORMATION
          ========================================= */}

          {fulfillmentMethod ===
            "pickup" && (
            <section className="checkout-section">
              <h2>
                Pickup Information
              </h2>

              <div className="pickup-details">
                <div>
                  <span>
                    Pickup Location
                  </span>

                  <strong>
                    {settings?.pickup_location ||
                      "Loading..."}
                  </strong>
                </div>

                <div>
                  <span>
                    Pickup Hours
                  </span>

                  <strong>
                    {settings?.pickup_hours ||
                      "Loading..."}
                  </strong>
                </div>
              </div>
            </section>
          )}

          <button
            className="btn btn-primary checkout-submit"
            type="submit"
            disabled={
              submitting ||
              !settings
            }
          >
            {submitting
              ? "Creating Order..."
              : "Proceed to Payment"}
          </button>
        </form>

        {/* =========================================
            ORDER SUMMARY
        ========================================= */}

        <aside className="checkout-summary">
          <p className="eyebrow">
            ORDER SUMMARY
          </p>

          {cartItems.map(
            (item) => (
              <div
                className="checkout-item"
                key={item.id}
              >
                <div>
                  <strong>
                    {item.productName}
                  </strong>

                  {item.variantValue && (
                    <span>
                      {
                        item.variantValue
                      }
                    </span>
                  )}

                  <span>
                    Qty:{" "}
                    {item.quantity}
                  </span>
                </div>

                <strong>
                  ₦
                  {(
                    item.price *
                    item.quantity
                  ).toLocaleString()}
                </strong>
              </div>
            )
          )}

          <div className="summary-row">
            <span>
              Subtotal
            </span>

            <strong>
              ₦
              {subtotal.toLocaleString()}
            </strong>
          </div>

          <div className="summary-row">
            <span>
              {fulfillmentMethod ===
              "delivery"
                ? "Delivery"
                : "Pickup"}
            </span>

            <strong>
              {fulfillmentMethod ===
              "delivery"
                ? `₦${deliveryFee.toLocaleString()}`
                : "Free"}
            </strong>
          </div>

          <div className="summary-total">
            <span>
              Total
            </span>

            <strong>
              ₦
              {finalTotal.toLocaleString()}
            </strong>
          </div>
        </aside>
      </div>
    </main>
  );
}

export default Checkout;