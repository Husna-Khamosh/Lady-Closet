const express = require("express");
const ordersController = require("../controllers/orders.controller");

const router = express.Router();

router.post("/", ordersController.createOrder);
router.get("/", ordersController.getAllOrders);
router.get("/:id", ordersController.getOrderById);
router.put("/:id", ordersController.updateOrderStatus);
router.delete("/:id", ordersController.deleteOrder);

module.exports = router;