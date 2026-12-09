
const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    slug: {    
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    parent: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Category",
        default: null
    }

});

const Category = mongoose.model("Category", categorySchema);

module.exports = Category;
