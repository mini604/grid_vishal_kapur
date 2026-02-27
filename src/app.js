const express = require("express");
const cors = require("cors");


const collectionRoutes = require("./routes/collection.routes")
const errorHandler = require("./middlewares/error.middleware")
const videoRoutes = require("./routes/video.routes");
const shopifyRoutes = require("./routes/shopify.routes");
const adminRoutes = require("./routes/admin.routes");


const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/v1/collections",collectionRoutes);
app.use("/api/v1/videos", videoRoutes);
console.log("Video Routes:", videoRoutes);
app.use("/api/v1/shopify", shopifyRoutes);
app.use("/api/v1/admin", adminRoutes);

app.use(errorHandler);

module.exports = app;
