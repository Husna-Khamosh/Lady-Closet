const mongoose = require("mongoose");

const storeSchema = new mongoose.Schema({
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    logo: {
        type: String,
        default: ""
    },
    description: {
        type: String,
        default: ""
    },
    status: {
        type: String,
        enum: ["pending", "active", "suspended"],
        default: "pending"
    },
    commissionRate: {
        type: Number,
        default: 10,
        min: 0,
        max: 100
    },


});

const Store = mongoose.model("Store", storeSchema);

module.exports = Store;