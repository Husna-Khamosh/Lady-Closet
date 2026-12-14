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
    },
    {
  name: "Seengar",
  email: "seengar@ladycloset.test",
  role: "vendor",
  password: process.env.SEED_SEENGAR_PASSWORD
},
{
  name: "Baran",
  email: "baran@ladycloset.test",
  role: "vendor",
  password: process.env.SEED_BARAN_PASSWORD
},
{
  name: "VIP",
  email: "vip@ladycloset.test",
  role: "vendor",
  password: process.env.SEED_VIP_PASSWORD
},
{
  name: "Gulnaaz",
  email: "gulnaaz@ladycloset.test",
  role: "vendor",
  password: process.env.SEED_GULNAAZ_PASSWORD
},
{
  name: "Elegant",
  email: "elegant@ladycloset.test",
  role: "vendor",
  password: process.env.SEED_ELEGANT_PASSWORD
},
{
  name: "Style",
  email: "style@ladycloset.test",
  role: "vendor",
  password: process.env.SEED_STYLE_PASSWORD
},
{
  name: "Fashion",
  email: "fashion@ladycloset.test",
  role: "vendor",
  password: process.env.SEED_FASHION_PASSWORD
},
{
  name: "Bag",
  email: "bag@ladycloset.test",
  role: "vendor",
  password: process.env.SEED_BAG_PASSWORD
},
{
  name: "Luxe",
  email: "luxe@ladycloset.test",
  role: "vendor",
  password: process.env.SEED_LUXE_PASSWORD
},
{
  name: "Urban",
  email: "urban@ladycloset.test",
  role: "vendor",
  password: process.env.SEED_URBAN_PASSWORD
},
{
  name: "Shoe",
  email: "shoe@ladycloset.test",
  role: "vendor",
  password: process.env.SEED_SHOE_PASSWORD
},
{
  name: "Step",
  email: "step@ladycloset.test",
  role: "vendor",
  password: process.env.SEED_STEP_PASSWORD
},
{
  name: "Walk",
  email: "walk@ladycloset.test",
  role: "vendor",
  password: process.env.SEED_WALK_PASSWORD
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