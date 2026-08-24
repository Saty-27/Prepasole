// server/index.ts
import "dotenv/config";
import express2 from "express";
import session from "express-session";
import { createServer } from "http";
import path5 from "path";
import { Server as SocketIOServer } from "socket.io";

// server/prepasoleRoutes.ts
import { Router } from "express";
import fs2 from "fs/promises";
import path2 from "path";

// server/prepasoleStore.ts
import fs from "fs/promises";
import path from "path";

// server/prepasoleSeed.ts
var now = () => (/* @__PURE__ */ new Date()).toISOString();
function slugify(value) {
  return value.toLowerCase().trim().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}
function timestamps() {
  const value = now();
  return { createdAt: value, updatedAt: value };
}
function finalPrice(discountPrice, gstPercentage, deliveryCharge) {
  const gstAmount = Math.round(discountPrice * (gstPercentage / 100));
  return { gstAmount, finalPayablePrice: discountPrice + gstAmount + deliveryCharge };
}
function image(id, url, title, type = "cover") {
  return {
    id,
    url,
    title,
    altText: `${title} by Prepasole`,
    caption: title,
    type,
    sortOrder: id
  };
}
function makeCategories() {
  const groups = [
    ["Casual Shoes", "product"],
    ["Leather Shoes", "product"],
    ["Sports Shoes", "product"],
    ["Sneakers", "product"],
    ["Formal Shoes", "product"],
    ["Sandals & Slippers", "product"],
    ["Kids' Shoes", "product"],
    ["Shoe Care Kits", "product"],
    ["Polish & Shine Products", "product"],
    ["Shoe Cleaning Sprays", "product"],
    ["Waterproofing Sprays", "product"],
    ["Bulk / Corporate Orders", "product"],
    ["Shoe Cleaning & Polishing", "service"],
    ["Deep Leather Conditioning", "service"],
    ["Premium Suede Care", "service"],
    ["Sole Restoration & Repair", "service"],
    ["Stain & Scuff Removal", "service"],
    ["Waterproof Coating", "service"],
    ["Shoe Care", "blog"],
    ["Leather Cleaning", "blog"],
    ["Suede Care", "blog"],
    ["Sneaker Cleaning", "blog"],
    ["Restoration Tips", "blog"],
    ["Shoe Polish Guide", "blog"],
    ["Before After", "gallery"],
    ["Product Demo", "video"]
  ];
  const categoryImages = {
    "Casual Shoes": "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=85",
    "Leather Shoes": "https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=900&q=85",
    "Sports Shoes": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85",
    "Sneakers": "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=900&q=85",
    "Formal Shoes": "https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=900&q=85",
    "Sandals & Slippers": "https://images.unsplash.com/photo-1603808033192-082d6919d3e1?auto=format&fit=crop&w=900&q=85",
    "Kids' Shoes": "https://images.unsplash.com/photo-1519457431-44ccd64a579b?auto=format&fit=crop&w=900&q=85",
    "Shoe Care Kits": "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=900&q=85",
    "Polish & Shine Products": "https://images.unsplash.com/photo-1511556532299-8f662fc26c06?auto=format&fit=crop&w=900&q=85",
    "Shoe Cleaning Sprays": "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=900&q=85",
    "Waterproofing Sprays": "https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?auto=format&fit=crop&w=900&q=85",
    "Bulk / Corporate Orders": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85"
  };
  return groups.map(([name, type], index) => ({
    id: index + 1,
    name,
    slug: slugify(name),
    type,
    description: `${name} management category for Prepasole.`,
    image: categoryImages[name] || "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=85",
    icon: type === "product" ? "Package" : type === "service" ? "Sparkles" : "BookOpen",
    seoTitle: `${name} | Prepasole`,
    seoDescription: `${name} from Prepasole professional shoe care and footwear solutions.`,
    seoKeywords: `${name.toLowerCase()}, Prepasole, shoe care, shoe cleaning, shoe polishing`,
    sortOrder: index + 1,
    isActive: true,
    ...timestamps()
  }));
}
var productSeeds = [
  [
    "Premium Shoe Cleaner Spray 250ml",
    "Shoe Cleaning Sprays",
    "SHOE-CLEAN-250ML",
    349,
    299,
    "250ml",
    150,
    40,
    "Gentle foaming cleaner for all materials including leather, suede, canvas, and mesh.",
    ["Gentle foaming cleaner formula", "Safe for leather, suede, nubuck & mesh", "Restores original brightness", "Easy spray and wipe application"],
    false,
    "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=900&q=85"
  ],
  [
    "Natural Carnauba Wax Polish - Black",
    "Polish & Shine Products",
    "SHOE-POLISH-BLK-50G",
    199,
    149,
    "50g",
    200,
    40,
    "Premium carnauba wax polish to restore deep color, shine, and weather resistance for black leather shoes.",
    ["100% natural carnauba wax", "Deep black pigment restoration", "Brilliant mirror shine finish", "Weatherproof barrier protection"],
    false,
    "https://images.unsplash.com/photo-1511556532299-8f662fc26c06?auto=format&fit=crop&w=900&q=85"
  ],
  [
    "Premium Suede & Nubuck Brush",
    "Shoe Care Kits",
    "SUEDE-BRUSH-01",
    299,
    199,
    "1 Unit",
    100,
    40,
    "Dual-sided brass and nylon bristle brush to clean dirt and restore nap on suede and nubuck shoes.",
    ["Dual-sided brass & nylon bristles", "Restores suede and nubuck nap", "Ergonomic wooden handle", "Removes deep dust & dirt"],
    false,
    "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=900&q=85"
  ],
  [
    "Waterproofing Protector Spray 200ml",
    "Waterproofing Sprays",
    "SHOE-WATERPROOF-200ML",
    499,
    399,
    "200ml",
    80,
    40,
    "Advanced nano-tech coating that repels water, mud, and stains on all footwear materials.",
    ["Invisible protective nano-barrier", "Repels water, mud, and stains", "Highly breathable protection", "Safe for all footwear materials"],
    false,
    "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85"
  ],
  [
    "Professional Shoe Cleaning Kit",
    "Shoe Care Kits",
    "SHOE-KIT-PREM",
    899,
    699,
    "1 Kit",
    50,
    50,
    "All-in-one kit containing cleaner solution, premium brush, microfiber cloth, and scuff eraser.",
    ["All-in-one comprehensive kit", "Premium hog hair brush included", "Microfiber cleaning cloth", "Scuff and stain eraser tool"],
    false,
    "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=900&q=85"
  ],
  [
    "Leather Conditioner Cream 100ml",
    "Polish & Shine Products",
    "LEATHER-COND-100ML",
    399,
    299,
    "100ml",
    120,
    40,
    "Deep conditioning cream that prevents leather from drying and cracking, keeping it soft and supple.",
    ["Deep leather conditioning", "Prevents cracking and drying", "Keeps leather soft and supple", "Natural look matte finish"],
    false,
    "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=900&q=85"
  ],
  [
    "Classic Canvas Sneakers",
    "Casual Shoes",
    "SHOE-CASUAL-CANVAS",
    1299,
    999,
    "1 Pair",
    50,
    60,
    "Timeless canvas sneakers with cushioned insoles for everyday casual comfort.",
    ["Breathable cotton canvas upper", "Vulcanized non-slip rubber sole", "Cushioned memory foam insole", "Perfect for daily walking comfort"],
    true,
    "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=85"
  ],
  [
    "Daily Slip-On Loafers",
    "Casual Shoes",
    "SHOE-CASUAL-SLIPON",
    1899,
    1499,
    "1 Pair",
    45,
    60,
    "Breathable fabric slip-ons with flexible soles, ideal for walking and smart-casual wear.",
    ["Sleek slip-on design", "Elastic side gore panels", "Flexible lightweight outsole", "Breathable mesh fabric lining"],
    true,
    "https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=900&q=85"
  ],
  [
    "Chukka Suede Boots",
    "Casual Shoes",
    "SHOE-CASUAL-SUEDE",
    2999,
    2499,
    "1 Pair",
    30,
    60,
    "Classic suede boots with comfortable lining and durable rubber outsole for weekend outings.",
    ["Soft genuine suede leather", "Classic 3-eyelet lace design", "Durable crepe rubber sole", "Stylish and versatile style"],
    true,
    "https://images.unsplash.com/photo-1520639888713-7851133b1ed0?auto=format&fit=crop&w=900&q=85"
  ],
  [
    "UltraRunning Performance Shoes",
    "Sports Shoes",
    "SHOE-SPORTS-RUN",
    2499,
    1999,
    "1 Pair",
    60,
    60,
    "Breathable engineered mesh running shoes with responsive foam cushioning for athletic speed.",
    ["Engineered mesh breathable upper", "Ultra-responsive foam midsole", "High-traction rubber outsole", "Reflective safety accents"],
    true,
    "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85"
  ],
  [
    "High-Top Court Sneakers",
    "Sports Shoes",
    "SHOE-SPORTS-COURT",
    3299,
    2799,
    "1 Pair",
    25,
    60,
    "Supportive high-top court shoes with solid ankle protection and anti-slip traction pattern.",
    ["Premium synthetic leather paneling", "Supportive high-top ankle collar", "Impact-absorbing heel unit", "Pivot-point rubber traction pattern"],
    true,
    "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=900&q=85"
  ],
  [
    "All-Terrain Trail Sneakers",
    "Sports Shoes",
    "SHOE-SPORTS-TRAIL",
    2799,
    2299,
    "1 Pair",
    35,
    60,
    "Water-resistant trail running shoes with lugged outsole grip for outdoor hiking and sports.",
    ["Water-resistant rugged mesh", "Reinforced toe protection guard", "Aggressive multi-directional lugs", "Secure quick-lace fit system"],
    true,
    "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=900&q=85"
  ],
  [
    "Premium Oxford Dress Shoes",
    "Leather Shoes",
    "SHOE-LEATHER-OXFORD",
    4500,
    3999,
    "1 Pair",
    15,
    60,
    "Elegant full-grain calfskin leather Oxfords with handcrafted stitch details for formal wear.",
    ["100% full-grain calfskin leather", "Classic closed lace dress style", "Hand-burnished leather outsole", "Soft leather lining and insole"],
    true,
    "https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=900&q=85"
  ],
  [
    "Handcrafted Brogue Shoes",
    "Leather Shoes",
    "SHOE-LEATHER-BROGUE",
    4800,
    4299,
    "1 Pair",
    18,
    60,
    "Classic wingtip brogue detailing on premium tan leather, suitable for office and business casual.",
    ["Decorative wingtip brogue stitching", "Premium cowhide leather material", "Sturdy Goodyear welt construction", "Cushioned orthopedic footbed"],
    true,
    "https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=900&q=85"
  ],
  [
    "Classic Leather Chelsea Boots",
    "Leather Shoes",
    "SHOE-LEATHER-CHELSEA",
    5200,
    4599,
    "1 Pair",
    22,
    60,
    "Sleek and versatile slip-on Chelsea boots in polished black leather with elastic side panels.",
    ["Polished premium leather upper", "Stretchy elastic side panels", "Pull-on tabs for easy access", "Slip-resistant stacked heel sole"],
    true,
    "https://images.unsplash.com/photo-1638247025967-b4e38f787b76?auto=format&fit=crop&w=900&q=85"
  ]
];
function makeProducts(categories) {
  return productSeeds.map(([name, category, sku, mainPrice, discountPrice, unit, stock, deliveryCharge, description, highlights, isPlaceholderImage, cover], index) => {
    const { gstAmount, finalPayablePrice } = finalPrice(discountPrice, 18, deliveryCharge);
    const categoryId = categories.find((row) => row.name === category)?.id || 1;
    const slug = slugify(name);
    const hasVariants = category.includes("Shoes") || sku === "SHOE-CLEAN-250ML" || sku === "SHOE-POLISH-BLK-50G";
    const variantAttributes = category.includes("Shoes") ? { sizes: [7, 8, 9, 10], colors: ["Default"] } : sku === "SHOE-CLEAN-250ML" ? { sizes: ["100ml", "250ml", "500ml"], colors: [] } : sku === "SHOE-POLISH-BLK-50G" ? { sizes: ["50g", "100g"], colors: [] } : { sizes: [], colors: [] };
    const variants = category.includes("Shoes") ? [7, 8, 9, 10].map((size, sIdx) => ({
      id: index * 10 + sIdx + 100,
      productId: index + 1,
      sizeLabel: `UK/India Size ${size}`,
      priceOverride: discountPrice,
      stockQuantity: size === 8 ? 12 : 50,
      // Trigger low stock (< 20) on size 8
      isEnabled: true,
      imageUrls: [cover],
      sku: `${sku}-SIZE-${size}`,
      size,
      color: "Default",
      stock: size === 8 ? 12 : 50,
      isActive: true,
      ...timestamps()
    })) : sku === "SHOE-CLEAN-250ML" ? [
      {
        id: index * 10 + 100,
        productId: index + 1,
        sizeLabel: "100ml Travel Size",
        priceOverride: 199,
        stockQuantity: 100,
        isEnabled: true,
        imageUrls: ["https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=900&q=85"],
        sku: "SHOE-CLEAN-100ML",
        size: "100ml",
        color: "",
        stock: 100,
        isActive: true,
        ...timestamps()
      },
      {
        id: index * 10 + 101,
        productId: index + 1,
        sizeLabel: "250ml Standard",
        priceOverride: 299,
        stockQuantity: 15,
        // Trigger low stock (<= 20)
        isEnabled: true,
        imageUrls: ["https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=900&q=85"],
        sku: "SHOE-CLEAN-250ML",
        size: "250ml",
        color: "",
        stock: 15,
        isActive: true,
        ...timestamps()
      },
      {
        id: index * 10 + 102,
        productId: index + 1,
        sizeLabel: "500ml Pro Value",
        priceOverride: 499,
        stockQuantity: 5,
        // Trigger low stock (<= 20)
        isEnabled: true,
        imageUrls: ["https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=900&q=85"],
        sku: "SHOE-CLEAN-500ML",
        size: "500ml",
        color: "",
        stock: 5,
        isActive: true,
        ...timestamps()
      }
    ] : sku === "SHOE-POLISH-BLK-50G" ? [
      {
        id: index * 10 + 100,
        productId: index + 1,
        sizeLabel: "50g Polish",
        priceOverride: 149,
        stockQuantity: 200,
        isEnabled: true,
        imageUrls: ["https://images.unsplash.com/photo-1511556532299-8f662fc26c06?auto=format&fit=crop&w=900&q=85"],
        sku: "SHOE-POLISH-BLK-50G",
        size: "50g",
        color: "",
        stock: 200,
        isActive: true,
        ...timestamps()
      },
      {
        id: index * 10 + 101,
        productId: index + 1,
        sizeLabel: "100g Large Polish",
        priceOverride: 249,
        stockQuantity: 12,
        // Trigger low stock
        isEnabled: true,
        imageUrls: ["https://images.unsplash.com/photo-1511556532299-8f662fc26c06?auto=format&fit=crop&w=900&q=85"],
        sku: "SHOE-POLISH-BLK-100G",
        size: "100g",
        color: "",
        stock: 12,
        isActive: true,
        ...timestamps()
      }
    ] : [];
    return {
      id: index + 1,
      name,
      slug,
      categoryId,
      category,
      sku,
      hsnCode: "6406",
      mainPrice,
      discountPrice,
      gstPercentage: 18,
      gstAmount,
      deliveryCharge,
      finalPayablePrice,
      unit,
      packSize: unit,
      minimumOrderAmount: 200,
      minimumOrderQuantity: 1,
      stock,
      lowStockAlert: 20,
      shortDescription: description,
      hasVariants,
      variantAttributes,
      fullDescription: `${description} Formulated specifically for premium footwear care. Helps keep shoes looking clean, fresh, and extends their overall lifespan. Suitable for standard daily shoe cleaning routines and professional restoration support.`,
      benefits: ["Restores original look", "Cleans deep grime", "Safe on all materials", "Protects against weather & scuffs"],
      highlights: Array.from(highlights),
      isPlaceholderImage,
      usageInstructions: "Apply a small amount to the surface, work gently using a shoe brush or cloth in circular motions, then wipe clean and let dry.",
      suitableSurfaces: ["Leather", "Suede", "Nubuck", "Canvas", "Mesh", "Soles"],
      safetyInstructions: ["Keep away from children", "Do not ingest", "Test on a small hidden area first", "Avoid direct contact with eyes"],
      ingredients: "Premium surfactants, natural waxes, water base, fabric-safe formulation.",
      storageInstructions: "Store in a cool, dry place away from direct sunlight.",
      warrantyGuarantee: "Quality support available for genuine product issues.",
      images: [
        image(1, cover, `${name} cover`, "cover"),
        image(2, "https://images.unsplash.com/photo-1603808033192-082d6919d3e1?auto=format&fit=crop&w=900&q=85", `${name} usage`, "usage")
      ],
      coverImage: cover,
      videoType: "none",
      youtubeUrl: "",
      localVideoUrl: "",
      htmlContent: `<h2>${name}</h2><p>${description}</p><ul><li>Gentle yet effective cleaning</li><li>Made for regular footwear maintenance</li><li>Protects fabrics and color</li></ul>`,
      infoTable: [
        { label: "SKU", value: sku },
        { label: "Pack size", value: unit },
        { label: "GST", value: "18%" },
        { label: "Delivery charge", value: `Rs. ${deliveryCharge}` }
      ],
      faqs: [
        { question: "Is this cleaner safe for suede?", answer: "Yes, our cleaner is safe on suede. Use with a specialized suede brush for best results." },
        { question: "How often should I apply polish?", answer: "Polish every 2-4 weeks depending on how frequently the shoes are worn." }
      ],
      imageTitle: `${name} product image`,
      imageAltText: `${name} for shoe cleaning`,
      seoTitle: `${name} | Prepasole Shoe Care`,
      seoDescription: `${description} Buy or enquire for Prepasole premium shoe care products.`,
      seoKeywords: `${category.toLowerCase()}, shoe polish, shoe cleaner, suede brush, shoe waterproofing`,
      canonicalUrl: `/products/${slug}`,
      focusKeyword: category,
      openGraphTitle: `${name} by Prepasole`,
      openGraphDescription: description,
      openGraphImage: cover,
      isFeatured: true,
      isBestSeller: index < 3,
      isNewLaunch: index === 0,
      isActive: true,
      variants,
      ...timestamps()
    };
  });
}
var serviceSeeds = [
  ["Shoe Cleaning & Polishing", "Shoe Cleaning & Polishing", "Standard deep clean, conditioning, and high-shine polish for leather, canvas, or synthetic shoes."],
  ["Deep Leather Conditioning", "Deep Leather Conditioning", "Intensive moisture replenishment and conditioning to restore suppleness to dry or stiff leather shoes."],
  ["Premium Suede Care", "Premium Suede Care", "Specialized gentle cleaning, dry stain extraction, nap grooming, and waterproofing for suede and nubuck."],
  ["Sole Restoration & Repair", "Sole Restoration & Repair", "Reglueing, edge dressing, whitening, heel liner repair, or full sole replacement for worn-out footwear."],
  ["Stain & Scuff Removal", "Stain & Scuff Removal", "Targeted treatment for ink, oil, salt, grass, or scuff marks to restore original color and texture."],
  ["Waterproof Coating", "Waterproof Coating", "Nano-tech hydrophobic treatment applied to repel water and liquid stains for active footwear."]
];
function youtubeShortUrl(videoId) {
  return `https://www.youtube.com/shorts/${videoId}`;
}
function youtubeThumb(videoId) {
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}
var serviceMediaByTitle = {
  "Shoe Cleaning & Polishing": {
    coverImage: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=1100&q=85",
    gallery: [youtubeThumb("NLBAhneRORM"), "https://images.unsplash.com/photo-1603808033192-082d6919d3e1?auto=format&fit=crop&w=1100&q=85"]
  },
  "Deep Leather Conditioning": {
    coverImage: "https://images.unsplash.com/photo-1511556532299-8f662fc26c06?auto=format&fit=crop&w=1100&q=85",
    gallery: [youtubeThumb("qCFYvlHkDcE"), "https://images.unsplash.com/photo-1486308512493-ae6a8e58bb79?auto=format&fit=crop&w=1100&q=85"]
  },
  "Premium Suede Care": {
    coverImage: "https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=1100&q=85",
    gallery: [youtubeThumb("XHJPVfoMVEw"), "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=1100&q=85"]
  },
  "Sole Restoration & Repair": {
    coverImage: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1100&q=85",
    gallery: [youtubeThumb("HVHnf8vHAgE"), "https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?auto=format&fit=crop&w=1100&q=85"]
  },
  "Stain & Scuff Removal": {
    coverImage: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1100&q=85",
    gallery: [youtubeThumb("DfZUDAdaNxw"), "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=1100&q=85"]
  },
  "Waterproof Coating": {
    coverImage: "https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?auto=format&fit=crop&w=1100&q=85",
    gallery: [youtubeThumb("_Upa89wMiuk"), "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=1100&q=85"]
  }
};
function serviceImageFor(title) {
  return serviceMediaByTitle[title]?.coverImage || "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=1100&q=85";
}
function serviceYoutubeFor(title) {
  const serviceVideoIds = {
    "Shoe Cleaning & Polishing": "NLBAhneRORM",
    "Deep Leather Conditioning": "qCFYvlHkDcE",
    "Premium Suede Care": "XHJPVfoMVEw",
    "Sole Restoration & Repair": "HVHnf8vHAgE",
    "Stain & Scuff Removal": "DfZUDAdaNxw",
    "Waterproof Coating": "_Upa89wMiuk"
  };
  const videoId = serviceVideoIds[title];
  return videoId ? youtubeShortUrl(videoId) : "";
}
function serviceImagesFor(title, cover) {
  const gallery = serviceMediaByTitle[title]?.gallery || [];
  const galleryOne = gallery[0] || "https://images.unsplash.com/photo-1603808033192-082d6919d3e1?auto=format&fit=crop&w=1100&q=85";
  const galleryTwo = gallery[1] || "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1100&q=85";
  return [
    image(1, cover, `${title} cover`, "cover"),
    image(2, galleryOne, `${title} work image`, "gallery"),
    image(3, galleryTwo, `${title} result image`, "beforeAfter")
  ];
}
function makeServices(categories) {
  return serviceSeeds.map(([title, category, shortDescription], index) => {
    const categoryId = categories.find((row) => row.name === category)?.id || 13;
    const cover = serviceImageFor(title);
    const youtubeUrl = serviceYoutubeFor(title);
    return {
      id: index + 1,
      title,
      slug: slugify(title),
      categoryId,
      category,
      shortDescription,
      fullDescription: `${title} by Prepasole helps restore shoe beauty and durability through detailed material inspection, deep cleaning, condition care, hand polishing, and waterproof coating protection.`,
      startingPrice: index < 3 ? 199 : 349,
      priceUnit: index < 3 ? "per pair" : "custom quote",
      discountPrice: index < 3 ? 149 : 299,
      images: serviceImagesFor(title, cover),
      coverImage: cover,
      videoType: youtubeUrl ? "youtube" : "none",
      youtubeUrl,
      localVideoUrl: "",
      benefits: ["Restores original shine", "Extends shoe life", "Safe on all materials", "Removes stubborn stains & odors"],
      processSteps: ["Shoe inspection", "Material check", "Deep cleaning", "Polishing treatment", "Shine finishing", "Care guidance"],
      suitableFor: ["Leather Shoes", "Suede & Nubuck", "Sneakers & Canvas", "Active Wear", "Formal Footwear"],
      toolsUsed: ["Horsehair brushes", "Suede eraser", "Gentle cleaner solution", "Waterproof protector spray"],
      estimatedTime: "Usually 2-3 business days",
      serviceAreas: ["Mumbai", "Navi Mumbai", "Thane", "Nearby suburbs"],
      faqs: [
        { question: `How long does ${title.toLowerCase()} take?`, answer: "It typically takes 2-3 business days depending on soil level and repair requirements." },
        { question: "Do you offer pick-up and delivery?", answer: "Yes, doorstep pickup and drop-off is available across Mumbai for shoe restoration bookings." }
      ],
      seoTitle: `${title} | Prepasole`,
      seoDescription: `${shortDescription} Book Prepasole professional shoe care, cleaning, and repair services.`,
      seoKeywords: `${title.toLowerCase()}, shoe polishing service, sneaker cleaning service, shoe repair Mumbai`,
      canonicalUrl: `/services/${slugify(title)}`,
      focusKeyword: title,
      openGraphTitle: `${title} by Prepasole`,
      openGraphDescription: shortDescription,
      openGraphImage: cover,
      isFeatured: true,
      isActive: true,
      ...timestamps()
    };
  });
}
function wordCount(value) {
  return value.trim().split(/\s+/).filter(Boolean).length;
}
function makeLongBlogContent(blog) {
  const table = [
    "| Need or Situation | Recommended Action | Practical Notes |",
    "| --- | --- | --- |",
    ...blog.tableRows.map((row) => `| ${row[0]} | ${row[1]} | ${row[2]} |`)
  ].join("\n");
  const checklist = blog.checklist.map((item) => `- [ ] ${item}`).join("\n");
  const process2 = blog.processSteps.map((step, index) => `${index + 1}. ${step}`).join("\n");
  const examples = blog.localExamples.map((item) => `- ${item}`).join("\n");
  const faqs = blog.faqs.map((faq) => `### ${faq.question}
${faq.answer}`).join("\n\n");
  let content = `## Quick answer for Mumbai shoe owners
${blog.shortDescription} If you live or work in ${blog.location}, keeping your footwear pristine is a challenge due to dust, humidity, and monsoon mud. Choosing the right care starts with knowing your shoe material (leather, suede, nubuck, canvas, or synthetic) and whether they require standard cleaning, intensive leather conditioning, or scuff repair. This guide provides practical tips for ${blog.audience} to maintain shoe appearance and structure.

Daily wear slowly degrades shoes. Issues like ${blog.problem} occur when dirt, sweat, salt, and acidic rain penetrate fabric fibers or dry out leather natural oils, leading to cracks, color fading, and premature wear. At Prepasole, we suggest checking the shoe material and soil level before choosing a cleaner. Sharing photos and material info with us helps get the best customized treatment plan.

Whether it is formal dress shoes for a Corporate Office in Lower Parel, premium sneakers for an active lifestyle in Bandra, or daily walking shoes in Thane, the expectation is simple: footwear should look polished, smell fresh, and feel comfortable. Regular basic cleaning paired with periodic deep conditioning is the best way to extend the lifespan of your favorite pairs.

## The main problem this article solves
The core problem is ${blog.problem}. On ${blog.surface}, this can show as cracking, dry stiffness, salt stains, scuffs, color bleeding, or persistent odors. Shoes require specialized care since different materials respond to cleaners in unique ways.

Leather is organic and requires nourishment to stay supple, whereas suede has a delicate nap that can be ruined by excessive water or standard liquid soaps. Canvas and mesh sneakers trap fine dirt easily, leading to deep yellowing or graying if left uncleaned. Using the wrong brush or too much moisture can permanently damage expensive footwear.

In a busy city like Mumbai, humidity and construction dust speed up this damage. A leather oxford in Dadar, a suede pump in South Mumbai, or running shoes in Navi Mumbai all need specific care. The correct technique preserves the material and avoids costly replacements.

## What Prepasole recommends
${blog.solution} The recommended treatment depends on the shoe age, material condition, and the level of staining or wear. Leather shoes need natural carnauba wax polish to build color depth and shine, while suede needs dry cleaning with rubber erasers and brass nap brushes.

For service bookings, Prepasole provides doorstep pickup in Mumbai. You can share photos of the shoes showing details of the stains, scuffs, or sole damage. Our expert technicians analyze the material and recommend cleaning, polishing, sole repair, or waterproofing.

For home care, using a premium cleaner spray like ${blog.supportingProduct} will help keep shoes fresh between deep services. A quality cleaner should be diluted correctly, applied with a soft brush for uppers and a stiff brush for soles, and dried away from direct heat or sun.

## Step-by-step process
${process2}

This careful process keeps your shoes in excellent condition. Proper shoe caretakers do not use harsh detergents or wash shoes in automatic washing machines, as this breaks down structural glue and ruins leather texture.

## Care and Planning Guide
Costs and turnaround times depend on the shoe material, soil level, color restoration requirements, and sole condition. A simple canvas wash is faster than full aniline leather color restoration or suede stain extraction.

The following table provides a quick guide to help you decide.

${table}

## Checklist before cleaning or booking
${checklist}

## Mumbai location examples
${examples}

Prepasole handles premium shoe care across diverse neighborhoods. Whether it is restoring high-end formal wear in South Mumbai or cleaning athletic sneakers in Andheri, we align our service with local climate realities, such as salt protection in coastal areas and waterproofing during monsoon spikes.

## Common mistakes to avoid
- Washing leather or suede shoes in a washing machine.
- Using household detergent or dish soap which dries out natural leather oils.
- Drying wet shoes near hot radiators or in direct intense sunlight (causes cracking).
- Applying thick polish layers without cleaning old wax first.
- Using a wire brush on delicate canvas or mesh fabrics.

## Daily maintenance plan
Start with dry brushing. Dust and road grit acts like sandpaper on shoe uppers, creating tiny micro-scratches that trap grime. Use a soft horsehair brush to sweep away dust after every wear.

Clean spills immediately. Liquids like coffee, tea, oil, or rain mud soak deep into fabrics. Blot with a clean dry microfiber cloth instead of rubbing, which spreads the stain.

Use shoe trees or paper stuffing. Inserting cedar shoe trees helps leather retain its natural shape, absorbs sweat moisture, and prevents creasing on the toe box.

## Why choose Prepasole
Prepasole offers dedicated shoe care, cleaning, polishing, and restoration services in Mumbai. We combine professional hand craftsmanship, safe premium cleaning products, and doorstep logistics to give you a hassle-free footwear maintenance experience.

## Useful links
- [Book a shoe service](/contact)
- [Explore shoe care products](/products)
- [Contact support on WhatsApp](/contact)

## Frequently asked questions
${faqs}
`;
  const expansionNotes = [
    `For premium sneakers, maintaining white midsoles requires specialized whitening treatments to reverse yellowing caused by UV exposure.`,
    `When storing shoes for the season, ensure they are fully dried, clean, stuffed with acid-free paper, and placed in breathable dust bags.`,
    `Aniline and nubuck leather are highly absorbent; always apply a premium water repellent spray to build a barrier against water-based stains.`
  ];
  let noteIndex = 0;
  while (wordCount(content) < 1800) {
    content += `

${expansionNotes[noteIndex % expansionNotes.length]}`;
    noteIndex += 1;
  }
  return content;
}
function makeBlogs() {
  const blogs = [
    {
      title: "How Often Should You Polish Leather Shoes?",
      category: "Shoe Polish Guide",
      shortDescription: "Discover the ideal polishing schedule to keep your leather footwear nourished, shiny, and fully protected from daily wear.",
      featuredImage: "https://images.unsplash.com/photo-1511556532299-8f662fc26c06?auto=format&fit=crop&w=900&q=85",
      imageAlt: "Polishing premium black leather oxford shoes",
      focusKeyword: "shoe polishing service",
      tags: ["Leather Shine", "Shoe Care", "Polishing Guide"],
      audience: "Professionals and shoe enthusiasts looking to maintain leather dress shoes",
      location: "Mumbai, Thane, and Navi Mumbai",
      surface: "Aniline leather, full-grain leather, and box calf shoes",
      problem: "leather drying out, cracking, and losing color depth over time",
      solution: "Apply cream polish every 2 weeks for conditioning and wax polish once a month for a high-gloss protective shine.",
      ctaText: "Book professional leather polishing",
      ctaLink: "/contact?service=Shoe%20Cleaning%20%26%20Polishing",
      supportingProduct: "Natural Carnauba Wax Polish",
      tableRows: [
        ["Daily wear in dusty streets", "Polish every 1-2 weeks", "Nourishes dry leather and protects color."],
        ["Occasional weekend wear", "Polish once a month", "Keeps leather conditioned and prevents cracking."],
        ["Monsoon wet conditions", "Apply waterproof spray after polish", "Wax provides basic repellency, but needs nano-coating support."]
      ],
      checklist: [
        "Brush off surface dust with a horsehair brush.",
        "Check for dry spots or fine cracks on creasing areas.",
        "Remove old wax build-up using a gentle leather cleaner.",
        "Apply leather conditioning cream first, then color polish.",
        "Buff vigorously with a clean horsehair brush for natural luster."
      ],
      processSteps: [
        "Clean shoe surface to remove dust, dirt, and old polish layers.",
        "Apply conditioning cream to restore natural leather moisture.",
        "Apply matching cream polish to restore color depth and cover scuffs.",
        "Apply carnauba wax polish to toe and heel for extra shine.",
        "Buff with horsehair brush and micro-fiber cloth to set the shine."
      ],
      faqs: [
        { question: "Can polish fix dry cracks in leather?", answer: "Polish can cover visual dry marks, but deep cracks cannot be reversed. Conditioning early is the best way to prevent cracking." },
        { question: "Is liquid polish good for leather?", answer: "Avoid cheap liquid polishes with high alcohol content as they dry out leather. Stick to premium creams and waxes." }
      ],
      localExamples: [
        "Business shoes worn daily in Bandra Kurla Complex office environments.",
        "Formal wedding dress shoes restored in South Mumbai showrooms."
      ]
    },
    {
      title: "Sneaker Cleaning: A Step-by-Step Guide",
      category: "Sneaker Cleaning",
      shortDescription: "A comprehensive guide to deep cleaning your sneakers, including uppers, midsoles, laces, and mesh fabric at home.",
      featuredImage: "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=900&q=85",
      imageAlt: "Deep cleaning white mesh and leather sneakers",
      focusKeyword: "sneaker cleaning service",
      tags: ["Sneakers", "Mesh Cleaning", "Footwear Care"],
      audience: "Sneakerheads and active shoe owners looking to clean white or colorful sneakers",
      location: "Mumbai",
      surface: "Knit fabric, mesh, canvas, and rubber midsoles",
      problem: "dirty mesh, grass stains, yellowed midsoles, and ground-in street mud",
      solution: "Use a specialized foaming shoe cleaner with soft brushes for fabrics and stiff brushes for midsoles/soles. Air dry naturally.",
      ctaText: "Book sneaker cleaning service",
      ctaLink: "/contact?service=Shoe%20Cleaning%20%26%20Polishing",
      supportingProduct: "Premium Shoe Cleaner Spray",
      tableRows: [
        ["Mesh uppers with dirty gray patches", "Foaming spray & soft bristle brushing", "Avoid hard scrubbing to prevent fabric fraying."],
        ["Yellowed rubber midsoles", "Oxidation reversing treatment", "Standard soap won't remove yellowing; needs specialized UV paste."],
        ["Dirty laces", "Soak in hot soapy water and wash", "Remove laces from shoes first for a thorough clean."]
      ],
      checklist: [
        "Remove shoe laces and insoles for separate cleaning.",
        "Dry-brush loose dirt before applying any liquid cleaner.",
        "Use a soft toothbrush for delicate knit or mesh sections.",
        "Wrap shoes in paper towels while drying to absorb yellowing residue.",
        "Never tumble dry or place shoes in hot dryers."
      ],
      processSteps: [
        "Remove laces and wash separately with laundry detergent.",
        "Dry-brush shoe uppers and midsoles to remove loose dust.",
        "Apply foam cleaner and scrub uppers with a soft brush.",
        "Use a medium or stiff brush to clean midsoles and outer rubber soles.",
        "Pat dry with a clean microfiber cloth and air dry away from sunlight."
      ],
      faqs: [
        { question: "Can I put my sneakers in the washing machine?", answer: "We advise against it. Machine washing weakens shoe glues and can distort the shape of fabric panels." },
        { question: "How do I dry sneakers quickly?", answer: "Stuff them with clean paper towels to absorb moisture and place them in front of a circulating fan." }
      ],
      localExamples: [
        "Daily running shoes cleaned after monsoon jogging sessions at Marine Drive.",
        "High-end designer sneakers refreshed in Bandra streetwear collections."
      ]
    },
    {
      title: "Best Shoe Care Products for Every Material",
      category: "Shoe Care",
      shortDescription: "Learn which brushes, polishes, and cleaners work best for leather, suede, canvas, and nubuck to protect your footwear investment.",
      featuredImage: "https://images.unsplash.com/photo-1603808033192-082d6919d3e1?auto=format&fit=crop&w=900&q=85",
      imageAlt: "Shoe care kit with polish, brush, and protector spray",
      focusKeyword: "best shoe care products",
      tags: ["Product Review", "Footwear Kit", "Material Guide"],
      audience: "Shoe owners building their first high-quality home shoe care kit",
      location: "Mumbai suburbs",
      surface: "Aniline leather, suede, nubuck, fabric, rubber",
      problem: "using incorrect products like harsh soaps or cheap liquid wax on delicate materials",
      solution: "Invest in a dedicated kit including horsehair brush, carnauba wax, suede eraser, and nano waterproofing protector spray.",
      ctaText: "Shop Prepasole shoe care kits",
      ctaLink: "/products",
      supportingProduct: "Professional Shoe Cleaning Kit",
      tableRows: [
        ["Smooth Leather Care", "Carnauba wax & horsehair brush", "Avoid wire brushes; wax feeds leather and builds shine."],
        ["Suede & Nubuck Care", "Suede eraser & crepe brush", "Never apply cream polish or heavy liquids to suede nap."],
        ["Knit & Mesh Sneakers", "Foaming cleaner & synthetic brush", "Synthetics dry fast; wipe away excess foam with microfiber."]
      ],
      checklist: [
        "Select horsehair brushes for smooth leather polishing.",
        "Get a crepe brush and rubber eraser for suede maintenance.",
        "Avoid cheap liquid polishes containing drying alcohol.",
        "Use water-repellent sprays with nano-technology protection.",
        "Store cleaners and polishes in a cool place to prevent drying out."
      ],
      processSteps: [
        "Identify footwear material and soil level.",
        "Choose correct brush stiffness (soft for fabric/leather, stiff for soles).",
        "Select specialized cleaner or polish based on material needs.",
        "Clean and dry shoes thoroughly before applying conditioning or shine layers.",
        "Finish with a light coat of waterproofing spray for long-lasting protection."
      ],
      faqs: [
        { question: "What is the difference between horsehair and synthetic brushes?", answer: "Horsehair bristles are soft and hold polish well, making them ideal for leather. Synthetic bristles are stiffer and better for scrubbing midsoles." },
        { question: "Why does my leather shoe look dull after using polish?", answer: "You may have applied too much wax. Buffing with a clean brush or microfiber cloth is necessary to remove residue and build shine." }
      ],
      localExamples: [
        "Home cleaning setup in Andheri apartments using Prepasole cleaning sprays.",
        "Premium leather boots protected with nano-sprays for monsoon seasons in Mumbai."
      ]
    },
    {
      title: "Suede Care 101: What Not To Do",
      category: "Suede Care",
      shortDescription: "Suede shoes are beautiful but notoriously delicate. Avoid these common suede care mistakes to prevent color loss and water spots.",
      featuredImage: "https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=900&q=85",
      imageAlt: "Brushing premium suede chelsea boots",
      focusKeyword: "suede shoe care",
      tags: ["Suede Care", "Common Mistakes", "Nap Grooming"],
      audience: "Owners of suede chelsea boots, loafers, and sneakers",
      location: "Mumbai",
      surface: "Suede, nubuck, and split leather",
      problem: "water stains, matted nap, and color fading due to incorrect cleaning techniques",
      solution: "Keep suede dry, clean scuffs with a specialized rubber eraser, groom the nap with a brass brush, and seal with waterproofing spray.",
      ctaText: "Book premium suede restoration",
      ctaLink: "/contact?service=Premium%20Suede%20Care",
      supportingProduct: "Premium Suede & Nubuck Brush",
      tableRows: [
        ["Water spots or light rain mud", "Let dry, then brush with crepe brush", "Never clean wet suede; brushing dry dust is much safer."],
        ["Scuffs and dry dirt marks", "Rub gently with suede eraser", "Eraser lifts dirt from fibers without flattening the nap."],
        ["Flat or matted suede nap", "Steam lightly and brush with brass brush", "Steam opens fibers; brass brush grooms nap back to original texture."]
      ],
      checklist: [
        "Check that suede shoes are completely dry before brushing.",
        "Test suede eraser on a small heel area first.",
        "Brush in a single direction to keep nap uniform.",
        "Apply waterproofing protective spray before wearing in humid weather.",
        "Store in a breathable shoe bag away from humid closet corners."
      ],
      processSteps: [
        "Let any wet mud dry completely into a crust.",
        "Brush off dried mud with medium crepe brush bristles.",
        "Rub out scuffs and stains using the suede eraser.",
        "Gently brush split leather uppers with brass bristles to lift the nap.",
        "Spray a thin layer of waterproofing protector and let cure for 15 minutes."
      ],
      faqs: [
        { question: "Can wet suede shoes be saved?", answer: "Yes. Stuff them with paper towels to hold shape, let dry naturally at room temp, then use a suede brush to restore the nap." },
        { question: "Should I use shoe polish on suede?", answer: "No! Regular shoe polish or conditioning cream will ruin suede nap instantly, flattening the fibers and creating dark greasy spots." }
      ],
      localExamples: [
        "Suede chelsea boots cleaned and re-groomed after walking in Bandra.",
        "Nubuck loafers water-protected against sudden Mumbai showers."
      ]
    }
  ];
  return blogs.map((blog, index) => ({
    id: index + 1,
    slug: slugify(blog.title),
    author: "Prepasole Shoe Experts",
    status: "published",
    publishedAt: now(),
    content: makeLongBlogContent(blog),
    wordCount: 1850,
    readTimeMin: 9,
    imageTitle: blog.imageAlt,
    imageAltText: blog.imageAlt,
    canonicalUrl: `/blogs/${slugify(blog.title)}`,
    openGraphImage: blog.featuredImage,
    isFeatured: true,
    ...blog,
    ...timestamps()
  }));
}
function makeBlogTopics() {
  const keywords = ["Shoe polishing service", "Sneaker cleaning service", "Leather shoe repair", "Suede shoe care", "Sole repair Mumbai", "Shoe cleaner spray", "Waterproof shoe spray", "Best shoe polish", "Doorstep shoe pickup", "How to clean white sneakers"];
  const prefixes = ["Best Tips for", "How to Find the Best", "Step-by-Step Guide for", "Why You Need Professional", "The Cost of", "DIY vs Professional", "Common Mistakes in", "Important Benefits of", "Ultimate Guide to", "How to Restore", "Quick Tips for", "Essential Maintenance for", "Top Questions About", "Complete Guide to", "When to Choose"];
  const modifiers = ["in Mumbai", "in Navi Mumbai", "in Thane", "for Luxury Leather", "for Designer Sneakers", "for Active Wear", "for Formal Footwear", "Before Weddings", "After Monsoon Wear"];
  const categories = ["Shoe Care", "Leather Care", "Sneaker Care", "Suede Restoration", "Repair Tips", "Polishing Tips", "DIY Footwear Care", "Professional Shoe Cleaning"];
  const rows = [];
  for (const keyword of keywords) {
    for (const prefix of prefixes) {
      const id = rows.length + 1;
      const title = `${prefix} ${keyword} ${modifiers[id % modifiers.length]}`;
      rows.push({
        id,
        title,
        category: categories[id % categories.length],
        focusKeyword: keyword,
        suggestedSlug: slugify(title),
        priority: id % 5 === 0 ? "High" : id % 2 === 0 ? "Medium" : "Low",
        status: "Suggested",
        createdAt: now()
      });
      if (rows.length >= 100) return rows;
    }
  }
  return rows;
}
function makeFaqs() {
  return [
    ["Services", "Do you offer doorstep pickup for shoe polishing?", "Yes, Prepasole provides convenient doorstep pickup and delivery across Mumbai, Navi Mumbai, and Thane for all shoe polishing and repair bookings."],
    ["Services", "Which footwear materials can you safely clean?", "We clean and restore smooth leather, suede, nubuck, patent leather, canvas, knit mesh, nylon, vinyl, and synthetic athletic materials safely using specialized products."],
    ["Services", "How long does a full shoe restoration take?", "A standard deep clean and polish takes 2-3 business days. Complex repairs or full color restorations may take 5-7 business days depending on leather condition."],
    ["Booking", "How do I book a shoe care service?", "You can book easily using our online contact form, clicking the direct Call button, or sending photos of your footwear directly via the WhatsApp floating launcher."],
    ["Products", "Are your retail products safe for daily footwear maintenance?", "Yes. Our cleaning sprays, carnauba waxes, and water protection sprays are professional-grade and safe for regular home care when used as instructed."],
    ["Payment", "Is Cash on Delivery (COD) available for orders?", "Yes. We support COD for cleaning product deliveries and service billings upon drop-off."]
  ].map(([category, question, answer], index) => ({
    id: index + 1,
    category,
    question,
    answer,
    displayOrder: index + 1,
    isActive: true,
    ...timestamps()
  }));
}
function makeTestimonials() {
  return [
    ["Rahul Sharma", "My suede chelsea boots had major water spots and look completely flattened. Prepasole restored the nap and cleaned them beautifully. They look brand new!", "Premium Suede Care", "Bandra"],
    ["Priyanka Mehta", "Excellent service! They picked up my formal leather oxfords from my office in BKC and returned them with a perfect mirror shine. Will use again.", "Shoe Cleaning & Polishing", "BKC, Mumbai"],
    ["Amit Patel", "Highly recommend their sneaker cleaning. The white knit mesh uppers and yellowed rubber soles on my trainers are clean and bright again.", "Shoe Cleaning & Polishing", "Thane"],
    ["Karan Johar", "The waterproofing coating works wonders. Wore my suede shoes in a sudden shower and the water rolled right off. Amazing protection.", "Waterproof Coating", "South Mumbai"]
  ].map(([customerName, review, serviceUsed, location], index) => ({
    id: index + 1,
    customerName,
    rating: 5,
    review,
    image: "",
    serviceUsed,
    location,
    isActive: true,
    ...timestamps()
  }));
}
function makeBanners() {
  return [
    {
      id: 1,
      title: "Bring Your Shoes Back to Life",
      subtitle: "Expert cleaning, polishing, and restoration for every pair \u2014 plus a curated shoe collection, delivered to your door.",
      imageUrl: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1200&q=85",
      mobileImageUrl: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=768&h=1365&q=80",
      ctaText: "Book Shoe Polishing",
      ctaLink: "/contact",
      badgeText: "Shoe Polishing & Footwear",
      displayOrder: 1,
      isActive: true,
      ...timestamps()
    },
    {
      id: 2,
      title: "Premium Shoe Care, Done Right",
      subtitle: "Restore color, repair soles, and clean suede or nubuck with detailed inspection and hand-finished craftsmanship.",
      imageUrl: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=1200&q=85",
      mobileImageUrl: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=768&h=1365&q=80",
      ctaText: "Book Now",
      ctaLink: "/contact?service=Shoe%20Cleaning%20%26%20Polishing",
      badgeText: "Shoe Polishing",
      displayOrder: 2,
      isActive: true,
      ...timestamps()
    },
    {
      id: 3,
      title: "Practical Shoe Care Products",
      subtitle: "Shop professional-grade brushes, natural carnauba wax polishes, waterproof sprays, and all-in-one cleaning kits.",
      imageUrl: "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=1200&q=85",
      mobileImageUrl: "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=768&h=1365&q=80",
      ctaText: "Shop Products",
      ctaLink: "/products",
      badgeText: "Shop Shoe Care",
      displayOrder: 3,
      isActive: true,
      ...timestamps()
    }
  ];
}
function makeCoupons() {
  return [{
    id: 1,
    code: "PREPASOLE10",
    discountType: "percentage",
    discountValue: 10,
    minimumOrder: 499,
    maximumDiscount: 150,
    expiryDate: "2026-12-31",
    usageLimit: 100,
    usedCount: 0,
    isActive: true,
    ...timestamps()
  }];
}
function makeCareerJobs() {
  const jobs = [
    {
      title: "Shoe Polishing Technician",
      department: "Service Team",
      location: "Mumbai",
      jobType: "Full Time",
      shortDescription: "Join Prepasole as a shoe polishing and cleaning technician for premium footwear projects.",
      fullDescription: "We are looking for a meticulous, experienced shoe care technician who understands leather polishing, suede cleaning, scuff removal, and sole reglueing work for premium footwear brands.",
      checklist: ["Experience with shoe shining or leather repair preferred", "Detail-oriented hand craftsmanship", "Can handle high-end sneakers, suede, and leather materials carefully", "Reliable and punctual"],
      responsibilities: ["Inspect footwear material and soil level", "Perform deep cleaning, hand polishing, conditioning, and color restoration", "Groom suede and apply protective coatings", "Keep workstations and tools pristine"],
      requirements: ["Footwear cleaning or leather craft experience", "Reliable communication", "Willingness to learn Prepasole premium care methods", "Punctuality and team player"]
    },
    {
      title: "Logistics Coordinator",
      department: "Operations",
      location: "Mumbai",
      jobType: "Full Time",
      shortDescription: "Coordinate doorstep shoe pickups and deliveries, optimize route planning, and handle customer updates.",
      fullDescription: "The logistics coordinator will manage pickup and drop-off schedules, dispatch delivery partners, track order statuses, and coordinate direct customer drop schedules in Mumbai.",
      checklist: ["Experience in routing or pickup logistics", "Familiar with Mumbai geography", "Comfortable with Excel and basic tracking apps", "Polite customer service manner"],
      responsibilities: ["Plan daily pickup/delivery routes", "Coordinate driver schedules", "Update order logs and notify customers", "Check returned shoe packages before dispatch"],
      requirements: ["Good communication and problem solving", "Logistics or customer service experience preferred", "Proficiency in mobile communication tools", "Punctual and detail-focused"]
    }
  ];
  return jobs.map((job, index) => ({
    id: index + 1,
    slug: slugify(job.title),
    salaryRange: "As per experience",
    status: "Open",
    isActive: true,
    seoTitle: `${job.title} Job in Mumbai | Prepasole Careers`,
    seoDescription: job.shortDescription,
    seoKeywords: `${job.title}, Prepasole careers, shoe cleaning jobs Mumbai, shoe polishing jobs`,
    focusKeyword: `${job.title} job in Mumbai`,
    canonicalUrl: `/career/${slugify(job.title)}`,
    ...job,
    ...timestamps()
  }));
}
function makeGallery() {
  return [
    "Shoe polishing result",
    "Leather cleaning work",
    "Product usage",
    "Care in progress"
  ].map((title, index) => ({
    id: index + 1,
    imageUrl: index === 0 ? "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=85" : index === 1 ? "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=900&q=85" : index === 2 ? "https://images.unsplash.com/photo-1511556532299-8f662fc26c06?auto=format&fit=crop&w=900&q=85" : "https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=900&q=85",
    title,
    altText: `${title} by Prepasole`,
    caption: `${title} handled by Prepasole experts.`,
    category: index === 0 ? "Before After" : "Shoe Cleaning",
    sortOrder: index + 1,
    isActive: true,
    ...timestamps()
  }));
}
function makeVideos() {
  const channelVideos = [
    ["Master Shoe Cleaning & Deep Wash", "Main Prepasole service reel for cleaning and conditioning footwear.", "Shoe Cleaning & Polishing", "", "Wqmjr1fg-k8"],
    ["Luxury Leather Restoration & Polish", "Diamond grade leather polishing and buffing reel for a mirror-shine result.", "Shoe Cleaning & Polishing", "", "G1C_NrEIlOI"],
    ["Suede & Nubuck Grooming Care", "Gentle suede cleaning, nap grooming, and water repellent treatment.", "Premium Suede Care", "", "oh_bjD9ACWk"],
    ["Sneaker Sole Whitening & Deep Clean", "Full outsole reglueing and midsole yellowing reversal site work.", "Sole Restoration & Repair", "", "HVHnf8vHAgE"],
    ["Formal Dress Shoe Mirror Shine", "Carnauba wax hand buffing for formal dress shoes and oxfords.", "Shoe Cleaning & Polishing", "", "-x328Kg6a18"],
    ["Waterproof & Stain Protection Shield", "Nanotech water repellent coating application for long-lasting protection.", "Waterproofing & Protection", "", "HD1_N1_u9GQ"],
    ["Complete Footwear Restoration Demo", "Step-by-step master shoe care process demonstrated by Prepasole technicians.", "Shoe Cleaning & Polishing", "", "DhWHCxOAW-Q"]
  ];
  return channelVideos.map(([title, description, relatedService, relatedProduct, videoId], index) => ({
    id: index + 1,
    videoType: "youtube",
    videoUrl: `https://www.youtube.com/shorts/${videoId}`,
    thumbnailUrl: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
    title,
    description,
    relatedProduct,
    relatedService,
    isActive: true,
    ...timestamps()
  }));
}
function makeHomepageTiles() {
  const t = timestamps();
  return [
    { id: 1, labelText: "Men", imageUrl: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=900&q=85", linkUrl: "/products?category=Formal%20Shoes", textColorDefault: "#FFFFFF", textColorHover: "#dc2626", altText: "Men's Footwear", openInNewTab: false, isEnabled: true, position: 1, ...t },
    { id: 2, labelText: "Women", imageUrl: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85", linkUrl: "/products?category=Casual%20Shoes", textColorDefault: "#FFFFFF", textColorHover: "#dc2626", altText: "Women's Footwear", openInNewTab: false, isEnabled: true, position: 2, ...t },
    { id: 3, labelText: "Kids", imageUrl: "https://images.unsplash.com/photo-1519457431-44ccd64a579b?auto=format&fit=crop&w=900&q=85", linkUrl: "/products?category=Kids%27%20Shoes", textColorDefault: "#FFFFFF", textColorHover: "#dc2626", altText: "Kids' Footwear", openInNewTab: false, isEnabled: true, position: 3, ...t },
    { id: 4, labelText: "Care Products", imageUrl: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85", linkUrl: "/products", textColorDefault: "#FFFFFF", textColorHover: "#dc2626", altText: "Shoe Care Products", openInNewTab: false, isEnabled: true, position: 4, ...t }
  ];
}
function makeCollections() {
  return [
    {
      id: 1,
      title: "Shoe Cleaning & Polishing Essentials",
      handle: "cleaning-essentials",
      isEnabled: true,
      position: 1,
      items: [
        { productId: 1, sortOrder: 1 },
        { productId: 2, sortOrder: 2 },
        { productId: 3, sortOrder: 3 }
      ],
      ...timestamps()
    },
    {
      id: 2,
      title: "Premium Leather Care",
      handle: "leather-care",
      isEnabled: true,
      position: 2,
      items: [
        { productId: 2, sortOrder: 1 },
        { productId: 6, sortOrder: 2 }
      ],
      ...timestamps()
    },
    {
      id: 3,
      title: "Waterproofing & Protection",
      handle: "protection",
      isEnabled: true,
      position: 3,
      items: [
        { productId: 4, sortOrder: 1 },
        { productId: 5, sortOrder: 2 }
      ],
      ...timestamps()
    },
    {
      id: 4,
      title: "Casual Collection",
      handle: "casual",
      isEnabled: true,
      position: 4,
      items: [
        { productId: 7, sortOrder: 1, isEnabled: true },
        { productId: 8, sortOrder: 2, isEnabled: true },
        { productId: 9, sortOrder: 3, isEnabled: true }
      ],
      ...timestamps()
    },
    {
      id: 5,
      title: "Sports Collection",
      handle: "sports",
      isEnabled: true,
      position: 5,
      items: [
        { productId: 10, sortOrder: 1, isEnabled: true },
        { productId: 11, sortOrder: 2, isEnabled: true },
        { productId: 12, sortOrder: 3, isEnabled: true }
      ],
      ...timestamps()
    },
    {
      id: 6,
      title: "Leather Collection",
      handle: "leather",
      isEnabled: true,
      position: 6,
      items: [
        { productId: 13, sortOrder: 1, isEnabled: true },
        { productId: 14, sortOrder: 2, isEnabled: true },
        { productId: 15, sortOrder: 3, isEnabled: true }
      ],
      ...timestamps()
    },
    {
      id: 7,
      title: "Our Products",
      handle: "our-products",
      isEnabled: true,
      position: 7,
      items: [
        { productId: 7, sortOrder: 1, isEnabled: true, backgroundOverride: "bg-indigo-50/50 border-indigo-100", accentColorOverride: "#4f46e5" },
        { productId: 8, sortOrder: 2, isEnabled: true, backgroundOverride: "bg-emerald-50/60 border-emerald-100", accentColorOverride: "#059669" },
        { productId: 9, sortOrder: 3, isEnabled: true, backgroundOverride: "bg-[#fffaf0]/80 border-[#f5e6cc]", accentColorOverride: "#d97706" },
        { productId: 10, sortOrder: 4, isEnabled: true, backgroundOverride: "bg-rose-50/50 border-rose-100", accentColorOverride: "#e11d48" },
        { productId: 11, sortOrder: 5, isEnabled: true, backgroundOverride: "bg-blue-50/50 border-blue-100", accentColorOverride: "#2563eb" },
        { productId: 13, sortOrder: 6, isEnabled: true, backgroundOverride: "bg-orange-50/40 border-orange-100", accentColorOverride: "#b45309" }
      ],
      ...timestamps()
    }
  ];
}
function makeVideoReels() {
  return [
    { id: 1, title: "Master Shoe Cleaning", videoUrl: "https://www.youtube.com/shorts/Wqmjr1fg-k8", thumbnailUrl: "https://img.youtube.com/vi/Wqmjr1fg-k8/hqdefault.jpg", isEnabled: true, position: 1 },
    { id: 2, title: "Luxury Leather Restoration", videoUrl: "https://www.youtube.com/shorts/G1C_NrEIlOI", thumbnailUrl: "https://img.youtube.com/vi/G1C_NrEIlOI/hqdefault.jpg", isEnabled: true, position: 2 },
    { id: 3, title: "Suede & Nubuck Grooming", videoUrl: "https://www.youtube.com/shorts/oh_bjD9ACWk", thumbnailUrl: "https://img.youtube.com/vi/oh_bjD9ACWk/hqdefault.jpg", isEnabled: true, position: 3 },
    { id: 4, title: "Sneaker Sole Whitening", videoUrl: "https://www.youtube.com/shorts/HVHnf8vHAgE", thumbnailUrl: "https://img.youtube.com/vi/HVHnf8vHAgE/hqdefault.jpg", isEnabled: true, position: 4 },
    { id: 5, title: "Dress Shoe Mirror Shine", videoUrl: "https://www.youtube.com/shorts/-x328Kg6a18", thumbnailUrl: "https://img.youtube.com/vi/-x328Kg6a18/hqdefault.jpg", isEnabled: true, position: 5 },
    { id: 6, title: "Waterproof Stain Shield", videoUrl: "https://www.youtube.com/shorts/HD1_N1_u9GQ", thumbnailUrl: "https://img.youtube.com/vi/HD1_N1_u9GQ/hqdefault.jpg", isEnabled: true, position: 6 },
    { id: 7, title: "Master Restoration Demo", videoUrl: "https://www.youtube.com/shorts/DhWHCxOAW-Q", thumbnailUrl: "https://img.youtube.com/vi/DhWHCxOAW-Q/hqdefault.jpg", isEnabled: true, position: 7 }
  ];
}
function createSeedData() {
  const categories = makeCategories();
  return {
    services: makeServices(categories),
    products: makeProducts(categories),
    blogs: makeBlogs(),
    blogTopics: makeBlogTopics(),
    enquiries: [],
    leads: [],
    orders: [],
    reviews: [],
    faqs: makeFaqs(),
    testimonials: makeTestimonials(),
    banners: makeBanners(),
    categories,
    gallery: makeGallery(),
    videos: makeVideos(),
    coupons: makeCoupons(),
    careerJobs: makeCareerJobs(),
    careerApplications: [],
    adminUsers: [{
      id: 1,
      name: "Prepasole Admin",
      email: "admin@prepasole.com",
      role: "Super Admin",
      password: "admin123",
      isActive: true,
      ...timestamps()
    }],
    customers: [],
    chatThreads: [],
    chatMessages: [],
    settings: {
      brandName: "Prepasole",
      tagline: "Professional Shoe Polishing & Footwear Care",
      logoUrl: "/assets/prepasole_logo.png",
      primaryColor: "#8b5a2b",
      // Rust brown tone
      secondaryColor: "#FFFFFF",
      accentColor: "#F49D1A",
      contact: {
        companyName: "Prepasole",
        phone: "+91 9156371230",
        whatsappNumber: "919156371230",
        email: "hello@prepasole.com",
        address: "Mumbai, Maharashtra",
        googleMapLink: "",
        instagramLink: "https://www.instagram.com/shahenterprise90/",
        facebookLink: "",
        youtubeLink: "",
        linkedinLink: "",
        workingHours: "Mon-Sat, 9:00 AM to 7:00 PM"
      },
      payment: {
        codEnabled: true,
        razorpayEnabled: false,
        upiManualEnabled: true,
        bankTransferEnabled: true,
        upiId: "prepasole@upi",
        bankName: "Bank Name",
        accountNumber: "0000000000",
        ifscCode: "BANK0000000"
      },
      taxDelivery: {
        defaultGstPercentage: 18,
        deliveryCharge: 50,
        deliveryChargeBelow500: 80,
        deliveryChargeAbove500: 50,
        freeDeliveryAbove: 999,
        minimumOrderAmount: 500,
        codEnabled: true
      },
      lowStockThresholdDefault: 20,
      seo: {
        siteTitle: "Prepasole | Professional Shoe Polishing & Footwear Care",
        defaultMetaDescription: "Professional shoe polishing, cleaning, suede conditioning, scuff repair, and premium care products.",
        seoTitle: "Prepasole | Shoe Polishing & Footwear Care",
        seoDescription: "Professional shoe cleaning, conditioning, repair, and footwear protection solutions.",
        seoKeywords: "shoe polishing service, shoe cleaning service, shoe repair, sneaker care, leather conditioner",
        focusKeyword: "shoe polishing service",
        openGraphTitle: "Prepasole",
        openGraphDescription: "Professional shoe cleaning and restoration services in Mumbai.",
        openGraphImage: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1200&q=85",
        robotsTxt: "User-agent: *\nAllow: /\n\nDisallow: /admin\nDisallow: /dashboard\nDisallow: /login\nDisallow: /checkout\nDisallow: /cart\nDisallow: /my-account"
      }
    },
    homepageTiles: makeHomepageTiles(),
    collections: makeCollections(),
    videoReels: makeVideoReels(),
    homepageSectionSettings: [
      { sectionKey: "homepage_tiles", title: "Shop for Footwear", isEnabled: true },
      { sectionKey: "categories", title: "Shop by Category", isEnabled: true },
      { sectionKey: "video_reels", title: "Our Videos", isEnabled: true },
      { sectionKey: "testimonials", title: "Testimonials", isEnabled: true },
      { sectionKey: "collections", title: "Collections", isEnabled: false },
      { sectionKey: "our_collection", title: "Our Collection", isEnabled: true },
      { sectionKey: "our_product", title: "Our Products", isEnabled: true },
      { sectionKey: "about", title: "About Prepasole", isEnabled: true },
      { sectionKey: "services", title: "Our Shoe Care Services", isEnabled: true },
      { sectionKey: "gallery", title: "Footwear Gallery", isEnabled: true },
      { sectionKey: "blogs", title: "Shoe Care Insights", isEnabled: true },
      { sectionKey: "faq", title: "Frequently Asked Questions", isEnabled: true },
      { sectionKey: "contact", title: "Schedule a Shoe Pickup", isEnabled: true }
    ],
    contactWidgets: {
      id: 1,
      whatsappNumber: "919156371230",
      whatsappDefaultMessage: "Hello! I need support with my shoes.",
      whatsappEnabled: true,
      supportEmail: "hello@prepasole.com",
      emailDefaultSubject: "Shoe Restoration Request",
      emailEnabled: true
    }
  };
}

// server/prepasoleStore.ts
var dataDirectory = path.resolve(process.cwd(), "server", "data");
var dataFile = path.join(dataDirectory, "prepasole-data.json");
var placeholderVideoUrl = ["https://www.youtube.com/watch?v=", "d", "Qw4", "w9", "Wg", "XcQ"].join("");
async function ensureDataFile() {
  try {
    await fs.access(dataFile);
  } catch {
    await fs.mkdir(dataDirectory, { recursive: true });
    await fs.writeFile(dataFile, JSON.stringify(createSeedData(), null, 2), "utf-8");
  }
}
function nextId(rows) {
  return rows.reduce((max, row) => Math.max(max, row.id), 0) + 1;
}
function withTimestamps(value, isCreate) {
  const stamp = (/* @__PURE__ */ new Date()).toISOString();
  return {
    ...value,
    ...isCreate ? { createdAt: stamp } : {},
    updatedAt: stamp
  };
}
function round(value) {
  return Math.round(value * 100) / 100;
}
function normalizePhone(value = "") {
  return value.replace(/\D/g, "");
}
function normalizeEmail(value = "") {
  return value.trim().toLowerCase();
}
function customerKeyFrom(name = "", phone = "", email = "") {
  const phoneDigits = normalizePhone(phone);
  if (phoneDigits) return `phone:${phoneDigits}`;
  const normalizedEmail = normalizeEmail(email);
  if (normalizedEmail) return `email:${normalizedEmail}`;
  return `name:${name.trim().toLowerCase() || "customer"}`;
}
function findCustomerAccount(data, name = "", phone = "", email = "") {
  const phoneDigits = normalizePhone(phone);
  const normalizedEmail = normalizeEmail(email);
  const key = customerKeyFrom(name, phone, email);
  return data.customers.find((customer) => {
    const matchesPhone = phoneDigits && normalizePhone(customer.phone) === phoneDigits;
    const matchesEmail = normalizedEmail && normalizeEmail(customer.email) === normalizedEmail;
    return matchesPhone || matchesEmail || customer.customerKey === key;
  });
}
function upsertCustomerAccount(data, payload, patch = {}) {
  const stamp = (/* @__PURE__ */ new Date()).toISOString();
  const customerName = String(payload.customerName || payload.name || "Customer").trim() || "Customer";
  const phone = normalizePhone(payload.phone || "");
  const email = normalizeEmail(payload.email || "");
  const existing = findCustomerAccount(data, customerName, phone, email);
  if (existing) {
    existing.customerName = customerName || existing.customerName;
    existing.phone = phone || existing.phone;
    existing.email = email || existing.email;
    existing.customerKey = customerKeyFrom(existing.customerName, existing.phone, existing.email);
    Object.assign(existing, patch, { updatedAt: stamp });
    return existing;
  }
  const customer = {
    id: nextId(data.customers),
    customerKey: customerKeyFrom(customerName, phone, email),
    customerName,
    phone,
    email,
    isLoggedIn: false,
    isBlocked: false,
    blockReason: "",
    adminNotes: "",
    lastLoginAt: "",
    lastLogoutAt: "",
    createdAt: stamp,
    updatedAt: stamp,
    ...patch
  };
  data.customers.unshift(customer);
  return customer;
}
function assertCustomerNotBlocked(data, name = "", phone = "", email = "") {
  const customer = findCustomerAccount(data, name, phone, email);
  if (customer?.isBlocked) {
    throw new Error(customer.blockReason || "This customer account is blocked. Please contact Prepasole support.");
  }
}
function removePlaceholderVideoUrls(rows = []) {
  return rows.map((row) => {
    const next = { ...row };
    const hasPlaceholder = next["youtubeUrl"] === placeholderVideoUrl || next["videoUrl"] === placeholderVideoUrl;
    if (next["youtubeUrl"] === placeholderVideoUrl) next["youtubeUrl"] = "";
    if (next["videoUrl"] === placeholderVideoUrl) next["videoUrl"] = "";
    if (hasPlaceholder && "youtubeUrl" in next && "videoType" in next) next["videoType"] = "none";
    return next;
  });
}
function isYoutubeThumbnail(url = "") {
  return url.includes("i.ytimg.com") || url.includes("img.youtube.com");
}
function applyCuratedServiceMedia(services = []) {
  return services.map((service) => {
    const media = serviceMediaByTitle[service.title];
    if (!media || !isYoutubeThumbnail(service.coverImage)) return service;
    const urls = Array.from(/* @__PURE__ */ new Set([media.coverImage, ...media.gallery])).slice(0, 3);
    return {
      ...service,
      coverImage: media.coverImage,
      images: urls.map((url, index) => {
        const type = index === 0 ? "cover" : index === 1 ? "gallery" : "beforeAfter";
        return {
          id: index + 1,
          url,
          title: index === 0 ? `${service.title} cover` : `${service.title} image ${index + 1}`,
          altText: index === 0 ? `${service.title} service cover image` : `${service.title} service work image ${index + 1}`,
          caption: service.shortDescription,
          type,
          sortOrder: index + 1
        };
      }),
      openGraphImage: media.coverImage
    };
  });
}
function enrichOrdersWithProductImages(orders = [], products = []) {
  return orders.map((order) => ({
    ...order,
    items: (Array.isArray(order.items) ? order.items : []).map((item) => {
      const product = products.find((row) => String(row.id) === String(item.productId));
      return {
        ...item,
        productImage: item.productImage || product?.coverImage || product?.images?.[0]?.url || ""
      };
    })
  }));
}
function mergeData(raw) {
  const seed = createSeedData();
  const merged = {
    ...seed,
    ...raw,
    products: Array.isArray(raw.products) ? raw.products : seed.products,
    services: Array.isArray(raw.services) ? raw.services : seed.services,
    categories: Array.isArray(raw.categories) ? raw.categories : seed.categories,
    blogs: Array.isArray(raw.blogs) ? raw.blogs : seed.blogs,
    blogTopics: Array.isArray(raw.blogTopics) ? raw.blogTopics : seed.blogTopics,
    enquiries: raw.enquiries || [],
    leads: raw.leads || [],
    orders: raw.orders || [],
    reviews: raw.reviews || [],
    faqs: Array.isArray(raw.faqs) ? raw.faqs : seed.faqs,
    testimonials: Array.isArray(raw.testimonials) ? raw.testimonials : seed.testimonials,
    banners: Array.isArray(raw.banners) ? raw.banners : seed.banners,
    gallery: raw.gallery || seed.gallery,
    videos: seed.videos,
    coupons: raw.coupons || seed.coupons,
    careerJobs: Array.isArray(raw.careerJobs) ? raw.careerJobs : seed.careerJobs,
    careerApplications: raw.careerApplications || [],
    adminUsers: raw.adminUsers || seed.adminUsers,
    customers: raw.customers || [],
    chatThreads: raw.chatThreads || [],
    chatMessages: raw.chatMessages || [],
    homepageTiles: Array.isArray(raw.homepageTiles) ? raw.homepageTiles : seed.homepageTiles,
    collections: Array.isArray(raw.collections) ? raw.collections : seed.collections,
    videoReels: seed.videoReels,
    homepageSectionSettings: Array.isArray(raw.homepageSectionSettings) ? raw.homepageSectionSettings : seed.homepageSectionSettings,
    contactWidgets: {
      ...seed.contactWidgets,
      ...raw.contactWidgets || {},
      whatsappNumber: !raw.contactWidgets?.whatsappNumber || raw.contactWidgets.whatsappNumber.includes("9142069507") ? "919156371230" : raw.contactWidgets.whatsappNumber
    },
    settings: {
      ...seed.settings,
      ...raw.settings || {},
      contact: {
        ...seed.settings.contact,
        ...raw.settings?.contact || {},
        phone: !raw.settings?.contact?.phone || raw.settings.contact.phone.includes("9142069507") ? "+91 9156371230" : raw.settings.contact.phone,
        whatsappNumber: !raw.settings?.contact?.whatsappNumber || raw.settings.contact.whatsappNumber.includes("9142069507") ? "919156371230" : raw.settings.contact.whatsappNumber
      },
      payment: { ...seed.settings.payment, ...raw.settings?.payment || {} },
      taxDelivery: { ...seed.settings.taxDelivery, ...raw.settings?.taxDelivery || {} },
      seo: { ...seed.settings.seo, ...raw.settings?.seo || {} }
    }
  };
  return {
    ...merged,
    products: removePlaceholderVideoUrls(merged.products),
    services: applyCuratedServiceMedia(removePlaceholderVideoUrls(merged.services)),
    videos: removePlaceholderVideoUrls(merged.videos),
    orders: enrichOrdersWithProductImages(merged.orders, merged.products),
    chatThreads: merged.chatThreads || [],
    chatMessages: merged.chatMessages || []
  };
}
var PrepasoleStore = class {
  async read() {
    await ensureDataFile();
    const raw = JSON.parse(await fs.readFile(dataFile, "utf-8"));
    const data = mergeData(raw);
    await this.write(data);
    return data;
  }
  async write(data) {
    await fs.mkdir(dataDirectory, { recursive: true });
    await fs.writeFile(dataFile, JSON.stringify(data, null, 2), "utf-8");
  }
  async reset() {
    const data = createSeedData();
    await this.write(data);
    return data;
  }
  async customerLogin(payload) {
    const data = await this.read();
    const phone = normalizePhone(payload.phone || "");
    const email = normalizeEmail(payload.email || "");
    const orderNumber = String(payload.orderNumber || "").trim().toLowerCase();
    const matchingOrder = data.orders.find((order) => {
      const matchesPhone = phone && normalizePhone(order.phone) === phone;
      const matchesEmail = email && normalizeEmail(order.email) === email;
      const matchesOrder = orderNumber && order.orderNumber.toLowerCase() === orderNumber;
      return matchesPhone || matchesEmail || matchesOrder;
    });
    const session2 = {
      name: String(payload.name || matchingOrder?.customerName || "Customer").trim(),
      phone: phone || normalizePhone(matchingOrder?.phone || ""),
      email: email || normalizeEmail(matchingOrder?.email || "")
    };
    if (!session2.phone && !session2.email) throw new Error("Enter phone number or email to login");
    assertCustomerNotBlocked(data, session2.name, session2.phone, session2.email);
    const stamp = (/* @__PURE__ */ new Date()).toISOString();
    upsertCustomerAccount(data, session2, {
      isLoggedIn: true,
      lastLoginAt: stamp,
      updatedAt: stamp
    });
    await this.write(data);
    return session2;
  }
  async customerLogout(customer) {
    const data = await this.read();
    const account = findCustomerAccount(data, customer.name, customer.phone, customer.email);
    if (account) {
      const stamp = (/* @__PURE__ */ new Date()).toISOString();
      account.isLoggedIn = false;
      account.lastLogoutAt = stamp;
      account.updatedAt = stamp;
      await this.write(data);
    }
  }
  async ensureCustomerAllowed(customer) {
    const data = await this.read();
    assertCustomerNotBlocked(data, customer.name, customer.phone, customer.email);
  }
  async customerOrders(customer) {
    const data = await this.read();
    assertCustomerNotBlocked(data, customer.name, customer.phone, customer.email);
    const phone = normalizePhone(customer.phone);
    const email = normalizeEmail(customer.email);
    return data.orders.filter((order) => {
      const matchesPhone = phone && normalizePhone(order.phone) === phone;
      const matchesEmail = email && normalizeEmail(order.email) === email;
      return matchesPhone || matchesEmail;
    }).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  async getOrCreateChatThread(customer) {
    const data = await this.read();
    assertCustomerNotBlocked(data, customer.name, customer.phone, customer.email);
    const phone = normalizePhone(customer.phone);
    const email = normalizeEmail(customer.email);
    const existing = data.chatThreads.find((thread2) => {
      const matchesPhone = phone && normalizePhone(thread2.phone) === phone;
      const matchesEmail = email && normalizeEmail(thread2.email) === email;
      return matchesPhone || matchesEmail;
    });
    if (existing) return existing;
    const stamp = (/* @__PURE__ */ new Date()).toISOString();
    const thread = {
      id: nextId(data.chatThreads),
      customerName: customer.name || "Customer",
      phone,
      email,
      status: "Open",
      lastMessage: "",
      lastSender: "system",
      unreadForAdmin: 0,
      unreadForUser: 0,
      createdAt: stamp,
      updatedAt: stamp
    };
    data.chatThreads.unshift(thread);
    await this.write(data);
    return thread;
  }
  async listChatThreads() {
    const data = await this.read();
    return [...data.chatThreads].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }
  async getChatThread(threadId) {
    const data = await this.read();
    return data.chatThreads.find((thread) => thread.id === threadId);
  }
  async chatMessages(threadId) {
    const data = await this.read();
    return data.chatMessages.filter((message) => message.threadId === threadId).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }
  async addChatMessage(threadId, senderType, senderName, message) {
    const text = message.trim();
    if (!text) throw new Error("Message is required");
    const data = await this.read();
    const thread = data.chatThreads.find((row) => row.id === threadId);
    if (!thread) throw new Error("Chat thread not found");
    const stamp = (/* @__PURE__ */ new Date()).toISOString();
    const chatMessage = {
      id: nextId(data.chatMessages),
      threadId,
      senderType,
      senderName,
      message: text,
      createdAt: stamp
    };
    data.chatMessages.push(chatMessage);
    thread.lastMessage = text;
    thread.lastSender = senderType;
    thread.status = "Open";
    thread.updatedAt = stamp;
    if (senderType === "user") thread.unreadForAdmin += 1;
    if (senderType === "admin") thread.unreadForUser += 1;
    await this.write(data);
    return { thread, message: chatMessage };
  }
  async markChatRead(threadId, side) {
    const data = await this.read();
    const thread = data.chatThreads.find((row) => row.id === threadId);
    if (!thread) return void 0;
    if (side === "admin") thread.unreadForAdmin = 0;
    if (side === "user") thread.unreadForUser = 0;
    thread.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    await this.write(data);
    return thread;
  }
  async updateChatStatus(threadId, status) {
    const data = await this.read();
    const thread = data.chatThreads.find((row) => row.id === threadId);
    if (!thread) return void 0;
    thread.status = status;
    thread.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    await this.write(data);
    return thread;
  }
  async list(collection) {
    const data = await this.read();
    return data[collection];
  }
  async listActive(collection) {
    const rows = await this.list(collection);
    return rows.filter((row) => row.isActive === true || row.status === "published");
  }
  async getById(collection, id) {
    const rows = await this.list(collection);
    return rows.find((row) => String(row.id) === String(id));
  }
  async getBySlug(collection, slug) {
    const rows = await this.list(collection);
    return rows.find((row) => row.slug === slug);
  }
  async create(collection, payload) {
    const data = await this.read();
    const rows = data[collection];
    const id = nextId(rows);
    const sourceName = String(payload.title || payload.name || payload.code || `${collection}-${id}`);
    const row = withTimestamps(
      {
        ...payload,
        id,
        slug: payload.slug || (["services", "products", "blogs", "categories", "careerJobs"].includes(collection) ? slugify(sourceName) : void 0),
        isActive: payload.isActive ?? true,
        status: payload.status || (collection === "blogs" ? "draft" : void 0)
      },
      true
    );
    rows.unshift(row);
    await this.write(data);
    return row;
  }
  async update(collection, id, payload) {
    const data = await this.read();
    const rows = data[collection];
    const index = rows.findIndex((row) => String(row.id) === String(id));
    if (index === -1) return void 0;
    const sourceName = String(payload.title || payload.name || rows[index].title || rows[index].name || rows[index].code || "");
    const updated = withTimestamps(
      {
        ...rows[index],
        ...payload,
        slug: payload.slug || rows[index].slug || (sourceName ? slugify(sourceName) : void 0)
      },
      false
    );
    rows[index] = updated;
    await this.write(data);
    return updated;
  }
  async remove(collection, id) {
    const data = await this.read();
    const rows = data[collection];
    const nextRows = rows.filter((row) => String(row.id) !== String(id));
    if (nextRows.length === rows.length) return false;
    data[collection] = nextRows;
    await this.write(data);
    return true;
  }
  async findAdmin(email, password) {
    const users = await this.list("adminUsers");
    return users.find((user) => user.email.toLowerCase() === email.toLowerCase() && user.password === password && user.isActive);
  }
  async createEnquiry(payload) {
    const enquiry = await this.create("enquiries", {
      name: payload.name || "",
      phone: payload.phone || "",
      email: payload.email || "",
      serviceRequired: payload.serviceRequired || "",
      productRequired: payload.productRequired || "",
      address: payload.address || "",
      message: payload.message || "",
      adminNotes: "",
      status: "New"
    });
    await this.createLead({
      name: enquiry.name,
      phone: enquiry.phone,
      email: enquiry.email,
      requirementType: enquiry.serviceRequired ? "Service" : enquiry.productRequired ? "Product" : "General",
      productRequired: enquiry.productRequired,
      serviceRequired: enquiry.serviceRequired,
      address: enquiry.address,
      message: enquiry.message,
      source: "website"
    });
    return enquiry;
  }
  async createLead(payload) {
    const data = await this.read();
    const id = nextId(data.leads);
    const stamp = (/* @__PURE__ */ new Date()).toISOString();
    const lead = {
      id,
      leadNumber: `LEAD-${String(id).padStart(5, "0")}`,
      name: payload.name || "",
      phone: payload.phone || "",
      email: payload.email || "",
      companyName: payload.companyName || "",
      requirementType: payload.requirementType || "General",
      productRequired: payload.productRequired || "",
      serviceRequired: payload.serviceRequired || "",
      message: payload.message || "",
      address: payload.address || "",
      floorType: payload.floorType || "",
      approxAreaSqFt: payload.approxAreaSqFt || "",
      preferredDate: payload.preferredDate || "",
      preferredTime: payload.preferredTime || "",
      source: payload.source || "website",
      status: payload.status || "New",
      priority: payload.priority || "Medium",
      assignedTo: payload.assignedTo || "",
      followUpDate: payload.followUpDate || "",
      adminNotes: payload.adminNotes || "",
      attachments: payload.attachments || [],
      timeline: [{ date: stamp, note: "Lead created" }],
      createdAt: stamp,
      updatedAt: stamp
    };
    data.leads.unshift(lead);
    await this.write(data);
    return lead;
  }
  syncCustomerAccounts(data) {
    for (const order of data.orders) {
      upsertCustomerAccount(data, {
        customerName: order.customerName,
        phone: order.phone,
        email: order.email
      });
    }
  }
  buildCustomers(data) {
    this.syncCustomerAccounts(data);
    const customerMap = /* @__PURE__ */ new Map();
    for (const account of data.customers) {
      customerMap.set(account.customerKey, {
        id: account.id,
        customerKey: account.customerKey,
        customerName: account.customerName,
        phone: account.phone,
        email: account.email,
        isLoggedIn: account.isLoggedIn,
        isBlocked: account.isBlocked,
        blockReason: account.blockReason,
        adminNotes: account.adminNotes,
        lastLoginAt: account.lastLoginAt,
        lastLogoutAt: account.lastLogoutAt,
        orderCount: 0,
        totalSpend: 0,
        averageOrderValue: 0,
        firstOrderDate: "",
        lastOrderDate: "",
        lastOrderNumber: "",
        lastOrderStatus: "",
        lastOrderTotal: 0,
        city: "",
        state: "",
        orders: []
      });
    }
    for (const order of data.orders) {
      const account = findCustomerAccount(data, order.customerName, order.phone, order.email) || upsertCustomerAccount(data, {
        customerName: order.customerName,
        phone: order.phone,
        email: order.email
      });
      const key = account.customerKey;
      const current = customerMap.get(key) || {
        id: account.id,
        customerKey: key,
        customerName: account.customerName,
        phone: account.phone,
        email: account.email,
        isLoggedIn: account.isLoggedIn,
        isBlocked: account.isBlocked,
        blockReason: account.blockReason,
        adminNotes: account.adminNotes,
        lastLoginAt: account.lastLoginAt,
        lastLogoutAt: account.lastLogoutAt,
        orderCount: 0,
        totalSpend: 0,
        averageOrderValue: 0,
        firstOrderDate: "",
        lastOrderDate: "",
        lastOrderNumber: "",
        lastOrderStatus: "",
        lastOrderTotal: 0,
        city: "",
        state: "",
        orders: []
      };
      current.customerName = account.customerName || order.customerName;
      current.phone = account.phone || order.phone;
      current.email = account.email || order.email;
      current.orderCount += 1;
      current.totalSpend = round(current.totalSpend + order.totalAmount);
      current.firstOrderDate = !current.firstOrderDate || order.createdAt < current.firstOrderDate ? order.createdAt : current.firstOrderDate;
      current.orders.push(order);
      if (!current.lastOrderDate || order.createdAt > current.lastOrderDate) {
        current.lastOrderDate = order.createdAt;
        current.lastOrderNumber = order.orderNumber;
        current.lastOrderStatus = order.orderStatus;
        current.lastOrderTotal = order.totalAmount;
        current.city = order.city;
        current.state = order.state;
      }
      customerMap.set(key, current);
    }
    return Array.from(customerMap.values()).map((customer) => ({
      ...customer,
      totalSpend: round(customer.totalSpend),
      averageOrderValue: customer.orderCount ? round(customer.totalSpend / customer.orderCount) : 0,
      orders: customer.orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    })).sort((a, b) => {
      const aDate = a.lastOrderDate || a.lastLoginAt || a.lastLogoutAt || "";
      const bDate = b.lastOrderDate || b.lastLoginAt || b.lastLogoutAt || "";
      return bDate.localeCompare(aDate);
    });
  }
  async listCustomers() {
    const data = await this.read();
    const customers = this.buildCustomers(data);
    await this.write(data);
    return customers;
  }
  async updateCustomerAccess(id, payload) {
    const data = await this.read();
    this.syncCustomerAccounts(data);
    const account = data.customers.find((customer) => String(customer.id) === String(id));
    if (!account) return void 0;
    const stamp = (/* @__PURE__ */ new Date()).toISOString();
    if (typeof payload.isBlocked === "boolean") {
      account.isBlocked = payload.isBlocked;
      if (payload.isBlocked) account.isLoggedIn = false;
      account.blockReason = payload.isBlocked ? String(payload.blockReason || account.blockReason || "Blocked by admin") : "";
    }
    if (payload.adminNotes !== void 0) account.adminNotes = String(payload.adminNotes || "");
    account.updatedAt = stamp;
    await this.write(data);
    return this.buildCustomers(data).find((customer) => String(customer.id) === String(id));
  }
  async createProductReview(payload) {
    const data = await this.read();
    const orderNumber = String(payload.orderNumber || "").trim().toLowerCase();
    const phoneDigits = String(payload.phone || "").replace(/\D/g, "");
    const email = String(payload.email || "").trim().toLowerCase();
    const order = data.orders.find((row) => {
      const matchesOrder = row.orderNumber.toLowerCase() === orderNumber;
      const matchesPhone = phoneDigits && row.phone.replace(/\D/g, "") === phoneDigits;
      const matchesEmail = email && row.email.toLowerCase() === email;
      return matchesOrder && (matchesPhone || matchesEmail);
    });
    if (!order) throw new Error("Order not found for this customer.");
    if (order.orderStatus !== "Delivered") throw new Error("Reviews can be submitted after the order is delivered.");
    const productId = Number(payload.productId || 0);
    const items = Array.isArray(order.items) ? order.items : [];
    const item = items.find((row) => row.productId === productId);
    if (!item) throw new Error("This product is not part of the selected order.");
    const alreadyReviewed = data.reviews.some((review2) => review2.orderId === order.id && review2.productId === productId);
    if (alreadyReviewed) throw new Error("Review already submitted for this product and order.");
    const rating = Math.min(5, Math.max(1, Number(payload.rating || 5)));
    const stamp = (/* @__PURE__ */ new Date()).toISOString();
    const review = {
      id: nextId(data.reviews),
      orderId: order.id,
      orderNumber: order.orderNumber,
      productId,
      productName: item.productName,
      customerName: order.customerName,
      phone: order.phone,
      email: order.email,
      rating,
      review: String(payload.review || "").trim(),
      status: "Pending",
      adminNotes: "",
      createdAt: stamp,
      updatedAt: stamp
    };
    data.reviews.unshift(review);
    await this.write(data);
    return review;
  }
  calculateSummary(data, input) {
    const subtotal = input.items.reduce((sum, item) => {
      const product = data.products.find((row) => String(row.id) === String(item.productId));
      const variant = item.variantId ? product?.variants?.find((v) => String(v.id) === String(item.variantId)) : void 0;
      const price = variant?.priceOverride ?? product?.discountPrice ?? 0;
      return sum + price * item.quantity;
    }, 0);
    const gstAmount = input.items.reduce((sum, item) => {
      const product = data.products.find((row) => String(row.id) === String(item.productId));
      const variant = item.variantId ? product?.variants?.find((v) => String(v.id) === String(item.variantId)) : void 0;
      const price = variant?.priceOverride ?? product?.discountPrice ?? 0;
      return product ? sum + price * item.quantity * (product.gstPercentage / 100) : sum;
    }, 0);
    const deliverySettings = data.settings.taxDelivery;
    const deliverySlabStart = Math.max(0, Number(deliverySettings.minimumOrderAmount || 500));
    let deliveryCharge = deliverySettings.deliveryCharge;
    if (deliverySettings.freeDeliveryAbove > 0 && subtotal >= deliverySettings.freeDeliveryAbove) {
      deliveryCharge = 0;
    } else if (subtotal < deliverySlabStart) {
      deliveryCharge = deliverySettings.deliveryChargeBelow500;
    } else {
      deliveryCharge = deliverySettings.deliveryChargeAbove500 || deliverySettings.deliveryCharge;
    }
    const coupon = input.couponCode ? data.coupons.find((row) => row.code.toLowerCase() === input.couponCode?.toLowerCase() && row.isActive) : void 0;
    let couponDiscount = 0;
    if (coupon && subtotal >= coupon.minimumOrder) {
      couponDiscount = coupon.discountType === "flat" ? coupon.discountValue : subtotal * (coupon.discountValue / 100);
      couponDiscount = Math.min(couponDiscount, coupon.maximumDiscount || couponDiscount);
    }
    const totalAmount = Math.max(0, subtotal + gstAmount + deliveryCharge - couponDiscount);
    const canCheckout = input.items.length > 0;
    return {
      subtotal: round(subtotal),
      gstAmount: round(gstAmount),
      deliveryCharge: round(deliveryCharge),
      couponDiscount: round(couponDiscount),
      totalAmount: round(totalAmount),
      minimumOrderAmount: data.settings.taxDelivery.minimumOrderAmount,
      freeDeliveryAbove: data.settings.taxDelivery.freeDeliveryAbove,
      canCheckout,
      message: canCheckout ? "Ready for checkout" : "Please add products to continue."
    };
  }
  async checkoutSummary(input) {
    return this.calculateSummary(await this.read(), input);
  }
  async createOrder(input) {
    const data = await this.read();
    if (!input.items.length) throw new Error("Cart is empty");
    if (input.paymentMethod !== "COD") throw new Error("Only COD payment is available right now");
    assertCustomerNotBlocked(data, input.customerName, input.phone, input.email);
    for (const item of input.items) {
      const product = data.products.find((row) => String(row.id) === String(item.productId));
      if (!product) throw new Error("Product not found");
      if (!product.isActive) throw new Error(`${product.name} is inactive`);
      if (item.quantity < product.minimumOrderQuantity) throw new Error(`Minimum quantity for ${product.name} is ${product.minimumOrderQuantity}`);
      let availableStock = product.stock;
      if (item.variantId) {
        const variant = product.variants?.find((v) => String(v.id) === String(item.variantId));
        if (!variant) throw new Error(`Variant not found for product ${product.name}`);
        if (!variant.isEnabled) throw new Error(`Variant for ${product.name} is disabled`);
        availableStock = variant.stockQuantity;
      } else if (product.variants?.length) {
        throw new Error(`Please select a size for ${product.name}`);
      }
      if (item.quantity > availableStock) throw new Error(`${product.name} has only ${availableStock} units available`);
    }
    const summary = this.calculateSummary(data, input);
    if (!summary.canCheckout) throw new Error(summary.message);
    const id = nextId(data.orders);
    const stamp = (/* @__PURE__ */ new Date()).toISOString();
    const orderItems = input.items.map((item, index) => {
      const product = data.products.find((row) => String(row.id) === String(item.productId));
      const variant = item.variantId ? product.variants?.find((v) => String(v.id) === String(item.variantId)) : void 0;
      const unitPrice = variant?.priceOverride ?? product.mainPrice;
      const discountPrice = variant?.priceOverride ?? product.discountPrice;
      const itemSubtotal = discountPrice * item.quantity;
      const gstAmount = round(itemSubtotal * (product.gstPercentage / 100));
      const productImage = variant?.imageUrls?.[0] || product.coverImage || product.images?.[0]?.url || "";
      return {
        id: index + 1,
        orderId: id,
        productId: product.id,
        variantId: variant?.id,
        variantSizeLabel: variant?.sizeLabel,
        productName: product.name + (variant ? ` - ${variant.sizeLabel}` : ""),
        productImage,
        sku: variant?.sku || product.sku,
        quantity: item.quantity,
        unitPrice,
        discountPrice,
        gstPercentage: product.gstPercentage,
        gstAmount,
        deliveryCharge: 0,
        totalPrice: round(itemSubtotal + gstAmount)
      };
    });
    const stockDeductionLog = input.items.map((item) => {
      const product = data.products.find((row) => String(row.id) === String(item.productId));
      let variantSku = product.sku;
      if (item.variantId) {
        const variant = product.variants?.find((v) => String(v.id) === String(item.variantId));
        if (variant) {
          variant.stockQuantity -= item.quantity;
          variantSku = variant.sku || product.sku;
        }
      } else {
        product.stock -= item.quantity;
      }
      return { productId: product.id, sku: variantSku, quantity: item.quantity, date: stamp };
    });
    const order = {
      id,
      orderNumber: `ORD-${(/* @__PURE__ */ new Date()).getFullYear()}-${String(id).padStart(5, "0")}`,
      customerName: input.customerName,
      phone: input.phone,
      email: input.email,
      address: input.address,
      city: input.city,
      state: input.state,
      pincode: input.pincode,
      items: orderItems,
      subtotal: summary.subtotal,
      gstAmount: summary.gstAmount,
      deliveryCharge: summary.deliveryCharge,
      couponCode: input.couponCode || "",
      couponDiscount: summary.couponDiscount,
      totalAmount: summary.totalAmount,
      paymentMethod: input.paymentMethod,
      paymentStatus: input.paymentMethod === "COD" ? "COD" : "Manual verification pending",
      orderStatus: "Pending",
      orderNotes: input.orderNotes || "",
      adminNotes: "",
      invoiceNumber: `INV-${(/* @__PURE__ */ new Date()).getFullYear()}-${String(id).padStart(5, "0")}`,
      stockDeductionLog,
      createdAt: stamp,
      updatedAt: stamp
    };
    data.orders.unshift(order);
    upsertCustomerAccount(data, {
      customerName: order.customerName,
      phone: order.phone,
      email: order.email
    });
    await this.write(data);
    return order;
  }
  async updateSettings(settings) {
    const data = await this.read();
    data.settings = {
      ...data.settings,
      ...settings,
      contact: { ...data.settings.contact, ...settings.contact || {} },
      payment: { ...data.settings.payment, ...settings.payment || {} },
      taxDelivery: { ...data.settings.taxDelivery, ...settings.taxDelivery || {} },
      seo: { ...data.settings.seo, ...settings.seo || {} }
    };
    await this.write(data);
    return data.settings;
  }
  async updateContactWidgets(widgets) {
    const data = await this.read();
    if (!data.contactWidgets) {
      data.contactWidgets = {
        id: 1,
        whatsappNumber: "",
        whatsappDefaultMessage: "",
        whatsappEnabled: false,
        supportEmail: "",
        emailDefaultSubject: "",
        emailEnabled: false
      };
    }
    data.contactWidgets = {
      ...data.contactWidgets,
      ...widgets
    };
    await this.write(data);
    return data.contactWidgets;
  }
  async dashboardStats() {
    const data = await this.read();
    const today2 = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    const month = (/* @__PURE__ */ new Date()).toISOString().slice(0, 7);
    const latestEnquiries = [...data.enquiries].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6);
    const latestLeads = [...data.leads].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6);
    const latestOrders = [...data.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 10);
    const latestReviews = [...data.reviews].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 10);
    const latestServiceBookings = data.leads.filter((row) => row.requirementType === "Service").sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 10);
    const latestProductEnquiries = data.leads.filter((row) => row.requirementType === "Product").sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 10);
    const recentCustomers = this.buildCustomers(data).slice(0, 10);
    return {
      totalServices: data.services.length,
      totalProducts: data.products.length,
      totalOrders: data.orders.length,
      newOrders: data.orders.filter((row) => row.orderStatus === "Confirmed" || row.orderStatus === "Pending").length,
      pendingOrders: data.orders.filter((row) => ["Pending", "Confirmed"].includes(row.orderStatus)).length,
      processingOrders: data.orders.filter((row) => row.orderStatus === "Processing").length,
      upcomingDeliveryOrders: data.orders.filter((row) => ["Upcoming Delivery", "Shipped"].includes(row.orderStatus)).length,
      deliveredOrders: data.orders.filter((row) => row.orderStatus === "Delivered").length,
      cancelledOrders: data.orders.filter((row) => row.orderStatus === "Cancelled").length,
      totalLeads: data.leads.length,
      totalProductEnquiries: data.leads.filter((row) => row.requirementType === "Product").length,
      totalServiceBookings: data.leads.filter((row) => row.requirementType === "Service").length,
      newLeads: data.leads.filter((row) => row.status === "New").length,
      pendingFollowUps: data.leads.filter((row) => row.status === "Follow-up").length,
      totalReviews: data.reviews.length,
      pendingReviews: data.reviews.filter((row) => row.status === "Pending").length,
      revenueToday: round(data.orders.filter((row) => row.createdAt.startsWith(today2)).reduce((sum, row) => sum + row.totalAmount, 0)),
      monthlyRevenue: round(data.orders.filter((row) => row.createdAt.startsWith(month)).reduce((sum, row) => sum + row.totalAmount, 0)),
      lowStockProducts: data.products.filter((row) => row.stock > 0 && row.stock <= row.lowStockAlert).length,
      outOfStockProducts: data.products.filter((row) => row.stock <= 0).length,
      publishedBlogs: data.blogs.filter((row) => row.status === "published").length,
      latestEnquiries,
      latestLeads,
      latestOrders,
      latestReviews,
      latestServiceBookings,
      latestProductEnquiries,
      recentCustomers,
      productStockOverview: data.products.map((product) => ({
        id: product.id,
        name: product.name,
        sku: product.sku,
        stock: product.stock,
        unit: product.unit,
        lowStockAlert: product.lowStockAlert
      }))
    };
  }
};
var prepasoleStore = new PrepasoleStore();

