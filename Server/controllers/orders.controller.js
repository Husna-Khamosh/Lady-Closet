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

    const invalidQuantity = items.some(item => {
    return !Number.isInteger(Number(item.quantity)) || Number(item.quantity) <= 0;
    });

    if (invalidQuantity) {
    return res.status(400).json({
        success: false,
        message: "Quantity must be a positive integer"
    });
    }




    const invalidProductId = items.some(item => {
    return !Number.isInteger(Number(item.productId)) || Number(item.productId) <= 0;
    });

    if (invalidProductId) {
    return res.status(400).json({
        success: false,
        message: "Product ID must be a valid positive integer"
    });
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

function getAllOrders(req, res) {
    return res.status(200).json({
        success: true,
        count: orders.length,
        data: orders
    });
}

function getOrderById(req, res) {

    const orderId = Number(req.params.id);

    const order = orders.find(o => o.id === orderId);

    if (!order) {
        return res.status(404).json({
            success: false,
            message: "Order Not Found"
        });
    }

    return res.status(200).json({
        success: true,
        data: order
    });
}


function updateOrderStatus(req, res){
    const orderId = Number(req.params.id);
    const {status} = req.body;
    const order = orders.find(o => o.id === orderId);

    if(!order){
        return res.status(404).json({
            success : false,
            message: "order Not Fount"
        });
    }

    const validStatuses = ["Processing", "Packed", "Shipped", "Delivered"];

    if (!validStatuses.includes(status)) {
        return res.status(400).json({
            success: false,
            message: "Invalid Order Status"
        });
    }
    
    order.status = status;
    fs.writeFileSync(
        ordersPath,
        JSON.stringify(orders, null, 2)
    );

    return res.status(200).json({
    success: true,
    message: "Order Status Updated Successfully",
    data: order
});
}


function deleteOrder(req, res) {
    const orderId = Number(req.params.id);
    const orderIndex = orders.findIndex(o => o.id === orderId);

    if (orderIndex === -1) {
    return res.status(404).json({
        success: false,
        message: "Order Not Found"
    });
    }
    orders.splice(orderIndex, 1);
    fs.writeFileSync(
        ordersPath,
        JSON.stringify(orders, null, 2)
    );

    return res.status(200).json({
    success: true,
    message: "Order Deleted Successfully"
});
}

module.exports = {
    createOrder,
    getAllOrders,
    getOrderById,
    updateOrderStatus,
    deleteOrder
};