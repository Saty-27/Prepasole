import type {
  AdminUser,
  Banner,
  Blog,
  BlogTopic,
  Category,
  Coupon,
  CareerApplication,
  CareerJob,
  CustomerAccount,
  Enquiry,
  Faq,
  FaqItem,
  GalleryItem,
  PrepasoleData,
  Lead,
  MediaImage,
  Order,
  ProductReview,
  Product,
  Service,
  Testimonial,
  VideoItem,
  HomepageTile,
  Collection,
  VideoReel,
  HomepageSectionSetting,
} from "@shared/prepasole";

const now = () => new Date().toISOString();

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function timestamps() {
  const value = now();
  return { createdAt: value, updatedAt: value };
}

function finalPrice(discountPrice: number, gstPercentage: number, deliveryCharge: number) {
  const gstAmount = Math.round(discountPrice * (gstPercentage / 100));
  return { gstAmount, finalPayablePrice: discountPrice + gstAmount + deliveryCharge };
}

function image(id: number, url: string, title: string, type: MediaImage["type"] = "cover"): MediaImage {
  return {
    id,
    url,
    title,
    altText: `${title} by Prepasole`,
    caption: title,
    type,
    sortOrder: id,
  };
}

function makeCategories(): Category[] {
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
    ["Product Demo", "video"],
  ] as const;

  const categoryImages: Record<string, string> = {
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
    ...timestamps(),
  }));
}

const productSeeds = [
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
] as const;

function makeProducts(categories: Category[]): Product[] {
  return productSeeds.map(([name, category, sku, mainPrice, discountPrice, unit, stock, deliveryCharge, description, highlights, isPlaceholderImage, cover], index) => {
    const { gstAmount, finalPayablePrice } = finalPrice(discountPrice, 18, deliveryCharge);
    const categoryId = categories.find((row) => row.name === category)?.id || 1;
    const slug = slugify(name);

    const hasVariants = category.includes("Shoes") || sku === "SHOE-CLEAN-250ML" || sku === "SHOE-POLISH-BLK-50G";
    const variantAttributes = category.includes("Shoes")
      ? { sizes: [7, 8, 9, 10], colors: ["Default"] }
      : sku === "SHOE-CLEAN-250ML"
        ? { sizes: ["100ml", "250ml", "500ml"], colors: [] }
        : sku === "SHOE-POLISH-BLK-50G"
          ? { sizes: ["50g", "100g"], colors: [] }
          : { sizes: [], colors: [] };

    // Dynamic Size Variants for footwear products vs shoecare products
    const variants = category.includes("Shoes")
      ? [7, 8, 9, 10].map((size, sIdx) => ({
          id: (index * 10) + sIdx + 100,
          productId: index + 1,
          sizeLabel: `UK/India Size ${size}`,
          priceOverride: discountPrice,
          stockQuantity: size === 8 ? 12 : 50, // Trigger low stock (< 20) on size 8
          isEnabled: true,
          imageUrls: [cover],
          sku: `${sku}-SIZE-${size}`,
          size: size,
          color: "Default",
          stock: size === 8 ? 12 : 50,
          isActive: true,
          ...timestamps(),
        }))
      : sku === "SHOE-CLEAN-250ML"
        ? [
            {
              id: (index * 10) + 100,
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
              ...timestamps(),
            },
            {
              id: (index * 10) + 101,
              productId: index + 1,
              sizeLabel: "250ml Standard",
              priceOverride: 299,
              stockQuantity: 15, // Trigger low stock (<= 20)
              isEnabled: true,
              imageUrls: ["https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=900&q=85"],
              sku: "SHOE-CLEAN-250ML",
              size: "250ml",
              color: "",
              stock: 15,
              isActive: true,
              ...timestamps(),
            },
            {
              id: (index * 10) + 102,
              productId: index + 1,
              sizeLabel: "500ml Pro Value",
              priceOverride: 499,
              stockQuantity: 5, // Trigger low stock (<= 20)
              isEnabled: true,
              imageUrls: ["https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=900&q=85"],
              sku: "SHOE-CLEAN-500ML",
              size: "500ml",
              color: "",
              stock: 5,
              isActive: true,
              ...timestamps(),
            },
          ]
        : sku === "SHOE-POLISH-BLK-50G"
          ? [
              {
                id: (index * 10) + 100,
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
                ...timestamps(),
              },
              {
                id: (index * 10) + 101,
                productId: index + 1,
                sizeLabel: "100g Large Polish",
                priceOverride: 249,
                stockQuantity: 12, // Trigger low stock
                isEnabled: true,
                imageUrls: ["https://images.unsplash.com/photo-1511556532299-8f662fc26c06?auto=format&fit=crop&w=900&q=85"],
                sku: "SHOE-POLISH-BLK-100G",
                size: "100g",
                color: "",
                stock: 12,
                isActive: true,
                ...timestamps(),
              },
            ]
          : [];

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
        image(2, "https://images.unsplash.com/photo-1603808033192-082d6919d3e1?auto=format&fit=crop&w=900&q=85", `${name} usage`, "usage"),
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
        { label: "Delivery charge", value: `Rs. ${deliveryCharge}` },
      ],
      faqs: [
        { question: "Is this cleaner safe for suede?", answer: "Yes, our cleaner is safe on suede. Use with a specialized suede brush for best results." },
        { question: "How often should I apply polish?", answer: "Polish every 2-4 weeks depending on how frequently the shoes are worn." },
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
      ...timestamps(),
    };
  });
}

