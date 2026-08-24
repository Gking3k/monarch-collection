const {
  sendEmail,
} = require("../utils/email");

const {
  claimNotification,
  markNotificationSent,
  markNotificationFailed,
} = require("../models/notificationModel");

const orderModel =
  require("../models/orderModel");

function formatCurrency(amount) {
  return `₦${Number(
    amount
  ).toLocaleString("en-NG")}`;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

async function sendOrderConfirmationEmail(
  orderId
) {
  const notification =
    await claimNotification(
      orderId,
      "order_confirmation"
    );

  /*
    If another request has already claimed
    or sent this notification, stop here.
  */
  if (!notification) {
    return {
      sent: false,
      reason: "already_claimed",
    };
  }

  try {
    const order =
      await orderModel.getOrderDetails(
        orderId
      );

    if (!order) {
      throw new Error(
        "Order not found"
      );
    }

    if (!order.customer_email) {
      throw new Error(
        "Order does not have a customer email"
      );
    }

    const itemsHtml =
      order.items
        .map(
          (item) => `
            <tr>
              <td style="padding:10px 0;">
                ${escapeHtml(
                  item.product_name
                )}
              </td>

              <td style="padding:10px 0; text-align:center;">
                ${item.quantity}
              </td>

              <td style="padding:10px 0; text-align:right;">
                ${formatCurrency(
                  item.price *
                    item.quantity
                )}
              </td>
            </tr>
          `
        )
        .join("");

    const isDelivery =
      order.fulfillment_method ===
      "delivery";

    const fulfillmentHtml =
      isDelivery
        ? `
          <h3>Delivery</h3>

          <p>
            Your order will be delivered to:
          </p>

          <p>
            ${escapeHtml(
              order.address_line
            )}<br>
            ${escapeHtml(
              order.city
            )}<br>
            ${
              order.state
                ? `${escapeHtml(
                    order.state
                  )}<br>`
                : ""
            }
            ${escapeHtml(
              order.country
            )}
          </p>

          <p>
            <strong>
              Estimated delivery:
            </strong>
            ${escapeHtml(
              order.delivery_estimate
            )}
          </p>
        `
        : `
          <h3>Pickup</h3>

          <p>
            Your order will be available
            for pickup at:
          </p>

          <p>
            <strong>
              ${escapeHtml(
                order.pickup_location
              )}
            </strong>
          </p>

          <p>
            <strong>
              Pickup hours:
            </strong>
            ${escapeHtml(
              order.pickup_hours
            )}
          </p>
        `;

    const html = `
      <!DOCTYPE html>

      <html>
        <body
          style="
            margin:0;
            padding:0;
            background:#f7f5f1;
            color:#171513;
            font-family:Arial,sans-serif;
          "
        >
          <div
            style="
              max-width:650px;
              margin:40px auto;
              background:#ffffff;
              padding:40px;
            "
          >
            <p
              style="
                font-size:11px;
                letter-spacing:3px;
              "
            >
              THE MONARCH COLLECTION
            </p>

            <h1
              style="
                font-weight:400;
                font-size:36px;
              "
            >
              Thank you for your order.
            </h1>

            <p>
              Your payment has been
              successfully confirmed.
            </p>

            <p>
              <strong>
                Order #${order.id}
              </strong>
            </p>

            <hr
              style="
                border:none;
                border-top:1px solid #ddd;
                margin:30px 0;
              "
            >

            <h3>Order Summary</h3>

            <table
              width="100%"
              cellspacing="0"
              cellpadding="0"
            >
              <thead>
                <tr>
                  <th
                    style="text-align:left;"
                  >
                    Item
                  </th>

                  <th>
                    Quantity
                  </th>

                  <th
                    style="text-align:right;"
                  >
                    Total
                  </th>
                </tr>
              </thead>

              <tbody>
                ${itemsHtml}
              </tbody>
            </table>

            <hr
              style="
                border:none;
                border-top:1px solid #ddd;
                margin:25px 0;
              "
            >

            <p>
              Subtotal:
              ${formatCurrency(
                Number(
                  order.total_amount
                ) -
                  Number(
                    order.delivery_fee || 0
                  )
              )}
            </p>

            <p>
              ${
                isDelivery
                  ? `Delivery:
                     ${formatCurrency(
                       order.delivery_fee
                     )}`
                  : "Pickup: Free"
              }
            </p>

            <p
              style="
                font-size:18px;
                font-weight:bold;
              "
            >
              Total:
              ${formatCurrency(
                order.total_amount
              )}
            </p>

            <hr
              style="
                border:none;
                border-top:1px solid #ddd;
                margin:30px 0;
              "
            >

            ${fulfillmentHtml}

            <p
              style="
                margin-top:40px;
                color:#777;
              "
            >
              Thank you for choosing
              The Monarch Collection.
            </p>
          </div>
        </body>
      </html>
    `;

    await sendEmail({
      to: order.customer_email,

      subject:
        `Order #${order.id} confirmed — ` +
        `The Monarch Collection`,

      html,
    });

    await markNotificationSent(
      notification.id
    );

    console.log(
      `Order confirmation email sent for order #${order.id}`
    );

    return {
      sent: true,
    };
  } catch (error) {
    await markNotificationFailed(
      notification.id
    );

    console.error(
      `Failed to send order email for order #${orderId}:`,
      error.message
    );

    /*
      Do not throw this back into the payment
      flow. The order is already paid.
    */
    return {
      sent: false,
      error: error.message,
    };
  }
}

module.exports = {
  sendOrderConfirmationEmail,
};