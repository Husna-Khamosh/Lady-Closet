
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        match: [
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            "Please enter a valid email address"
        ]
    },

    password: {
        type: String,
        required: function () {
            return !this.googleId;
        },
        minlength: [8, "Password must be at least 8 characters long"]
    },

    role: {
        type: String,
        enum: ["customer", "vendor", "admin"],
        default: "customer"
    },

    addresses: [{
        id: Number,
        title: String,
        name: String,
        address: String,
        phone: String
    }],

    googleId: {
        type: String,
        default: null
    }

});

const User = mongoose.models.User || mongoose.model("User", userSchema);

module.exports = User;
