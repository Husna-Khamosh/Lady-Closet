const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true
    },
    
    customer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    rating: {
        type: Number,
        required: true,
        enum: [1, 2, 3, 4, 5]
    },

    text: {
        type: String,
        required: true,
        trim: true
    },

    reply: {
        type: String,
        default: ""
    }
});


const Review = mongoose.model("Review", reviewSchema);

module.exports = Review;