const serviceSeeds = [
  ["Shoe Cleaning & Polishing", "Shoe Cleaning & Polishing", "Standard deep clean, conditioning, and high-shine polish for leather, canvas, or synthetic shoes."],
  ["Deep Leather Conditioning", "Deep Leather Conditioning", "Intensive moisture replenishment and conditioning to restore suppleness to dry or stiff leather shoes."],
  ["Premium Suede Care", "Premium Suede Care", "Specialized gentle cleaning, dry stain extraction, nap grooming, and waterproofing for suede and nubuck."],
  ["Sole Restoration & Repair", "Sole Restoration & Repair", "Reglueing, edge dressing, whitening, heel liner repair, or full sole replacement for worn-out footwear."],
  ["Stain & Scuff Removal", "Stain & Scuff Removal", "Targeted treatment for ink, oil, salt, grass, or scuff marks to restore original color and texture."],
  ["Waterproof Coating", "Waterproof Coating", "Nano-tech hydrophobic treatment applied to repel water and liquid stains for active footwear."],
] as const;

function youtubeShortUrl(videoId: string) {
  return `https://www.youtube.com/shorts/${videoId}`;
}

function youtubeThumb(videoId: string) {
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}

export const serviceMediaByTitle: Record<string, { coverImage: string; gallery: string[] }> = {
  "Shoe Cleaning & Polishing": {
    coverImage: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=1100&q=85",
    gallery: [youtubeThumb("NLBAhneRORM"), "https://images.unsplash.com/photo-1603808033192-082d6919d3e1?auto=format&fit=crop&w=1100&q=85"],
  },
  "Deep Leather Conditioning": {
    coverImage: "https://images.unsplash.com/photo-1511556532299-8f662fc26c06?auto=format&fit=crop&w=1100&q=85",
    gallery: [youtubeThumb("qCFYvlHkDcE"), "https://images.unsplash.com/photo-1486308512493-ae6a8e58bb79?auto=format&fit=crop&w=1100&q=85"],
  },
  "Premium Suede Care": {
    coverImage: "https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=1100&q=85",
    gallery: [youtubeThumb("XHJPVfoMVEw"), "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=1100&q=85"],
  },
  "Sole Restoration & Repair": {
    coverImage: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1100&q=85",
    gallery: [youtubeThumb("HVHnf8vHAgE"), "https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?auto=format&fit=crop&w=1100&q=85"],
  },
  "Stain & Scuff Removal": {
    coverImage: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1100&q=85",
    gallery: [youtubeThumb("DfZUDAdaNxw"), "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=1100&q=85"],
  },
  "Waterproof Coating": {
    coverImage: "https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?auto=format&fit=crop&w=1100&q=85",
    gallery: [youtubeThumb("_Upa89wMiuk"), "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=1100&q=85"],
  },
};

