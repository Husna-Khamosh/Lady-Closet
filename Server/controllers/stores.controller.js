const fs = require("fs");
const path = require("path");


const storePath = path.join(__dirname, "../data/stores.json");

const storesData = fs.readFileSync(storePath, "utf-8");
const stores = JSON.parse(storesData);


const productsPath = path.join(__dirname, "../data/products.json");

const productsData = fs.readFileSync(productsPath, "utf-8");
const products = JSON.parse(productsData);


function getAllStores(req, res) {
    const storesWithProductCount = stores.map(function(store) {

        const productCount = products.filter(function(product) {
            return product.shop === store.name;
        }).length;

        return {
            ...store,
            productCount: productCount
        };
    });

    res.json({
        success: true,
        count: storesWithProductCount.length,
        data: storesWithProductCount
    });
}


function getStoresById(req, res) {
    const StoreId = req.params.id;

    const store = stores.find(function(item) {
        return item.id === Number(StoreId);
    });

    if (!store) {
        return res.status(404).json({
            success: false,
            message: "Store Not found"
        });
    }

    const storeProducts = products.filter(function(product) {
        return product.shop === store.name;
    });

    return res.json({
        success: true,
        data: {
            ...store,
            products: storeProducts
        }
    });
}


module.exports = {
    getAllStores,
    getStoresById
};