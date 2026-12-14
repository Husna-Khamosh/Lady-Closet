
require("dotenv").config();

const mongoose = require("mongoose");
const Variant = require("../models/Variant");
const Product = require("../models/Product");
const connectDB = require("../config/db");

const variantsData = [
  {
    productName: "Pamir Silk Chiffon",
    colors: ["Black", "White"],
    sizes: ["S", "M", "L"],
    price: 2800,
    stock: 5
  },
  {
    productName: "Herat Cotton Classic",
    colors: ["White", "Beige", "Black"],
    sizes: ["XS", "S", "M", "L", "XL"],
    price: 2200,
    stock: 5
  },
  {
    productName: "Classic Leather Tote",
    colors: ["Black", "Brown", "Beige"],
    sizes: ["One Size"],
    price: 3250,
    stock: 5
  },
  {
    productName: "Everyday Shoulder Bag",
    colors: ["Black", "Brown", "Cream"],
    sizes: ["One Size"],
    price: 2900,
    stock: 5
  },
  {
    productName: "Mini City Handbag",
    colors: ["Black", "Pink", "Beige"],
    sizes: ["One Size"],
    price: 2400,
    stock: 5
  },
  {
    productName: "Kabul Winter Suede",
    colors: ["Black", "Brown"],
    sizes: ["36", "37", "38", "39", "40", "41"],
    price: 3800,
    stock: 5
  },
  {
    productName: "Kabul Cashmere Wrap",
    colors: ["Black", "Beige", "Cream"],
    sizes: ["One Size"],
    price: 1850,
    stock: 5
  },
  {
    productName: "Soft Winter Shawl",
    colors: ["White", "Beige", "Gray"],
    sizes: ["One Size"],
    price: 1500,
    stock: 5
  },
  {
    productName: "Classic Blue Jeans",
    colors: ["Blue", "Black"],
    sizes: ["36", "37", "38", "39", "40", "41"],
    price: 2100,
    stock: 5
  }
];

async function seedVariants() {
  try {
    await connectDB();

    for (const item of variantsData) {
      const product = await Product.findOne({
        name: item.productName
      });

      if (!product) {
        console.log(`Product not found: ${item.productName}`);
        continue;
      }

      for (const color of item.colors) {
        for (const size of item.sizes) {

          const variantId = `${product._id}-${size}-${color.toLowerCase()}`;

          const variantData = {
            product: product._id,
            size,
            color,
            price: item.price,
            stock: item.stock,
            variantId
          };

          await Variant.findOneAndUpdate(
            { variantId },
            { $set: variantData },
            {
              upsert: true,
              returnDocument: "after",
              runValidators: true
            }
          );
        }
      }

      console.log(`${item.productName}: Variants processed`);
    }

    console.log("Variants seeded successfully");

  } catch (error) {
    console.error("Seed Error:", error.message);

  } finally {
    await mongoose.connection.close();
    console.log("MongoDB connection closed");
  }
}

seedVariants();
