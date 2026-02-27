const axios = require("axios");
const asyncHandler = require("../middlewares/asyncHandler");


/**
 * @desc Get Shopify Products (default list)
 * @route GET /api/v1/shopify/products
 */

const getShopifyProducts = asyncHandler(async (req, res) => {
    const { limit = 20 } = req.query;

    const response = await axios.get(
        `https://${process.env.SHOPIFY_STORE}/admin/api/${process.env.SHOPIFY_API_VERSION}/products.json`,
        {
            headers:{
                "X-Shopify-Access-Token": process.env.SHOPIFY_ACCESS_TOKEN,
            },
            params:{
                limit,
            }
        }

    );

    const formatted = response.data.products.map((product) => ({
    shopifyProductId: product.id,
    title: product.title,
    image: product.images?.[0]?.src || "",
    productUrl: `https://${process.env.SHOPIFY_STORE}/products/${product.handle}`,
  }));

  res.status(200).json({
    success: true,
    count: formatted.length,
    data: formatted,
  });
});


/**
 * @desc Search Shopify Products by Name or ID
 * @route GET /api/v1/shopify/search?query=xxx
 */

const searchShopifyProducts = asyncHandler(async (req, res) => {
  const { query } = req.query;

  if (!query) {
    const error = new Error("Search query is required");
    error.statusCode = 400;
    throw error;
  }

  const response = await axios.get(
    `https://${process.env.SHOPIFY_STORE}/admin/api/${process.env.SHOPIFY_API_VERSION}/products.json`,
    {
      headers: {
        "X-Shopify-Access-Token": process.env.SHOPIFY_ACCESS_TOKEN,
      },
      params: {
        limit: 50,
      },
    }
  );

  const filtered = response.data.products.filter(
    (product) =>
      product.title.toLowerCase().includes(query.toLowerCase()) ||
      product.id.toString().includes(query)
  );

  const formatted = filtered.map((product) => ({
    shopifyProductId: product.id,
    title: product.title,
    image: product.images?.[0]?.src || "",
    productUrl: `https://${process.env.SHOPIFY_STORE}/products/${product.handle}`,
  }));

  res.status(200).json({
    success: true,
    count: formatted.length,
    data: formatted,
  });
});


module.exports = {
    getShopifyProducts,
    searchShopifyProducts
}