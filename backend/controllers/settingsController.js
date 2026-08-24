const settingsModel =
  require("../models/settingsModel");

async function getSettings(req, res) {
  try {
    const settings =
      await settingsModel.getStoreSettings();

    if (!settings) {
      return res.status(404).json({
        message: "Store settings not found",
      });
    }

    res.json(settings);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch store settings",
    });
  }
}

async function updateSettings(req, res) {
  try {
    const {
      storeName,
      deliveryFee,
      deliveryEstimate,
      pickupLocation,
      pickupHours,
    } = req.body;

    if (!storeName) {
      return res.status(400).json({
        message: "Store name is required",
      });
    }

    const parsedDeliveryFee =
      Number(deliveryFee);

    if (
      !Number.isFinite(parsedDeliveryFee) ||
      parsedDeliveryFee < 0
    ) {
      return res.status(400).json({
        message:
          "Delivery fee must be a valid non-negative number",
      });
    }

    if (!deliveryEstimate) {
      return res.status(400).json({
        message:
          "Delivery estimate is required",
      });
    }

    if (!pickupLocation) {
      return res.status(400).json({
        message:
          "Pickup location is required",
      });
    }

    if (!pickupHours) {
      return res.status(400).json({
        message:
          "Pickup hours are required",
      });
    }

    const settings =
      await settingsModel.updateStoreSettings({
        storeName,
        deliveryFee: parsedDeliveryFee,
        deliveryEstimate,
        pickupLocation,
        pickupHours,
      });

    res.json({
      message:
        "Store settings updated successfully",
      settings,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message:
        "Failed to update store settings",
    });
  }
}

module.exports = {
  getSettings,
  updateSettings,
};