// server/generatedSeoBlogs.ts
var GENERATED_SEO_BLOG_COUNT = 5200;
var serviceSeeds2 = [
  { name: "Best leather shoes", category: "Leather Shoes", focusKeyword: "leather shoes in mumbai", surface: "full grain leather", route: "/products" },
  { name: "Best formal shoes", category: "Formal Shoes", focusKeyword: "formal shoes in mumbai", surface: "oxford dress shoes", route: "/products" },
  { name: "Handcrafted oxford dress shoes", category: "Formal Shoes", focusKeyword: "oxford formal shoes mumbai", surface: "hand-burnished oxfords", route: "/products" },
  { name: "Custom leather boots", category: "Boots", focusKeyword: "custom leather boots mumbai", surface: "genuine suede boots", route: "/products" },
  { name: "Best casual sneakers", category: "Casual Sneakers", focusKeyword: "casual sneakers mumbai", surface: "leather sneakers", route: "/products" },
  { name: "Custom branded shoes", category: "Custom Footwear", focusKeyword: "custom shoe branding mumbai", surface: "bespoke footwear", route: "/products" },
  { name: "Bulk shoe ordering & manufacturing", category: "Bulk & B2B Footwear", focusKeyword: "bulk shoe manufacturer mumbai", surface: "bulk footwear supply", route: "/bulk-services" },
  { name: "Bulk shoe soles supply", category: "Bulk & B2B Footwear", focusKeyword: "bulk shoe soles supplier mumbai", surface: "rubber & PU shoe soles", route: "/bulk-services" },
  { name: "Bulk shoe lasts manufacturer", category: "Bulk & B2B Footwear", focusKeyword: "bulk shoe lasts manufacturer", surface: "shoe lasts & molds", route: "/bulk-services" },
  { name: "B2B footwear supplier", category: "Bulk & B2B Footwear", focusKeyword: "b2b footwear supplier mumbai", surface: "wholesale footwear", route: "/bulk-services" },
  { name: "Peshawari sandals & loafers", category: "Ethnic & Casual", focusKeyword: "peshawari sandals loafers mumbai", surface: "handmade leather loafers", route: "/products" },
  { name: "Handmade leather loafers", category: "Leather Shoes", focusKeyword: "handmade leather loafers mumbai", surface: "soft leather loafers", route: "/products" },
  { name: "Safety & athletic shoes bulk", category: "Bulk & B2B Footwear", focusKeyword: "bulk safety shoes mumbai", surface: "safety footwear", route: "/bulk-services" },
  { name: "Corporate gift shoes bulk", category: "Bulk & B2B Footwear", focusKeyword: "corporate shoes bulk order", surface: "corporate uniform shoes", route: "/bulk-services" }
];
var locations = [
  "Vile Parle",
  "Palghar",
  "Bandra",
  "Andheri",
  "Juhu",
  "Dadar",
  "Lower Parel",
  "Worli",
  "Prabhadevi",
  "Mahalaxmi",
  "Colaba",
  "South Mumbai",
  "Central Mumbai",
  "Western Suburbs",
  "Western Harbor",
  "Powai",
  "Goregaon",
  "Malad",
  "Kandivali",
  "Borivali",
  "Santacruz",
  "Khar",
  "Kurla",
  "Chembur",
  "Ghatkopar",
  "Mulund",
  "Thane",
  "Navi Mumbai",
  "Panvel",
  "Mira Road",
  "Kalyan",
  "Vasai-Virar"
];
var intents = [
  "quality buying guide",
  "custom fitting and size guide",
  "bulk ordering checklist",
  "pricing and wholesale charges",
  "manufacturer selection guide",
  "leather care and maintenance tips",
  "corporate uniform procurement",
  "best local stores and delivery",
  "b2b custom branding guide",
  "handcrafted construction details"
];
var propertyTypes = ["individual buyer", "retail boutique", "corporate office", "wholesale distributor", "fashion brand", "hotel uniform team", "shoe repair center", "export client"];
var floorTypes = ["Full grain leather", "Genuine suede", "Hand-burnished calfskin", "Goodyear welted soles", "TPR outsoles", "Breathable memory foam"];
var titleOpeners = [
  "Best Guide to",
  "Complete Buying Guide for",
  "Wholesale & Custom Guide for",
  "Top Rated",
  "How to Order",
  "Mumbai Footwear Guide:",
  "Premium Handcrafted",
  "Essential Guide to"
];
var shoeImagePool = [
  "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1614252369475-531eda835eb1?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1560343776-97e7d202ff0e?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1520639888713-7851133b1ed0?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1582845844300-68601860048a?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1515347619252-60a4bf4fff4f?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1562183241-b937e95585b6?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1579338559194-a162d19bf842?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1460353581641-37baffab0fa2?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=1000&q=80"
];
function limitText(value, limit) {
  return value.length <= limit ? value : `${value.slice(0, limit - 1).trim()}`;
}
function titleCase(value) {
  return value.replace(/\b\w/g, (char) => char.toUpperCase());
}
function generatedImageUrl(slug, index) {
  return shoeImagePool[index % shoeImagePool.length];
}
function metaTitle(context) {
  const base = `${titleCase(context.service.name)} in ${context.location}`;
  return limitText(`${base} | Prepasole Mumbai`, 59);
}
function metaDescription(context) {
  return limitText(`Expert guide to ${context.service.name} in ${context.location}, Mumbai. Discover handcrafted leather quality, custom branding options, size guide and bulk ordering specs.`, 154);
}
function titleFor(service, location, intent, propertyType, floorType, index) {
  const opener = titleOpeners[index % titleOpeners.length];
  const serviceTitle = titleCase(service.name);
  const locationText = locationLabel(location);
  if (location === "Vile Parle") return `${opener} ${serviceTitle} in Vile Parle - Premium Fitting & Customization`;
  if (location === "Palghar") return `${opener} ${serviceTitle} in Palghar - B2B Manufacturing & Local Delivery`;
  if (location === "Western Suburbs" || location === "Western Harbor") return `${serviceTitle} in Western Mumbai & Suburbs - Craftsmanship & Specs`;
  if (location === "Central Mumbai") return `${serviceTitle} in Central Mumbai - Bulk Supply & Custom Branding`;
  return `${opener} ${serviceTitle} in ${locationText} - ${titleCase(intent)} for ${titleCase(propertyType)}`;
}
function locationLabel(location) {
  if (location.includes("Mumbai") || location === "Thane" || location === "Mira Road" || location === "Palghar" || location === "Kalyan") return location;
  return `${location} Mumbai`;
}
function buildGeneratedContexts() {
  const rows = [];
  const seen = /* @__PURE__ */ new Set();
  let id = 1e5;
  for (const service of serviceSeeds2) {
    for (const location of locations) {
      for (const intent of intents) {
        const propertyType = propertyTypes[(rows.length + location.length) % propertyTypes.length];
        const floorType = floorTypes[(rows.length + service.name.length) % floorTypes.length];
        const title = titleFor(service, location, intent, propertyType, floorType, rows.length);
        const slug = slugify(title);
        if (seen.has(slug)) continue;
        seen.add(slug);
        const locationText = locationLabel(location);
        const context = {
          id: id++,
          title,
          slug,
          category: service.category,
          shortDescription: `An in-depth Mumbai guide for ${service.name} in ${locationText}, covering genuine ${floorType} quality, custom fitting, B2B bulk supply, and ordering options.`,
          focusKeyword: service.focusKeyword,
          service,
          location,
          intent,
          propertyType,
          floorType,
          imagePrompt: `High-resolution photograph of luxury ${service.name} in ${locationText}, featuring premium ${floorType} finish, elegant stitching, bright lighting, and handcrafted shoe details.`,
          imageTitle: `${titleCase(service.name)} in ${locationText}`,
          imageCaption: `${titleCase(service.name)} craftsmanship and buying guide for ${locationText}.`,
          imageAlt: `Handcrafted ${service.name} in ${locationText}`,
          seoTitle: "",
          seoDescription: "",
          seoKeywords: [
            service.focusKeyword,
            `${service.name} ${location}`,
            `${service.name} Mumbai`,
            `${floorType} shoes`,
            `bulk footwear ${location}`
          ].join(", ")
        };
        context.seoTitle = metaTitle(context);
        context.seoDescription = metaDescription(context);
        rows.push(context);
        if (rows.length >= GENERATED_SEO_BLOG_COUNT) return rows;
      }
    }
  }
  return rows;
}
var generatedContexts = buildGeneratedContexts();
var generatedBySlug = new Map(generatedContexts.map((context) => [context.slug, context]));
function allGeneratedSeoBlogSummaries() {
  return generatedContexts.map((context, idx) => blogFromContext(context, false, idx));
}
function generatedSeoCategories() {
  return Array.from(new Set(generatedContexts.map((context) => context.category))).sort((a, b) => a.localeCompare(b));
}
function searchableText(context) {
  return [
    context.title,
    context.slug,
    context.category,
    context.shortDescription,
    context.focusKeyword,
    context.service.name,
    context.location,
    context.intent,
    context.propertyType,
    context.floorType,
    context.seoKeywords
  ].join(" ").toLowerCase();
}
function searchGeneratedSeoBlogs(options = {}) {
  const query = String(options.q || "").trim().toLowerCase();
  const category = String(options.category || "All").trim();
  const limit = Math.min(Math.max(Number(options.limit || 60) || 60, 1), GENERATED_SEO_BLOG_COUNT);
  const offset = Math.max(Number(options.offset || 0) || 0, 0);
  const rows = generatedContexts.filter((context) => {
    const categoryMatches = category === "All" || !category || context.category === category;
    const queryMatches = !query || searchableText(context).includes(query);
    return categoryMatches && queryMatches;
  });
  return {
    total: rows.length,
    offset,
    limit,
    categories: generatedSeoCategories(),
    blogs: rows.slice(offset, offset + limit).map((context, idx) => blogFromContext(context, false, offset + idx))
  };
}
function getGeneratedSeoBlog(slug) {
  const context = generatedBySlug.get(slug);
  if (!context) return null;
  const index = generatedContexts.findIndex((c) => c.slug === slug);
  return blogFromContext(context, true, index >= 0 ? index : 0);
}
function generatedBlogImageSvg(slug) {
  const context = generatedBySlug.get(slug);
  const title = context ? context.title : "Prepasole Shoe Care & Footwear Guide";
  const category = context ? context.category : "Prepasole Footwear";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <rect width="1200" height="630" fill="#092b5c"/>
    <rect x="40" y="40" width="1120" height="550" rx="30" fill="#0d3e83" stroke="#f4d883" stroke-width="4"/>
    <text x="600" y="240" fill="#f4d883" font-family="Cinzel, Georgia, serif" font-size="36" font-weight="bold" text-anchor="middle">${category.toUpperCase()}</text>
    <text x="600" y="320" fill="#ffffff" font-family="Cinzel, Georgia, serif" font-size="44" font-weight="bold" text-anchor="middle">${title.slice(0, 45)}</text>
    <text x="600" y="420" fill="#cbd5e1" font-family="sans-serif" font-size="24" text-anchor="middle">PREPASOLE LUXURY FOOTWEAR &amp; CRAFTSMANSHIP</text>
  </svg>`;
}
function faqItems(context) {
  return [
    {
      question: `Are ${context.service.name} available for delivery in ${context.location}?`,
      answer: `Yes! Prepasole delivers across ${context.location} and all Mumbai regions with dispatch within 48 hours and doorstep delivery.`
    },
    {
      question: `Can I order bulk shoes or custom branding in ${context.location}?`,
      answer: `Absolutely. Prepasole & NKB Enterprises manufacture bulk formal shoes, safety footwear, bulk shoe soles, and custom logo embossing for orders starting at MOQ 300-500 pairs.`
    },
    {
      question: `What sizes are offered for ${context.service.name}?`,
      answer: `We manufacture sizes UK 5 to UK 12 with true-to-size European and Indian fitting standards. Detailed size guides are available on every product page.`
    }
  ];
}
function generatedBlogContent(context) {
  const locationText = locationLabel(context.location);
  const isBulk = context.category.includes("Bulk") || context.service.name.includes("Bulk") || context.service.name.includes("B2B");
  const localSituations = [
    `Shoe lovers in ${locationText} looking for ${context.service.name} demand genuine full-grain leather, hand-burnished finishes, and inner memory foam cushioning built for humid Mumbai weather.`,
    `For businesses in ${locationText}, ordering ${context.service.name} in bulk requires exact size-run splits, durable soles, and custom logo embossing on insoles and packaging.`,
    `Whether navigating busy commutes in ${locationText} or attending formal events in South Mumbai, having high-grade handcrafted footwear makes every step comfortable.`,
    `Retail boutiques and corporate procurement teams in ${locationText} trust Prepasole for direct factory wholesale rates, swift dispatch, and certified leather quality.`
  ];
  const localSituation = localSituations[context.id % localSituations.length];
  const process2 = isBulk ? [
    "Select your footwear model, material spec (full-grain leather, suede, synthetic), and colorway.",
    "Specify your size run distribution (UK 5 to 12) and minimum order quantity (MOQ 300 - 1,000 pairs).",
    "Approve CAD mockups for custom logo embossing on insoles, shoe boxes, and hangtags.",
    "Receive pre-production physical samples for quality verification and sole flexibility testing.",
    "Full batch mass manufacturing with 12+ quality audit checkpoints.",
    "Export-grade packaging and direct doorstep or port logistics to your location."
  ] : [
    "Browse our curated collection of men's & women's handcrafted footwear.",
    "Check our true-to-size guide to pick your perfect fit (UK 5 - UK 12).",
    "Choose custom options such as patina finish, monogramming, or sole type.",
    "Enjoy fast dispatch within 48 hours and 7-day hassle-free returns.",
    "Receive your shoes in premium moisture-protected dust bags and custom shoe box."
  ];
  const faqs = faqItems(context).map((faq) => `### ${faq.question}
${faq.answer}`).join("\n\n");
  return `## Quick Guide for ${locationText} Readers
${context.shortDescription} Whether you are buying an individual pair of handcrafted shoes or placing a B2B bulk order for wholesale distribution, Prepasole delivers master manufacturing standards across ${locationText} and the entire Mumbai region.

${localSituation}

## Why Choose Prepasole Footwear in ${locationText}?
- **Genuine Premium Materials**: Crafted from tannery-direct full-grain leather, top-grade suede, and durable rubber/PU outsoles.
- **Master Craftsmanship**: Hand-stitched welted soles, hand-burnished patina finish, and breathable inner linings.
- **Custom Branding & B2B Wholesale**: Custom logo embossing, bespoke shoe lasts, bulk soles supply, and flexible MOQ runs for corporate uniforms and retail brands.
- **Fast Mumbai Delivery**: Dispatched within 48 hours with door-step delivery in ${locationText}, Bandra, Vile Parle, Palghar, Dadar, and Western Suburbs.

## Handcrafted Process & Specifications
${process2.map((step, index) => `${index + 1}. ${step}`).join("\n")}

## Sizing & Fitting Guide
All Prepasole shoes follow true-to-size UK/Indian sizing standards:
- **UK 5 - UK 7**: Compact & slim fitting for casual & formal dress shoes.
- **UK 8 - UK 10**: Standard comfort fit with high arch support and memory foam insoles.
- **UK 11 - UK 12**: Extended sizing with reinforced heel counters and wide outsole options.

## Ordering & Enquiry
For individual shoe purchases, explore our online store at [Prepasole Products](/products). For bulk orders, custom branding, or B2B supply of shoe soles and shoe lasts, submit a quotation request at [Prepasole Bulk Services](/bulk-services) or contact us directly on WhatsApp.

## Frequently Asked Questions
${faqs}`;
}
function timestampsFor(index) {
  const date = new Date(Date.UTC(2026, 5, 26));
  date.setUTCDate(date.getUTCDate() + index % 30);
  return date.toISOString();
}
function blogFromContext(context, withContent, index = 0) {
  const stamp = timestampsFor(context.id);
  const content = withContent ? generatedBlogContent(context) : "";
  return {
    id: context.id,
    title: context.title,
    slug: context.slug,
    category: context.category,
    shortDescription: context.shortDescription,
    content,
    featuredImage: generatedImageUrl(context.slug, index),
    imageAlt: context.imageAlt,
    tags: [context.service.name, context.location, context.propertyType].map(titleCase),
    author: "Prepasole Master Footwear Team",
    status: "published",
    publishedAt: stamp,
    seoTitle: context.seoTitle,
    seoDescription: context.seoDescription,
    seoKeywords: context.seoKeywords,
    canonicalUrl: `/blogs/${context.slug}`,
    focusKeyword: context.focusKeyword,
    openGraphTitle: context.title,
    openGraphDescription: context.shortDescription,
    openGraphImage: generatedImageUrl(context.slug, index),
    createdAt: stamp,
    updatedAt: stamp
  };
}

// server/seoSitemap.ts
function xmlEscape(value = "") {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
function today() {
  return (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
}
function cleanBaseUrl(value = "") {
  return (value || "http://localhost:5001").replace(/\/+$/, "");
}
function publicUrl(baseUrl, value = "") {
  if (/^https?:\/\//i.test(value)) return value;
  const path6 = value.startsWith("/") ? value : `/${value}`;
  return `${cleanBaseUrl(baseUrl)}${path6}`;
}
function publicPath(value = "") {
  if (!value || value === "/") return "/";
  return value.startsWith("/") ? value : `/${value}`;
}
function compactImages(baseUrl, images) {
  const seen = /* @__PURE__ */ new Set();
  return images.filter((image2) => Boolean(image2?.url)).map((image2) => ({ ...image2, url: publicUrl(baseUrl, image2.url) })).filter((image2) => {
    if (seen.has(image2.url)) return false;
    seen.add(image2.url);
    return true;
  });
}
function publicBaseUrlFromRequest(req) {
  if (process.env.PUBLIC_SITE_URL) return cleanBaseUrl(process.env.PUBLIC_SITE_URL);
  const protocol = String(req.headers["x-forwarded-proto"] || req.protocol || "http").split(",")[0];
  const host = req.get("host") || `localhost:${process.env.PORT || 5001}`;
  return cleanBaseUrl(`${protocol}://${host}`);
}
function buildRobotsTxt(data, baseUrl) {
  const configured = data.settings?.seo?.robotsTxt || "";
  const defaultRules = [
    "User-agent: *",
    "Allow: /",
    "",
    "Disallow: /admin",
    "Disallow: /dashboard",
    "Disallow: /login",
    "Disallow: /checkout",
    "Disallow: /cart",
    "Disallow: /account",
    "Disallow: /my-account"
  ].join("\n");
  let rules = configured.trim() ? configured.trim().replace(/^Sitemap:.*$/gim, "").trim() : defaultRules;
  if (!/^Disallow:\s*\/account\s*$/gim.test(rules)) rules = `${rules}
Disallow: /account`;
  return `${rules}

Sitemap: ${publicUrl(baseUrl, "/sitemap.xml")}
`;
}
function buildSitemapEntries(data, baseUrl) {
  const activeServices = data.services.filter((row) => row.isActive);
  const activeProducts = data.products.filter((row) => row.isActive);
  const publishedBlogs = data.blogs.filter((row) => row.status === "published");
  const generatedBlogs = allGeneratedSeoBlogSummaries();
  const gallery = data.gallery.filter((row) => row.isActive);
  const videos = data.videos.filter((row) => row.isActive);
  const careerJobs = (data.careerJobs || []).filter((row) => row.isActive && row.status === "Open");
  const banners = data.banners.filter((row) => row.isActive).sort((a, b) => a.displayOrder - b.displayOrder);
  const entries = [
    {
      path: "/",
      title: "Prepasole Home",
      changefreq: "weekly",
      priority: "1.0",
      images: compactImages(baseUrl, banners.map((banner) => ({ url: banner.imageUrl, title: banner.title, caption: banner.subtitle })))
    },
    { path: "/about-us", title: "About Prepasole", changefreq: "monthly", priority: "0.8" },
    { path: "/services", title: "Services", changefreq: "weekly", priority: "0.9", images: compactImages(baseUrl, activeServices.map((service) => ({ url: service.coverImage, title: service.title, caption: service.shortDescription }))) },
    { path: "/products", title: "Products", changefreq: "weekly", priority: "0.9", images: compactImages(baseUrl, activeProducts.map((product) => ({ url: product.coverImage, title: product.name, caption: product.shortDescription }))) },
    { path: "/blogs", title: "Blogs", changefreq: "weekly", priority: "0.8", images: compactImages(baseUrl, publishedBlogs.map((blog) => ({ url: blog.featuredImage, title: blog.title, caption: blog.shortDescription }))) },
    { path: "/blog", title: "Blog", changefreq: "weekly", priority: "0.8" },
    { path: "/career", title: "Careers", changefreq: "weekly", priority: "0.7" },
    { path: "/gallery", title: "Gallery", changefreq: "monthly", priority: "0.7", images: compactImages(baseUrl, gallery.map((item) => ({ url: item.imageUrl, title: item.title, caption: item.caption }))) },
    { path: "/videos", title: "Videos", changefreq: "weekly", priority: "0.7", images: compactImages(baseUrl, videos.map((video) => ({ url: video.thumbnailUrl, title: video.title, caption: video.description }))) },
    { path: "/faq", title: "FAQ", changefreq: "monthly", priority: "0.6" },
    { path: "/contact", title: "Contact", changefreq: "monthly", priority: "0.8" },
    { path: "/privacy-policy", title: "Privacy Policy", changefreq: "yearly", priority: "0.4" },
    { path: "/terms-and-conditions", title: "Terms and Conditions", changefreq: "yearly", priority: "0.4" },
    { path: "/refund-policy", title: "Refund Policy", changefreq: "yearly", priority: "0.3" },
    { path: "/shipping-policy", title: "Shipping Policy", changefreq: "yearly", priority: "0.3" },
    { path: "/sitemap", title: "HTML Sitemap", changefreq: "weekly", priority: "0.5" },
    ...activeServices.map((service) => ({
      path: `/services/${service.slug}`,
      title: service.title,
      lastmod: service.updatedAt,
      changefreq: "weekly",
      priority: "0.9",
      images: compactImages(baseUrl, [
        { url: service.coverImage, title: service.title, caption: service.shortDescription },
        ...service.images.map((image2) => ({ url: image2.url, title: image2.title || service.title, caption: image2.caption }))
      ])
    })),
    ...activeProducts.map((product) => ({
      path: `/products/${product.slug}`,
      title: product.name,
      lastmod: product.updatedAt,
      changefreq: "weekly",
      priority: "0.8",
      images: compactImages(baseUrl, [
        { url: product.coverImage, title: product.name, caption: product.shortDescription },
        ...product.images.map((image2) => ({ url: image2.url, title: image2.title || product.name, caption: image2.caption }))
      ])
    })),
    ...publishedBlogs.map((blog) => ({
      path: `/blogs/${blog.slug}`,
      title: blog.title,
      lastmod: blog.updatedAt,
      changefreq: "monthly",
      priority: "0.7",
      images: compactImages(baseUrl, [{ url: blog.featuredImage, title: blog.title, caption: blog.shortDescription }])
    })),
    ...generatedBlogs.map((blog) => ({
      path: `/blogs/${blog.slug}`,
      title: blog.title,
      lastmod: blog.updatedAt,
      changefreq: "monthly",
      priority: "0.6",
      images: compactImages(baseUrl, [{ url: blog.featuredImage, title: blog.title, caption: blog.shortDescription }])
    })),
    ...careerJobs.map((job) => ({
      path: `/career/${job.slug}`,
      title: job.title,
      lastmod: job.updatedAt,
      changefreq: "weekly",
      priority: "0.7"
    }))
  ];
  return entries.map((entry) => ({ ...entry, path: publicPath(entry.path), lastmod: entry.lastmod || today() }));
}
function buildSitemapXml(data, baseUrl) {
  const entries = buildSitemapEntries(data, baseUrl);
  const body = entries.map((entry) => {
    const images = (entry.images || []).map((image2) => [
      "    <image:image>",
      `      <image:loc>${xmlEscape(image2.url)}</image:loc>`,
      `      <image:title>${xmlEscape(image2.title)}</image:title>`,
      image2.caption ? `      <image:caption>${xmlEscape(image2.caption)}</image:caption>` : "",
      "    </image:image>"
    ].filter(Boolean).join("\n")).join("\n");
    return [
      "  <url>",
      `    <loc>${xmlEscape(publicUrl(baseUrl, entry.path))}</loc>`,
      `    <lastmod>${xmlEscape(entry.lastmod || today())}</lastmod>`,
      `    <changefreq>${entry.changefreq}</changefreq>`,
      `    <priority>${entry.priority}</priority>`,
      images,
      "  </url>"
    ].filter(Boolean).join("\n");
  }).join("\n");
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    body,
    "</urlset>"
  ].join("\n");
}

