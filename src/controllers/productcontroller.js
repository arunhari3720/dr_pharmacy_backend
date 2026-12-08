
const Product = require("../models/Product");
const mongoose = require("mongoose");

// Create Product / Category / Brand / Manufacturer
exports.createProduct = async (req, res) => {
  try {
    const {
      type,
      name,
      slug,
      sku,
      barcode,
      description,
      parentCategory,
      category,
      subCategory,
      brand,
      manufacturer,
      productType,
      images,
      medicineDetails,
      pricing,
      tax,
      specifications,
      contactPerson,
      email,
      phone,
      website,
      address,
      seo,
      status,
      featured,
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name is required",
      });
    }

    const validTypes = [
      "product",
      "category",
      "brand",
      "manufacturer",
    ];

    if (type && !validTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid type",
      });
    }

    if (slug) {
      const existingSlug = await Product.findOne({ slug });

      if (existingSlug) {
        return res.status(409).json({
          success: false,
          message: "Slug already exists",
        });
      }
    }

    if (sku) {
      const existingSku = await Product.findOne({ sku });

      if (existingSku) {
        return res.status(409).json({
          success: false,
          message: "SKU already exists",
        });
      }
    }

    const product = await Product.create({
      type,
      name,
      slug,
      sku,
      barcode,
      description,
      parentCategory,
      category,
      subCategory,
      brand,
      manufacturer,
      productType,
      images,
      medicineDetails,
      pricing,
      tax,
      specifications,
      contactPerson,
      email,
      phone,
      website,
      address,
      seo,
      status,
      featured,
    });

    return res.status(201).json({
      success: true,
      message: `${type || "product"} created successfully`,
      data: product,
    });
  } catch (error) {
    console.error("Create Product Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create record",
      error: error.message,
    });
  }
};

// Get All Records with Filters and Pagination
exports.getProducts = async (req, res) => {
  try {
    const {
      type,
      status,
      search,
      category,
      brand,
      manufacturer,
      productType,
      featured,
      page = 1,
      limit = 10,
    } = req.query;

    const filter = {};

    if (type) filter.type = type;
    if (status) filter.status = status;
    if (category) filter.category = category;
    if (brand) filter.brand = brand;
    if (manufacturer) filter.manufacturer = manufacturer;
    if (productType) filter.productType = productType;

    if (featured !== undefined) {
      filter.featured = featured === "true";
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { sku: { $regex: search, $options: "i" } },
        { barcode: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        {
          "medicineDetails.genericName": {
            $regex: search,
            $options: "i",
          },
        },
      ];
    }

    const currentPage = Math.max(1, Number(page) || 1);
    const perPage = Math.min(100, Math.max(1, Number(limit) || 10));
    const skip = (currentPage - 1) * perPage;

    const [products, total] = await Promise.all([
      Product.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(perPage)
        .lean(),

      Product.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: "Records fetched successfully",
      data: products,
      pagination: {
        total,
        page: currentPage,
        limit: perPage,
        totalPages: Math.ceil(total / perPage),
      },
    });
  } catch (error) {
    console.error("Get Products Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch records",
      error: error.message,
    });
  }
};

// Get Single Record
exports.getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid record ID",
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Record not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error("Get Product Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch record",
      error: error.message,
    });
  }
};

// Update Record
exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid record ID",
      });
    }

    const existingProduct = await Product.findById(id);

    if (!existingProduct) {
      return res.status(404).json({
        success: false,
        message: "Record not found",
      });
    }

    const allowedFields = [
      "type",
      "name",
      "slug",
      "sku",
      "barcode",
      "description",
      "parentCategory",
      "category",
      "subCategory",
      "brand",
      "manufacturer",
      "productType",
      "images",
      "medicineDetails",
      "pricing",
      "tax",
      "specifications",
      "contactPerson",
      "email",
      "phone",
      "website",
      "address",
      "seo",
      "status",
      "featured",
    ];

    const updateData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    if (updateData.name !== undefined && !updateData.name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name cannot be empty",
      });
    }

    if (
      updateData.type &&
      !["product", "category", "brand", "manufacturer"].includes(
        updateData.type
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid type",
      });
    }

    if (updateData.slug) {
      const duplicateSlug = await Product.findOne({
        slug: updateData.slug,
        _id: { $ne: id },
      });

      if (duplicateSlug) {
        return res.status(409).json({
          success: false,
          message: "Slug already exists",
        });
      }
    }

    if (updateData.sku) {
      const duplicateSku = await Product.findOne({
        sku: updateData.sku,
        _id: { $ne: id },
      });

      if (duplicateSku) {
        return res.status(409).json({
          success: false,
          message: "SKU already exists",
        });
      }
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      }
    );

    return res.status(200).json({
      success: true,
      message: "Record updated successfully",
      data: updatedProduct,
    });
  } catch (error) {
    console.error("Update Product Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update record",
      error: error.message,
    });
  }
};

// Delete Record
exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid record ID",
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Record not found",
      });
    }

    await Product.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Record deleted successfully",
    });
  } catch (error) {
    console.error("Delete Product Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete record",
      error: error.message,
    });
  }
};
