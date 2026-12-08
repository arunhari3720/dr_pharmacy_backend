
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    // Type
    type: {
      type: String,
      enum: ["product", "category", "brand", "manufacturer"],
      default: "product",
      required: true,
    },

    // Basic Information
    name: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      trim: true,
    },

    sku: String,
    barcode: String,
    description: String,

    // Category / Brand / Manufacturer
    parentCategory: {
      type: String,
      trim: true,
      default: "",
    },

    category: {
      type: String,
      trim: true,
      default: "",
    },

    subCategory: {
      type: String,
      trim: true,
      default: "",
    },

    brand: {
      type: String,
      trim: true,
      default: "",
    },

    manufacturer: {
      type: String,
      trim: true,
      default: "",
    },

    productType: {
      type: String,
      enum: [
        "medicine",
        "medical-equipment",
        "hospital-consumable",
        "laboratory",
        "surgical",
        "baby-care",
        "personal-care",
        "other",
      ],
    },

    // Images
    images: [
      {
        url: String,
        publicId: String,
        isPrimary: {
          type: Boolean,
          default: false,
        },
      },
    ],

    // Medicine Information
    medicineDetails: {
      genericName: String,
      strength: String,
      dosageForm: String,
      composition: String,
      packSize: String,
      route: String,

      prescriptionRequired: {
        type: Boolean,
        default: false,
      },

      otc: {
        type: Boolean,
        default: false,
      },

      drugSchedule: String,
    },

    // Pricing
    pricing: {
      mrp: {
        type: Number,
        min: 0,
      },

      sellingPrice: {
        type: Number,
        min: 0,
      },

      discountEnabled: {
        type: Boolean,
        default: false,
      },

      discountType: {
        type: String,
        enum: ["percentage", "flat", null],
        default: null,
      },

      discountValue: {
        type: Number,
        default: 0,
      },

      discountPrice: {
        type: Number,
        default: 0,
      },
    },

    // Tax
    tax: {
      gstPercentage: Number,
      hsnCode: String,
    },

    // Specifications
    specifications: {
      sterile: Boolean,
      disposable: Boolean,
      reusable: Boolean,
      material: String,
      size: String,
      modelNumber: String,
      warranty: String,
      storageInstructions: String,
    },

    // Contact Information
    contactPerson: String,
    email: String,
    phone: String,
    website: String,

    // Address
    address: {
      street: String,
      city: String,
      state: String,
      country: String,
      pincode: String,
    },

    // SEO
    seo: {
      title: String,
      description: String,
      keywords: [String],
    },

    // Status
    status: {
      type: String,
      enum: ["active", "inactive", "draft"],
      default: "active",
    },

    featured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
productSchema.index({ type: 1, name: 1 });

productSchema.index(
  { type: 1, slug: 1 },
  { unique: true, sparse: true }
);

productSchema.index({ sku: 1 }, { unique: true, sparse: true });

productSchema.index({
  name: "text",
  description: "text",
  "medicineDetails.genericName": "text",
});

module.exports = mongoose.model("Product", productSchema);
