require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const connectDB = require("../config/db");


const vendors = [
    {
        name: "Aseel",
        email: "aseel@ladycloset.test",
        role: "vendor",
        password: process.env.SEED_ASEEL_PASSWORD
    },
    {
        name: "Suhrab",
        email: "suhrab@ladycloset.test",
        role: "vendor",
        password: process.env.SEED_SUHRAB_PASSWORD
    },
    {
        name: "Negaah",
        email: "negaah@ladycloset.test",
        role: "vendor",
        password: process.env.SEED_NEGAH_PASSWORD
    },
    {
        name: "Husna",
        email: "husna@ladycloset.test",
        role: "vendor",
        password: process.env.SEED_HUSNA_PASSWORD
    }
];




async function seedUsers() {
    try {
        await connectDB();

        for(const vendor of vendors){
            if(!vendor.password){
                throw new Error(`Password is missing for ${vendor.email}`);
            }

            const hashedPassword = await bcrypt.hash(
                vendor.password,
                10
            );

            const savedVendor = await User.findOneAndUpdate(
                {email: vendor.email},
                {
                    $set:{
                        name: vendor.name,
                        email: vendor.email,
                        role: vendor.role
                    },
                    $setOnInsert:{
                        password: hashedPassword
                    }
                },

                {
                    upsert: true,
                    returnDocument: "after",
                    runValidators: true
                }
            );

        }

        console.log("Users seeded successfully");

    } catch (error) {
        console.error("Seed Error:", error.message);

    } finally {
        await mongoose.connection.close();
        console.log("MongoDB connection closed");
    }
}

seedUsers();