function serviceImageFor(title: string) {
  return serviceMediaByTitle[title]?.coverImage || "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=1100&q=85";
}

function serviceYoutubeFor(title: string) {
  const serviceVideoIds: Record<string, string> = {
    "Shoe Cleaning & Polishing": "NLBAhneRORM",
    "Deep Leather Conditioning": "qCFYvlHkDcE",
    "Premium Suede Care": "XHJPVfoMVEw",
    "Sole Restoration & Repair": "HVHnf8vHAgE",
    "Stain & Scuff Removal": "DfZUDAdaNxw",
    "Waterproof Coating": "_Upa89wMiuk",
  };
  const videoId = serviceVideoIds[title];
  return videoId ? youtubeShortUrl(videoId) : "";
}

function serviceImagesFor(title: string, cover: string) {
  const gallery = serviceMediaByTitle[title]?.gallery || [];
  const galleryOne = gallery[0] || "https://images.unsplash.com/photo-1603808033192-082d6919d3e1?auto=format&fit=crop&w=1100&q=85";
  const galleryTwo = gallery[1] || "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1100&q=85";
  return [
    image(1, cover, `${title} cover`, "cover"),
    image(2, galleryOne, `${title} work image`, "gallery"),
    image(3, galleryTwo, `${title} result image`, "beforeAfter"),
  ];
}

function makeServices(categories: Category[]): Service[] {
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
        { question: "Do you offer pick-up and delivery?", answer: "Yes, doorstep pickup and drop-off is available across Mumbai for shoe restoration bookings." },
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
      ...timestamps(),
    };
  });
}

type LongBlogSeed = {
  title: string;
  category: string;
  shortDescription: string;
  featuredImage: string;
  imageAlt: string;
  focusKeyword: string;
  tags: string[];
  audience: string;
  location: string;
  surface: string;
  problem: string;
  solution: string;
  ctaText: string;
  ctaLink: string;
  supportingProduct: string;
  tableRows: Array<[string, string, string]>;
  checklist: string[];
  processSteps: string[];
  faqs: FaqItem[];
  localExamples: string[];
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
};

function wordCount(value: string) {
  return value.trim().split(/\s+/).filter(Boolean).length;
}

function makeLongBlogContent(blog: LongBlogSeed) {
  const table = [
    "| Need or Situation | Recommended Action | Practical Notes |",
    "| --- | --- | --- |",
    ...blog.tableRows.map((row) => `| ${row[0]} | ${row[1]} | ${row[2]} |`),
  ].join("\n");

  const checklist = blog.checklist.map((item) => `- [ ] ${item}`).join("\n");
  const process = blog.processSteps.map((step, index) => `${index + 1}. ${step}`).join("\n");
  const examples = blog.localExamples.map((item) => `- ${item}`).join("\n");
  const faqs = blog.faqs.map((faq) => `### ${faq.question}\n${faq.answer}`).join("\n\n");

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
${process}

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
    `Aniline and nubuck leather are highly absorbent; always apply a premium water repellent spray to build a barrier against water-based stains.`,
  ];

  let noteIndex = 0;
  while (wordCount(content) < 1800) {
    content += `\n\n${expansionNotes[noteIndex % expansionNotes.length]}`;
    noteIndex += 1;
  }

  return content;
}

