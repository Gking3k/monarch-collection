const adminOrderModel =
  require("../models/adminOrderModel");

async function getOrders(req, res) {
  try {
    const orders =
      await adminOrderModel.getAllOrders();

    res.json(orders);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch orders",
    });
  }
}

async function updateOrderStatus(
  req,
  res
) {
  try {
    const order =
      await adminOrderModel.updateOrderStatus(
        req.params.id,
        req.body.status
      );

    res.json({
      message:
        "Order status updated successfully",
      order,
    });
  } catch (error) {
    console.error(error);

    res.status(400).json({
      message: error.message,
    });
  }
}

module.exports = {
  getOrders,
  updateOrderStatus,
};