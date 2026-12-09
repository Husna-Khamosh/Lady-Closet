const mongoose = require("mongoose");

const payoutSchema = new mongoose.Schema({
    store: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Store",
        required: true
    },

    amount: {
        type: Number,
        required: true,
        min: 0
    },

    period: {
    startDate: {
        type: Date,
        required: true
    },
    endDate: {
        type: Date,
        required: true
    }
    },

    paidAt: {
        type: Date,
        default: null
    }

});


const Payout = mongoose.model("Payout", payoutSchema);

module.exports = Payout;