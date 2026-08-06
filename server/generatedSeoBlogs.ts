import type { Blog, BlogTopic, FaqItem } from "@shared/prepasole";
import { slugify } from "./prepasoleSeed";

export const GENERATED_SEO_BLOG_COUNT = 5200;

type SeoService = {
  name: string;
  category: string;
  focusKeyword: string;
  surface: string;
  route: string;
  productRoute?: string;
  entity: "service" | "product";
};

type GeneratedBlogContext = {
  id: number;
  title: string;
  slug: string;
  category: string;
  shortDescription: string;
  focusKeyword: string;
  service: SeoService;
  location: string;
  intent: string;
  propertyType: string;
  floorType: string;
  imagePrompt: string;
  imageTitle: string;
  imageCaption: string;
  imageAlt: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
};

const serviceSeeds: SeoService[] = [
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

const locations = [
  "Vile Parle", "Palghar", "Bandra", "Andheri", "Juhu", "Dadar", "Lower Parel", "Worli", "Prabhadevi", "Mahalaxmi", "Colaba", "South Mumbai", "Central Mumbai", "Western Suburbs", "Western Harbor", "Powai", "Goregaon", "Malad", "Kandivali", "Borivali", "Santacruz", "Khar", "Kurla", "Chembur", "Ghatkopar", "Mulund", "Thane", "Navi Mumbai", "Panvel", "Mira Road", "Kalyan", "Vasai-Virar"
];

const intents = [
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

const propertyTypes = ["individual buyer", "retail boutique", "corporate office", "wholesale distributor", "fashion brand", "hotel uniform team", "shoe repair center", "export client"];
const floorTypes = ["Full grain leather", "Genuine suede", "Hand-burnished calfskin", "Goodyear welted soles", "TPR outsoles", "Breathable memory foam"];

const titleOpeners = [
  "Best Guide to",
  "Complete Buying Guide for",
  "Wholesale & Custom Guide for",
  "Top Rated",
  "How to Order",
  "Mumbai Footwear Guide:",
  "Premium Handcrafted",
  "Essential Guide to"
];

const shoeImagePool = [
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

function limitText(value: string, limit: number) {
  return value.length <= limit ? value : `${value.slice(0, limit - 1).trim()}`;
}

function titleCase(value: string) {
  return value.replace(/\b\w/g, (char) => char.toUpperCase());
}

function generatedImageUrl(slug: string, index: number) {
  return shoeImagePool[index % shoeImagePool.length];
}

function metaTitle(context: GeneratedBlogContext) {
  const base = `${titleCase(context.service.name)} in ${context.location}`;
  return limitText(`${base} | Prepasole Mumbai`, 59);
}

function metaDescription(context: GeneratedBlogContext) {
  return limitText(`Expert guide to ${context.service.name} in ${context.location}, Mumbai. Discover handcrafted leather quality, custom branding options, size guide and bulk ordering specs.`, 154);
}

function titleFor(service: SeoService, location: string, intent: string, propertyType: string, floorType: string, index: number) {
  const opener = titleOpeners[index % titleOpeners.length];
  const serviceTitle = titleCase(service.name);
  const locationText = locationLabel(location);
  if (location === "Vile Parle") return `${opener} ${serviceTitle} in Vile Parle - Premium Fitting & Customization`;
  if (location === "Palghar") return `${opener} ${serviceTitle} in Palghar - B2B Manufacturing & Local Delivery`;
  if (location === "Western Suburbs" || location === "Western Harbor") return `${serviceTitle} in Western Mumbai & Suburbs - Craftsmanship & Specs`;
  if (location === "Central Mumbai") return `${serviceTitle} in Central Mumbai - Bulk Supply & Custom Branding`;
  return `${opener} ${serviceTitle} in ${locationText} - ${titleCase(intent)} for ${titleCase(propertyType)}`;
}

function locationLabel(location: string) {
  if (location.includes("Mumbai") || location === "Thane" || location === "Mira Road" || location === "Palghar" || location === "Kalyan") return location;
  return `${location} Mumbai`;
}

function buildGeneratedContexts() {
  const rows: GeneratedBlogContext[] = [];
  const seen = new Set<string>();
  let id = 100000;

  for (const service of serviceSeeds) {
    for (const location of locations) {
      for (const intent of intents) {
        const propertyType = propertyTypes[(rows.length + location.length) % propertyTypes.length];
        const floorType = floorTypes[(rows.length + service.name.length) % floorTypes.length];
        const title = titleFor(service, location, intent, propertyType, floorType, rows.length);
        const slug = slugify(title);
        if (seen.has(slug)) continue;
        seen.add(slug);
        const locationText = locationLabel(location);
        const context: GeneratedBlogContext = {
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
            `bulk footwear ${location}`,
          ].join(", "),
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

const generatedContexts = buildGeneratedContexts();
const generatedBySlug = new Map(generatedContexts.map((context) => [context.slug, context]));

export function allGeneratedSeoBlogSummaries() {
  return generatedContexts.map((context, idx) => blogFromContext(context, false, idx));
}

export function generatedSeoCategories() {
  return Array.from(new Set(generatedContexts.map((context) => context.category))).sort((a, b) => a.localeCompare(b));
}

function searchableText(context: GeneratedBlogContext) {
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
    context.seoKeywords,
  ].join(" ").toLowerCase();
}

export function searchGeneratedSeoBlogs(options: { q?: unknown; category?: unknown; limit?: unknown; offset?: unknown } = {}) {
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
    blogs: rows.slice(offset, offset + limit).map((context, idx) => blogFromContext(context, false, offset + idx)),
  };
}

export function getGeneratedSeoBlog(slug: string) {
  const context = generatedBySlug.get(slug);
  if (!context) return null;
  const index = generatedContexts.findIndex((c) => c.slug === slug);
  return blogFromContext(context, true, index >= 0 ? index : 0);
}

export function generatedBlogImageSvg(slug: string) {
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

export function generatedSeoBlogTopics(): BlogTopic[] {
  return generatedContexts.map((context) => ({
    id: context.id,
    title: context.title,
    category: context.category,
    focusKeyword: context.focusKeyword,
    suggestedSlug: context.slug,
    priority: context.id % 5 === 0 ? "High" : context.id % 2 === 0 ? "Medium" : "Low",
    status: "Suggested",
    createdAt: timestampsFor(context.id),
  }));
}

function faqItems(context: GeneratedBlogContext): FaqItem[] {
  return [
    {
      question: `Are ${context.service.name} available for delivery in ${context.location}?`,
      answer: `Yes! Prepasole delivers across ${context.location} and all Mumbai regions with dispatch within 48 hours and doorstep delivery.`,
    },
    {
      question: `Can I order bulk shoes or custom branding in ${context.location}?`,
      answer: `Absolutely. Prepasole & NKB Enterprises manufacture bulk formal shoes, safety footwear, bulk shoe soles, and custom logo embossing for orders starting at MOQ 300-500 pairs.`,
    },
    {
      question: `What sizes are offered for ${context.service.name}?`,
      answer: `We manufacture sizes UK 5 to UK 12 with true-to-size European and Indian fitting standards. Detailed size guides are available on every product page.`,
    },
  ];
}

function generatedBlogContent(context: GeneratedBlogContext) {
  const locationText = locationLabel(context.location);
  const isBulk = context.category.includes("Bulk") || context.service.name.includes("Bulk") || context.service.name.includes("B2B");

  const localSituations = [
    `Shoe lovers in ${locationText} looking for ${context.service.name} demand genuine full-grain leather, hand-burnished finishes, and inner memory foam cushioning built for humid Mumbai weather.`,
    `For businesses in ${locationText}, ordering ${context.service.name} in bulk requires exact size-run splits, durable soles, and custom logo embossing on insoles and packaging.`,
    `Whether navigating busy commutes in ${locationText} or attending formal events in South Mumbai, having high-grade handcrafted footwear makes every step comfortable.`,
    `Retail boutiques and corporate procurement teams in ${locationText} trust Prepasole for direct factory wholesale rates, swift dispatch, and certified leather quality.`,
  ];
  const localSituation = localSituations[context.id % localSituations.length];

  const process = isBulk
    ? [
      "Select your footwear model, material spec (full-grain leather, suede, synthetic), and colorway.",
      "Specify your size run distribution (UK 5 to 12) and minimum order quantity (MOQ 300 - 1,000 pairs).",
      "Approve CAD mockups for custom logo embossing on insoles, shoe boxes, and hangtags.",
      "Receive pre-production physical samples for quality verification and sole flexibility testing.",
      "Full batch mass manufacturing with 12+ quality audit checkpoints.",
      "Export-grade packaging and direct doorstep or port logistics to your location."
    ]
    : [
      "Browse our curated collection of men's & women's handcrafted footwear.",
      "Check our true-to-size guide to pick your perfect fit (UK 5 - UK 12).",
      "Choose custom options such as patina finish, monogramming, or sole type.",
      "Enjoy fast dispatch within 48 hours and 7-day hassle-free returns.",
      "Receive your shoes in premium moisture-protected dust bags and custom shoe box."
    ];

  const faqs = faqItems(context).map((faq) => `### ${faq.question}\n${faq.answer}`).join("\n\n");

  return `## Quick Guide for ${locationText} Readers
${context.shortDescription} Whether you are buying an individual pair of handcrafted shoes or placing a B2B bulk order for wholesale distribution, Prepasole delivers master manufacturing standards across ${locationText} and the entire Mumbai region.

${localSituation}

## Why Choose Prepasole Footwear in ${locationText}?
- **Genuine Premium Materials**: Crafted from tannery-direct full-grain leather, top-grade suede, and durable rubber/PU outsoles.
- **Master Craftsmanship**: Hand-stitched welted soles, hand-burnished patina finish, and breathable inner linings.
- **Custom Branding & B2B Wholesale**: Custom logo embossing, bespoke shoe lasts, bulk soles supply, and flexible MOQ runs for corporate uniforms and retail brands.
- **Fast Mumbai Delivery**: Dispatched within 48 hours with door-step delivery in ${locationText}, Bandra, Vile Parle, Palghar, Dadar, and Western Suburbs.

## Handcrafted Process & Specifications
${process.map((step, index) => `${index + 1}. ${step}`).join("\n")}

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

function timestampsFor(index: number) {
  const date = new Date(Date.UTC(2026, 5, 26));
  date.setUTCDate(date.getUTCDate() + (index % 30));
  return date.toISOString();
}

function blogFromContext(context: GeneratedBlogContext, withContent: boolean, index = 0): Blog {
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
    updatedAt: stamp,
  };
}
