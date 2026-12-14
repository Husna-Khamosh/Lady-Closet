const mongoose = require("mongoose");

const subOrderSchema = new mongoose.Schema({

    order: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Order",
        required: true
    },

    store: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Store",
        required: true
    },

    subtotal: {
        type: Number,
        required: true,
        min: 0
    },

    commission: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    },

    vendorAmount: {
        type: Number,
        required: true,
        min: 0
    },

    status: {
        type: String,
        enum: ["Processing", "Packed", "Shipped", "Delivered"],
        default: "Processing"
    },

    lines: [
        {
            variantId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Variant",
                required: true
            },

            productName: {
                type: String,
                required: true
            },

            price: {
                type: Number,
                required: true,
                min: 0
            },

            qty: {
                type: Number,
                required: true,
                min: 1
            }
        }
    ]

}, {
    timestamps: true
});


const SubOrder = mongoose.model("SubOrder", subOrderSchema);

module.exports = SubOrder;