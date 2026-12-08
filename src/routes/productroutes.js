
const express = require("express");
const router = express.Router();

const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} = require("../controllers/productcontroller");

const upload = require("../middlewares/upload");

// CREATE - Product / Category / Brand / Manufacturer
router.post(
  "/create",
  upload.array("images", 10),
  createProduct
);

// READ - Get All Records with Filters & Pagination
router.get("/all", getProducts);

// READ - Get Single Record
router.get("/single/:id", getProductById);

// UPDATE - Product / Category / Brand / Manufacturer
router.put(
  "/update/:id",
  upload.array("images", 10),
  updateProduct
);

// DELETE - Product / Category / Brand / Manufacturer
router.delete("/delete/:id", deleteProduct);

module.exports = router;