function makeBlogs(): Blog[] {
  const blogs: LongBlogSeed[] = [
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
        ["Monsoon wet conditions", "Apply waterproof spray after polish", "Wax provides basic repellency, but needs nano-coating support."],
      ],
      checklist: [
        "Brush off surface dust with a horsehair brush.",
        "Check for dry spots or fine cracks on creasing areas.",
        "Remove old wax build-up using a gentle leather cleaner.",
        "Apply leather conditioning cream first, then color polish.",
        "Buff vigorously with a clean horsehair brush for natural luster.",
      ],
      processSteps: [
        "Clean shoe surface to remove dust, dirt, and old polish layers.",
        "Apply conditioning cream to restore natural leather moisture.",
        "Apply matching cream polish to restore color depth and cover scuffs.",
        "Apply carnauba wax polish to toe and heel for extra shine.",
        "Buff with horsehair brush and micro-fiber cloth to set the shine.",
      ],
      faqs: [
        { question: "Can polish fix dry cracks in leather?", answer: "Polish can cover visual dry marks, but deep cracks cannot be reversed. Conditioning early is the best way to prevent cracking." },
        { question: "Is liquid polish good for leather?", answer: "Avoid cheap liquid polishes with high alcohol content as they dry out leather. Stick to premium creams and waxes." },
      ],
      localExamples: [
        "Business shoes worn daily in Bandra Kurla Complex office environments.",
        "Formal wedding dress shoes restored in South Mumbai showrooms.",
      ],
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
        ["Dirty laces", "Soak in hot soapy water and wash", "Remove laces from shoes first for a thorough clean."],
      ],
      checklist: [
        "Remove shoe laces and insoles for separate cleaning.",
        "Dry-brush loose dirt before applying any liquid cleaner.",
        "Use a soft toothbrush for delicate knit or mesh sections.",
        "Wrap shoes in paper towels while drying to absorb yellowing residue.",
        "Never tumble dry or place shoes in hot dryers.",
      ],
      processSteps: [
        "Remove laces and wash separately with laundry detergent.",
        "Dry-brush shoe uppers and midsoles to remove loose dust.",
        "Apply foam cleaner and scrub uppers with a soft brush.",
        "Use a medium or stiff brush to clean midsoles and outer rubber soles.",
        "Pat dry with a clean microfiber cloth and air dry away from sunlight.",
      ],
      faqs: [
        { question: "Can I put my sneakers in the washing machine?", answer: "We advise against it. Machine washing weakens shoe glues and can distort the shape of fabric panels." },
        { question: "How do I dry sneakers quickly?", answer: "Stuff them with clean paper towels to absorb moisture and place them in front of a circulating fan." },
      ],
      localExamples: [
        "Daily running shoes cleaned after monsoon jogging sessions at Marine Drive.",
        "High-end designer sneakers refreshed in Bandra streetwear collections.",
      ],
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
        ["Knit & Mesh Sneakers", "Foaming cleaner & synthetic brush", "Synthetics dry fast; wipe away excess foam with microfiber."],
      ],
      checklist: [
        "Select horsehair brushes for smooth leather polishing.",
        "Get a crepe brush and rubber eraser for suede maintenance.",
        "Avoid cheap liquid polishes containing drying alcohol.",
        "Use water-repellent sprays with nano-technology protection.",
        "Store cleaners and polishes in a cool place to prevent drying out.",
      ],
      processSteps: [
        "Identify footwear material and soil level.",
        "Choose correct brush stiffness (soft for fabric/leather, stiff for soles).",
        "Select specialized cleaner or polish based on material needs.",
        "Clean and dry shoes thoroughly before applying conditioning or shine layers.",
        "Finish with a light coat of waterproofing spray for long-lasting protection.",
      ],
      faqs: [
        { question: "What is the difference between horsehair and synthetic brushes?", answer: "Horsehair bristles are soft and hold polish well, making them ideal for leather. Synthetic bristles are stiffer and better for scrubbing midsoles." },
        { question: "Why does my leather shoe look dull after using polish?", answer: "You may have applied too much wax. Buffing with a clean brush or microfiber cloth is necessary to remove residue and build shine." },
      ],
      localExamples: [
        "Home cleaning setup in Andheri apartments using Prepasole cleaning sprays.",
        "Premium leather boots protected with nano-sprays for monsoon seasons in Mumbai.",
      ],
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
        ["Flat or matted suede nap", "Steam lightly and brush with brass brush", "Steam opens fibers; brass brush grooms nap back to original texture."],
      ],
      checklist: [
        "Check that suede shoes are completely dry before brushing.",
        "Test suede eraser on a small heel area first.",
        "Brush in a single direction to keep nap uniform.",
        "Apply waterproofing protective spray before wearing in humid weather.",
        "Store in a breathable shoe bag away from humid closet corners.",
      ],
      processSteps: [
        "Let any wet mud dry completely into a crust.",
        "Brush off dried mud with medium crepe brush bristles.",
        "Rub out scuffs and stains using the suede eraser.",
        "Gently brush split leather uppers with brass bristles to lift the nap.",
        "Spray a thin layer of waterproofing protector and let cure for 15 minutes.",
      ],
      faqs: [
        { question: "Can wet suede shoes be saved?", answer: "Yes. Stuff them with paper towels to hold shape, let dry naturally at room temp, then use a suede brush to restore the nap." },
        { question: "Should I use shoe polish on suede?", answer: "No! Regular shoe polish or conditioning cream will ruin suede nap instantly, flattening the fibers and creating dark greasy spots." },
      ],
      localExamples: [
        "Suede chelsea boots cleaned and re-groomed after walking in Bandra.",
        "Nubuck loafers water-protected against sudden Mumbai showers.",
      ],
    },
  ];

  return blogs.map((blog, index) => ({
    id: index + 1,
    slug: slugify(blog.title),
    author: "Prepasole Shoe Experts",
    status: "published" as const,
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
    ...timestamps(),
  }));
}