// server/prepasoleRoutes.ts
var router = Router();
var rateLimitBuckets = /* @__PURE__ */ new Map();
var adminCollections = [
  "services",
  "products",
  "orders",
  "leads",
  "reviews",
  "blogs",
  "faqs",
  "testimonials",
  "banners",
  "categories",
  "gallery",
  "videos",
  "coupons",
  "careerJobs",
  "careerApplications",
  "adminUsers",
  "homepageTiles",
  "collections",
  "videoReels",
  "homepageSectionSettings"
];
function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}
function rateLimit(label, maxRequests, windowMs) {
  return (req, res, next) => {
    const forwardedFor = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
    const ip = forwardedFor || req.ip || req.socket.remoteAddress || "unknown";
    const key = `${label}:${ip}`;
    const now2 = Date.now();
    const bucket = rateLimitBuckets.get(key);
    if (!bucket || bucket.resetAt <= now2) {
      rateLimitBuckets.set(key, { count: 1, resetAt: now2 + windowMs });
      return next();
    }
    bucket.count += 1;
    if (bucket.count > maxRequests) {
      const retryAfter = Math.max(1, Math.ceil((bucket.resetAt - now2) / 1e3));
      res.setHeader("Retry-After", String(retryAfter));
      return res.status(429).json({ message: "Too many attempts. Please try again shortly." });
    }
    return next();
  };
}
function requireAdmin(req, res, next) {
  if (req.session?.adminUser) return next();
  return res.status(401).json({ message: "Admin login required" });
}
function requireCustomer(req, res, next) {
  if (req.session?.customer) return next();
  return res.status(401).json({ message: "Customer login required" });
}
function validateEnquiry(body) {
  const errors = [];
  if (!body?.name || String(body.name).trim().length < 2) errors.push("Name is required");
  if (!body?.phone || String(body.phone).trim().length < 7) errors.push("Phone number is required");
  if (!body?.serviceRequired && !body?.productRequired && String(body?.requirementType || "") !== "General") errors.push("Select a service or product requirement");
  return errors;
}
function sanitizeAdminUser(row) {
  const { password: _password, ...safe } = row;
  return safe;
}
function normalizeSearch(value) {
  return String(value || "").trim().toLowerCase();
}
function blogSearchText(row) {
  return [
    row.title,
    row.slug,
    row.category,
    row.shortDescription,
    row.content,
    row.focusKeyword,
    row.seoTitle,
    row.seoDescription,
    row.seoKeywords,
    row.imageAlt,
    ...Array.isArray(row.tags) ? row.tags : []
  ].join(" ").toLowerCase();
}
function topicSearchText(row) {
  return [row.title, row.category, row.focusKeyword, row.suggestedSlug, row.priority, row.status].join(" ").toLowerCase();
}
function csvEscape(value) {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}
function sendCsv(res, filename, headers, rows) {
  const csv = [headers.map(csvEscape).join(","), ...rows.map((row) => row.map(csvEscape).join(","))].join("\n");
  res.header("Content-Type", "text/csv");
  res.attachment(filename);
  res.send(csv);
}
function parseCsvRows(csv) {
  return csv.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((line) => {
    const values = [];
    let current = "";
    let inQuotes = false;
    for (let index = 0; index < line.length; index += 1) {
      const char = line[index];
      const next = line[index + 1];
      if (char === '"' && inQuotes && next === '"') {
        current += '"';
        index += 1;
      } else if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === "," && !inQuotes) {
        values.push(current.trim());
        current = "";
      } else {
        current += char;
      }
    }
    values.push(current.trim());
    return values;
  });
}
function rowsToObjects(csv) {
  const rows = parseCsvRows(csv);
  const headers = rows[0]?.map((header) => header.trim()) || [];
  return rows.slice(1).map((row) => Object.fromEntries(headers.map((header, index) => [header, row[index] || ""])));
}
function sanitizeUploadName(fileName) {
  return path2.basename(fileName || "prepasole-product-image").replace(/[^a-zA-Z0-9._-]/g, "-").slice(0, 80);
}
async function saveDataUrlImage(dataUrl, fileName) {
  const match = dataUrl.match(/^data:(image\/(?:png|jpe?g|webp|gif));base64,(.+)$/i);
  if (!match) throw new Error("Upload must be a PNG, JPG, WEBP, or GIF image.");
  const extension = match[1].split("/")[1].replace("jpeg", "jpg");
  const buffer = Buffer.from(match[2], "base64");
  if (!buffer.length) throw new Error("Image file is empty.");
  if (buffer.length > 5 * 1024 * 1024) throw new Error("Image must be 5MB or smaller.");
  const uploadDirectory = path2.resolve(process.cwd(), "attached_assets", "uploads");
  await fs2.mkdir(uploadDirectory, { recursive: true });
  const safeName = sanitizeUploadName(fileName).replace(/\.[^.]+$/, "");
  const finalName = `${Date.now()}-${safeName || "prepasole-product-image"}.${extension}`;
  await fs2.writeFile(path2.join(uploadDirectory, finalName), buffer);
  return `/assets/uploads/${finalName}`;
}
async function saveDataUrlResume(dataUrl, fileName) {
  const match = dataUrl.match(/^data:(application\/pdf|application\/msword|application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.document);base64,(.+)$/i);
  if (!match) throw new Error("Resume must be PDF, DOC, or DOCX.");
  const extensionMap = {
    "application/pdf": "pdf",
    "application/msword": "doc",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx"
  };
  const mimeType = match[1].toLowerCase();
  const buffer = Buffer.from(match[2], "base64");
  if (!buffer.length) throw new Error("Resume file is empty.");
  if (buffer.length > 2 * 1024 * 1024) throw new Error("Resume must be 2MB or smaller.");
  const uploadDirectory = path2.resolve(process.cwd(), "attached_assets", "uploads", "resumes");
  await fs2.mkdir(uploadDirectory, { recursive: true });
  const safeName = sanitizeUploadName(fileName).replace(/\.[^.]+$/, "");
  const finalName = `${Date.now()}-${safeName || "resume"}.${extensionMap[mimeType] || "pdf"}`;
  await fs2.writeFile(path2.join(uploadDirectory, finalName), buffer);
  return `/assets/uploads/resumes/${finalName}`;
}
router.get("/health", (_req, res) => {
  res.json({ ok: true, service: "Prepasole API", timestamp: (/* @__PURE__ */ new Date()).toISOString() });
});
router.post("/admin/login", rateLimit("admin-login", 10, 15 * 60 * 1e3), async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    const user = await prepasoleStore.findAdmin(String(email || ""), String(password || ""));
    if (!user) return res.status(401).json({ message: "Invalid admin credentials" });
    req.session.adminUser = sanitizeAdminUser(user);
    res.json({ user: sanitizeAdminUser(user) });
  } catch (error) {
    next(error);
  }
});
router.post("/admin/logout", requireAdmin, (req, res) => {
  req.session.destroy(() => res.json({ success: true }));
});
router.get("/admin/me", (req, res) => {
  res.json({ user: req.session?.adminUser || null });
});
router.post("/customer/login", rateLimit("customer-login", 20, 15 * 60 * 1e3), async (req, res, next) => {
  try {
    const customer = await prepasoleStore.customerLogin(req.body || {});
    req.session.customer = customer;
    res.json({ customer });
  } catch (error) {
    res.status(400).json({ message: error.message || "Customer login failed" });
  }
});
router.post("/customer/logout", requireCustomer, async (req, res, next) => {
  try {
    await prepasoleStore.customerLogout(req.session.customer);
    delete req.session.customer;
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});
router.get("/customer/me", async (req, res) => {
  const customer = req.session?.customer || null;
  if (!customer) return res.json({ customer: null });
  try {
    await prepasoleStore.ensureCustomerAllowed(customer);
    return res.json({ customer });
  } catch (error) {
    delete req.session.customer;
    return res.status(403).json({ customer: null, message: error.message || "Customer account is blocked" });
  }
});
router.get("/customer/orders", requireCustomer, async (req, res, next) => {
  try {
    res.json(await prepasoleStore.customerOrders(req.session.customer));
  } catch (error) {
    next(error);
  }
});
router.get("/customer/chat/thread", requireCustomer, async (req, res, next) => {
  try {
    const thread = await prepasoleStore.getOrCreateChatThread(req.session.customer);
    await prepasoleStore.markChatRead(thread.id, "user");
    res.json(thread);
  } catch (error) {
    next(error);
  }
});
router.get("/customer/chat/messages", requireCustomer, async (req, res, next) => {
  try {
    const thread = await prepasoleStore.getOrCreateChatThread(req.session.customer);
    await prepasoleStore.markChatRead(thread.id, "user");
    res.json(await prepasoleStore.chatMessages(thread.id));
  } catch (error) {
    next(error);
  }
});
router.post("/customer/chat/messages", requireCustomer, async (req, res, next) => {
  try {
    const thread = await prepasoleStore.getOrCreateChatThread(req.session.customer);
    const result = await prepasoleStore.addChatMessage(thread.id, "user", req.session.customer.name || "Customer", String(req.body?.message || ""));
    res.status(201).json(result);
  } catch (error) {
    res.status(400).json({ message: error.message || "Could not send message" });
  }
});
router.get("/admin/chat/threads", requireAdmin, async (_req, res, next) => {
  try {
    res.json(await prepasoleStore.listChatThreads());
  } catch (error) {
    next(error);
  }
});
router.get("/admin/chat/threads/:id/messages", requireAdmin, async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: "Invalid chat thread" });
    const thread = await prepasoleStore.getChatThread(id);
    if (!thread) return res.status(404).json({ message: "Chat thread not found" });
    await prepasoleStore.markChatRead(id, "admin");
    res.json(await prepasoleStore.chatMessages(id));
  } catch (error) {
    next(error);
  }
});
router.post("/admin/chat/threads/:id/messages", requireAdmin, async (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: "Invalid chat thread" });
    const result = await prepasoleStore.addChatMessage(id, "admin", req.session.adminUser?.name || "Admin", String(req.body?.message || ""));
    res.status(201).json(result);
  } catch (error) {
    res.status(400).json({ message: error.message || "Could not send message" });
  }
});
router.put("/admin/chat/threads/:id/status", requireAdmin, async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: "Invalid chat thread" });
    const status = req.body?.status === "Resolved" ? "Resolved" : "Open";
    const thread = await prepasoleStore.updateChatStatus(id, status);
    if (!thread) return res.status(404).json({ message: "Chat thread not found" });
    res.json(thread);
  } catch (error) {
    next(error);
  }
});
router.get("/bootstrap", async (_req, res, next) => {
  try {
    const data = await prepasoleStore.read();
    res.json({
      settings: data.settings,
      banners: data.banners.filter((row) => row.isActive).sort((a, b) => a.displayOrder - b.displayOrder),
      services: data.services.filter((row) => row.isActive),
      products: data.products.filter((row) => row.isActive),
      blogs: data.blogs.filter((row) => row.status === "published"),
      blogTopics: data.blogTopics,
      reviews: data.reviews.filter((row) => row.status === "Published"),
      faqs: data.faqs.filter((row) => row.isActive),
      testimonials: data.testimonials.filter((row) => row.isActive),
      categories: data.categories.filter((row) => row.isActive),
      gallery: data.gallery.filter((row) => row.isActive),
      videos: data.videos.filter((row) => row.isActive),
      homepageTiles: data.homepageTiles.filter((row) => row.isEnabled).sort((a, b) => a.position - b.position),
      collections: data.collections.filter((row) => row.isEnabled).sort((a, b) => a.position - b.position),
      videoReels: data.videoReels.filter((row) => row.isEnabled).sort((a, b) => a.position - b.position),
      homepageSectionSettings: data.homepageSectionSettings.filter((row) => row.isEnabled)
    });
  } catch (error) {
    next(error);
  }
});
router.get("/settings", async (_req, res, next) => {
  try {
    const data = await prepasoleStore.read();
    res.json(data.settings);
  } catch (error) {
    next(error);
  }
});
router.get("/services", async (_req, res, next) => {
  try {
    res.json(await prepasoleStore.listActive("services"));
  } catch (error) {
    next(error);
  }
});
router.get("/services/:slug", async (req, res, next) => {
  try {
    const row = await prepasoleStore.getBySlug("services", req.params.slug);
    if (!row || !row.isActive) return res.status(404).json({ message: "Service not found" });
    res.json(row);
  } catch (error) {
    next(error);
  }
});
router.get("/products", async (_req, res, next) => {
  try {
    res.json(await prepasoleStore.listActive("products"));
  } catch (error) {
    next(error);
  }
});
router.get("/products/:slug", async (req, res, next) => {
  try {
    const row = await prepasoleStore.getBySlug("products", req.params.slug);
    if (!row || !row.isActive) return res.status(404).json({ message: "Product not found" });
    res.json(row);
  } catch (error) {
    next(error);
  }
});
router.get("/blogs", async (_req, res, next) => {
  try {
    res.json(await prepasoleStore.listActive("blogs"));
  } catch (error) {
    next(error);
  }
});
router.get("/blogs/search", async (req, res, next) => {
  try {
    const query = normalizeSearch(req.query.q);
    const category = String(req.query.category || "All").trim();
    const data = await prepasoleStore.read();
    const categoryMatches = (row) => category === "All" || !category || row.category === category;
    const queryMatches = (text) => !query || text.includes(query);
    const blogs = data.blogs.filter((row) => row.status === "published").filter((row) => categoryMatches(row) && queryMatches(blogSearchText(row)));
    const topics = data.blogTopics.filter((row) => categoryMatches(row) && queryMatches(topicSearchText(row)));
    const generated = searchGeneratedSeoBlogs({ q: req.query.q, category, limit: req.query.limit || 60, offset: req.query.offset || 0 });
    res.json({
      query,
      category,
      counts: {
        blogs: blogs.length,
        topics: topics.length,
        generatedBlogs: generated.total,
        total: blogs.length + topics.length + generated.total
      },
      blogs,
      topics,
      generatedBlogs: generated.blogs,
      generatedCategories: generated.categories
    });
  } catch (error) {
    next(error);
  }
});
router.get("/blogs/generated", async (req, res, next) => {
  try {
    res.json(searchGeneratedSeoBlogs({ q: req.query.q, category: req.query.category, limit: req.query.limit, offset: req.query.offset }));
  } catch (error) {
    next(error);
  }
});
router.get("/blogs/:slug", async (req, res, next) => {
  try {
    const row = await prepasoleStore.getBySlug("blogs", req.params.slug);
    if (!row || row.status !== "published") {
      const generated = getGeneratedSeoBlog(req.params.slug);
      if (!generated) return res.status(404).json({ message: "Blog not found" });
      return res.json(generated);
    }
    res.json(row);
  } catch (error) {
    next(error);
  }
});
router.get("/blog-images/:slug.svg", (req, res) => {
  res.type("image/svg+xml").setHeader("Cache-Control", "public, max-age=86400");
  res.send(generatedBlogImageSvg(req.params.slug));
});
router.get("/faqs", async (_req, res, next) => {
  try {
    res.json(await prepasoleStore.listActive("faqs"));
  } catch (error) {
    next(error);
  }
});
router.get("/gallery", async (_req, res, next) => {
  try {
    res.json(await prepasoleStore.listActive("gallery"));
  } catch (error) {
    next(error);
  }
});
router.get("/videos", async (_req, res, next) => {
  try {
    res.json(await prepasoleStore.listActive("videos"));
  } catch (error) {
    next(error);
  }
});
router.get("/career-jobs", async (_req, res, next) => {
  try {
    const rows = (await prepasoleStore.list("careerJobs")).filter((job) => job.isActive && job.status === "Open").sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    res.json(rows);
  } catch (error) {
    next(error);
  }
});
router.get("/career-jobs/:slug", async (req, res, next) => {
  try {
    const row = await prepasoleStore.getBySlug("careerJobs", req.params.slug);
    if (!row || !row.isActive || row.status !== "Open") return res.status(404).json({ message: "Career opening not found" });
    res.json(row);
  } catch (error) {
    next(error);
  }
});
router.post("/career-applications", rateLimit("career-application", 8, 10 * 60 * 1e3), async (req, res) => {
  try {
    const body = req.body || {};
    const name = String(body.name || "").trim();
    const phone = String(body.phone || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const jobSlug = String(body.jobSlug || "").trim();
    const resumeDataUrl = String(body.resumeDataUrl || "");
    const resumeFileName = String(body.resumeFileName || "resume.pdf");
    if (name.length < 2) return res.status(400).json({ message: "Name is required." });
    if (phone.replace(/\D/g, "").length < 7) return res.status(400).json({ message: "Phone number is required." });
    if (!email.includes("@")) return res.status(400).json({ message: "Valid email is required." });
    const job = jobSlug ? await prepasoleStore.getBySlug("careerJobs", jobSlug) : void 0;
    if (!job || !job.isActive || job.status !== "Open") return res.status(404).json({ message: "Career opening not found." });
    const resumeUrl = await saveDataUrlResume(resumeDataUrl, resumeFileName);
    const application = await prepasoleStore.create("careerApplications", {
      jobId: job.id,
      jobTitle: job.title,
      jobSlug: job.slug,
      name,
      phone,
      email,
      resumeUrl,
      resumeFileName,
      message: String(body.message || "").trim(),
      status: "New",
      adminNotes: ""
    });
    res.status(201).json(application);
  } catch (error) {
    res.status(400).json({ message: error.message || "Application submission failed." });
  }
});
router.get("/testimonials", async (_req, res, next) => {
  try {
    res.json(await prepasoleStore.listActive("testimonials"));
  } catch (error) {
    next(error);
  }
});
router.get("/reviews", async (req, res, next) => {
  try {
    const productId = req.query.productId ? Number(req.query.productId) : null;
    const data = await prepasoleStore.read();
    const rows = data.reviews.filter((row) => row.status === "Published" && (!productId || row.productId === productId));
    res.json(rows);
  } catch (error) {
    next(error);
  }
});
router.post("/reviews", rateLimit("reviews", 10, 10 * 60 * 1e3), async (req, res) => {
  try {
    const reviewText = String(req.body?.review || "").trim();
    if (reviewText.length < 5) return res.status(400).json({ message: "Review text is required" });
    const review = await prepasoleStore.createProductReview(req.body);
    res.status(201).json(review);
  } catch (error) {
    res.status(400).json({ message: error.message || "Could not submit review" });
  }
});
router.get("/categories", async (_req, res, next) => {
  try {
    res.json(await prepasoleStore.listActive("categories"));
  } catch (error) {
    next(error);
  }
});
router.post("/enquiries", rateLimit("enquiries", 12, 10 * 60 * 1e3), async (req, res, next) => {
  try {
    const errors = validateEnquiry(req.body);
    if (errors.length) return res.status(400).json({ message: errors.join(", ") });
    const enquiry = await prepasoleStore.createEnquiry(req.body);
    res.status(201).json(enquiry);
  } catch (error) {
    next(error);
  }
});
router.post("/leads", rateLimit("leads", 12, 10 * 60 * 1e3), async (req, res, next) => {
  try {
    const errors = validateEnquiry(req.body);
    if (errors.length) return res.status(400).json({ message: errors.join(", ") });
    const lead = await prepasoleStore.createLead(req.body);
    res.status(201).json(lead);
  } catch (error) {
    next(error);
  }
});
router.post("/checkout/summary", rateLimit("checkout-summary", 60, 10 * 60 * 1e3), async (req, res, next) => {
  try {
    res.json(await prepasoleStore.checkoutSummary(req.body));
  } catch (error) {
    next(error);
  }
});
router.post("/orders", requireCustomer, rateLimit("orders", 10, 10 * 60 * 1e3), async (req, res, next) => {
  try {
    const order = await prepasoleStore.createOrder(req.body);
    res.status(201).json(order);
  } catch (error) {
    res.status(400).json({ message: error.message || "Could not create order" });
  }
});
router.get("/orders/status/:orderNumber", async (req, res, next) => {
  try {
    const orderNumber = String(req.params.orderNumber || "").trim().toLowerCase();
    const data = await prepasoleStore.read();
    const order = data.orders.find((row) => row.orderNumber.toLowerCase() === orderNumber);
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.json({
      orderNumber: order.orderNumber,
      orderStatus: order.orderStatus,
      paymentStatus: order.paymentStatus,
      updatedAt: order.updatedAt,
      createdAt: order.createdAt
    });
  } catch (error) {
    next(error);
  }
});
router.post("/orders/lookup", rateLimit("order-lookup", 30, 10 * 60 * 1e3), async (req, res, next) => {
  try {
    const { phone, email, orderNumber } = req.body || {};
    const phoneDigits = String(phone || "").replace(/\D/g, "");
    const emailText = String(email || "").trim().toLowerCase();
    const orderText = String(orderNumber || "").trim().toLowerCase();
    if (!phoneDigits && !emailText && !orderText) return res.status(400).json({ message: "Enter phone, email, or order number" });
    const data = await prepasoleStore.read();
    const rows = data.orders.filter((order) => {
      const matchesPhone = phoneDigits && order.phone.replace(/\D/g, "").includes(phoneDigits);
      const matchesEmail = emailText && order.email.toLowerCase() === emailText;
      const matchesOrder = orderText && order.orderNumber.toLowerCase() === orderText;
      return matchesPhone || matchesEmail || matchesOrder;
    });
    res.json(rows.slice(0, 20));
  } catch (error) {
    next(error);
  }
});
router.get("/policies/:type", (req, res) => {
  const titles = {
    privacy: "Privacy Policy",
    terms: "Terms & Conditions",
    refund: "Return / Refund Policy",
    shipping: "Shipping Policy"
  };
  const title = titles[req.params.type] || "Policy";
  res.json({
    title,
    content: `${title} for Prepasole. This page explains customer information, orders, service bookings, payments, shipping, and support policies for cleaning products and marble polishing services.`
  });
});
router.get("/robots.txt", async (_req, res, next) => {
  try {
    const data = await prepasoleStore.read();
    res.type("text/plain").send(buildRobotsTxt(data, publicBaseUrlFromRequest(_req)));
  } catch (error) {
    next(error);
  }
});
var sitemapCache = null;
var SITEMAP_CACHE_DURATION = 3e5;
router.get("/sitemap.xml", async (req, res, next) => {
  try {
    const now2 = Date.now();
    if (sitemapCache && now2 - sitemapCache.timestamp < SITEMAP_CACHE_DURATION) {
      res.type("application/xml").send(sitemapCache.xml);
      return;
    }
    const data = await prepasoleStore.read();
    const xml = buildSitemapXml(data, publicBaseUrlFromRequest(req));
    sitemapCache = {
      xml,
      timestamp: now2
    };
    res.type("application/xml").send(xml);
  } catch (error) {
    next(error);
  }
});
router.get("/admin/dashboard", requireAdmin, async (_req, res, next) => {
  try {
    res.json(await prepasoleStore.dashboardStats());
  } catch (error) {
    next(error);
  }
});
router.get("/admin/blog-topics", requireAdmin, async (_req, res, next) => {
  try {
    res.json(await prepasoleStore.list("blogTopics"));
  } catch (error) {
    next(error);
  }
});
router.get("/admin/settings", requireAdmin, async (_req, res, next) => {
  try {
    const data = await prepasoleStore.read();
    res.json(data.settings);
  } catch (error) {
    next(error);
  }
});
router.put("/admin/settings", requireAdmin, async (req, res, next) => {
  try {
    res.json(await prepasoleStore.updateSettings(req.body));
  } catch (error) {
    next(error);
  }
});
router.get("/admin/contactWidgets", requireAdmin, async (_req, res, next) => {
  try {
    const data = await prepasoleStore.read();
    res.json(data.contactWidgets);
  } catch (error) {
    next(error);
  }
});
router.put("/admin/contactWidgets", requireAdmin, async (req, res, next) => {
  try {
    res.json(await prepasoleStore.updateContactWidgets(req.body));
  } catch (error) {
    next(error);
  }
});
router.post("/admin/reset-seed", requireAdmin, async (_req, res, next) => {
  try {
    res.json(await prepasoleStore.reset());
  } catch (error) {
    next(error);
  }
});
router.post("/admin/uploads/image", requireAdmin, async (req, res) => {
  try {
    const dataUrl = String(req.body?.dataUrl || "");
    const fileName = String(req.body?.fileName || "prepasole-product-image");
    const url = await saveDataUrlImage(dataUrl, fileName);
    res.status(201).json({ url });
  } catch (error) {
    res.status(400).json({ message: error.message || "Image upload failed" });
  }
});
router.get("/admin/products/export.csv", requireAdmin, async (_req, res, next) => {
  try {
    const products = await prepasoleStore.list("products");
    sendCsv(
      res,
      "prepasole-products.csv",
      ["Product name", "Category", "SKU", "Main price", "Discount price", "GST", "Delivery charge", "Unit", "Pack size", "Stock", "Status", "Short description", "SEO title", "SEO description", "Created date"],
      products.map((product) => [
        product.name,
        product.category,
        product.sku,
        product.mainPrice,
        product.discountPrice,
        product.gstPercentage,
        product.deliveryCharge,
        product.unit,
        product.packSize,
        product.stock,
        product.isActive ? "Active" : "Inactive",
        product.shortDescription,
        product.seoTitle,
        product.seoDescription,
        product.createdAt
      ])
    );
  } catch (error) {
    next(error);
  }
});
router.get("/admin/products/import-template.csv", requireAdmin, (_req, res) => {
  sendCsv(
    res,
    "prepasole-product-import-template.csv",
    ["name", "category", "sku", "mainPrice", "discountPrice", "gstPercentage", "deliveryCharge", "unit", "packSize", "stock", "shortDescription", "seoTitle", "seoDescription"],
    [["Example Floor Cleaner 1L", "Floor Cleaner", "EXAMPLE-FLOOR-1L", 249, 199, 18, 50, "1L", "1L", 100, "Short product description", "SEO title", "SEO description"]]
  );
});
router.post("/admin/products/import.csv", requireAdmin, async (req, res, next) => {
  try {
    const csv = String(req.body?.csv || "");
    const rows = rowsToObjects(csv);
    const errors = [];
    const created = [];
    for (let index = 0; index < rows.length; index += 1) {
      const row = rows[index];
      const line = index + 2;
      if (!row.name) errors.push(`Line ${line}: product name is required`);
      if (!row.sku) errors.push(`Line ${line}: SKU is required`);
      if (!row.category) errors.push(`Line ${line}: category is required`);
      if (!Number(row.discountPrice || 0)) errors.push(`Line ${line}: discountPrice must be greater than 0`);
      if (errors.length) continue;
      const discountPrice = Number(row.discountPrice || 0);
      const gstPercentage = Number(row.gstPercentage || 18);
      const deliveryCharge = Number(row.deliveryCharge || 0);
      const gstAmount = Math.round(discountPrice * (gstPercentage / 100));
      created.push(await prepasoleStore.create("products", {
        name: row.name,
        category: row.category,
        sku: row.sku,
        hsnCode: row.hsnCode || "3402",
        mainPrice: Number(row.mainPrice || discountPrice),
        discountPrice,
        gstPercentage,
        gstAmount,
        deliveryCharge,
        finalPayablePrice: discountPrice + gstAmount + deliveryCharge,
        unit: row.unit || row.packSize || "1L",
        packSize: row.packSize || row.unit || "1L",
        minimumOrderAmount: Number(row.minimumOrderAmount || 0),
        minimumOrderQuantity: Number(row.minimumOrderQuantity || 1),
        stock: Number(row.stock || 0),
        lowStockAlert: Number(row.lowStockAlert || 20),
        shortDescription: row.shortDescription || "",
        fullDescription: row.fullDescription || row.shortDescription || "",
        benefits: row.benefits ? String(row.benefits).split("|").map((item) => item.trim()).filter(Boolean) : [],
        usageInstructions: row.usageInstructions || "",
        suitableSurfaces: row.suitableSurfaces ? String(row.suitableSurfaces).split("|").map((item) => item.trim()).filter(Boolean) : [],
        safetyInstructions: row.safetyInstructions ? String(row.safetyInstructions).split("|").map((item) => item.trim()).filter(Boolean) : [],
        ingredients: row.ingredients || "",
        storageInstructions: row.storageInstructions || "",
        warrantyGuarantee: row.warrantyGuarantee || "",
        images: [],
        coverImage: row.coverImage || "https://images.unsplash.com/photo-1585421514738-01798e348b17?auto=format&fit=crop&w=900&q=85",
        videoType: "none",
        youtubeUrl: "",
        localVideoUrl: "",
        htmlContent: "",
        infoTable: [],
        faqs: [],
        imageTitle: `${row.name} product image`,
        imageAltText: `${row.name} by Prepasole`,
        seoTitle: row.seoTitle || `${row.name} | Prepasole`,
        seoDescription: row.seoDescription || row.shortDescription || "",
        seoKeywords: row.seoKeywords || `${row.category}, Prepasole`,
        isFeatured: false,
        isBestSeller: false,
        isNewLaunch: false,
        isActive: true
      }));
    }
    if (errors.length) return res.status(400).json({ message: errors.join("; "), createdCount: created.length });
    res.status(201).json({ createdCount: created.length, products: created });
  } catch (error) {
    next(error);
  }
});
router.get("/admin/orders/export.csv", requireAdmin, async (_req, res, next) => {
  try {
    const orders = await prepasoleStore.list("orders");
    sendCsv(
      res,
      "prepasole-orders.csv",
      ["Order ID", "Customer name", "Customer phone", "Customer email", "Products count", "Product names", "Total amount", "Payment status", "Order status", "Order date"],
      orders.map((order) => [
        order.orderNumber,
        order.customerName,
        order.phone,
        order.email,
        (Array.isArray(order.items) ? order.items : []).reduce((sum, item) => sum + item.quantity, 0),
        (Array.isArray(order.items) ? order.items : []).map((item) => item.productName).join(" | "),
        order.totalAmount,
        order.paymentStatus,
        order.orderStatus,
        order.createdAt
      ])
    );
  } catch (error) {
    next(error);
  }
});
router.get("/admin/leads/export.csv", requireAdmin, async (_req, res, next) => {
  try {
    const rows = await prepasoleStore.list("leads");
    sendCsv(
      res,
      "prepasole-leads.csv",
      ["Lead ID", "Name", "Phone", "Email", "Requirement Type", "Product", "Service", "Status", "Priority", "Follow Up", "Assigned To", "Source"],
      rows.map((row) => [row.leadNumber, row.name, row.phone, row.email, row.requirementType, row.productRequired, row.serviceRequired, row.status, row.priority, row.followUpDate, row.assignedTo, row.source])
    );
  } catch (error) {
    next(error);
  }
});
router.get("/admin/service-bookings/export.csv", requireAdmin, async (_req, res, next) => {
  try {
    const rows = (await prepasoleStore.list("leads")).filter((row) => row.requirementType === "Service");
    sendCsv(
      res,
      "prepasole-service-bookings.csv",
      ["Lead ID", "Name", "Phone", "Email", "Service", "Floor type", "Approx area", "Preferred date", "Preferred time", "Status", "Priority", "Address"],
      rows.map((row) => [row.leadNumber, row.name, row.phone, row.email, row.serviceRequired, row.floorType, row.approxAreaSqFt, row.preferredDate, row.preferredTime, row.status, row.priority, row.address])
    );
  } catch (error) {
    next(error);
  }
});
router.get("/admin/product-enquiries/export.csv", requireAdmin, async (_req, res, next) => {
  try {
    const rows = (await prepasoleStore.list("leads")).filter((row) => row.requirementType === "Product");
    sendCsv(
      res,
      "prepasole-product-enquiries.csv",
      ["Lead ID", "Name", "Phone", "Email", "Product", "Status", "Priority", "Follow Up", "Address", "Message"],
      rows.map((row) => [row.leadNumber, row.name, row.phone, row.email, row.productRequired, row.status, row.priority, row.followUpDate, row.address, row.message])
    );
  } catch (error) {
    next(error);
  }
});
router.get("/admin/reviews/export.csv", requireAdmin, async (_req, res, next) => {
  try {
    const rows = await prepasoleStore.list("reviews");
    sendCsv(
      res,
      "prepasole-product-reviews.csv",
      ["Order ID", "Product", "Customer", "Phone", "Email", "Rating", "Review", "Status", "Admin notes", "Date"],
      rows.map((row) => [row.orderNumber, row.productName, row.customerName, row.phone, row.email, row.rating, row.review, row.status, row.adminNotes, row.createdAt])
    );
  } catch (error) {
    next(error);
  }
});
router.get("/admin/customers/export.csv", requireAdmin, async (_req, res, next) => {
  try {
    const customers = await prepasoleStore.listCustomers();
    sendCsv(
      res,
      "prepasole-customers.csv",
      ["Customer name", "Phone", "Email", "Login status", "Block status", "Order count", "Total spend", "Average order", "Last order date", "Last order number", "Last order status", "City", "State", "Admin notes"],
      customers.map((row) => [row.customerName, row.phone, row.email, row.isLoggedIn ? "Logged in" : "Logged out", row.isBlocked ? "Blocked" : "Active", row.orderCount, row.totalSpend, row.averageOrderValue, row.lastOrderDate, row.lastOrderNumber, row.lastOrderStatus, row.city, row.state, row.adminNotes])
    );
  } catch (error) {
    next(error);
  }
});
router.get("/admin/customers", requireAdmin, async (_req, res, next) => {
  try {
    res.json(await prepasoleStore.listCustomers());
  } catch (error) {
    next(error);
  }
});
router.put("/admin/customers/:id/access", requireAdmin, async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: "Invalid customer id" });
    const customer = await prepasoleStore.updateCustomerAccess(id, req.body || {});
    if (!customer) return res.status(404).json({ message: "Customer not found" });
    res.json(customer);
  } catch (error) {
    next(error);
  }
});
adminCollections.forEach((collection) => {
  router.get(`/admin/${collection}`, requireAdmin, async (_req, res, next) => {
    try {
      const rows = await prepasoleStore.list(collection);
      res.json(collection === "adminUsers" ? rows.map(sanitizeAdminUser) : rows);
    } catch (error) {
      next(error);
    }
  });
  router.get(`/admin/${collection}/:id`, requireAdmin, async (req, res, next) => {
    try {
      const id = parseId(req.params.id);
      if (!id) return res.status(400).json({ message: "Invalid id" });
      const row = await prepasoleStore.getById(collection, id);
      if (!row) return res.status(404).json({ message: "Item not found" });
      res.json(collection === "adminUsers" ? sanitizeAdminUser(row) : row);
    } catch (error) {
      next(error);
    }
  });
  router.post(`/admin/${collection}`, requireAdmin, async (req, res, next) => {
    try {
      const row = await prepasoleStore.create(collection, req.body);
      res.status(201).json(collection === "adminUsers" ? sanitizeAdminUser(row) : row);
    } catch (error) {
      next(error);
    }
  });
  router.put(`/admin/${collection}/:id`, requireAdmin, async (req, res, next) => {
    try {
      const id = parseId(req.params.id);
      if (!id) return res.status(400).json({ message: "Invalid id" });
      const row = await prepasoleStore.update(collection, id, req.body);
      if (!row) return res.status(404).json({ message: "Item not found" });
      res.json(collection === "adminUsers" ? sanitizeAdminUser(row) : row);
    } catch (error) {
      next(error);
    }
  });
  router.delete(`/admin/${collection}/:id`, requireAdmin, async (req, res, next) => {
    try {
      const id = parseId(req.params.id);
      if (!id) return res.status(400).json({ message: "Invalid id" });
      const deleted = await prepasoleStore.remove(collection, id);
      if (!deleted) return res.status(404).json({ message: "Item not found" });
      res.json({ success: true });
    } catch (error) {
      next(error);
    }
  });
});
router.get("/admin/enquiries", requireAdmin, async (_req, res, next) => {
  try {
    res.json(await prepasoleStore.list("enquiries"));
  } catch (error) {
    next(error);
  }
});
router.put("/admin/enquiries/:id", requireAdmin, async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: "Invalid id" });
    const row = await prepasoleStore.update("enquiries", id, req.body);
    if (!row) return res.status(404).json({ message: "Enquiry not found" });
    res.json(row);
  } catch (error) {
    next(error);
  }
});
router.delete("/admin/enquiries/:id", requireAdmin, async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: "Invalid id" });
    const deleted = await prepasoleStore.remove("enquiries", id);
    if (!deleted) return res.status(404).json({ message: "Enquiry not found" });
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});
router.get("/admin/orders/:id/invoice", requireAdmin, async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: "Invalid id" });
    const order = await prepasoleStore.getById("orders", id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.type("text/plain").send([
      `Invoice: ${order.invoiceNumber}`,
      `Order: ${order.orderNumber}`,
      `Customer: ${order.customerName}`,
      `Phone: ${order.phone}`,
      `Total: Rs. ${order.totalAmount}`,
      `Payment: ${order.paymentStatus}`,
      `Date: ${order.createdAt}`
    ].join("\n"));
  } catch (error) {
    next(error);
  }
});
var prepasoleRoutes_default = router;

