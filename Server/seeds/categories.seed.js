require("dotenv").config();

const mongoose = require("mongoose");
const Category = require("../models/Category");
const connectDB = require("../config/db");

const fs = require("fs");
const path = require("path");


const categoriesPath = path.join(
    __dirname,
    "../data/categories.json"
);

const categoriesData = JSON.parse(
    fs.readFileSync(categoriesPath, "utf-8")
);


async function seedCategories() {
    try {
        await connectDB();

        const parentCategoryIds = {};

        for (const category of categoriesData) {

            const slug = category.name
                .toLowerCase()
                .replace(/&/g, "and")
                .replace(/\s+/g, "-");

            
            const savedCategory = await Category.findOneAndUpdate(
                { slug: slug },
                {
                    $set: {
                        name: category.name,
                        slug: slug,
                        description: category.description,
                        parent: null
                    }
                },
                {
                    returnDocument: "after",
                    upsert: true,
                    runValidators: true
                }
            );

            
            parentCategoryIds[category.name] = savedCategory._id;

        
            for (const child of category.children || []) {

                const childSlug = child.name
                    .toLowerCase()
                    .replace(/&/g, "and")
                    .replace(/\s+/g, "-");

                await Category.findOneAndUpdate(
                    { slug: childSlug },
                    {
                        $set: {
                            name: child.name,
                            slug: childSlug,
                            description: child.description,
                            parent: parentCategoryIds[category.name]
                        }
                    },
                    {
                        returnDocument: "after",
                        upsert: true,
                        runValidators: true
                    }
                );
            }
        }

        console.log("Categories seeded successfully");

    } catch (error) {
        console.error("Seed Error:", error.message);

    } finally {
        await mongoose.connection.close();
        console.log("MongoDB connection closed");
    }
}

seedCategories();