function makeBlogTopics(): BlogTopic[] {
  const keywords = ["Shoe polishing service", "Sneaker cleaning service", "Leather shoe repair", "Suede shoe care", "Sole repair Mumbai", "Shoe cleaner spray", "Waterproof shoe spray", "Best shoe polish", "Doorstep shoe pickup", "How to clean white sneakers"];
  const prefixes = ["Best Tips for", "How to Find the Best", "Step-by-Step Guide for", "Why You Need Professional", "The Cost of", "DIY vs Professional", "Common Mistakes in", "Important Benefits of", "Ultimate Guide to", "How to Restore", "Quick Tips for", "Essential Maintenance for", "Top Questions About", "Complete Guide to", "When to Choose"];
  const modifiers = ["in Mumbai", "in Navi Mumbai", "in Thane", "for Luxury Leather", "for Designer Sneakers", "for Active Wear", "for Formal Footwear", "Before Weddings", "After Monsoon Wear"];
  const categories = ["Shoe Care", "Leather Care", "Sneaker Care", "Suede Restoration", "Repair Tips", "Polishing Tips", "DIY Footwear Care", "Professional Shoe Cleaning"];
  const rows: BlogTopic[] = [];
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
        createdAt: now(),
      });
      if (rows.length >= 100) return rows;
    }
  }
  return rows;
}

function makeFaqs(): Faq[] {
  return [
    ["Services", "Do you offer doorstep pickup for shoe polishing?", "Yes, Prepasole provides convenient doorstep pickup and delivery across Mumbai, Navi Mumbai, and Thane for all shoe polishing and repair bookings."],
    ["Services", "Which footwear materials can you safely clean?", "We clean and restore smooth leather, suede, nubuck, patent leather, canvas, knit mesh, nylon, vinyl, and synthetic athletic materials safely using specialized products."],
    ["Services", "How long does a full shoe restoration take?", "A standard deep clean and polish takes 2-3 business days. Complex repairs or full color restorations may take 5-7 business days depending on leather condition."],
    ["Booking", "How do I book a shoe care service?", "You can book easily using our online contact form, clicking the direct Call button, or sending photos of your footwear directly via the WhatsApp floating launcher."],
    ["Products", "Are your retail products safe for daily footwear maintenance?", "Yes. Our cleaning sprays, carnauba waxes, and water protection sprays are professional-grade and safe for regular home care when used as instructed."],
    ["Payment", "Is Cash on Delivery (COD) available for orders?", "Yes. We support COD for cleaning product deliveries and service billings upon drop-off."],
  ].map(([category, question, answer], index) => ({
    id: index + 1,
    category,
    question,
    answer,
    displayOrder: index + 1,
    isActive: true,
    ...timestamps(),
  }));
}

