const fs = require("fs");
const path = require("path");

const ordersPath = path.join(__dirname, "../data/orders.json");
const productsPath = path.join(__dirname, "../data/products.json");

const ordersData = fs.readFileSync(ordersPath, "utf-8");
const productsData = fs.readFileSync(productsPath, "utf-8");

const orders = JSON.parse(ordersData);
const products = JSON.parse(productsData);


function createOrder(req, res) {
    const { customerName, items } = req.body;

    if(!customerName || !Array.isArray(items) || items.length === 0){
        return res.status(400).json({
            success : false,
            message: "Customer Name and items are required"
        })
    }

    const orderItems = items.map(item => {
    const product = products.find(p => p.id === Number(item.productId));

    if (!product) {
        return null;
    }

    return {
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        subtotal: product.price * item.quantity,
        shop: product.shop
    };
    });

   const hasInvalidProduct = orderItems.some(product => !product);

    if (hasInvalidProduct) {
        return res.status(404).json({
            success: false,
            message: "Product not Found"
        });
    }

    const total = orderItems.reduce((sum, item) => {
    return sum + item.subtotal;
}, 0);


const groupedOrders = orderItems.reduce((groups, item) => {

    const shopName = item.shop;

    if (!groups[shopName]) {
        groups[shopName] = [];
    }

    groups[shopName].push(item);

    return groups;

}, {});

const COMMISSION_RATE = 0.10;

const subOrders = Object.keys(groupedOrders).map(shopName => {

    const shopItems = groupedOrders[shopName];

    const subtotal = shopItems.reduce((sum, item) => {
        return sum + item.subtotal;
    }, 0);

    const commission = subtotal * COMMISSION_RATE;

    const vendorAmount = subtotal - commission;

    return {
        shopName,
        items: shopItems,
        subtotal,
        commission,
        vendorAmount
    };

});


const newOrder = {
    id: Date.now(),
    customerName,
    date: new Date().toISOString(),
    status: "Processing",
    items: orderItems,
    subOrders,
    total
};

orders.push(newOrder);

fs.writeFileSync(
    ordersPath,
    JSON.stringify(orders, null, 2)
);

return res.status(201).json({
    success: true,
    message: "Order created successfully",
    data: newOrder
});

}

module.exports = {
    createOrder
};