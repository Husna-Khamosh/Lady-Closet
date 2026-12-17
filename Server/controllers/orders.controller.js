const mongoose = require("mongoose");

const Order = require("../models/Order");
const SubOrder = require("../models/SubOrder");
const Product = require("../models/Product");
const Variant = require("../models/Variant");
const User = require("../models/user");

async function createOrder(req, res, next) {
    try {
        const { customerId, address, items } = req.body;
        if (!customerId || !mongoose.Types.ObjectId.isValid(customerId)) {
            return res.status(400).json({
                success: false,
                message: "Valid customer ID is required"
            });
        }

    
        if (
            !address ||
            !address.name ||
            !address.phone ||
            !address.address
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid delivery address is required"
            });
        }

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Order items are required"
            });
        }

        const customer = await User.findById(customerId);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        const invalidItem = items.some(item => {
            return (
                !item ||
                !mongoose.Types.ObjectId.isValid(item.variantId) ||
                !Number.isInteger(item.quantity) ||
                item.quantity <= 0
            );
        });

        if (invalidItem) {
            return res.status(400).json({
                success: false,
                message: "Each item must have a valid variant ID and positive quantity"
            });
        }

        const orderItems = [];

        for (const item of items) {

            const variant = await Variant.findById(item.variantId)
                .populate({
                    path: "product",
                    populate: {
                        path: "store"
                    }
                });

            if (!variant) {
                return res.status(404).json({
                    success: false,
                    message: "Product variant not found"
                });
            }

            if (!variant.product || !variant.product.isActive) {
                return res.status(400).json({
                    success: false,
                    message: "This product is not available"
                });
            }

            if (!variant.product.store || variant.product.store.status !== "active") {
                return res.status(400).json({
                    success: false,
                    message: "This store is not active"
                });
            }

            if (variant.stock < item.quantity) {
                return res.status(400).json({
                    success: false,
                    message: `Insufficient stock for ${variant.product.name}`
                });
            }

            orderItems.push({
                variant,
                quantity: item.quantity
            });
        }



        const groupedByStore = {};

        for (const orderItem of orderItems) {

            const storeId = orderItem.variant.product.store._id.toString();

            if (!groupedByStore[storeId]) {
                groupedByStore[storeId] = [];
            }

            groupedByStore[storeId].push(orderItem);
        }


        const total = orderItems.reduce((sum, item) => {
            return sum + (item.variant.price * item.quantity);
        }, 0);

        const subOrderData = [];

        for (const storeItems of Object.values(groupedByStore)) {

            const store = storeItems[0].variant.product.store;

            const subtotal = storeItems.reduce((sum, item) => {
                return sum + (item.variant.price * item.quantity);
            }, 0);

            const commission = subtotal * (store.commissionRate / 100);

            const vendorAmount = subtotal - commission;

            const lines = storeItems.map(item => ({
                variantId: item.variant._id,
                productName: item.variant.product.name,
                price: item.variant.price,
                qty: item.quantity
            }));

            subOrderData.push({
                store: store._id,
                subtotal,
                commission,
                vendorAmount,
                lines
            });
        }

        const createdOrder = await Order.create({
            customer: customer._id,
            address,
            total,
            discount: 0,
            subOrders: []
        });


        const createdSubOrderIds = [];

        for (const subOrder of subOrderData) {

            const createdSubOrder = await SubOrder.create({
                order: createdOrder._id,
                store: subOrder.store,
                subtotal: subOrder.subtotal,
                commission: subOrder.commission,
                vendorAmount: subOrder.vendorAmount,
                lines: subOrder.lines
            });

            createdSubOrderIds.push(createdSubOrder._id);
        }

        createdOrder.subOrders = createdSubOrderIds;

        await createdOrder.save();

        return res.status(201).json({
            success: true,
            message: "Order created successfully",
            data: {
                orderId: createdOrder._id,
                customer: createdOrder.customer,
                total: createdOrder.total,
                subOrders: createdOrder.subOrders,
                createdAt: createdOrder.createdAt,
                updatedAt: createdOrder.updatedAt
            }
        });






        } catch (error) {
            next(error);
        }
    }


async function getAllOrders(req, res, next) {
    try {
        const orders = await Order.find()
            .populate("customer", "name email")
            .populate({
                path: "subOrders",
                populate: {
                    path: "store",
                    select: "name logo"
                }
            })
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: orders.length,
            data: orders
        });

    } catch (error) {
        next(error);
    }
}


async function getOrderById(req, res, next) {
    try {
        const orderId = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Order ID"
            });
        }

        const order = await Order.findById(orderId)
            .populate("customer", "name email")
            .populate({
                path: "subOrders",
                populate: {
                    path: "store",
                    select: "name logo"
                }
            });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order Not Found"
            });
        }

        return res.status(200).json({
            success: true,
            data: order
        });

    } catch (error) {
        next(error);
    }
}



async function updateOrderStatus(req, res, next) {
    try {
        const subOrderId = req.params.id;
        const { status } = req.body;

        if (!mongoose.Types.ObjectId.isValid(subOrderId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid SubOrder ID"
            });
        }

        const validStatuses = [
            "Processing",
            "Packed",
            "Shipped",
            "Delivered"
        ];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Order Status"
            });
        }

        const subOrder = await SubOrder.findByIdAndUpdate(
            subOrderId,
            { status },
            {
                new: true,
                runValidators: true
            }
        ).populate("store", "name logo");

        if (!subOrder) {
            return res.status(404).json({
                success: false,
                message: "SubOrder Not Found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Order Status Updated Successfully",
            data: subOrder
        });

    } catch (error) {
        next(error);
    }
}




async function deleteOrder(req, res, next) {
    try {
        const orderId = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Order ID"
            });
        }

        const order = await Order.findByIdAndDelete(orderId);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order Not Found"
            });
        }

        await SubOrder.deleteMany({ order: orderId });

        return res.status(200).json({
            success: true,
            message: "Order Deleted Successfully"
        });

    } catch (error) {
        next(error);
    }
}


module.exports = {
    createOrder,
    getAllOrders,
    getOrderById,
    updateOrderStatus,
    deleteOrder
};