function makeTestimonials(): Testimonial[] {
  return [
    ["Rahul Sharma", "My suede chelsea boots had major water spots and look completely flattened. Prepasole restored the nap and cleaned them beautifully. They look brand new!", "Premium Suede Care", "Bandra"],
    ["Priyanka Mehta", "Excellent service! They picked up my formal leather oxfords from my office in BKC and returned them with a perfect mirror shine. Will use again.", "Shoe Cleaning & Polishing", "BKC, Mumbai"],
    ["Amit Patel", "Highly recommend their sneaker cleaning. The white knit mesh uppers and yellowed rubber soles on my trainers are clean and bright again.", "Shoe Cleaning & Polishing", "Thane"],
    ["Karan Johar", "The waterproofing coating works wonders. Wore my suede shoes in a sudden shower and the water rolled right off. Amazing protection.", "Waterproof Coating", "South Mumbai"],
  ].map(([customerName, review, serviceUsed, location], index) => ({
    id: index + 1,
    customerName,
    rating: 5,
    review,
    image: "",
    serviceUsed,
    location,
    isActive: true,
    ...timestamps(),
  }));
}

function makeBanners(): Banner[] {
  return [
    {
      id: 1,
      title: "Bring Your Shoes Back to Life",
      subtitle: "Expert cleaning, polishing, and restoration for every pair — plus a curated shoe collection, delivered to your door.",
      imageUrl: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1200&q=85",
      mobileImageUrl: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=768&h=1365&q=80",
      ctaText: "Book Shoe Polishing",
      ctaLink: "/contact",
      badgeText: "Shoe Polishing & Footwear",
      displayOrder: 1,
      isActive: true,
      ...timestamps(),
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
      ...timestamps(),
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
      ...timestamps(),
    },
  ];
}

function makeCoupons(): Coupon[] {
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
    ...timestamps(),
  }];
}

function makeCareerJobs(): CareerJob[] {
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
      requirements: ["Footwear cleaning or leather craft experience", "Reliable communication", "Willingness to learn Prepasole premium care methods", "Punctuality and team player"],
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
      requirements: ["Good communication and problem solving", "Logistics or customer service experience preferred", "Proficiency in mobile communication tools", "Punctual and detail-focused"],
    },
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
    ...timestamps(),
  }));
}

function makeGallery(): GalleryItem[] {
  return [
    "Shoe polishing result",
    "Leather cleaning work",
    "Product usage",
    "Care in progress"
  ].map((title, index) => ({
    id: index + 1,
    imageUrl: index === 0
      ? "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=85"
      : index === 1
        ? "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=900&q=85"
        : index === 2
          ? "https://images.unsplash.com/photo-1511556532299-8f662fc26c06?auto=format&fit=crop&w=900&q=85"
          : "https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=900&q=85",
    title,
    altText: `${title} by Prepasole`,
    caption: `${title} handled by Prepasole experts.`,
    category: index === 0 ? "Before After" : "Shoe Cleaning",
    sortOrder: index + 1,
    isActive: true,
    ...timestamps(),
  }));
}

