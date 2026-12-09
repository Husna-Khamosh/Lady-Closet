const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({

    store: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Store",
        required: true
    },

    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Category",
        required: true
    },

    name: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String,
        default: ""
    },

    images: {
        type: [String],
        default: []
    },

    basePrice: {
        type: Number,
        required: true,
        min: 0
    },

    isActive: {
        type: Boolean,
        default: true
    },

    rating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
    }

});

const Product = mongoose.model("Product", productSchema);

module.exports = Product;