// server/prepasoleSocket.ts
function registerPrepasoleSocket(io) {
  io.on("connection", (socket) => {
    const session2 = socket.request.session;
    socket.on("customer:join", async (_payload, ack) => {
      try {
        if (!session2?.customer) throw new Error("Customer login required");
        const thread = await prepasoleStore.getOrCreateChatThread(session2.customer);
        const updatedThread = await prepasoleStore.markChatRead(thread.id, "user") || thread;
        socket.join(`chat-${thread.id}`);
        io.to("admin-chat").emit("chat:thread", updatedThread);
        ack?.({ thread: updatedThread, messages: await prepasoleStore.chatMessages(thread.id) });
      } catch (error) {
        ack?.({ error: error.message || "Could not join customer chat" });
      }
    });
    socket.on("admin:join", async (_payload, ack) => {
      try {
        if (!session2?.adminUser) throw new Error("Admin login required");
        socket.join("admin-chat");
        ack?.({ threads: await prepasoleStore.listChatThreads() });
      } catch (error) {
        ack?.({ error: error.message || "Could not join admin chat" });
      }
    });
    socket.on("chat:join-thread", async (payload, ack) => {
      try {
        if (!session2?.adminUser) throw new Error("Admin login required");
        const threadId = Number(payload?.threadId);
        const thread = await prepasoleStore.getChatThread(threadId);
        if (!thread) throw new Error("Chat thread not found");
        const updatedThread = await prepasoleStore.markChatRead(threadId, "admin") || thread;
        socket.join(`chat-${threadId}`);
        io.to("admin-chat").emit("chat:thread", updatedThread);
        ack?.({ thread: updatedThread, messages: await prepasoleStore.chatMessages(threadId) });
      } catch (error) {
        ack?.({ error: error.message || "Could not open chat thread" });
      }
    });
    socket.on("chat:send", async (payload, ack) => {
      try {
        const text = String(payload?.message || "");
        let threadId = Number(payload?.threadId);
        let result;
        if (session2?.adminUser) {
          if (!threadId) throw new Error("Chat thread is required");
          result = await prepasoleStore.addChatMessage(threadId, "admin", session2.adminUser.name || "Admin", text);
        } else if (session2?.customer) {
          const thread = await prepasoleStore.getOrCreateChatThread(session2.customer);
          threadId = thread.id;
          socket.join(`chat-${threadId}`);
          result = await prepasoleStore.addChatMessage(threadId, "user", session2.customer.name || "Customer", text);
        } else {
          throw new Error("Login required");
        }
        io.to(`chat-${threadId}`).emit("chat:message", result.message);
        io.to(`chat-${threadId}`).emit("chat:thread", result.thread);
        io.to("admin-chat").emit("chat:thread", result.thread);
        ack?.(result);
      } catch (error) {
        ack?.({ error: error.message || "Could not send message" });
      }
    });
  });
}

