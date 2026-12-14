require("dotenv").config();

const mongoose = require("mongoose");
const Store = require("../models/Store");
const User = require("../models/User");
const connectDB = require("../config/db");

const fs = require("fs");
const path = require("path");

const storesPath = path.join(
    __dirname,
    "../data/stores.json"
);

const storesData = JSON.parse(
    fs.readFileSync(storesPath, "utf-8")
);


async function seedStores() {
    try {
        await connectDB();

        for (const storeData of storesData) {
            const owner = await User.findOne({
                name: storeData.owner,
                role: "vendor"
            });

            if (!owner) {
                throw new Error(
                    `Vendor ${storeData.owner} not found for store ${storeData.name}`
                );
            }


            const savedStore = await Store.findOneAndUpdate(
                { name: storeData.name },
                {
                    $set: {
                        name: storeData.name,
                        owner: owner._id,
                        description: storeData.description,
                        status: storeData.status
                    }
                },
                {
                    upsert: true,
                    returnDocument: "after",
                    runValidators: true
                }
            );
        }
        console.log("Stores seeded successfully");
        
    } catch (error) {
        console.error("Seed Error:", error.message);

    } finally {
        await mongoose.connection.close();
        console.log("MongoDB connection closed");
    }
}

seedStores();