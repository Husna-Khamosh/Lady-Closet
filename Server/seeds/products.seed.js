require("dotenv").config();

const mongoose = require("mongoose");
const Product = require("../models/Product");
const Store = require("../models/Store");
const Category = require("../models/Category");
const connectDB = require("../config/db");

const fs = require("fs");
const path = require("path");

const productsPath = path.join(
    __dirname,
    "../data/products.json"
);

const productsData = JSON.parse(
    fs.readFileSync(productsPath, "utf-8")
);


async function seedProducts() {
    try {
        await connectDB();

        for (const product of productsData.filter(product => product.id <= 30)) {
        const store = await Store.findOne({
            name: product.shop
        });

        if (!store) {
            console.log(`Store not found: ${product.shop}`);
            continue;
        }

        const category = await Category.findOne({
            name: product.category
        });

        if (!category) {
            console.log(`Category not found: ${product.category}`);
            continue;
        }

        const productData = {
            name: product.name,
            description: product.description,
            basePrice: product.price,
            images: product.images?.length
                ? product.images
                : product.image
                    ? [product.image]
                    : [],
            rating: product.rating,
            store: store._id,
            category: category._id
        };

        await Product.findOneAndUpdate(
            { name: product.name },
            {
                $set: productData
            },
            {
                returnDocument: "after",
                upsert: true,
                runValidators: true
            }
        );

    }

    console.log("Products seeded successfully");

    } catch (error) {
        console.error("Seed Error:", error.message);

    } finally {
        await mongoose.connection.close();
        console.log("MongoDB connection closed");
    }
}

seedProducts();