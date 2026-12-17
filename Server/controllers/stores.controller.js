const Store = require("../models/Store");
const Product = require("../models/Product");
const User = require("../models/user");



async function getAllStores(req, res, next) {
    try {
        const stores = await Store.find()
            .populate("owner", "name email");

        const storesWithProductCount = await Promise.all(
            stores.map(async function(store) {
                const productCount = await Product.countDocuments({
                    store: store._id
                });

                return {
                    ...store.toObject(),
                    productCount
                };
            })
        );

        return res.json({
            success: true,
            count: storesWithProductCount.length,
            data: storesWithProductCount
        });

    } catch (err) {
        next(err);
    }
}


async function getStoresById(req, res, next) {
    try {
        const store = await Store.findById(req.params.id)
            .populate("owner", "name email");

        if (!store) {
            return res.status(404).json({
                success: false,
                message: "Store not found"
            });
        }

        const products = await Product.find({
            store: store._id,
            isActive: true
        });

        return res.json({
            success: true,
            data: {
                ...store.toObject(),
                products
            }
        });

    } catch (err) {
        next(err);
    }
}


module.exports = {
    getAllStores,
    getStoresById
};