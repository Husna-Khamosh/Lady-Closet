
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name:{
        type: String,
        required: true
    },

    email:{
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: true
    },

    role: {
        type: String,
        enum: ["customer", "vendor", "admin"],
        default: "customer"
    },
    addresses: {
        id: Number,
        title: String,
        name: String,
        address: String,
        phone: String
    },

    googleId: {
        type: String,
        default: null   
    }
    
});

const User = mongoose.model("User", userSchema);

module.exports = User;