const orderModel = require("../models/orderModel");

async function createOrder(req, res) {
  try {
    const {
      customer,
      fulfillmentMethod,
      items,
    } = req.body;

    if (!customer || !items) {
      return res.status(400).json({
        message:
          "Customer information and items are required",
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        message: "Your cart is empty",
      });
    }

    if (
      !customer.fullName ||
      !customer.email ||
      !customer.phone
    ) {
      return res.status(400).json({
        message:
          "Please provide all required customer information",
      });
    }

    if (fulfillmentMethod === "delivery") {
      if (
        !customer.address ||
        !customer.city ||
        !customer.country
      ) {
        return res.status(400).json({
          message:
            "Please provide all required delivery information",
        });
      }
    }

    const order = await orderModel.createOrder({
      userId: req.user?.id || null,
      customer,
      fulfillmentMethod,
      items,
    });

    res.status(201).json({
      message: "Order created successfully",
      order,
    });
  } catch (error) {
    console.error(error);

    res.status(400).json({
      message: error.message,
    });
  }
}

async function getOrderDetails(
  req,
  res
) {
  try {
    const order =
      await orderModel.getOrderDetails(
        req.params.id
      );

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    const isAdmin =
      req.user?.role === "admin";

    const isOwner =
      req.user?.id &&
      Number(order.user_id) ===
        Number(req.user.id);

    /*
      Guest orders are not exposed through
      this endpoint.

      Later we can provide a secure
      public order lookup using a
      non-guessable order token.
    */
    if (!isAdmin && !isOwner) {
      return res.status(403).json({
        message:
          "You are not allowed to view this order",
      });
    }

    res.json(order);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message:
        "Failed to retrieve order",
    });
  }
}

module.exports = {
  createOrder,
  getOrderDetails,
};
