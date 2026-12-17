const mongoose = require("mongoose");


const orderSchema = new mongoose.Schema({

    customer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    address: {
        title: {
            type: String,
            default: "Home"
        },
        name: {
            type: String,
            required: true
        },
        phone: {
            type: String,
            required: true
        },
        address: {
            type: String,
            required: true
        }
    },

    total: {
        type: Number,
        required: true,
        min: 0
    },

    discount: {
    type: Number,
    default: 0,
    min: 0,
    validate: {
        validator: function (value) {
            return value <= this.total;
        },
        message: "Discount cannot be greater than total"
    }
},

    subOrders: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "SubOrder"
    }]

}, {
    timestamps: true
});


const Order = mongoose.model("Order", orderSchema);

module.exports = Order;


