require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const logger = require("./middleware/logger");
const errorHandler = require("./middleware/errorHandler");
const notFound = require("./middleware/notFound");

const productsRoutes = require("./routes/products.routes");
const storesRoutes = require("./routes/stores.routes");
const categoriesRoutes = require("./routes/categories.routes");
const ordersRoutes = require("./routes/orders.routes");
const authRoutes = require("./routes/auth.routes");


const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(logger);

app.use("/api/products", productsRoutes);
app.use("/api/stores", storesRoutes);
app.use("/api/categories", categoriesRoutes);
app.use("/api/orders", ordersRoutes);
app.use("/api/auth", authRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

async function startServer() {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}

startServer();



