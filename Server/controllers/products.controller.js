const fs = require("fs");
const path = require("path");

const productsPath = path.join(__dirname, "../data/products.json");

const productsData = fs.readFileSync(productsPath, "utf-8");

const products = JSON.parse(productsData);


function getAllProducts(req, res, next) {
    try {
        const search = req.query.search;
        const category = req.query.category;

        const minPrice = req.query.minPrice !== undefined
            ? Number(req.query.minPrice)
            : null;

        const maxPrice = req.query.maxPrice !== undefined
            ? Number(req.query.maxPrice)
            : null;

        if (
            (minPrice !== null && (!Number.isFinite(minPrice) || minPrice < 0)) ||
            (maxPrice !== null && (!Number.isFinite(maxPrice) || maxPrice < 0))
        ) {
            return res.status(400).json({
                success: false,
                message: "Price must be a valid non-negative number"
            });
        }

        if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
            return res.status(400).json({
                success: false,
                message: "Minimum price cannot be greater than maximum price"
            });
        }

        let filteredProducts = products;

        if (search) {
            filteredProducts = filteredProducts.filter(function(product) {
                return product.name.toLowerCase().includes(search.toLowerCase());
            });
        }

        if (category) {
            filteredProducts = filteredProducts.filter(function(product) {
                return product.category === category;
            });
        }

      
        if (minPrice !== null) {
            filteredProducts = filteredProducts.filter(function(product) {
                return product.price >= minPrice;
            });
        }

        if (maxPrice !== null) {
            filteredProducts = filteredProducts.filter(function(product) {
                return product.price <= maxPrice;
            });
        }

        const productList = filteredProducts.map(function(product) {
            return {
                id: product.id,
                name: product.name,
                basePrice: product.price,
                image: product.images ? product.images[0] : product.image,
                storeName: product.shop
            };
        });

        res.json({
            success: true,
            count: productList.length,
            data: productList
        });

    } catch (err) {
        next(err);
    }
}


function getProductById(req, res, next) {
    try {

        const productId = req.params.id;

        const product = products.find(function(item) {
            return item.id === Number(productId);
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        return res.json({
            success: true,
            data: product
        });

    } catch (err) {
        next(err);
    }
}


function createProduct(req, res, next){
    const newProduct = req.body;
    if (
    !newProduct.name ||
    typeof newProduct.price !== "number" ||
    newProduct.price <= 0
    ) {
        return res.status(400).json({
            success: false,
            message: "Name and a valid price are required"
        });
    }

    const newId = products.length + 1;
    newProduct.id = newId;
    products.push(newProduct);

    res.status(201).json({
        success : true,
        message : "Product Created successfully",
        data : newProduct
    })

}

function updateProduct(req, res, next){
    const productId = req.params.id;
    const product = products.find(function(item){
        return item.id === Number(productId);
    })

    if (!product) {
    return res.status(404).json({
        success: false,
        message: "Product not found"
    });
    }

    const updatedData = req.body;
    Object.assign(product, updatedData);

    return res.json({
        success: true,
        message: "Product updated successfully",
        data: product
    });

    }

function deleteProduct(req, res, next){
    const productId = req.params.id;
    const productIndex = products.findIndex(function(item) {
        return item.id === Number(productId);
        });

    if (productIndex === -1) {
        return res.status(404).json({
            success: false,
            message: "Product not found"
        });
    }

    products.splice(productIndex, 1);

    return res.json({
    success: true,
    message: "Product deleted successfully"
});
    }
    


module.exports = {
    getAllProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct

};