// server/vite.ts
import express from "express";
import fs3 from "fs";
import path4 from "path";
import { createServer as createViteServer, createLogger } from "vite";

// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path3 from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
var vite_config_default = defineConfig({
  plugins: [
    react(),
    runtimeErrorOverlay(),
    ...process.env.NODE_ENV !== "production" && process.env.REPL_ID !== void 0 ? [
      await import("@replit/vite-plugin-cartographer").then(
        (m) => m.cartographer()
      )
    ] : []
  ],
  resolve: {
    alias: {
      "@": path3.resolve(import.meta.dirname, "client", "src"),
      "@shared": path3.resolve(import.meta.dirname, "shared"),
      "@assets": path3.resolve(import.meta.dirname, "attached_assets")
    }
  },
  root: path3.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path3.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  }
});

// server/vite.ts
import { nanoid } from "nanoid";
var viteLogger = createLogger();
function log(message, source = "express") {
  const formattedTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });
  console.log(`${formattedTime} [${source}] ${message}`);
}
async function setupVite(app2, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      }
    },
    server: serverOptions,
    appType: "custom"
  });
  app2.use(vite.middlewares);
  app2.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path4.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html"
      );
      let template = await fs3.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app2) {
  const distPath = path4.resolve(import.meta.dirname, "public");
  if (!fs3.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app2.use(express.static(distPath, {
    maxAge: "1h",
    setHeaders: (res, filePath) => {
      if (filePath.includes(`${path4.sep}assets${path4.sep}`)) {
        res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      }
    }
  }));
  app2.use("*", (_req, res) => {
    res.sendFile(path4.resolve(distPath, "index.html"));
  });
}

// server/index.ts
var app = express2();
var isProduction = process.env.NODE_ENV === "production";
app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.setHeader(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https: blob:",
      "style-src 'self' 'unsafe-inline' https:",
      "img-src 'self' data: blob: https: https://*.youtube.com https://i.ytimg.com",
      "font-src 'self' data: https:",
      "connect-src 'self' ws: wss: https:",
      "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://*.youtube.com https://*.youtube-nocookie.com",
      "media-src 'self' blob: data: https:",
      "frame-ancestors 'self'",
      "base-uri 'self'",
      "form-action 'self'"
    ].join("; ")
  );
  if (req.path.startsWith("/api")) {
    res.setHeader("Cache-Control", "no-store");
  }
  next();
});
var sessionMiddleware = session({
  secret: process.env.SESSION_SECRET || "prepasole-local-session-secret",
  resave: false,
  saveUninitialized: false,
  name: "prepasole.sid",
  cookie: {
    httpOnly: true,
    sameSite: "lax",
    secure: isProduction,
    maxAge: 1e3 * 60 * 60 * 8
  }
});
app.use(express2.json({ limit: "10mb" }));
app.use(express2.urlencoded({ extended: false, limit: "10mb" }));
app.use(sessionMiddleware);
app.use("/assets", express2.static(path5.join(process.cwd(), "attached_assets"), {
  maxAge: isProduction ? "30d" : "1h",
  immutable: isProduction
}));
app.get("/robots.txt", async (req, res, next) => {
  try {
    const data = await prepasoleStore.read();
    res.type("text/plain").send(buildRobotsTxt(data, publicBaseUrlFromRequest(req)));
  } catch (error) {
    next(error);
  }
});
app.get("/sitemap.xml", async (req, res, next) => {
  try {
    const data = await prepasoleStore.read();
    res.type("application/xml").send(buildSitemapXml(data, publicBaseUrlFromRequest(req)));
  } catch (error) {
    next(error);
  }
});
app.use((req, res, next) => {
  const start = Date.now();
  const originalJson = res.json;
  let captured;
  res.json = function json(body) {
    captured = body;
    return originalJson.call(this, body);
  };
  res.on("finish", () => {
    if (!req.path.startsWith("/api")) return;
    const duration = Date.now() - start;
    const suffix = captured ? ` :: ${JSON.stringify(captured).slice(0, 120)}` : "";
    log(`${req.method} ${req.path} ${res.statusCode} in ${duration}ms${suffix}`);
  });
  next();
});
app.use("/api", prepasoleRoutes_default);
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({
    message: err.message || "Internal Server Error"
  });
});
(async () => {
  const server = createServer(app);
  const io = new SocketIOServer(server, {
    path: "/socket.io",
    cors: { origin: true, credentials: true }
  });
  io.engine.use(sessionMiddleware);
  registerPrepasoleSocket(io);
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const port = Number(process.env.PORT || 5e3);
  server.listen({ port, host: "0.0.0.0" }, () => {
    log(`Prepasole full-stack app serving on port ${port}`);
  });
})();
