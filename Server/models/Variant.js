const mongoose = require("mongoose");

const variantSchema = new mongoose.Schema({

    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true
    },

    size: {
        type: String,
        enum: [
        "XS", "S", "M", "L", "XL",
        "36", "37", "38", "39", "40", "41",
        "One Size"
        ],
        required: true
    },
    color: {
        type: String,
        required: true,
        trim: true
    },
    
    price: {
        type: Number,
        required: true,
        min: 0
    },
    stock: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    },

    variantId: {
        type: String,
        required: true,
        unique: true,
        trim: true
    }
});

const Variant = mongoose.model("Variant", variantSchema);

module.exports = Variant;