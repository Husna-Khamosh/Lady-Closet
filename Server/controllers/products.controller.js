const Product = require("../models/Product");
const Category = require("../models/Category");
const Variant = require("../models/Variant");
const Store = require("../models/Store");

async function getAllProducts(req, res, next) {
    try {
       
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

        const filter = {
            isActive: true
        };

        const search = req.query.search;

        if (search) {
            filter.name = {
                $regex: search,
                $options: "i"
            };
        }
        if (category) {
            const categoryDoc = await Category.findOne({
                name: category
            });

            if (!categoryDoc) {
                return res.json({
                    success: true,
                    count: 0,
                    data: []
                });
            }

            filter.category = categoryDoc._id;
            }
      
            if (minPrice !== null || maxPrice !== null) {
            filter.basePrice = {};

            if (minPrice !== null) {
                filter.basePrice.$gte = minPrice;
            }

            if (maxPrice !== null) {
                filter.basePrice.$lte = maxPrice;
            }
            }
            

            const products = await Product.find(filter)
            .populate("store", "name");



        const productList = products.map(function(product) {
            return {
                id: product._id.toString(),
                name: product.name,
                basePrice: product.basePrice,
                image: product.images?.[0] || "",
                storeName: product.store?.name || ""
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







async function getProductById(req, res, next) {
    try {

        const productId = req.params.id;
        const product = await Product.findOne({
            _id: productId,
            isActive: true
        })
        .populate("store", "name logo description")
        .populate("category", "name slug");
        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        const variants = await Variant.find({
            product: product._id
        });

        return res.json({
            success: true,
            data: {
                ...product.toObject(),
                variants
            }
        });

    } catch (err) {
        next(err);
    }
}


async function createProduct(req, res, next) {
    try {
        const newProduct = req.body;

        if (
            !newProduct.name ||
            typeof newProduct.basePrice !== "number" ||
            newProduct.basePrice < 0 ||
            !newProduct.store ||
            !newProduct.category
        ) {
            return res.status(400).json({
                success: false,
                message: "Name, basePrice, store and category are required"
            });
        }

        const product = await Product.create(newProduct);

        return res.status(201).json({
            success: true,
            message: "Product Created successfully",
            data: product
        });

    } catch (err) {
        next(err);
    }
}

async function updateProduct(req, res, next) {
    try {
        const productId = req.params.id;
        const updatedData = req.body;

        const product = await Product.findByIdAndUpdate(
            productId,
            updatedData,
            {
                new: true,
                runValidators: true
            }
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        return res.json({
            success: true,
            message: "Product updated successfully",
            data: product
        });

    } catch (err) {
        next(err);
    }
}

async function deleteProduct(req, res, next) {
    try {
        const productId = req.params.id;

        const product = await Product.findByIdAndUpdate(
            productId,
            { isActive: false },
            { new: true }
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        return res.json({
            success: true,
            message: "Product deactivated successfully"
        });

    } catch (err) {
        next(err);
    }
}


module.exports = {
    getAllProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct

};