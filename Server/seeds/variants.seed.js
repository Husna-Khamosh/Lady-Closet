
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
  },

  {
    productName: "Autumn Elegance Set",
    colors: ["Black", "Beige", "Burgundy"],
    sizes: ["S", "M", "L", "XL"],
    price: 3250,
    stock: 5
  },
  {
    productName: "Classic Leather Flats",
    colors: ["Black", "Brown"],
    sizes: ["36", "37", "38", "39", "40", "41"],
    price: 2600,
    stock: 5
  },
  {
    productName: "Elegant Evening Heels",
    colors: ["Black", "Red", "Nude"],
    sizes: ["36", "37", "38", "39", "40", "41"],
    price: 3400,
    stock: 5
  },
  {
    productName: "Ivory Wool Scarf",
    colors: ["Ivory", "Beige", "Gray"],
    sizes: ["One Size"],
    price: 1200,
    stock: 5
  },
  {
    productName: "High-Waist Denim",
    colors: ["Blue", "Black"],
    sizes: ["36", "37", "38", "39", "40", "41"],
    price: 2400,
    stock: 5
  },
  {
    productName: "Relaxed Fit Trousers",
    colors: ["Black", "Gray", "Beige"],
    sizes: ["36", "37", "38", "39", "40", "41"],
    price: 1950,
    stock: 5
  },
  {
    productName: "Urban White Sneakers",
    colors: ["White", "Black"],
    sizes: ["36", "37", "38", "39", "40", "41"],
    price: 2900,
    stock: 5
  },
  {
    productName: "Everyday Street Sneakers",
    colors: ["White", "Black", "Gray"],
    sizes: ["36", "37", "38", "39", "40", "41"],
    price: 3200,
    stock: 5
  },
  {
    productName: "Minimal Sport Sneakers",
    colors: ["White", "Blue", "Black"],
    sizes: ["36", "37", "38", "39", "40", "41"],
    price: 2750,
    stock: 5
  },
  {
    productName: "Golden Charm Necklace",
    colors: ["Gold", "Silver"],
    sizes: ["One Size"],
    price: 950,
    stock: 5
  },
  {
    productName: "Classic Hoop Earrings",
    colors: ["Gold", "Silver"],
    sizes: ["One Size"],
    price: 650,
    stock: 5
  },
  {
    productName: "Elegant Gold Bracelet",
    colors: ["Gold", "Silver", "Rose Gold"],
    sizes: ["One Size"],
    price: 850,
    stock: 5
  },
  {
    productName: "Floral Summer Dress",
    colors: ["Pink", "Blue", "White"],
    sizes: ["XS", "S", "M", "L", "XL"],
    price: 2850,
    stock: 5
  },
  {
    productName: "Women's Casual Blouse",
    colors: ["White", "Black", "Pink"],
    sizes: ["XS", "S", "M", "L", "XL"],
    price: 1950,
    stock: 5
  },
  {
    productName: "Elegant Women's Outfit",
    colors: ["Black", "Navy", "Burgundy"],
    sizes: ["XS", "S", "M", "L", "XL"],
    price: 4200,
    stock: 5
  },
  {
    productName: "Classic Leather Handbag",
    colors: ["Black", "Brown", "Beige"],
    sizes: ["One Size"],
    price: 3500,
    stock: 5
  },
  {
    productName: "Mini Shoulder Bag",
    colors: ["Black", "Pink", "Cream"],
    sizes: ["One Size"],
    price: 2200,
    stock: 5
  },
  {
    productName: "Everyday Tote Bag",
    colors: ["Black", "Brown", "Beige"],
    sizes: ["One Size"],
    price: 1800,
    stock: 5
  },
  {
    productName: "Women's Classic Heels",
    colors: ["Black", "Nude", "Red"],
    sizes: ["36", "37", "38", "39", "40", "41"],
    price: 3200,
    stock: 5
  },
  {
    productName: "Comfortable Flat Shoes",
    colors: ["Black", "Brown", "Beige"],
    sizes: ["36", "37", "38", "39", "40", "41"],
    price: 2100,
    stock: 5
  },
  {
    productName: "Elegant Ankle Boots",
    colors: ["Black", "Brown"],
    sizes: ["36", "37", "38", "39", "40", "41"],
    price: 3900,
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