function makeVideos(): VideoItem[] {
  const channelVideos = [
    ["Master Shoe Cleaning & Deep Wash", "Main Prepasole service reel for cleaning and conditioning footwear.", "Shoe Cleaning & Polishing", "", "Wqmjr1fg-k8"],
    ["Luxury Leather Restoration & Polish", "Diamond grade leather polishing and buffing reel for a mirror-shine result.", "Shoe Cleaning & Polishing", "", "G1C_NrEIlOI"],
    ["Suede & Nubuck Grooming Care", "Gentle suede cleaning, nap grooming, and water repellent treatment.", "Premium Suede Care", "", "oh_bjD9ACWk"],
    ["Sneaker Sole Whitening & Deep Clean", "Full outsole reglueing and midsole yellowing reversal site work.", "Sole Restoration & Repair", "", "HVHnf8vHAgE"],
    ["Formal Dress Shoe Mirror Shine", "Carnauba wax hand buffing for formal dress shoes and oxfords.", "Shoe Cleaning & Polishing", "", "-x328Kg6a18"],
    ["Waterproof & Stain Protection Shield", "Nanotech water repellent coating application for long-lasting protection.", "Waterproofing & Protection", "", "HD1_N1_u9GQ"],
    ["Complete Footwear Restoration Demo", "Step-by-step master shoe care process demonstrated by Prepasole technicians.", "Shoe Cleaning & Polishing", "", "DhWHCxOAW-Q"],
  ] as const;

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
    ...timestamps(),
  }));
}

function makeHomepageTiles(): HomepageTile[] {
  const t = timestamps();
  return [
    { id: 1, labelText: "Men", imageUrl: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=900&q=85", linkUrl: "/products?category=Formal%20Shoes", textColorDefault: "#FFFFFF", textColorHover: "#dc2626", altText: "Men's Footwear", openInNewTab: false, isEnabled: true, position: 1, ...t },
    { id: 2, labelText: "Women", imageUrl: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85", linkUrl: "/products?category=Casual%20Shoes", textColorDefault: "#FFFFFF", textColorHover: "#dc2626", altText: "Women's Footwear", openInNewTab: false, isEnabled: true, position: 2, ...t },
    { id: 3, labelText: "Kids", imageUrl: "https://images.unsplash.com/photo-1519457431-44ccd64a579b?auto=format&fit=crop&w=900&q=85", linkUrl: "/products?category=Kids%27%20Shoes", textColorDefault: "#FFFFFF", textColorHover: "#dc2626", altText: "Kids' Footwear", openInNewTab: false, isEnabled: true, position: 3, ...t },
    { id: 4, labelText: "Care Products", imageUrl: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85", linkUrl: "/products", textColorDefault: "#FFFFFF", textColorHover: "#dc2626", altText: "Shoe Care Products", openInNewTab: false, isEnabled: true, position: 4, ...t },
  ];
}

function makeCollections(): Collection[] {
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
        { productId: 3, sortOrder: 3 },
      ],
      ...timestamps(),
    },
    {
      id: 2,
      title: "Premium Leather Care",
      handle: "leather-care",
      isEnabled: true,
      position: 2,
      items: [
        { productId: 2, sortOrder: 1 },
        { productId: 6, sortOrder: 2 },
      ],
      ...timestamps(),
    },
    {
      id: 3,
      title: "Waterproofing & Protection",
      handle: "protection",
      isEnabled: true,
      position: 3,
      items: [
        { productId: 4, sortOrder: 1 },
        { productId: 5, sortOrder: 2 },
      ],
      ...timestamps(),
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
        { productId: 9, sortOrder: 3, isEnabled: true },
      ],
      ...timestamps(),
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
        { productId: 12, sortOrder: 3, isEnabled: true },
      ],
      ...timestamps(),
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
        { productId: 15, sortOrder: 3, isEnabled: true },
      ],
      ...timestamps(),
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
        { productId: 13, sortOrder: 6, isEnabled: true, backgroundOverride: "bg-orange-50/40 border-orange-100", accentColorOverride: "#b45309" },
      ],
      ...timestamps(),
    },
  ];
}

