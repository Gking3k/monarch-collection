import { Link, useParams } from "react-router-dom";

function OrderSuccess() {
  const { id } = useParams();

  return (
    <main className="order-success">
      <p className="eyebrow">
        THE MONARCH COLLECTION
      </p>

      <h1>Thank you for your order.</h1>

      <p>
        Your order has been received successfully.
      </p>

      <p>
        Order number:{" "}
        <strong>#{id}</strong>
      </p>

      <Link
        to="/shop"
        className="btn btn-secondary"
      >
        Continue Shopping
      </Link>
    </main>
  );
}

export default OrderSuccess;