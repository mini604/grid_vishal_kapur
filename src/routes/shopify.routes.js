const express = require("express");
const router = express.Router();

const {
  getShopifyProducts,
  searchShopifyProducts,
} = require("../controllers/shopify.controller");

// GET all products (limited)
router.get("/products", getShopifyProducts);

// Search products
router.get("/search", searchShopifyProducts);

module.exports = router;