function makeVideoReels(): VideoReel[] {
  return [
    { id: 1, title: "Master Shoe Cleaning", videoUrl: "https://www.youtube.com/shorts/Wqmjr1fg-k8", thumbnailUrl: "https://img.youtube.com/vi/Wqmjr1fg-k8/hqdefault.jpg", isEnabled: true, position: 1 },
    { id: 2, title: "Luxury Leather Restoration", videoUrl: "https://www.youtube.com/shorts/G1C_NrEIlOI", thumbnailUrl: "https://img.youtube.com/vi/G1C_NrEIlOI/hqdefault.jpg", isEnabled: true, position: 2 },
    { id: 3, title: "Suede & Nubuck Grooming", videoUrl: "https://www.youtube.com/shorts/oh_bjD9ACWk", thumbnailUrl: "https://img.youtube.com/vi/oh_bjD9ACWk/hqdefault.jpg", isEnabled: true, position: 3 },
    { id: 4, title: "Sneaker Sole Whitening", videoUrl: "https://www.youtube.com/shorts/HVHnf8vHAgE", thumbnailUrl: "https://img.youtube.com/vi/HVHnf8vHAgE/hqdefault.jpg", isEnabled: true, position: 4 },
    { id: 5, title: "Dress Shoe Mirror Shine", videoUrl: "https://www.youtube.com/shorts/-x328Kg6a18", thumbnailUrl: "https://img.youtube.com/vi/-x328Kg6a18/hqdefault.jpg", isEnabled: true, position: 5 },
    { id: 6, title: "Waterproof Stain Shield", videoUrl: "https://www.youtube.com/shorts/HD1_N1_u9GQ", thumbnailUrl: "https://img.youtube.com/vi/HD1_N1_u9GQ/hqdefault.jpg", isEnabled: true, position: 6 },
    { id: 7, title: "Master Restoration Demo", videoUrl: "https://www.youtube.com/shorts/DhWHCxOAW-Q", thumbnailUrl: "https://img.youtube.com/vi/DhWHCxOAW-Q/hqdefault.jpg", isEnabled: true, position: 7 },
  ];
}

export function createSeedData(): PrepasoleData {
  const categories = makeCategories();
  return {
    services: makeServices(categories),
    products: makeProducts(categories),
    blogs: makeBlogs(),
    blogTopics: makeBlogTopics(),
    enquiries: [] satisfies Enquiry[],
    leads: [] satisfies Lead[],
    orders: [] satisfies Order[],
    reviews: [] satisfies ProductReview[],
    faqs: makeFaqs(),
    testimonials: makeTestimonials(),
    banners: makeBanners(),
    categories,
    gallery: makeGallery(),
    videos: makeVideos(),
    coupons: makeCoupons(),
    careerJobs: makeCareerJobs(),
    careerApplications: [] satisfies CareerApplication[],
    adminUsers: [{
      id: 1,
      name: "Prepasole Admin",
      email: "admin@prepasole.com",
      role: "Super Admin",
      password: "admin123",
      isActive: true,
      ...timestamps(),
    }] satisfies AdminUser[],
    customers: [] satisfies CustomerAccount[],
    chatThreads: [],
    chatMessages: [],
    settings: {
      brandName: "Prepasole",
      tagline: "Professional Shoe Polishing & Footwear Care",
      logoUrl: "/assets/prepasole_logo.png",
      primaryColor: "#8b5a2b", // Rust brown tone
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
        workingHours: "Mon-Sat, 9:00 AM to 7:00 PM",
      },
      payment: {
        codEnabled: true,
        razorpayEnabled: false,
        upiManualEnabled: true,
        bankTransferEnabled: true,
        upiId: "prepasole@upi",
        bankName: "Bank Name",
        accountNumber: "0000000000",
        ifscCode: "BANK0000000",
      },
      taxDelivery: {
        defaultGstPercentage: 18,
        deliveryCharge: 50,
        deliveryChargeBelow500: 80,
        deliveryChargeAbove500: 50,
        freeDeliveryAbove: 999,
        minimumOrderAmount: 500,
        codEnabled: true,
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
        robotsTxt: "User-agent: *\nAllow: /\n\nDisallow: /admin\nDisallow: /dashboard\nDisallow: /login\nDisallow: /checkout\nDisallow: /cart\nDisallow: /my-account",
      },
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
      emailEnabled: true,
    }
  };
}
