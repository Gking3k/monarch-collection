import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import { verifyPayment } from "../services/api";
import { useCart } from "../context/CartContext";

function PaymentCallback() {
  const [searchParams] =
    useSearchParams();

  const { clearCart } = useCart();

  const [status, setStatus] =
    useState("verifying");

  const [message, setMessage] =
    useState(
      "We're verifying your payment..."
    );

  const [orderId, setOrderId] =
    useState(null);

  useEffect(() => {
    async function verify() {
      const reference =
        searchParams.get("reference");

      if (!reference) {
        setStatus("error");
        setMessage(
          "No payment reference was provided."
        );
        return;
      }

      try {
        const result =
          await verifyPayment(
            reference
          );

        setOrderId(result.orderId);
        setStatus("success");
        setMessage(
          "Your payment was successful."
        );

        clearCart();
      } catch (error) {
        console.error(error);

        setStatus("error");
        setMessage(
          error.message ||
            "We could not verify your payment."
        );
      }
    }

    verify();
  }, [searchParams, clearCart]);

  return (
    <main className="payment-callback">
      {status === "verifying" && (
        <>
          <p className="eyebrow">
            THE MONARCH COLLECTION
          </p>

          <h1>Verifying payment...</h1>

          <p>{message}</p>
        </>
      )}

      {status === "success" && (
        <>
          <p className="eyebrow">
            PAYMENT CONFIRMED
          </p>

          <h1>Thank you for your order.</h1>

          <p>{message}</p>

          <p>
            Order number:{" "}
            <strong>
              #{orderId}
            </strong>
          </p>

          <Link
            to="/shop"
            className="btn btn-secondary"
          >
            Continue Shopping
          </Link>
        </>
      )}

      {status === "error" && (
        <>
          <p className="eyebrow">
            PAYMENT NOT CONFIRMED
          </p>

          <h1>We couldn't confirm your payment.</h1>

          <p>{message}</p>

          <Link
            to="/cart"
            className="btn btn-secondary"
          >
            Return to Bag
          </Link>
        </>
      )}
    </main>
  );
}

export default PaymentCallback;