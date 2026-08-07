import { useEffect, useMemo, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Eye,
  Gem,
  Heart,
  Home,
  Leaf,
  Menu,
  MessageCircle,
  Minus,
  Phone,
  Play,
  Plus,
  Save,
  Search,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Star,
  Trash2,
  X,
  RefreshCw,
  Info as InfoIcon,
  Image as ImageIcon,
  Layers,
  Percent,
  FileText,
  Globe,
  Settings as SettingsIcon,
  Check,
} from "lucide-react";
import logoImage from "@assets/prepasole_logo.png";
import type {
  Banner,
  Blog,
  BlogTopic,
  CareerApplication,
  CareerApplicationStatus,
  CareerJob,
  CareerJobStatus,
  Category,
  ChatMessage,
  ChatThread,
  CustomerSummary,
  CustomerSession,
  DashboardStats,
  Enquiry,
  Faq,
  GalleryItem,
  Lead,
  Order,
  OrderStatus,
  PaymentStatus,
  Product,
  ProductReview,
  ProductVariant,
  Service,
  SiteSettings,
  Testimonial,
  VideoItem,
  CheckoutSummary,
  HomepageTile,
  Collection,
  VideoReel,
  HomepageSectionSetting,
} from "@shared/prepasole";

interface BootstrapData {
  settings: SiteSettings;
  banners: Banner[];
  services: Service[];
  products: Product[];
  blogs: Blog[];
  blogTopics: BlogTopic[];
  faqs: Faq[];
  testimonials: Testimonial[];
  categories: Category[];
  gallery: GalleryItem[];
  videos: VideoItem[];
  reviews: ProductReview[];
  homepageTiles: HomepageTile[];
  collections: Collection[];
  videoReels: VideoReel[];
  homepageSectionSettings: HomepageSectionSetting[];
}

interface GeneratedBlogSearchResult {
  total: number;
  offset: number;
  limit: number;
  categories: string[];
  blogs: Blog[];
}

type AdminModule =
  | "dashboard"
  | "product-categories"
  | "service-categories"
  | "services"
  | "products"
  | "orders"
  | "customers"
  | "enquiries"
  | "leads"
  | "reviews"
  | "product-enquiries"
  | "service-bookings"
  | "chat"
  | "blogs"
  | "blog-topics"
  | "faqs"
  | "testimonials"
  | "banners"
  | "categories"
  | "gallery"
  | "videos"
  | "video-reels"
  | "coupons"
  | "homepage-tiles"
  | "collections"
  | "homepage-sections"
  | "homepage-about"
  | "careerJobs"
  | "careerApplications"
  | "adminUsers"
  | "settings";

const emptySettings: SiteSettings = {
  brandName: "Prepasole",
  tagline: "Professional Polishing & Floor Deep Cleaning",
  logoUrl: "",
  primaryColor: "#0D3E83",
  secondaryColor: "#FFFFFF",
  accentColor: "#C9A24A",
  contact: {
    companyName: "Prepasole",
    phone: "+91 9156371230",
    whatsappNumber: "919156371230",
    email: "hello@prepasole.com",
    address: "Mumbai, Maharashtra",
    googleMapLink: "",
    instagramLink: "",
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
    upiId: "",
    bankName: "",
    accountNumber: "",
    ifscCode: "",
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
  seo: {
    siteTitle: "Prepasole",
    defaultMetaDescription: "Professional marble polishing and floor cleaning services.",
    seoTitle: "Prepasole",
    seoDescription: "Professional marble polishing and floor cleaning services.",
    seoKeywords: "marble polishing service, floor cleaning service",
    focusKeyword: "marble polishing service",
    openGraphTitle: "Prepasole",
    openGraphDescription: "Professional marble polishing and floor cleaning services.",
    openGraphImage: "",
    robotsTxt: "User-agent: *\nAllow: /\n\nDisallow: /admin\nDisallow: /dashboard\nDisallow: /login\nDisallow: /checkout\nDisallow: /cart\nDisallow: /my-account",
  },
};

const emptyBootstrap: BootstrapData = {
  settings: emptySettings,
  banners: [],
  services: [],
  products: [],
  blogs: [],
  blogTopics: [],
  faqs: [],
  testimonials: [],
  categories: [],
  gallery: [],
  videos: [],
  reviews: [],
  homepageTiles: [],
  collections: [],
  videoReels: [],
  homepageSectionSettings: [],
};

function splitLines(value = "") {
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

function mediaImagesFromUrls(value: string, fallbackTitle: string) {
  return splitLines(value).map((url, index) => ({
    id: index + 1,
    url,
    title: `${fallbackTitle} image ${index + 1}`,
    altText: `${fallbackTitle} by Prepasole`,
    caption: `${fallbackTitle} image ${index + 1}`,
    type: index === 0 ? "cover" : "gallery",
    sortOrder: index + 1,
  }));
}

function productVariantsFromLines(value: string) {
  if (!value || typeof value !== "string") return [];
  return value.split("\n").map((line, index) => {
    const parts = line.split("|").map((p) => p.trim());
    if (!parts[0]) return null;
    return {
      id: index + 1,
      productId: 0,
      sizeLabel: parts[0],
      priceOverride: parts[1] ? Number(parts[1]) : null,
      stockQuantity: parts[2] ? Number(parts[2]) : 0,
      isEnabled: parts[3] !== "false",
      imageUrls: [],
    };
  }).filter(Boolean);
}

function faqItemsFromLines(value: string) {
  return splitLines(value).map((line) => {
    const [question, ...answerParts] = line.split("|");
    return { question: question?.trim() || line, answer: answerParts.join("|").trim() || "" };
  }).filter((faq) => faq.question && faq.answer);
}

async function api<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...options,
    credentials: "include",
    headers: {
      ...(options?.body ? { "Content-Type": "application/json" } : {}),
      ...(options?.headers || {}),
    },
  });

  if (!response.ok) {
    const message = await response.text();
    let errorMessage = message || response.statusText;
    try {
      const parsed = JSON.parse(message);
      errorMessage = parsed?.message || errorMessage;
    } catch {
      // Keep the plain response text when the server did not send JSON.
    }
    throw new Error(errorMessage);
  }

  return response.json() as Promise<T>;
}

function fileToDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Could not read image file"));
    reader.readAsDataURL(file);
  });
}

async function uploadAdminImage(file: File) {
  const dataUrl = await fileToDataUrl(file);
  const result = await api<{ url: string }>("/api/admin/uploads/image", {
    method: "POST",
    body: JSON.stringify({ fileName: file.name, dataUrl }),
  });
  return result.url;
}

function whatsappLink(settings: SiteSettings) {
  const number = settings.contact.whatsappNumber.replace(/\D/g, "") || "919156371230";
  return `https://api.whatsapp.com/send/?phone=${number}&text&type=phone_number&app_absent=0`;
}

function phoneLink(settings: SiteSettings) {
  const number = settings.contact.phone.replace(/\D/g, "") || "919156371230";
  return `tel:+${number}`;
}

function youtubeVideoId(value = "") {
  if (!value) return "";
  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^www\./, "");
    if (host === "i.ytimg.com" || host === "img.youtube.com") {
      const parts = url.pathname.split("/").filter(Boolean);
      const viIndex = parts.indexOf("vi");
      if (viIndex >= 0) return parts[viIndex + 1] || "";
    }
    if (host === "youtu.be") return url.pathname.split("/").filter(Boolean)[0] || "";
    if (host.includes("youtube.com")) {
      const watchId = url.searchParams.get("v");
      if (watchId) return watchId;
      const parts = url.pathname.split("/").filter(Boolean);
      const marker = ["embed", "shorts", "live", "v"].find((item) => parts.includes(item));
      if (marker) return parts[parts.indexOf(marker) + 1] || "";
    }
  } catch {
    const match = value.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/|\/v\/)([a-zA-Z0-9_-]{6,})/);
    return match?.[1] || "";
  }
  return "";
}

function youtubeThumbnail(videoUrl = "", fallback = "") {
  const id = youtubeVideoId(videoUrl);
  if (!id) return fallback;
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

function youtubeEmbedUrl(videoUrl = "") {
  const id = youtubeVideoId(videoUrl);
  if (id) {
    return `https://www.youtube.com/embed/${id}?rel=0&modestbranding=1&enablejsapi=1`;
  }
  if (videoUrl.includes("embed/")) return videoUrl;
  return "https://www.youtube.com/embed/HKwN-ck7NCo?rel=0&modestbranding=1&enablejsapi=1";
}

function youtubeExternalUrl(videoUrl = "") {
  const id = youtubeVideoId(videoUrl);
  return id ? `https://www.youtube.com/shorts/${id}` : videoUrl;
}

function videoThumbnail(video: VideoItem) {
  return video.thumbnailUrl || youtubeThumbnail(video.videoUrl, "https://images.unsplash.com/photo-1585421514738-01798e348b17?auto=format&fit=crop&w=900&q=85");
}

function videoWatchUrl(video: VideoItem) {
  const id = youtubeVideoId(video.videoUrl);
  return id ? `https://www.youtube.com/watch?v=${id}` : video.videoUrl || "/videos";
}

type LocalCartItem = { productId: number; quantity: number; variantId?: number };
const CUSTOMER_SESSION_STORAGE_KEY = "prepasole-remembered-customer";

function readCart(): LocalCartItem[] {
  try {
    return JSON.parse(localStorage.getItem("prepasole-cart") || "[]");
  } catch {
    return [];
  }
}

function writeCart(items: LocalCartItem[]) {
  localStorage.setItem("prepasole-cart", JSON.stringify(items));
  window.dispatchEvent(new Event("prepasole-cart-updated"));
}

function addToCart(productId: number, quantity = 1, variantId?: number) {
  const items = readCart();
  const existing = items.find((item) => item.productId === productId && item.variantId === variantId);
  if (existing) {
    existing.quantity += quantity;
  } else {
    items.push({ productId, quantity, variantId });
  }
  writeCart(items);
}

function clampQuantity(value: number, min = 1, max?: number) {
  const lower = Math.max(1, Math.floor(min || 1));
  const upper = typeof max === "number" && max > 0 ? Math.floor(max) : undefined;
  const numeric = Number.isFinite(value) ? Math.floor(value) : lower;
  return Math.min(upper ?? numeric, Math.max(lower, numeric));
}

function QuantityStepper({
  value,
  onChange,
  min = 1,
  max,
  ariaLabel = "Quantity",
  className = "",
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  ariaLabel?: string;
  className?: string;
}) {
  const safeValue = clampQuantity(value, min, max);
  const [draft, setDraft] = useState(String(safeValue));

  useEffect(() => {
    setDraft(String(safeValue));
  }, [safeValue]);

  function commit(nextValue: string) {
    const parsed = Number(nextValue);
    const next = clampQuantity(parsed, min, max);
    setDraft(String(next));
    onChange(next);
  }

  function updateDraft(nextValue: string) {
    const digits = nextValue.replace(/[^\d]/g, "");
    setDraft(digits);
    if (digits) commit(digits);
  }

  function step(delta: number) {
    const next = clampQuantity(safeValue + delta, min, max);
    setDraft(String(next));
    onChange(next);
  }

  const isAtMin = safeValue <= clampQuantity(min, min, max);
  const isAtMax = typeof max === "number" && max > 0 && safeValue >= max;

  return (
    <div className={`inline-flex h-12 min-w-[150px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}>
      <button
        type="button"
        onClick={() => step(-1)}
        disabled={isAtMin}
        className="grid w-11 place-items-center border-r border-slate-200 text-[#0d3e83] transition hover:bg-slate-50 disabled:text-slate-300"
        aria-label={`Decrease ${ariaLabel.toLowerCase()}`}
      >
        <Minus className="h-4 w-4" />
      </button>
      <input
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        value={draft}
        onChange={(event) => updateDraft(event.target.value)}
        onBlur={() => commit(draft)}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur();
        }}
        aria-label={ariaLabel}
        className="min-w-0 flex-1 bg-white px-2 text-center text-lg font-black text-slate-900 outline-none"
      />
      <button
        type="button"
        onClick={() => step(1)}
        disabled={isAtMax}
        className="grid w-11 place-items-center border-l border-slate-200 text-[#0d3e83] transition hover:bg-slate-50 disabled:text-slate-300"
        aria-label={`Increase ${ariaLabel.toLowerCase()}`}
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}

function readRememberedCustomer(): CustomerSession | null {
  try {
    const raw = JSON.parse(localStorage.getItem(CUSTOMER_SESSION_STORAGE_KEY) || "null");
    if (!raw || (!raw.phone && !raw.email)) return null;
    return {
      name: String(raw.name || "Customer"),
      phone: String(raw.phone || ""),
      email: String(raw.email || ""),
    };
  } catch {
    return null;
  }
}

function rememberCustomer(customer: CustomerSession | null) {
  if (!customer) {
    localStorage.removeItem(CUSTOMER_SESSION_STORAGE_KEY);
    return;
  }
  localStorage.setItem(CUSTOMER_SESSION_STORAGE_KEY, JSON.stringify({
    name: customer.name || "Customer",
    phone: customer.phone || "",
    email: customer.email || "",
  }));
}

function money(value: number) {
  return `Rs. ${Math.round(value).toLocaleString("en-IN")}`;
}

function deliverySlabStart(settings: SiteSettings["taxDelivery"]) {
  return Math.max(0, Number(settings.minimumOrderAmount || 500));
}

function estimatedDeliveryCharge(subtotal: number, settings: SiteSettings["taxDelivery"]) {
  const freeDeliveryAbove = Number(settings.freeDeliveryAbove || 0);
  if (freeDeliveryAbove > 0 && subtotal >= freeDeliveryAbove) return 0;
  return subtotal < deliverySlabStart(settings)
    ? Number(settings.deliveryChargeBelow500 || 0)
    : Number(settings.deliveryChargeAbove500 || settings.deliveryCharge || 0);
}

function deliveryMiddleSlabLabel(settings: SiteSettings["taxDelivery"]) {
  const start = deliverySlabStart(settings);
  const freeDeliveryAbove = Number(settings.freeDeliveryAbove || 0);
  if (freeDeliveryAbove > start) return `Delivery ${money(start)} to below ${money(freeDeliveryAbove)}`;
  return `Delivery ${money(start)} and above`;
}

function formatDateTime(value = "") {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString("en-IN");
}

const orderStatusOptions: OrderStatus[] = ["Pending", "Confirmed", "Paid", "Processing", "Upcoming Delivery", "Shipped", "Delivered", "Cancelled", "Refunded"];
const paymentStatusOptions: PaymentStatus[] = ["Pending", "COD", "Manual verification pending", "Paid", "Failed"];
const careerJobStatusOptions: CareerJobStatus[] = ["Draft", "Open", "Closed"];
const careerApplicationStatusOptions: CareerApplicationStatus[] = ["New", "Reviewed", "Shortlisted", "Rejected", "Hired"];
const deliveryProgressSteps = ["Pending", "Processing", "Upcoming Delivery", "Delivered"];

function orderStatusMeta(status: string) {
  if (status === "Delivered") return { label: "Delivered", note: "Order delivered successfully.", className: "bg-emerald-50 text-emerald-700 border-emerald-200", step: 3 };
  if (status === "Upcoming Delivery" || status === "Shipped") return { label: status, note: "Order is ready for delivery.", className: "bg-blue-50 text-blue-700 border-blue-200", step: 2 };
  if (status === "Processing" || status === "Paid") return { label: status, note: "Order is being packed and processed.", className: "bg-amber-50 text-amber-700 border-amber-200", step: 1 };
  if (status === "Cancelled" || status === "Refunded") return { label: status, note: "Order is not active.", className: "bg-red-50 text-red-700 border-red-200", step: -1 };
  return { label: status || "Pending", note: "Order received. Admin will process it soon.", className: "bg-[#fffaf0] text-[#805f13] border-[#f4d883]", step: 0 };
}

function OrderStatusBadge({ status }: { status: string }) {
  const meta = orderStatusMeta(status);
  return (
    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-black ${meta.className}`}>
      {meta.label}
    </span>
  );
}

function OrderProgress({ status }: { status: string }) {
  const meta = orderStatusMeta(status);
  if (meta.step < 0) {
    return (
      <div className={`rounded-2xl border p-4 text-sm font-semibold ${meta.className}`}>
        {meta.note}
      </div>
    );
  }

  return (
    <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-4">
      {deliveryProgressSteps.map((label, index) => {
        const isDone = index <= meta.step;
        return (
          <div key={label} className="flex items-center gap-3 sm:block">
            <div className={`grid h-8 w-8 place-items-center rounded-full text-xs font-black sm:mx-auto ${isDone ? "bg-[#0d3e83] text-white" : "bg-slate-100 text-slate-400"}`}>
              {index + 1}
            </div>
            <p className={`text-sm font-black sm:mt-2 sm:text-center ${isDone ? "text-[#0d3e83]" : "text-slate-400"}`}>{label}</p>
          </div>
        );
      })}
    </div>
  );
}

function PrimaryButton({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} className="prepasole-shine-button inline-flex items-center gap-2 rounded-full bg-[#0d3e83] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-950/10">
      {children}
    </a>
  );
}

function EnergySparkLayer() {
  return (
    <div className="prepasole-energy-field" aria-hidden="true">
      {Array.from({ length: 12 }).map((_, index) => (
        <span key={index} className="prepasole-spark" />
      ))}
      <span className="prepasole-energy-line" />
    </div>
  );
}

function SiteHeader({ data }: { data: BootstrapData }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(readCart().reduce((sum, item) => sum + item.quantity, 0));
  const [customer, setCustomer] = useState<CustomerSession | null>(null);
  const navItems = [
    ["Home", "/"],
    ["About Us", "/about-us"],
    ["Services", "/services"],
    ["Products", "/products"],
    ["Blogs", "/blogs"],
    ["Career", "/career"],
    ["Gallery", "/gallery"],
    ["Videos", "/videos"],
    ["FAQ", "/faq"],
    ["Contact", "/contact"],
    ["My Account", "/my-account"],
  ];

  useEffect(() => {
    const update = () => setCartCount(readCart().reduce((sum, item) => sum + item.quantity, 0));
    window.addEventListener("prepasole-cart-updated", update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener("prepasole-cart-updated", update);
      window.removeEventListener("storage", update);
    };
  }, []);

  useEffect(() => {
    const loadCustomer = () => api<{ customer: CustomerSession | null }>("/api/customer/me")
      .then((value) => setCustomer(value.customer))
      .catch(() => setCustomer(null));
    loadCustomer();
    window.addEventListener("prepasole-customer-updated", loadCustomer);
    return () => window.removeEventListener("prepasole-customer-updated", loadCustomer);
  }, []);

  async function logoutCustomer() {
    try {
      await api<{ success: boolean }>("/api/customer/logout", { method: "POST" });
    } catch {
      // Session may already be expired; clear local header state either way.
    }
    setCustomer(null);
    window.dispatchEvent(new Event("prepasole-customer-updated"));
    if (window.location.pathname === "/my-account") window.location.reload();
  }

  return (
    <header className="sticky top-0 z-[100] border-b border-slate-200/80 bg-white/95 backdrop-blur-xl w-full">
      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2 sm:gap-4 py-2 sm:py-3">
          <a href="/" className="flex min-w-0 max-w-[65%] sm:max-w-none items-center gap-2 sm:gap-3">
            <img src={logoImage} alt="Prepasole logo" className="h-9 w-9 sm:h-12 sm:w-12 flex-shrink-0 rounded-full object-contain" />
            <div className="min-w-0">
              <p className="font-['Cinzel'] text-sm sm:text-xl font-bold tracking-tight sm:tracking-normal truncate" style={{ color: data.settings.primaryColor }}>{data.settings.brandName}</p>
            </div>
          </a>

          <div className="hidden items-center gap-2 lg:flex">
            <a href="/admin" className="inline-flex whitespace-nowrap rounded-full border border-[#0d3e83]/10 bg-white px-4 py-2 text-sm font-bold text-[#0d3e83] shadow-sm">
              Admin
            </a>
            <a href="/my-account" className="inline-flex whitespace-nowrap rounded-full border border-[#0d3e83]/10 bg-white px-4 py-2 text-sm font-bold text-[#0d3e83] shadow-sm">
              {customer ? "My Account" : "Login"}
            </a>
            {customer && (
              <button type="button" onClick={logoutCustomer} className="inline-flex whitespace-nowrap rounded-full border border-red-100 bg-red-50 px-4 py-2 text-sm font-bold text-red-600 shadow-sm">
                Logout
              </button>
            )}
            <a href="/cart" className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[#0d3e83]/10 bg-white px-4 py-2 text-sm font-bold text-[#0d3e83] shadow-sm">
              <ShoppingCart className="h-4 w-4" />
              Cart ({cartCount})
            </a>
            <a href={phoneLink(data.settings)} className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[#0d3e83]/15 px-4 py-2 text-sm font-bold text-[#0d3e83]">
              <Phone className="h-4 w-4" />
              Call Now
            </a>
            <a href={whatsappLink(data.settings)} className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#0d3e83] px-5 py-2.5 text-sm font-bold text-white shadow-sm">
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
          </div>

          <div className="flex flex-none items-center gap-2 lg:hidden">
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0d3e83]"
              onClick={() => setMenuOpen((value) => !value)}
              aria-label="Open navigation menu"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <a
              href="/cart"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#0d3e83] text-white shadow-lg shadow-blue-950/10"
              aria-label={`Open cart with ${cartCount} items`}
            >
              <ShoppingCart className="h-5 w-5" />
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-[#c9a24a] px-1 text-[10px] font-black leading-none text-[#092b5c]">
                {cartCount}
              </span>
            </a>
          </div>
        </div>

        <nav className="hidden items-center justify-center gap-1 border-t border-slate-100 py-2.5 lg:flex xl:gap-2">
          {navItems.map(([label, href]) => (
            <a key={label} href={href} className="whitespace-nowrap rounded-full px-3 py-2 text-sm font-bold text-slate-600 transition hover:bg-[#f7f9fb] hover:text-[#0d3e83] xl:px-4">
              {label}
            </a>
          ))}
        </nav>
      </div>

      {menuOpen && (
        <div className="border-t border-slate-100 bg-white px-4 py-3 lg:hidden">
          <div className="grid gap-2">
            {navItems.map(([label, href]) => (
              <a key={label} href={href} onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                {label}
              </a>
            ))}
            <a href="/admin" className="rounded-lg px-3 py-2 text-sm font-semibold text-[#0d3e83] hover:bg-slate-50">
              Admin
            </a>
            <a href="/my-account" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2 text-sm font-semibold text-[#0d3e83] hover:bg-slate-50">
              {customer ? "My Account" : "Login"}
            </a>
            {customer && (
              <button type="button" onClick={logoutCustomer} className="rounded-lg px-3 py-2 text-left text-sm font-semibold text-red-600 hover:bg-red-50">
                Logout
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

function SkeletonBlock({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-2xl bg-slate-200/80 ${className}`} />;
}

function PublicSiteSkeleton() {
  return (
    <div className="min-h-screen bg-white px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <SkeletonBlock className="h-12 w-12 rounded-full" />
            <SkeletonBlock className="h-7 w-44" />
          </div>
          <div className="hidden gap-3 md:flex">
            <SkeletonBlock className="h-10 w-24 rounded-full" />
            <SkeletonBlock className="h-10 w-28 rounded-full" />
            <SkeletonBlock className="h-10 w-32 rounded-full" />
          </div>
        </div>
        <div className="mt-16 grid min-h-[70vh] items-center gap-10 lg:grid-cols-2">
          <div>
            <SkeletonBlock className="h-10 w-48 rounded-full" />
            <SkeletonBlock className="mt-8 h-16 w-full max-w-2xl" />
            <SkeletonBlock className="mt-4 h-16 w-5/6" />
            <SkeletonBlock className="mt-8 h-6 w-4/5" />
            <SkeletonBlock className="mt-3 h-6 w-3/5" />
            <div className="mt-8 flex flex-wrap gap-3">
              <SkeletonBlock className="h-12 w-36 rounded-full" />
              <SkeletonBlock className="h-12 w-36 rounded-full" />
              <SkeletonBlock className="h-12 w-40 rounded-full" />
            </div>
          </div>
          <SkeletonBlock className="aspect-[4/5] w-full rounded-[2rem]" />
        </div>
      </div>
    </div>
  );
}

function HomeLowerSkeleton() {
  return (
    <div className="bg-[#f7f9fb] px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-3">
        <SkeletonBlock className="h-52" />
        <SkeletonBlock className="h-52" />
        <SkeletonBlock className="h-52" />
      </div>
    </div>
  );
}

function LazyRender({ children, fallback, delay = 180 }: { children: React.ReactNode; fallback?: React.ReactNode; delay?: number }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const show = () => setReady(true);
    if ("requestIdleCallback" in window) {
      const id = (window as any).requestIdleCallback(show, { timeout: delay + 600 });
      return () => (window as any).cancelIdleCallback(id);
    }
    const timer = globalThis.setTimeout(show, delay);
    return () => globalThis.clearTimeout(timer);
  }, [delay]);

  return ready ? <>{children}</> : <>{fallback || null}</>;
}

function PublicSite() {
  const [data, setData] = useState<BootstrapData>(emptyBootstrap);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openFaq, setOpenFaq] = useState(0);
  const [bookingService, setBookingService] = useState<Service | null>(null);
  const [homeBlogQuery, setHomeBlogQuery] = useState("");
  const [generatedBlogDetail, setGeneratedBlogDetail] = useState<Blog | null>(null);
  const [generatedBlogLoading, setGeneratedBlogLoading] = useState(false);
  const [generatedBlogError, setGeneratedBlogError] = useState("");
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    serviceRequired: "Shoe Cleaning & Polishing",
    productRequired: "",
    address: "",
    floorType: "",
    approxAreaSqFt: "",
    preferredDate: "",
    preferredTime: "",
    attachmentUrl: "",
    message: "",
  });
  const [submitState, setSubmitState] = useState("");

  function submitHomeBlogSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = homeBlogQuery.trim();
    window.location.href = query ? `/blogs?q=${encodeURIComponent(query)}` : "/blogs";
  }

  useEffect(() => {
    api<BootstrapData>("/api/bootstrap")
      .then((value) => {
        setData(value);
        setError("");
      })
      .catch((err) => setError(err.message || "Failed to load website data"))
      .finally(() => setLoading(false));
  }, []);

  const path = window.location.pathname;
  const [, routeType, routeSlug] = path.split("/");
  const detail = useMemo(() => {
    const [, type, slug] = path.split("/");
    if (!slug) return null;
    if (type === "services") return { type, row: data.services.find((item) => item.slug === slug) };
    if (type === "products") return { type, row: data.products.find((item) => item.slug === slug) };
    if (type === "blogs" || type === "blog") return { type: "blogs", row: data.blogs.find((item) => item.slug === slug) };
    return null;
  }, [data, path]);
  const isBlogDetailRoute = (routeType === "blogs" || routeType === "blog") && Boolean(routeSlug);

  useEffect(() => {
    if (!isBlogDetailRoute || loading || detail?.row) {
      setGeneratedBlogDetail(null);
      setGeneratedBlogError("");
      setGeneratedBlogLoading(false);
      return;
    }

    setGeneratedBlogLoading(true);
    setGeneratedBlogError("");
    api<Blog>(`/api/blogs/${encodeURIComponent(routeSlug)}`)
      .then((blog) => setGeneratedBlogDetail(blog))
      .catch((err) => {
        setGeneratedBlogDetail(null);
        setGeneratedBlogError(err.message || "Blog not found");
      })
      .finally(() => setGeneratedBlogLoading(false));
  }, [detail?.row, isBlogDetailRoute, loading, routeSlug]);

  async function submitEnquiry() {
    setSubmitState("Sending...");
    try {
      await api<Lead>("/api/leads", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          requirementType: form.productRequired ? "Product" : form.serviceRequired ? "Service" : "General",
          attachments: form.attachmentUrl ? [form.attachmentUrl] : [],
        }),
      });
      setSubmitState("Enquiry saved in backend.");
      setForm({ ...form, name: "", phone: "", email: "", address: "", floorType: "", approxAreaSqFt: "", preferredDate: "", preferredTime: "", attachmentUrl: "", message: "" });
    } catch (err: any) {
      setSubmitState(err.message || "Could not submit enquiry");
    }
  }

  if (loading) {
    return <PublicSiteSkeleton />;
  }

  if (path === "/cart") return <CartPage data={data} />;
  if (path === "/checkout") return <CheckoutPage data={data} />;
  if (path === "/order-success") return <OrderSuccessPage data={data} />;
  if (path === "/about-us" || path === "/about") return <AboutPage data={data} />;
  if (path === "/services") return <ServicesPage data={data} />;
  if (path === "/products") return <ProductsPage data={data} />;
  if (path === "/blogs" || path === "/blog") return <BlogsPage data={data} />;
  if (path === "/career" || path === "/careers" || path === "/carer" || path === "/carerl") return <CareerPage data={data} />;
  if (["career", "careers", "carer", "carerl"].includes(routeType) && routeSlug) return <CareerDetailPage data={data} slug={routeSlug} />;
  if (path === "/gallery") return <GalleryPage data={data} />;
  if (path === "/videos") return <VideosPage data={data} />;
  if (path === "/faq") return <FaqPage data={data} />;
  if (path === "/contact") return <ContactPage data={data} />;
  if (path === "/my-account") return <MyAccountPage data={data} />;
  if (["/privacy", "/privacy-policy"].includes(path)) return <PolicyPage data={data} type="privacy" />;
  if (["/terms", "/terms-and-conditions"].includes(path)) return <PolicyPage data={data} type="terms" />;
  if (["/refund", "/refund-policy"].includes(path)) return <PolicyPage data={data} type="refund" />;
  if (["/shipping", "/shipping-policy"].includes(path)) return <PolicyPage data={data} type="shipping" />;
  if (path === "/sitemap") return <SitemapPage data={data} />;

  if (detail?.row) {
    return <DetailPage data={data} detail={detail as any} />;
  }
  if (generatedBlogDetail) {
    return <BlogDetailPage data={data} blog={generatedBlogDetail} />;
  }
  if (isBlogDetailRoute && generatedBlogLoading) {
    return <PublicSiteSkeleton />;
  }
  if (isBlogDetailRoute && generatedBlogError) {
    return <BlogsPage data={data} />;
  }

  const hero = data.banners[0];

  const isSectionEnabled = (key: string) => data.homepageSectionSettings.find((s) => s.sectionKey === key)?.isEnabled !== false;

  return (
    <div className="min-h-screen bg-[#f7f9fb] text-slate-900">
      <SiteHeader data={data} />

      {error && <div className="bg-amber-50 px-4 py-3 text-center text-sm font-semibold text-amber-800">{error}</div>}

      <main id="home">
        <HeroSlider data={data} hero={hero} />
        
        {isSectionEnabled("homepage_tiles") && <HomepageTilesSection tiles={data.homepageTiles} data={data} />}
        
        {isSectionEnabled("our_collection") && <OurCollectionSection data={data} />}

        {isSectionEnabled("video_reels") && (() => {
          const setting = data.homepageSectionSettings.find(s => s.sectionKey === "video_reels");
          return (
            <VideoReelSection
              videos={data.videos}
              products={data.products}
              eyebrow="WATCH AND LEARN"
              title={setting?.title || "OUR VIDEOS"}
              subtitle="Watch short video reels featuring our footwear collection, styling tips, and shoe craftsmanship in action."
            />
          );
        })()}
        
        {isSectionEnabled("categories") && <CategoryCardsSection categories={data.categories} data={data} />}

        {isSectionEnabled("about") && <AboutSection data={data} />}

        <LazyRender fallback={<HomeLowerSkeleton />}>

          <section className="bg-white px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <SectionHeading eyebrow="Gallery" title={data.homepageSectionSettings.find(s => s.sectionKey === "gallery")?.title || "Before-after shoe polishing results and product photos"} actionHref="/gallery" actionText="View Gallery" />
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              {data.gallery.slice(0, 4).map((item) => (
                <a key={item.id} href="/gallery" className="prepasole-card-shine overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <div className="aspect-[4/3] bg-cover bg-center" style={{ backgroundImage: `url(${item.imageUrl})` }} />
                  <div className="p-4">
                    <p className="font-bold text-slate-900">{item.title}</p>
                    <p className="mt-1 text-sm text-slate-500">{item.caption}</p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>



          <section id="blogs" className="bg-white px-4 py-20 sm:px-6 lg:px-8 border-b border-slate-100">
          <div className="mx-auto max-w-7xl">
            {/* Top Line: Header & Search Section */}
            <div className="mb-12 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between border-b border-slate-100 pb-8">
              <div className="max-w-2xl">
                <span className="inline-flex rounded-full bg-[#fffaf0] border border-[#f5e6cc] px-3.5 py-1 text-xs font-black uppercase tracking-[0.16em] text-[#805f13]">
                  SHOE CARE INSIGHTS
                </span>
                <h2 className="mt-3 font-['Cinzel'] text-3xl font-bold tracking-tight text-[#092b5c] sm:text-4xl">
                  {data.homepageSectionSettings.find(s => s.sectionKey === "blogs")?.title || "Helpful Shoe Care Guides For Customers"}
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Discover expert shoe maintenance tips, cleaning guides, leather restoration advice, and footwear care articles.
                </p>
              </div>

              {/* Search Form */}
              <form onSubmit={submitHomeBlogSearch} className="flex w-full max-w-md gap-2 rounded-full bg-slate-50 p-2 shadow-xs ring-1 ring-slate-200 focus-within:ring-2 focus-within:ring-[#0d3e83] focus-within:bg-white transition-all">
                <div className="flex flex-1 items-center gap-3 pl-4">
                  <Search className="h-5 w-5 text-slate-400" />
                  <input
                    type="text"
                    value={homeBlogQuery}
                    onChange={(event) => setHomeBlogQuery(event.target.value)}
                    placeholder="Search cleaning, polish, leather..."
                    className="min-w-0 flex-1 bg-transparent py-2.5 text-sm font-semibold outline-none placeholder:text-slate-400"
                  />
                </div>
                <button type="submit" className="rounded-full bg-[#0d3e83] hover:bg-[#092b5c] px-6 py-2.5 text-xs font-bold text-white shadow-sm transition-all">
                  Search
                </button>
              </form>
            </div>

            {/* Below Line: Full-Width Grid of Blog Cards */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {data.blogs.slice(0, 3).map((blog) => (
                <BlogCard key={blog.id} blog={blog} />
              ))}
            </div>
          </div>
        </section>

          <section className="bg-[#f7f9fb] px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2">
            {isSectionEnabled("testimonials") ? <Testimonials testimonials={data.testimonials} /> : <div />}
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#c9a24a]">{data.homepageSectionSettings.find(s => s.sectionKey === "faq")?.title || "FAQ"}</p>
              <div className="mt-5 space-y-3">
                {data.faqs.map((faq, index) => (
                  <div key={faq.id} className="rounded-2xl border border-slate-200 bg-white">
                    <button type="button" className="flex w-full items-center justify-between gap-4 p-5 text-left font-bold text-slate-900" onClick={() => setOpenFaq(openFaq === index ? -1 : index)}>
                      {faq.question}
                      <ChevronDown className={`h-5 w-5 flex-none transition ${openFaq === index ? "rotate-180" : ""}`} />
                    </button>
                    {openFaq === index && <p className="px-5 pb-5 text-sm leading-7 text-slate-600">{faq.answer}</p>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

          <section id="contact" className="bg-white px-3 py-10 sm:px-6 sm:py-20 overflow-hidden">
          <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.85fr_1.15fr] min-w-0 max-w-full">
            <div className="min-w-0 max-w-full">
              <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.18em] text-[#c9a24a]">{data.homepageSectionSettings.find(s => s.sectionKey === "contact")?.title || "Contact"}</p>
              <h2 className="mt-2 font-['Cinzel'] text-2xl font-bold tracking-tight text-[#092b5c] sm:text-4xl leading-tight break-words max-w-full">
                Book a service or enquire about products
              </h2>
              <p className="mt-3 leading-relaxed text-sm sm:text-base text-slate-600 break-words max-w-full">
                Share your shoe type, material, location, and requirement. The Prepasole team can guide you on the right polishing, cleaning, or product solution.
              </p>
              <div className="mt-6 grid gap-3 min-w-0 max-w-full">
                <a href={phoneLink(data.settings)} className="flex items-center gap-3 rounded-2xl border border-slate-200 p-3.5 text-sm font-bold text-slate-800 min-w-0 max-w-full overflow-hidden">
                  <Phone className="h-4 w-4 flex-none text-[#0d3e83]" /> <span className="truncate">{data.settings.contact.phone}</span>
                </a>
                <a href={whatsappLink(data.settings)} className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-bold text-emerald-700 min-w-0 max-w-full overflow-hidden">
                  <MessageCircle className="h-4 w-4 flex-none" /> <span>WhatsApp Now</span>
                </a>
              </div>
            </div>

            <form className="rounded-2xl sm:rounded-3xl border border-slate-200 bg-[#fbfcfe] p-4 sm:p-6 shadow-sm min-w-0 max-w-full overflow-hidden" onSubmit={(event) => event.preventDefault()}>
              <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 min-w-0 max-w-full">
                <TextInput label="Name" value={form.name} onChange={(value) => setForm({ ...form, name: value })} placeholder="Your name" />
                <TextInput label="Phone" value={form.phone} onChange={(value) => setForm({ ...form, phone: value })} placeholder="Phone number" />
                <label className="grid gap-2 text-sm font-bold text-slate-700 min-w-0 max-w-full">
                  Service
                  <select className="w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 sm:px-4 sm:py-3 text-sm font-medium outline-none focus:border-[#0d3e83]" value={form.serviceRequired} onChange={(event) => setForm({ ...form, serviceRequired: event.target.value })}>
                    {data.services.map((service) => (
                      <option key={service.id}>{service.title}</option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-2 text-sm font-bold text-slate-700 min-w-0 max-w-full">
                  Product
                  <select className="w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 sm:px-4 sm:py-3 text-sm font-medium outline-none focus:border-[#0d3e83]" value={form.productRequired} onChange={(event) => setForm({ ...form, productRequired: event.target.value })}>
                    <option value="">No product selected</option>
                    {data.products.map((product) => (
                      <option key={product.id}>{product.name}</option>
                    ))}
                  </select>
                </label>
                <TextInput label="Email" value={form.email} onChange={(value) => setForm({ ...form, email: value })} placeholder="Email address" />
                <TextInput label="Location" value={form.address} onChange={(value) => setForm({ ...form, address: value })} placeholder="Area or city" />
                <TextInput label="Shoe Type / Material" value={form.floorType} onChange={(value) => setForm({ ...form, floorType: value })} placeholder="Leather, Suede, Canvas, Sneaker..." />
                <TextInput label="Number of Pairs" value={form.approxAreaSqFt} onChange={(value) => setForm({ ...form, approxAreaSqFt: value })} placeholder="Example: 2" />
                <TextInput label="Preferred Date" value={form.preferredDate} onChange={(value) => setForm({ ...form, preferredDate: value })} placeholder="DD/MM/YYYY" />
                <TextInput label="Preferred Time" value={form.preferredTime} onChange={(value) => setForm({ ...form, preferredTime: value })} placeholder="Morning / evening" />
                <div className="sm:col-span-2">
                  <TextInput label="Photo / Video Link (Optional)" value={form.attachmentUrl} onChange={(value) => setForm({ ...form, attachmentUrl: value })} placeholder="Paste Google Drive or image link" />
                </div>
              </div>
              <label className="mt-4 grid gap-2 text-sm font-bold text-slate-700 min-w-0 max-w-full">
                Message
                <textarea className="w-full min-w-0 min-h-28 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 sm:px-4 sm:py-3 text-sm font-medium outline-none focus:border-[#0d3e83]" value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} placeholder="Tell us about your shoe type, material, or product need" />
              </label>
              <button type="button" onClick={submitEnquiry} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0d3e83] px-5 py-3 text-sm font-bold text-white">
                Send Enquiry <ArrowRight className="h-4 w-4" />
              </button>
              {submitState && <p className="mt-3 rounded-xl bg-white p-3 text-sm font-semibold text-[#0d3e83]">{submitState}</p>}
            </form>
          </div>
          </section>
        </LazyRender>
      </main>

      <ServiceBookingModal service={bookingService} onClose={() => setBookingService(null)} />
      <SiteFooter data={data} />
      <FloatingActions settings={data.settings} />
      <CustomerChatWidget />
    </div>
  );
}

function SectionHeading({ eyebrow, title, actionHref, actionText }: { eyebrow: string; title: string; actionHref?: string; actionText?: string }) {
  return (
    <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#c9a24a]">{eyebrow}</p>
        <h2 className="mt-3 max-w-4xl font-['Cinzel'] text-3xl font-semibold tracking-normal text-[#092b5c] sm:text-4xl">{title}</h2>
      </div>
      {actionHref && actionText && (
        <a href={actionHref} className="inline-flex w-fit items-center gap-2 rounded-full bg-slate-900 px-5 py-3 text-sm font-bold text-white">
          {actionText} <ArrowRight className="h-4 w-4" />
        </a>
      )}
    </div>
  );
}

function AboutSection({ data }: { data: BootstrapData }) {
  const setting = data.homepageSectionSettings?.find((s) => s.sectionKey === "about") as any;
  const [isPlaying, setIsPlaying] = useState(false);

  const title = setting?.title || "Professional shoe care and footwear that lasts.";
  const subtitle = (setting?.subtitle || "ABOUT PREPASOLE").replace(/& NKB ENTERPRISES/gi, "").replace(/✨/gi, "").trim();
  const content = setting?.content || "Prepasole provides professional shoe cleaning, polishing, restoration, and footwear care products. Our mission is to engineer high-grade shoe care solutions built for comfort, shine, and longevity while delivering expert care techniques across every material.";
  const rawVideoUrl = setting?.videoUrl || "https://youtu.be/ke4P3xLM16o?si=KY_Yub3bZaX6MwiZ";
  const embedUrl = youtubeEmbedUrl(rawVideoUrl);
  const posterUrl = youtubeThumbnail(rawVideoUrl, "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1200&q=85");

  const defaultFeatures = [
    "Proper Craftsmanship Techniques",
    "Certified High-Grade Materials",
    "Complete Care For Every Shoe Type",
    "100% Quality & Service Guarantee"
  ];

  const rawFeatures = setting?.features;
  const features: string[] = Array.isArray(rawFeatures)
    ? rawFeatures
    : typeof rawFeatures === "string" && rawFeatures.trim()
    ? rawFeatures.split("\n").map((s: string) => s.trim()).filter(Boolean)
    : defaultFeatures;

  const featureIcons = [CheckCircle2, BadgeCheck, ShieldCheck, Gem];

  return (
    <section id="about" className="bg-[#f8fafc] px-4 py-20 sm:px-6 lg:px-8 border-y border-slate-200/60">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          {/* Left Column: Brand Motto & Feature Cards */}
          <div className="lg:col-span-5">
            <span className="inline-flex items-center rounded-full bg-[#fffaf0] border border-[#f5e6cc] px-4 py-1.5 text-xs font-black uppercase tracking-[0.16em] text-[#805f13] shadow-xs">
              {subtitle}
            </span>

            <h2 className="mt-4 font-['Cinzel'] text-2xl sm:text-4xl font-bold tracking-tight text-[#092b5c] sm:leading-tight break-words max-w-full">
              {title}
            </h2>

            <p className="mt-4 text-sm sm:text-base leading-7 text-slate-600 break-words max-w-full">
              {content}
            </p>

            {/* Feature Cards Grid (No Emojis) */}
            <div className="mt-6 sm:mt-8 grid gap-3 sm:gap-4 sm:grid-cols-2">
              {features.map((item, idx) => {
                const cleanText = item.replace(/^([^\s\w\d]+)\s*/, "").trim();
                const IconComponent = featureIcons[idx % featureIcons.length];

                return (
                  <div
                    key={`${item}-${idx}`}
                    className="flex items-center gap-3 sm:gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-3.5 sm:p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md hover:border-[#0d3e83]/30 min-w-0 max-w-full"
                  >
                    <span className="grid h-9 w-9 sm:h-10 sm:w-10 flex-none place-items-center rounded-xl bg-[#fffaf0] border border-[#f5e6cc] shadow-xs">
                      <IconComponent className="h-4 w-4 sm:h-5 sm:w-5 text-[#0d3e83]" />
                    </span>
                    <span className="text-xs font-bold leading-snug text-slate-800 break-words">
                      {cleanText}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Video Poster Cover with Interactive Play Button */}
          <div className="relative lg:col-span-7 mt-6 lg:mt-0">
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl sm:rounded-[2rem] border-2 border-slate-200 bg-slate-950 shadow-2xl shadow-blue-950/15 group">
              {isPlaying ? (
                <iframe
                  src={`${embedUrl}&autoplay=1`}
                  title="Prepasole Footwear & Shoe Care Video"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="h-full w-full"
                />
              ) : (
                <div 
                  onClick={() => setIsPlaying(true)}
                  className="relative h-full w-full cursor-pointer overflow-hidden"
                >
                  {/* High-Resolution Video Poster Image */}
                  <img
                    src={posterUrl}
                    alt="Prepasole Shoe Care Video Cover"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  {/* Dark Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent" />

                  {/* Top Badge Overlay */}
                  <div className="absolute left-3 top-3 sm:left-6 sm:top-6 flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900/80 backdrop-blur-md px-2.5 py-1 sm:px-3.5 sm:py-1.5 text-[10px] sm:text-xs font-bold text-white border border-white/10 shadow-lg">
                      <Play className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#f4d883] fill-current" />
                      <span>Prepasole Brand Video</span>
                    </span>
                  </div>

                  {/* Center Glowing Play Button */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-3 sm:p-6 text-center">
                    <div className="group/play flex items-center justify-center">
                      <span className="absolute h-14 w-14 sm:h-20 sm:w-20 rounded-full bg-[#f4d883]/40 animate-ping" />
                      <button
                        type="button"
                        className="relative z-10 grid h-12 w-12 sm:h-20 sm:w-20 place-items-center rounded-full bg-[#0d3e83] text-white shadow-2xl transition-all duration-300 group-hover/play:scale-110 group-hover/play:bg-[#092c5d] border-2 border-white/20"
                      >
                        <Play className="h-5 w-5 sm:h-8 sm:w-8 fill-current ml-0.5 sm:ml-1" />
                      </button>
                    </div>
                    <span className="mt-2 sm:mt-4 font-bold text-[11px] sm:text-sm text-white tracking-wide shadow-xs bg-slate-900/60 backdrop-blur-md px-3 py-1 sm:px-4 sm:py-1.5 rounded-full border border-white/10">
                      Click to Watch Video
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Decorative Gold Ambient Glow behind video */}
            <div className="absolute -bottom-6 -right-6 -z-10 h-48 w-48 rounded-full bg-[#f4d883]/40 blur-3xl" />
          </div>
        </div>
      </div>
    </section>
  );
}

function VideoReelSection({
  videos,
  products = [],
  eyebrow = "WATCH AND LEARN",
  title = "OUR VIDEOS",
  subtitle = "Watch short YouTube video reels demonstrating our professional shoe cleaning, leather restoration, and daily maintenance products.",
  actionHref = "/videos",
  actionText = "View All Videos",
}: {
  videos: VideoItem[];
  products?: Product[];
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  actionHref?: string;
  actionText?: string;
}) {
  const visibleVideos = videos.filter((video) => video.isActive).slice(0, 10);
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);

  if (!visibleVideos.length) return null;

  const footwearProducts = products.filter((p) => p.id >= 7).length ? products.filter((p) => p.id >= 7) : products;

  return (
    <section className="overflow-hidden bg-white px-4 py-16 sm:px-6 lg:px-8 border-b border-slate-200/60">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-[#c9a24a]">{eyebrow}</p>
            <h2 className="mt-2 font-['Cinzel'] text-3xl font-bold tracking-tight text-[#092b5c] sm:text-4xl">{title}</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">{subtitle}</p>
          </div>
          {actionHref && actionText && (
            <a href={actionHref} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 px-5 py-2.5 text-xs font-bold text-[#0d3e83] transition-all shadow-xs">
              <span>{actionText}</span>
              <ArrowRight className="h-4 w-4" />
            </a>
          )}
        </div>
        
        {/* Campus Shoes Style Vertical Reels Row */}
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-none snap-x snap-mandatory lg:grid lg:grid-cols-6 lg:overflow-visible">
          {visibleVideos.slice(0, 6).map((video, index) => (
            <VideoReelCard
              key={`${video.id}-${index}`}
              video={video}
              product={footwearProducts[index % footwearProducts.length]}
              index={index}
              onClick={setActiveVideoId}
            />
          ))}
        </div>
      </div>

      {activeVideoId && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md"
          onClick={() => setActiveVideoId(null)}
        >
          <div 
            className="relative w-full max-w-4xl aspect-video rounded-3xl overflow-hidden bg-black shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              onClick={() => setActiveVideoId(null)} 
              className="absolute right-4 top-4 z-50 rounded-full bg-white/92 p-2 text-slate-800 hover:bg-white shadow-lg transition-transform hover:scale-105"
              aria-label="Close video"
            >
              <X className="h-5 w-5" />
            </button>
            <iframe
              src={`https://www.youtube.com/embed/${activeVideoId}?autoplay=1`}
              title="YouTube video player"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="h-full w-full"
            />
          </div>
        </div>
      )}
    </section>
  );
}

function VideoReelCard({
  video,
  product,
  index,
  onClick,
}: {
  video: VideoItem;
  product?: Product;
  index: number;
  onClick: (videoId: string) => void;
}) {
  const href = videoWatchUrl(video);
  const thumbnail = videoThumbnail(video) || product?.coverImage || "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=85";
  const videoId = youtubeVideoId(video.videoUrl);

  const handleClick = (e: React.MouseEvent) => {
    if (videoId) {
      e.preventDefault();
      onClick(videoId);
    }
  };

  const discountPrice = product?.discountPrice || (999 + index * 250);
  const mainPrice = product?.mainPrice || (1999 + index * 400);
  const productName = product?.name || video.title;
  const productImage = product?.coverImage || thumbnail;

  return (
    <a
      href={href}
      onClick={handleClick}
      className="group relative aspect-[9/16] w-[210px] flex-none snap-start overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-md transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl lg:w-auto cursor-pointer block"
    >
      {/* Full-bleed Portrait Background */}
      <img
        src={thumbnail}
        alt={video.title}
        loading="lazy"
        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-108"
      />

      {/* Dark Overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-black/30 opacity-90 transition-opacity group-hover:opacity-80" />

      {/* Play Icon */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="grid h-12 w-12 place-items-center rounded-full bg-white/90 text-[#0d3e83] shadow-lg backdrop-blur-sm transition-all duration-300 group-hover:scale-110 group-hover:bg-white">
          <Play className="ml-1 h-5 w-5 fill-current" />
        </div>
      </div>

      {/* Bottom Bar Product Info (Campus Shoes Style) */}
      <div className="absolute inset-x-0 bottom-0 p-2.5">
        <div className="flex items-center gap-2.5 rounded-xl bg-slate-950/80 p-2 border border-white/10 backdrop-blur-md shadow-lg">
          {/* Small Product Thumbnail */}
          <div className="h-10 w-10 flex-none overflow-hidden rounded-lg bg-white p-0.5 border border-slate-200">
            <img
              src={productImage}
              alt={productName}
              className="h-full w-full object-contain"
            />
          </div>
          {/* Product Title & Pricing */}
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-white leading-tight">
              {productName}
            </p>
            <div className="mt-0.5 flex items-center gap-1.5 text-[11px]">
              <span className="font-extrabold text-[#f4d883]">
                {money(discountPrice)}
              </span>
              {mainPrice && (
                <span className="text-[10px] text-slate-400 line-through">
                  {money(mainPrice)}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </a>
  );
}

type BlogContentBlock =
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "paragraph"; text: string }
  | { type: "bulletList" | "checkList" | "orderedList"; items: string[] }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "quote"; text: string };

function countWords(value = "") {
  return value.trim().split(/\s+/).filter(Boolean).length;
}

function parseTable(lines: string[]) {
  const rows = lines
    .map((line) => line.replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim()))
    .filter((row) => row.length > 1);
  const meaningfulRows = rows.filter((row) => !row.every((cell) => /^:?-{3,}:?$/.test(cell)));
  return {
    headers: meaningfulRows[0] || [],
    rows: meaningfulRows.slice(1),
  };
}

function parseBlogContent(content = ""): BlogContentBlock[] {
  const blocks: BlogContentBlock[] = [];
  const paragraphLines: string[] = [];
  let listType: "bulletList" | "checkList" | "orderedList" | null = null;
  let listItems: string[] = [];
  let tableLines: string[] = [];

  const flushParagraph = () => {
    if (!paragraphLines.length) return;
    blocks.push({ type: "paragraph", text: paragraphLines.join(" ") });
    paragraphLines.length = 0;
  };
  const flushList = () => {
    if (!listType || !listItems.length) return;
    blocks.push({ type: listType, items: listItems });
    listType = null;
    listItems = [];
  };
  const flushTable = () => {
    if (!tableLines.length) return;
    const table = parseTable(tableLines);
    if (table.headers.length) blocks.push({ type: "table", ...table });
    tableLines = [];
  };
  const flushAll = () => {
    flushParagraph();
    flushList();
    flushTable();
  };
  const addListItem = (type: "bulletList" | "checkList" | "orderedList", item: string) => {
    flushParagraph();
    flushTable();
    if (listType !== type) flushList();
    listType = type;
    listItems.push(item);
  };

  String(content || "").split("\n").forEach((rawLine) => {
    const line = rawLine.trim();
    if (!line) {
      flushAll();
      return;
    }
    if (line.startsWith("|") && line.endsWith("|")) {
      flushParagraph();
      flushList();
      tableLines.push(line);
      return;
    }
    if (line.startsWith("### ")) {
      flushAll();
      blocks.push({ type: "heading", level: 3, text: line.replace(/^###\s+/, "") });
      return;
    }
    if (line.startsWith("## ")) {
      flushAll();
      blocks.push({ type: "heading", level: 2, text: line.replace(/^##\s+/, "") });
      return;
    }
    if (/^- \[[ x]\]\s+/i.test(line)) {
      addListItem("checkList", line.replace(/^- \[[ x]\]\s+/i, ""));
      return;
    }
    if (/^\d+\.\s+/.test(line)) {
      addListItem("orderedList", line.replace(/^\d+\.\s+/, ""));
      return;
    }
    if (line.startsWith("- ")) {
      addListItem("bulletList", line.replace(/^-+\s*/, ""));
      return;
    }
    if (line.startsWith("> ")) {
      flushAll();
      blocks.push({ type: "quote", text: line.replace(/^>\s*/, "") });
      return;
    }
    flushList();
    flushTable();
    paragraphLines.push(line);
  });

  flushAll();
  return blocks;
}

function InlineBlogText({ text }: { text: string }) {
  const parts: React.ReactNode[] = [];
  const pattern = /\[([^\]]+)\]\(([^)]+)\)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text))) {
    if (match.index > lastIndex) parts.push(text.slice(lastIndex, match.index));
    const href = match[2];
    const isExternal = /^https?:\/\//.test(href);
    parts.push(
      <a key={`${href}-${match.index}`} href={href} target={isExternal ? "_blank" : undefined} rel={isExternal ? "noreferrer" : undefined} className="font-bold text-[#0d3e83] underline decoration-[#c9a24a]/50 underline-offset-4">
        {match[1]}
      </a>,
    );
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) parts.push(text.slice(lastIndex));
  return <>{parts.length ? parts : text}</>;
}

function blogContentParts(blog: Blog) {
  const blocks = parseBlogContent(blog.content);
  const paragraphs = blocks.filter((block): block is { type: "paragraph"; text: string } => block.type === "paragraph").map((block) => block.text);
  const listPoints = blocks
    .filter((block): block is { type: "bulletList" | "checkList" | "orderedList"; items: string[] } => block.type === "bulletList" || block.type === "checkList" || block.type === "orderedList")
    .flatMap((block) => block.items);
  const headings = blocks.filter((block): block is { type: "heading"; level: 2 | 3; text: string } => block.type === "heading");
  return {
    intro: paragraphs[0] || blog.shortDescription,
    paragraphs,
    points: listPoints.length ? listPoints : blog.tags,
    headings,
    blocks,
    wordCount: countWords(blog.content),
  };
}

function blogFaqSchemaItems(content = "") {
  const faqSection = String(content).split("## Frequently asked questions")[1] || "";
  return faqSection
    .split("\n### ")
    .map((chunk) => chunk.replace(/^###\s*/, "").trim())
    .filter(Boolean)
    .map((chunk) => {
      const [question, ...answerLines] = chunk.split("\n");
      return {
        question: question?.trim() || "",
        answer: answerLines.join(" ").replace(/^#+\s*/, "").trim(),
      };
    })
    .filter((item) => item.question && item.answer)
    .slice(0, 6);
}

function BlogContentRenderer({ blocks }: { blocks: BlogContentBlock[] }) {
  return (
    <div className="min-w-0 space-y-7">
      {blocks.map((block, index) => {
        if (block.type === "heading") {
          return block.level === 2 ? (
            <h2 key={`${block.text}-${index}`} className="max-w-full overflow-wrap-anywhere pt-3 font-['Cinzel'] text-[1.65rem] font-semibold leading-tight tracking-normal text-[#092b5c] sm:text-3xl">
              {block.text}
            </h2>
          ) : (
            <h3 key={`${block.text}-${index}`} className="max-w-full overflow-wrap-anywhere pt-2 text-xl font-black text-slate-900">
              {block.text}
            </h3>
          );
        }
        if (block.type === "paragraph") {
          return (
            <p key={`${block.text}-${index}`} className="max-w-full overflow-wrap-anywhere text-base leading-8 text-slate-600">
              <InlineBlogText text={block.text} />
            </p>
          );
        }
        if (block.type === "quote") {
          return (
            <blockquote key={`${block.text}-${index}`} className="rounded-2xl border-l-4 border-[#c9a24a] bg-[#fffaf0] p-5 text-base font-semibold leading-8 text-[#6f5310]">
              <InlineBlogText text={block.text} />
            </blockquote>
          );
        }
        if (block.type === "table") {
          return (
            <div key={`table-${index}`} className="-mx-2 rounded-2xl border border-slate-200 sm:mx-0">
              <div className="overflow-x-auto">
                <table className="min-w-[640px] divide-y divide-slate-200 text-left text-sm sm:min-w-full">
                  <thead className="bg-[#f7f9fb] text-xs uppercase tracking-[0.08em] text-slate-500 sm:tracking-[0.12em]">
                    <tr>
                      {block.headers.map((header) => <th key={header} className="px-3 py-3 font-black sm:px-4">{header}</th>)}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {block.rows.map((row, rowIndex) => (
                      <tr key={`${row.join("-")}-${rowIndex}`}>
                        {row.map((cell, cellIndex) => (
                          <td key={`${cell}-${cellIndex}`} className="px-3 py-3 font-semibold leading-6 text-slate-600 sm:px-4">
                            <InlineBlogText text={cell} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        }
        if (block.type === "orderedList") {
          return (
            <ol key={`ordered-${index}`} className="max-w-full space-y-3 pl-6 text-base font-semibold leading-7 text-slate-700">
              {block.items.map((item) => (
                <li key={item} className="overflow-wrap-anywhere list-decimal pl-2">
                  <InlineBlogText text={item} />
                </li>
              ))}
            </ol>
          );
        }
        return (
          <div key={`${block.type}-${index}`} className="grid min-w-0 gap-3 rounded-2xl border border-slate-200 bg-[#fbfcfe] p-4 sm:grid-cols-2 sm:p-5">
            {block.items.map((item) => (
              <p key={item} className="flex min-w-0 gap-3 overflow-wrap-anywhere text-sm font-semibold leading-6 text-slate-700">
                <CheckCircle2 className="mt-0.5 h-5 w-5 flex-none text-emerald-600" />
                <InlineBlogText text={item} />
              </p>
            ))}
          </div>
        );
      })}
    </div>
  );
}

function BlogSeoEffect({ data, blog }: { data: BootstrapData; blog: Blog }) {
  useEffect(() => {
    const upsertMeta = (selector: string, attrs: Record<string, string>) => {
      let element = document.head.querySelector<HTMLMetaElement>(selector);
      if (!element) {
        element = document.createElement("meta");
        Object.entries(attrs).forEach(([key, value]) => element?.setAttribute(key, value));
        document.head.appendChild(element);
      } else {
        Object.entries(attrs).forEach(([key, value]) => element?.setAttribute(key, value));
      }
    };
    const title = blog.seoTitle || blog.title;
    const description = blog.seoDescription || blog.shortDescription;
    document.title = title;
    upsertMeta('meta[name="description"]', { name: "description", content: description });
    upsertMeta('meta[name="keywords"]', { name: "keywords", content: blog.seoKeywords || blog.focusKeyword || "" });
    upsertMeta('meta[property="og:title"]', { property: "og:title", content: blog.openGraphTitle || title });
    upsertMeta('meta[property="og:description"]', { property: "og:description", content: blog.openGraphDescription || description });
    upsertMeta('meta[property="og:image"]', { property: "og:image", content: blog.openGraphImage || blog.featuredImage });
    upsertMeta('meta[name="twitter:card"]', { name: "twitter:card", content: "summary_large_image" });

    const faqItems = blogFaqSchemaItems(blog.content);
    const commerceSchema = blog.category === "Cleaning Products"
      ? {
        "@type": "Product",
        name: "Lizonex Marble, Granite, Tiles & Mosaic Cleaner",
        description: "Floor cleaner for marble, granite, tiles and mosaic surfaces.",
        brand: { "@type": "Brand", name: "Lizonex" },
      }
      : {
        "@type": "Service",
        name: blog.focusKeyword || blog.title,
        serviceType: blog.category,
        areaServed: ["Mumbai", "Navi Mumbai", "Thane"],
        provider: { "@type": "LocalBusiness", name: data.settings.brandName },
      };
    const schema = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Article",
          headline: blog.title,
          description,
          image: blog.featuredImage,
          author: { "@type": "Organization", name: blog.author || data.settings.brandName },
          publisher: { "@type": "Organization", name: data.settings.brandName, logo: { "@type": "ImageObject", url: data.settings.logoUrl } },
          datePublished: blog.publishedAt,
          dateModified: blog.updatedAt,
          mainEntityOfPage: blog.canonicalUrl || `/blogs/${blog.slug}`,
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "/" },
            { "@type": "ListItem", position: 2, name: "Blogs", item: "/blogs" },
            { "@type": "ListItem", position: 3, name: blog.title, item: blog.canonicalUrl || `/blogs/${blog.slug}` },
          ],
        },
        {
          "@type": "LocalBusiness",
          name: data.settings.brandName,
          telephone: data.settings.contact.phone,
          email: data.settings.contact.email,
          address: data.settings.contact.address,
          areaServed: ["Mumbai", "Navi Mumbai", "Thane"],
        },
        {
          "@type": "Organization",
          name: data.settings.brandName,
          logo: data.settings.logoUrl,
          telephone: data.settings.contact.phone,
          email: data.settings.contact.email,
          sameAs: [
            data.settings.contact.instagramLink,
            data.settings.contact.facebookLink,
            data.settings.contact.youtubeLink,
            data.settings.contact.linkedinLink,
          ].filter(Boolean),
        },
        commerceSchema,
        ...(faqItems.length ? [{
          "@type": "FAQPage",
          mainEntity: faqItems.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: { "@type": "Answer", text: item.answer },
          })),
        }] : []),
      ],
    };
    let script = document.getElementById("prepasole-blog-schema") as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement("script");
      script.type = "application/ld+json";
      script.id = "prepasole-blog-schema";
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(schema);
  }, [blog, data.settings]);

  return null;
}

function BlogCard({ blog, compact = false }: { blog: Blog; compact?: boolean }) {
  const parts = blogContentParts(blog);
  return (
    <article className="prepasole-card-shine flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-950/5">
      <a href={`/blogs/${blog.slug}`} className="block overflow-hidden bg-slate-100">
        <img src={blog.featuredImage} alt={blog.imageAlt || blog.title} loading="lazy" className={`w-full object-cover transition duration-500 hover:scale-105 ${compact ? "aspect-[16/9]" : "aspect-[16/10]"}`} />
      </a>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#c9a24a]">{blog.category}</p>
        <h2 className={`${compact ? "text-lg" : "text-xl"} mt-2 font-black leading-tight text-slate-900`}>{blog.title}</h2>
        <p className="mt-3 text-sm leading-6 text-slate-600">{parts.intro}</p>
        <div className="mt-4 grid gap-2">
          {parts.points.slice(0, 3).map((point) => (
            <p key={point} className="flex gap-2 text-sm font-semibold leading-5 text-slate-600">
              <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-emerald-600" />
              {point}
            </p>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <a href={`/blogs/${blog.slug}`} className="inline-flex items-center gap-2 rounded-full bg-[#0d3e83] px-4 py-2 text-sm font-bold text-white">
            Read Blog <ArrowRight className="h-4 w-4" />
          </a>
          <a href={`/contact?blog=${encodeURIComponent(blog.title)}`} className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-700">
            Contact Now
          </a>
        </div>
      </div>
    </article>
  );
}

function BlogDetailPage({ data, blog }: { data: BootstrapData; blog: Blog }) {
  const parts = blogContentParts(blog);
  const relatedBlogs = data.blogs.filter((item) => item.id !== blog.id && item.category === blog.category).slice(0, 3);
  const readingMinutes = Math.max(1, Math.ceil(parts.wordCount / 220));
  const tocHeadings = parts.headings.filter((heading) => heading.level === 2).slice(0, 8);

  return (
    <PageShell data={data}>
      <BlogSeoEffect data={data} blog={blog} />
      <main className="overflow-x-hidden bg-white">
        <article className="min-w-0">
          <section className="px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
            <div className="mx-auto grid max-w-7xl min-w-0 gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center">
              <div className="min-w-0">
                <a href="/blogs" className="mb-5 inline-flex text-sm font-bold text-slate-600 underline underline-offset-4">Back to Blogs</a>
                <p className="inline-flex max-w-full rounded-full bg-[#fffaf0] px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-[#805f13] sm:text-sm sm:tracking-[0.14em]">{blog.category}</p>
                <h1 className="mt-5 max-w-full overflow-wrap-anywhere font-['Cinzel'] text-[2rem] font-semibold leading-[1.12] tracking-normal text-[#092b5c] sm:text-5xl">{blog.title}</h1>
                <p className="mt-5 max-w-full overflow-wrap-anywhere text-base leading-8 text-slate-600 sm:text-lg">{blog.shortDescription}</p>
                <div className="mt-5 flex min-w-0 flex-wrap gap-2 text-[11px] font-black uppercase tracking-[0.08em] text-slate-500 sm:text-xs sm:tracking-[0.12em]">
                  <span className="rounded-full bg-slate-100 px-3 py-1">{parts.wordCount.toLocaleString("en-IN")} words</span>
                  <span className="rounded-full bg-slate-100 px-3 py-1">{readingMinutes} min read</span>
                </div>
                <div className="mt-6 flex min-w-0 flex-wrap gap-2">
                  {blog.tags.map((tag) => (
                    <span key={tag} className="max-w-full overflow-wrap-anywhere rounded-full bg-slate-100 px-3 py-1 text-[11px] font-black uppercase tracking-[0.08em] text-slate-600 sm:text-xs sm:tracking-[0.12em]">{tag}</span>
                  ))}
                </div>
                <div className="mt-8 flex min-w-0 flex-wrap gap-3">
                  <a href={`/contact?blog=${encodeURIComponent(blog.title)}`} className="inline-flex min-w-0 items-center gap-2 rounded-full bg-[#0d3e83] px-5 py-3 text-sm font-bold text-white">
                    Contact Now <ArrowRight className="h-4 w-4" />
                  </a>
                  <a href={whatsappLink(data.settings)} className="inline-flex min-w-0 items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm font-bold text-emerald-700">
                    <MessageCircle className="h-4 w-4" /> WhatsApp Now
                  </a>
                </div>
              </div>
              <div className="min-w-0 overflow-hidden rounded-3xl border border-slate-200 bg-[#f7f9fb] shadow-xl shadow-blue-950/5">
                <img src={blog.featuredImage} alt={blog.imageAlt || blog.title} className="aspect-[16/10] h-full w-full object-cover" />
              </div>
            </div>
          </section>

          <section className="bg-[#f7f9fb] px-4 py-14 sm:px-6 lg:px-8">
            <div className="mx-auto grid max-w-7xl min-w-0 gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
              <div className="min-w-0 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-8">
                <BlogContentRenderer blocks={parts.blocks} />
              </div>
              <aside className="min-w-0 h-fit space-y-5 lg:sticky lg:top-28">
                {tocHeadings.length > 0 && (
                  <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                    <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#c9a24a]">Inside This Guide</p>
                    <div className="mt-4 grid gap-3">
                      {tocHeadings.map((heading) => (
                        <p key={heading.text} className="overflow-wrap-anywhere rounded-2xl bg-[#f7f9fb] px-4 py-3 text-sm font-black text-slate-700">{heading.text}</p>
                      ))}
                    </div>
                  </div>
                )}
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                  <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#c9a24a]">Checklist</p>
                  <div className="mt-4 grid gap-3">
                    {parts.points.slice(0, 6).map((point) => (
                      <p key={point} className="flex min-w-0 gap-3 overflow-wrap-anywhere text-sm font-semibold leading-6 text-slate-700">
                        <CheckCircle2 className="mt-0.5 h-5 w-5 flex-none text-emerald-600" />
                        {point}
                      </p>
                    ))}
                  </div>
                </div>
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                  <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#c9a24a]">Need Help?</p>
                  <h2 className="mt-3 font-['Cinzel'] text-2xl font-semibold tracking-normal text-[#092b5c]">Talk to Prepasole</h2>
                  <p className="mt-4 text-sm leading-7 text-slate-600">Send your floor photos, location, area size, and problem. We will guide you for polishing, deep cleaning, or the right floor cleaner.</p>
                  <div className="mt-5 grid gap-3">
                    <a href={`/contact?blog=${encodeURIComponent(blog.title)}`} className="inline-flex justify-center rounded-full bg-[#0d3e83] px-5 py-3 text-sm font-bold text-white">Contact Now</a>
                    <a href={phoneLink(data.settings)} className="inline-flex justify-center rounded-full border border-slate-200 px-5 py-3 text-sm font-bold text-[#0d3e83]">Call Now</a>
                    <a href="/services/marble-polishing-service" className="inline-flex justify-center rounded-full border border-slate-200 px-5 py-3 text-sm font-bold text-[#0d3e83]">Marble Polishing</a>
                    <a href="/products/lizonex-floor-cleaner" className="inline-flex justify-center rounded-full border border-slate-200 px-5 py-3 text-sm font-bold text-[#0d3e83]">Lizonex Cleaner</a>
                  </div>
                </div>
              </aside>
            </div>
          </section>

          {relatedBlogs.length > 0 && (
            <section className="px-4 py-14 sm:px-6 lg:px-8">
              <div className="mx-auto max-w-7xl">
                <SectionHeading eyebrow="Related Blogs" title="More floor care guides" actionHref="/blogs" actionText="View Blogs" />
                <div className="grid gap-5 md:grid-cols-3">
                  {relatedBlogs.map((item) => <BlogCard key={item.id} blog={item} compact />)}
                </div>
              </div>
            </section>
          )}
        </article>
      </main>
    </PageShell>
  );
}

function CareerPage({ data }: { data: BootstrapData }) {
  const [jobs, setJobs] = useState<CareerJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    api<CareerJob[]>("/api/career-jobs")
      .then((rows) => {
        setJobs(rows);
        setMessage("");
      })
      .catch((err) => setMessage(err.message || "Could not load career openings"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <PageShell data={data}>
      <main className="overflow-x-hidden bg-white">
        <section className="px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div className="min-w-0">
              <p className="inline-flex rounded-full bg-[#fffaf0] px-4 py-2 text-xs font-black uppercase tracking-[0.14em] text-[#805f13]">Careers</p>
              <h1 className="mt-5 overflow-wrap-anywhere font-['Cinzel'] text-[2.4rem] font-semibold leading-tight text-[#092b5c] sm:text-5xl">
                Build your career with Prepasole
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
                Apply for marble polishing, floor cleaning, site supervision, operations, and service support roles. Every vacancy has a separate page with role details, checklist, and a simple resume form.
              </p>
              <div className="mt-7 grid gap-3 sm:grid-cols-2">
                {["Field service roles", "Supervisor openings", "Cleaner helper jobs", "Mumbai service team"].map((item) => (
                  <p key={item} className="flex gap-3 rounded-2xl border border-slate-200 bg-[#fbfcfe] p-4 text-sm font-bold text-slate-700">
                    <CheckCircle2 className="h-5 w-5 flex-none text-emerald-600" /> {item}
                  </p>
                ))}
              </div>
            </div>
            <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-[#f7f9fb] shadow-xl shadow-blue-950/5">
              <div className="aspect-[16/10] bg-[url('https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1400&q=85')] bg-cover bg-center" />
            </div>
          </div>
        </section>

        <section className="bg-[#f7f9fb] px-4 py-14 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <SectionHeading eyebrow="Open Vacancies" title="Choose the job role and apply with your resume" />
            {loading ? (
              <div className="grid gap-5 md:grid-cols-3">
                <SkeletonBlock className="h-72" />
                <SkeletonBlock className="h-72" />
                <SkeletonBlock className="h-72" />
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {jobs.map((job) => (
                  <article key={job.id} className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <p className="text-xs font-black uppercase tracking-[0.14em] text-[#c9a24a]">{job.department}</p>
                    <h2 className="mt-3 overflow-wrap-anywhere font-['Cinzel'] text-2xl font-semibold text-[#092b5c]">{job.title}</h2>
                    <p className="mt-3 text-sm leading-7 text-slate-600">{job.shortDescription}</p>
                    <div className="mt-5 grid gap-2 text-sm font-bold text-slate-700">
                      <p>Location: {job.location}</p>
                      <p>Type: {job.jobType}</p>
                      <p>Salary: {job.salaryRange}</p>
                    </div>
                    <div className="mt-5 grid gap-2">
                      {job.checklist.slice(0, 3).map((point) => (
                        <p key={point} className="flex gap-2 text-sm font-semibold leading-6 text-slate-600">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-emerald-600" /> {point}
                        </p>
                      ))}
                    </div>
                    <a href={`/career/${job.slug}`} className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-[#0d3e83] px-5 py-3 text-sm font-bold text-white">
                      View & Apply <ArrowRight className="h-4 w-4" />
                    </a>
                  </article>
                ))}
              </div>
            )}
            {!loading && !jobs.length && <p className="rounded-2xl bg-white p-6 text-sm font-bold text-slate-500">No active vacancies right now. Please check again soon.</p>}
            {message && <p className="mt-5 rounded-2xl bg-white p-4 text-sm font-bold text-red-600">{message}</p>}
          </div>
        </section>
      </main>
    </PageShell>
  );
}

function CareerDetailPage({ data, slug }: { data: BootstrapData; slug: string }) {
  const [job, setJob] = useState<CareerJob | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [applyOpen, setApplyOpen] = useState(false);
  const [applyState, setApplyState] = useState("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", email: "", message: "" });

  useEffect(() => {
    api<CareerJob>(`/api/career-jobs/${encodeURIComponent(slug)}`)
      .then((row) => {
        setJob(row);
        setError("");
      })
      .catch((err) => setError(err.message || "Career opening not found"))
      .finally(() => setLoading(false));
  }, [slug]);

  async function submitApplication() {
    if (!job) return;
    setApplyState("Submitting application...");
    try {
      if (!resumeFile) throw new Error("Resume is required.");
      const allowedTypes = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
      if (!allowedTypes.includes(resumeFile.type)) throw new Error("Resume must be PDF, DOC, or DOCX.");
      if (resumeFile.size > 2 * 1024 * 1024) throw new Error("Resume must be under 2MB.");
      const resumeDataUrl = await fileToDataUrl(resumeFile);
      await api<CareerApplication>("/api/career-applications", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          jobSlug: job.slug,
          resumeDataUrl,
          resumeFileName: resumeFile.name,
        }),
      });
      setApplyState("Application submitted. Prepasole admin can now see it in Career Applications.");
      setForm({ name: "", phone: "", email: "", message: "" });
      setResumeFile(null);
    } catch (err: any) {
      setApplyState(err.message || "Application failed.");
    }
  }

  if (loading) return <PublicSiteSkeleton />;

  if (!job || error) {
    return (
      <PageShell data={data}>
        <main className="bg-white px-4 py-20 text-center sm:px-6 lg:px-8">
          <h1 className="font-['Cinzel'] text-4xl font-semibold text-[#092b5c]">Career opening not found</h1>
          <a href="/career" className="mt-6 inline-flex rounded-full bg-[#0d3e83] px-5 py-3 text-sm font-bold text-white">View Careers</a>
        </main>
      </PageShell>
    );
  }

  return (
    <PageShell data={data}>
      <main className="overflow-x-hidden bg-white">
        <section className="px-4 py-10 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
            <article className="min-w-0">
              <a href="/career" className="mb-5 inline-flex text-sm font-bold text-slate-600 underline underline-offset-4">Back to Careers</a>
              <p className="inline-flex rounded-full bg-[#fffaf0] px-4 py-2 text-xs font-black uppercase tracking-[0.14em] text-[#805f13]">{job.department}</p>
              <h1 className="mt-5 overflow-wrap-anywhere font-['Cinzel'] text-[2.2rem] font-semibold leading-tight text-[#092b5c] sm:text-5xl">{job.title}</h1>
              <p className="mt-5 text-lg leading-8 text-slate-600">{job.shortDescription}</p>
              <div className="mt-6 flex flex-wrap gap-2 text-xs font-black uppercase tracking-[0.1em] text-slate-600">
                <span className="rounded-full bg-slate-100 px-3 py-1">{job.location}</span>
                <span className="rounded-full bg-slate-100 px-3 py-1">{job.jobType}</span>
                <span className="rounded-full bg-slate-100 px-3 py-1">{job.salaryRange}</span>
              </div>
              <button type="button" onClick={() => setApplyOpen(true)} className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#0d3e83] px-6 py-3 text-sm font-bold text-white">
                Apply Now <ArrowRight className="h-4 w-4" />
              </button>

              <div className="mt-10 grid gap-8 rounded-3xl border border-slate-200 bg-[#fbfcfe] p-5 sm:p-8">
                <section>
                  <h2 className="font-['Cinzel'] text-2xl font-semibold text-[#092b5c]">About this role</h2>
                  <p className="mt-4 text-base leading-8 text-slate-600">{job.fullDescription}</p>
                </section>
                <DetailList title="Role Checklist" items={job.checklist} />
                <DetailList title="Responsibilities" items={job.responsibilities} />
                <DetailList title="Requirements" items={job.requirements} />
              </div>
            </article>
            <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-28">
              <p className="text-sm font-black uppercase tracking-[0.16em] text-[#c9a24a]">Apply for this job</p>
              <h2 className="mt-3 font-['Cinzel'] text-2xl font-semibold text-[#092b5c]">{job.title}</h2>
              <p className="mt-4 text-sm leading-7 text-slate-600">Keep your resume ready as PDF, DOC, or DOCX under 2MB.</p>
              <button type="button" onClick={() => setApplyOpen(true)} className="mt-5 inline-flex w-full justify-center rounded-full bg-[#0d3e83] px-5 py-3 text-sm font-bold text-white">Open Apply Form</button>
            </aside>
          </div>
        </section>

        {applyOpen && (
          <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/55 px-4 py-6">
            <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.16em] text-[#c9a24a]">Career Application</p>
                  <h2 className="mt-2 font-['Cinzel'] text-2xl font-semibold text-[#092b5c]">{job.title}</h2>
                </div>
                <button type="button" onClick={() => setApplyOpen(false)} className="rounded-full bg-slate-100 p-2 text-slate-700" aria-label="Close application form">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="mt-6 grid gap-4">
                <TextInput label="Name" value={form.name} onChange={(value) => setForm({ ...form, name: value })} />
                <TextInput label="Phone Number" value={form.phone} onChange={(value) => setForm({ ...form, phone: value })} />
                <TextInput label="Email" value={form.email} onChange={(value) => setForm({ ...form, email: value })} />
                <label className="grid gap-2 text-sm font-bold text-slate-700">
                  Resume Upload
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={(event) => setResumeFile(event.target.files?.[0] || null)}
                    className="block w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-[#0d3e83] file:px-4 file:py-2 file:text-xs file:font-bold file:text-white"
                  />
                  <span className="text-xs font-semibold text-slate-500">PDF, DOC, or DOCX only. Maximum size 2MB.</span>
                </label>
                <label className="grid gap-2 text-sm font-bold text-slate-700">
                  Message
                  <textarea value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} className="min-h-24 rounded-xl border border-slate-200 px-4 py-3 font-medium outline-none focus:border-[#0d3e83]" placeholder="Experience, preferred area, or note for admin" />
                </label>
                <button type="button" onClick={submitApplication} className="inline-flex justify-center rounded-full bg-[#0d3e83] px-5 py-3 text-sm font-bold text-white">Submit Application</button>
                {applyState && <p className="rounded-xl bg-[#fffaf0] p-3 text-sm font-bold text-[#805f13]">{applyState}</p>}
              </div>
            </div>
          </div>
        )}
      </main>
    </PageShell>
  );
}

const serviceImageFallbacks = [
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1600566753151-384129cf4e3e?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1600210492493-0946911123ea?auto=format&fit=crop&w=900&q=85",
];

function serviceSliderImages(service: Service) {
  const urls = [service.coverImage, ...service.images.map((image) => image.url), ...serviceImageFallbacks]
    .filter((url): url is string => Boolean(url));
  return Array.from(new Set(urls)).slice(0, 3);
}

function ServiceImageSlider({ service }: { service: Service }) {
  const [activeImage, setActiveImage] = useState(0);
  const images = useMemo(() => serviceSliderImages(service), [service]);
  const image = images[activeImage] || images[0];
  const previousImage = () => setActiveImage((current) => (current - 1 + images.length) % images.length);
  const nextImage = () => setActiveImage((current) => (current + 1) % images.length);

  const moqBadge = (service as any).moq || (
    service.id === 1 ? "MOQ: 500 pairs" :
    service.id === 2 ? "MOQ: 1,000 pairs" :
    service.id === 3 ? "MOQ: 500 pairs" :
    service.id === 4 ? "MOQ: 2,000 pairs" :
    service.id === 5 ? "MOQ: 5,000 units" :
    service.id === 6 ? "MOQ: 300 pairs" : null
  );

  useEffect(() => {
    setActiveImage(0);
  }, [service.id]);

  return (
    <div className="relative aspect-[16/10] overflow-hidden bg-slate-100 group">
      <div
        className="absolute inset-0 bg-cover bg-center transition-all duration-500 group-hover:scale-105"
        style={{ backgroundImage: `url(${image})` }}
        role="img"
        aria-label={`${service.title} service image`}
      />

      {/* Stamp-Style MOQ Badge Tag */}
      {moqBadge && (
        <div className="absolute top-3.5 right-3.5 z-10 inline-flex items-center gap-1.5 rounded-lg bg-slate-900/90 border border-[#f4d883]/40 px-3 py-1 text-xs font-black uppercase tracking-wider text-[#f4d883] backdrop-blur-md shadow-lg">
          <span>{moqBadge}</span>
        </div>
      )}

      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-slate-950/70 to-transparent p-3">
        <div className="flex gap-1.5">
          {images.map((item, index) => (
            <button
              key={item}
              type="button"
              onClick={() => setActiveImage(index)}
              aria-label={`Show ${service.title} image ${index + 1}`}
              className={`h-2 rounded-full transition-all ${activeImage === index ? "w-6 bg-[#f4d883]" : "w-2 bg-white/70"}`}
            />
          ))}
        </div>
        {images.length > 1 && (
          <div className="flex gap-2">
            <button type="button" onClick={previousImage} aria-label="Previous service image" className="grid h-8 w-8 place-items-center rounded-full bg-white/90 text-[#092b5c] shadow-sm hover:bg-white">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button type="button" onClick={nextImage} aria-label="Next service image" className="grid h-8 w-8 place-items-center rounded-full bg-white/90 text-[#092b5c] shadow-sm hover:bg-white">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function ServiceBookingCard({ service, onBook }: { service: Service; onBook: (service: Service) => void }) {
  const benefits = (service.benefits?.length ? service.benefits : service.suitableFor || []).slice(0, 3);

  return (
    <article className="prepasole-card-shine overflow-hidden rounded-2xl border border-slate-200 bg-[#fbfcfe] shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-950/5 flex flex-col justify-between">
      <div>
        <ServiceImageSlider service={service} />
        <div className="p-6">
          <p className="mb-3 inline-flex rounded-full bg-[#fffaf0] border border-[#f5e6cc] px-3 py-1 text-xs font-bold text-[#805f13]">{service.category}</p>
          <h3 className="font-['Cinzel'] text-2xl font-semibold tracking-normal text-[#092b5c]">{service.title}</h3>
          <p className="mt-3 min-h-[52px] text-sm leading-6 text-slate-600 line-clamp-2">{service.shortDescription}</p>
          <div className="mt-5 grid gap-2.5">
            {benefits.map((item) => (
              <p key={item} className="flex items-start gap-2.5 text-xs font-semibold text-slate-700">
                <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-emerald-600" />
                <span>{item}</span>
              </p>
            ))}
          </div>
        </div>
      </div>
      <div className="p-6 pt-0">
        <div className="mt-4 flex flex-wrap gap-2.5 border-t border-slate-100 pt-4">
          <button type="button" onClick={() => onBook(service)} className="inline-flex items-center gap-2 rounded-full bg-[#0d3e83] hover:bg-[#092b5c] px-4 py-2 text-xs font-bold text-white transition-all shadow-sm">
            Get Quote <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <a href={`/services/${service.slug}`} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2 text-xs font-bold text-[#0d3e83] transition-all">
            Details
          </a>
        </div>
      </div>
    </article>
  );
}

const emptyServiceBookingForm = {
  name: "",
  phone: "",
  email: "",
  companyName: "",
  requirement: "",
};

function ServiceBookingModal({ service, onClose }: { service: Service | null; onClose: () => void }) {
  const [form, setForm] = useState(emptyServiceBookingForm);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!service) return;
    setForm({ ...emptyServiceBookingForm, requirement: service.title });
    setMessage("");
  }, [service?.id]);

  if (!service) return null;
  const activeService = service;

  async function submit() {
    if (!form.name.trim() || !form.phone.trim()) {
      setMessage("Name and phone number are required.");
      return;
    }
    setMessage("Saving booking request...");
    try {
      await api<Lead>("/api/leads", {
        method: "POST",
        body: JSON.stringify({
          name: form.name,
          phone: form.phone,
          email: form.email,
          companyName: form.companyName,
          requirementType: "Service",
          serviceRequired: activeService.title,
          message: form.requirement,
          source: "website",
          priority: "High",
        }),
      });
      setMessage("Booking request saved in admin dashboard.");
      setForm({ ...emptyServiceBookingForm, requirement: activeService.title });
    } catch (err: any) {
      setMessage(err.message || "Could not save booking request");
    }
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/55 px-4 py-6 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-auto rounded-3xl bg-white p-5 shadow-2xl sm:p-6">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <p className="inline-flex rounded-full bg-[#fffaf0] px-3 py-1 text-xs font-black uppercase tracking-[0.12em] text-[#805f13]">Service Booking</p>
            <h2 className="mt-3 font-['Cormorant_Garamond'] text-3xl font-semibold tracking-normal text-[#092b5c]">{activeService.title}</h2>
            <p className="mt-1 text-sm font-semibold text-slate-500">This lead will appear in Admin Dashboard and Service Bookings with this service name.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close booking form" className="grid h-10 w-10 flex-none place-items-center rounded-full bg-slate-100 text-slate-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form className="mt-5 grid gap-4" onSubmit={(event) => event.preventDefault()}>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput label="Name" value={form.name} onChange={(value) => setForm({ ...form, name: value })} />
            <TextInput label="Phone Number" value={form.phone} onChange={(value) => setForm({ ...form, phone: value })} />
            <TextInput label="Email" value={form.email} onChange={(value) => setForm({ ...form, email: value })} />
            <TextInput label="Company Name" value={form.companyName} onChange={(value) => setForm({ ...form, companyName: value })} />
          </div>
          <label className="grid gap-2 text-sm font-bold text-slate-700">
            Requirement
            <textarea
              className="min-h-28 rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]"
              value={form.requirement}
              onChange={(event) => setForm({ ...form, requirement: event.target.value })}
              placeholder="Tell us your area, floor type, issue, location, or preferred time."
            />
          </label>
          <div className="rounded-2xl border border-slate-200 bg-[#f7f9fb] p-4 text-sm">
            <p className="font-black text-slate-900">Service source</p>
            <p className="mt-1 font-semibold text-[#0d3e83]">{activeService.title}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={submit} disabled={message === "Saving booking request..."} className="inline-flex items-center gap-2 rounded-full bg-[#0d3e83] px-5 py-3 text-sm font-bold text-white disabled:bg-slate-300">
              Book Now <ArrowRight className="h-4 w-4" />
            </button>
            <button type="button" onClick={onClose} className="inline-flex rounded-full border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700">
              Close
            </button>
          </div>
          {message && <p className="rounded-xl bg-[#f7f9fb] p-3 text-sm font-semibold text-[#0d3e83]">{message}</p>}
        </form>
      </div>
    </div>
  );
}

function CollectionsSection({ collections, products }: { collections: Collection[]; products: Product[] }) {
  if (!collections?.length) return null;

  return (
    <div className="flex flex-col gap-12 py-12">
      {collections.map(collection => (
        <section key={collection.id} className="bg-white px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <h2 className="mb-8 font-['Cinzel'] text-3xl font-semibold tracking-normal text-[#092b5c]">
              {collection.title}
            </h2>
            <div className="grid gap-5 md:grid-cols-3 lg:grid-cols-4">
              {collection.items.filter(item => item.isEnabled).map(item => {
                const product = products.find(p => p.id === item.productId);
                if (!product) return null;
                const title = item.customTitle || product.name;
                const link = item.customLink || `/products/${product.slug}`;
                const image = item.customImageUrl || product.coverImage;
                
                return (
                  <a key={item.id} href={link} className="group block overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:shadow-md">
                    <div className="aspect-[4/5] bg-cover bg-center transition-transform duration-500 group-hover:scale-105" style={{ backgroundImage: `url(${image})` }} />
                    <div className="p-4">
                      <h3 className="font-bold text-slate-800">{title}</h3>
                      <div className="mt-2 text-sm font-black text-[#0d3e83]">Rs. {product.discountPrice}</div>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}

function ProductCollectionCard({ product }: { product: Product }) {
  const productVariants = product.variants || [];
  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(
    productVariants[0]?.id || null
  );

  const selectedVariant = productVariants.find(v => v.id === selectedVariantId);
  const isLowStock = selectedVariant && selectedVariant.stockQuantity <= 20;
  const coverImage = product.coverImage || "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=600&q=80";

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:shadow-md hover:scale-[1.01] duration-300">
      {/* Product Image Area */}
      <div className="relative aspect-square overflow-hidden bg-slate-100">
        <img
          src={coverImage}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {/* Top-Right View More Button */}
        <a
          href={`/products/${product.slug}`}
          className="absolute top-3.5 right-3.5 z-10 inline-flex h-8 px-3.5 items-center justify-center rounded-full bg-white/95 hover:bg-white text-xs font-extrabold text-slate-800 shadow-md hover:shadow-lg backdrop-blur-sm transition-all hover:scale-105"
        >
          View details
        </a>
      </div>

      {/* Product Info Block */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-bold text-slate-900 line-clamp-1 group-hover:text-[#0d3e83] transition-colors">
            {product.name}
          </h3>
          <span className="text-sm font-black text-[#0d3e83] flex-none">
            Rs. {product.discountPrice}
          </span>
        </div>

        {/* 4 bullet points short description */}
        <ul className="mt-4 space-y-1.5 flex-1">
          {(product.highlights && product.highlights.length > 0
            ? product.highlights
            : ["Premium design & craftsmanship", "Highly durable construction", "Extremely comfortable fit", "Easy to clean & maintain"]
          ).slice(0, 4).map((bullet, idx) => (
            <li key={idx} className="flex items-start gap-2 text-xs font-semibold text-slate-500 leading-tight">
              <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[#c9a24a] flex-none" />
              <span>{bullet}</span>
            </li>
          ))}
        </ul>

        {/* Variant selector pills */}
        {productVariants.length > 0 && (
          <div className="mt-5">
            <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              <span>Select Size</span>
              {isLowStock && (
                <span className="text-amber-600 animate-pulse font-bold flex items-center gap-0.5">
                  ⚠️ Low Stock ({selectedVariant.stockQuantity})
                </span>
              )}
            </div>
            <div className="mt-2 flex flex-wrap gap-1">
              {productVariants.map((v) => {
                const label = v.sizeLabel.replace(/UK\/India Size\s*/i, "").replace(/Size\s*/i, "");
                const isSelected = selectedVariantId === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariantId(v.id)}
                    className={`h-7 min-w-8 px-2 rounded-lg text-xs font-bold transition-all border ${
                      isSelected
                        ? "bg-[#0d3e83] border-[#0d3e83] text-white shadow-sm"
                        : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Size-variant-aware Add to Cart */}
        <div className="mt-5">
          <button
            type="button"
            disabled={product.stock <= 0}
            onClick={() => addToCart(product.id, 1, selectedVariantId || undefined)}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0d3e83] py-2.5 text-sm font-bold text-white transition-all hover:bg-[#092b5c] shadow hover:shadow-md disabled:bg-slate-200 disabled:text-slate-450"
          >
            <ShoppingCart className="h-4 w-4" />
            {product.stock <= 0 ? "Out of Stock" : "Add to Cart"}
          </button>
        </div>
      </div>
    </article>
  );
}

function OurCollectionSection({ data }: { data: BootstrapData }) {
  const sectionSetting = data.homepageSectionSettings.find(s => s.sectionKey === "our_collection");
  if (sectionSetting?.isEnabled === false) return null;
  const sectionTitle = sectionSetting?.title || "Our Collection";
  
  const casualCol = data.collections.find(c => c.handle === "casual" && c.isEnabled);
  const sportsCol = data.collections.find(c => c.handle === "sports" && c.isEnabled);
  const leatherCol = data.collections.find(c => c.handle === "leather" && c.isEnabled);
  
  const [activeTab, setActiveTab] = useState<"casual" | "sports" | "leather">("casual");
  
  const activeCollection = activeTab === "casual" ? casualCol : activeTab === "sports" ? sportsCol : leatherCol;
  const collectionItems = activeCollection?.items || [];
  
  return (
    <section className="bg-white px-4 py-16 sm:px-6 lg:px-8 border-b border-slate-100">
      <div className="mx-auto max-w-7xl">
        <div className="text-center mb-10">
          <h2 className="font-['Cinzel'] text-3xl font-semibold tracking-normal text-[#092b5c] sm:text-4xl">
            {sectionTitle}
          </h2>
          <p className="mt-2 text-slate-500 max-w-md mx-auto">
            Explore our hand-selected footwear ranges designed for style, performance, and durability.
          </p>
          
          {/* Tabs Selector */}
          <div className="mt-6 inline-flex p-1 bg-slate-100 rounded-full border border-slate-200">
            {(["casual", "sports", "leather"] as const).map(tab => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-2 rounded-full text-sm font-bold transition-all uppercase tracking-wider ${
                  activeTab === tab
                    ? "bg-[#0d3e83] text-white shadow"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
        
        {/* Collection Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {collectionItems.map((item) => {
            const product = data.products.find(p => p.id === item.productId);
            if (!product) return null;
            return (
              <ProductCollectionCard key={product.id} product={product} />
            );
          })}
          {!collectionItems.length && (
            <div className="col-span-full py-16 text-center text-slate-500 font-semibold">
              No items in this collection yet. Add products to the collection handle "{activeTab}" in the admin panel.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function ProductCuratedCard({ product, item }: { product: Product; item: CollectionItem }) {
  const productVariants = product.variants || [];
  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(
    productVariants[0]?.id || null
  );

  const selectedVariant = productVariants.find(v => v.id === selectedVariantId);
  const isLowStock = selectedVariant && selectedVariant.stockQuantity <= 20;
  
  const bgStyle = item.backgroundOverride || "bg-white border-slate-200";
  const accentColor = item.accentColorOverride || "#0d3e83";
  const coverImage = product.coverImage || "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=600&q=80";

  return (
    <article className={`group relative flex flex-col overflow-hidden rounded-2xl border transition-all hover:shadow-md hover:scale-[1.01] duration-300 ${bgStyle}`}>
      {/* Product Image Area */}
      <div className="relative aspect-square overflow-hidden bg-slate-100/50">
        <img
          src={coverImage}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {/* Top-Right View More Button */}
        <a
          href={`/products/${product.slug}`}
          className="absolute top-3.5 right-3.5 z-10 inline-flex h-8 px-3.5 items-center justify-center rounded-full bg-white/95 hover:bg-white text-xs font-extrabold text-slate-800 shadow-sm hover:shadow-md backdrop-blur-sm transition-all hover:scale-105"
        >
          View details
        </a>
      </div>

      {/* Product Info Block */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-bold text-slate-900 line-clamp-1 group-hover:opacity-85 transition-opacity">
            {product.name}
          </h3>
          <span className="text-sm font-black flex-none" style={{ color: accentColor }}>
            Rs. {product.discountPrice}
          </span>
        </div>

        {/* 4 bullet points short description */}
        <ul className="mt-4 space-y-1.5 flex-1">
          {(product.highlights && product.highlights.length > 0
            ? product.highlights
            : ["Premium design & craftsmanship", "Highly durable construction", "Extremely comfortable fit", "Easy to clean & maintain"]
          ).slice(0, 4).map((bullet, idx) => (
            <li key={idx} className="flex items-start gap-2 text-xs font-semibold text-slate-500 leading-tight">
              <span className="mt-1 h-1.5 w-1.5 rounded-full flex-none" style={{ backgroundColor: accentColor }} />
              <span>{bullet}</span>
            </li>
          ))}
        </ul>

        {/* Variant selector pills */}
        {productVariants.length > 0 && (
          <div className="mt-5">
            <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              <span>Select Size</span>
              {isLowStock && (
                <span className="animate-pulse font-bold flex items-center gap-0.5" style={{ color: accentColor }}>
                  ⚠️ Low Stock ({selectedVariant.stockQuantity})
                </span>
              )}
            </div>
            <div className="mt-2 flex flex-wrap gap-1">
              {productVariants.map((v) => {
                const label = v.sizeLabel.replace(/UK\/India Size\s*/i, "").replace(/Size\s*/i, "");
                const isSelected = selectedVariantId === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariantId(v.id)}
                    className={`h-7 min-w-8 px-2 rounded-lg text-xs font-bold transition-all border ${
                      isSelected
                        ? "text-white shadow-sm"
                        : "bg-white/70 border-slate-200 text-slate-700 hover:bg-white hover:border-slate-300"
                    }`}
                    style={isSelected ? { backgroundColor: accentColor, borderColor: accentColor } : {}}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Size-variant-aware Add to Cart */}
        <div className="mt-5">
          <button
            type="button"
            disabled={product.stock <= 0}
            onClick={() => addToCart(product.id, 1, selectedVariantId || undefined)}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full py-2.5 text-sm font-bold text-white transition-all opacity-90 hover:opacity-100 shadow hover:shadow-md disabled:bg-slate-200 disabled:text-slate-450"
            style={product.stock > 0 ? { backgroundColor: accentColor } : {}}
          >
            <ShoppingCart className="h-4 w-4" />
            {product.stock <= 0 ? "Out of Stock" : "Add to Cart"}
          </button>
        </div>
      </div>
    </article>
  );
}

function OurProductsSection({ data }: { data: BootstrapData }) {
  const sectionSetting = data.homepageSectionSettings.find(s => s.sectionKey === "our_product");
  if (sectionSetting?.isEnabled === false) return null;
  const sectionTitle = sectionSetting?.title || "Our Products";
  
  const ourProductsCol = data.collections.find(c => c.handle === "our-products" && c.isEnabled);
  const collectionItems = ourProductsCol?.items || [];
  
  return (
    <section className="bg-[#f7f9fb] px-4 py-20 sm:px-6 lg:px-8 border-b border-slate-100">
      <div className="mx-auto max-w-7xl">
        <div className="text-center mb-12">
          <h2 className="font-['Cinzel'] text-3xl font-semibold tracking-normal text-[#092b5c] sm:text-4xl">
            {sectionTitle}
          </h2>
          <p className="mt-2 text-slate-500 max-w-md mx-auto">
            Handpicked premium formal, casual, and performance sports footwear curated for your lifestyle.
          </p>
        </div>
        
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {collectionItems.map((item) => {
            const product = data.products.find(p => p.id === item.productId);
            if (!product) return null;
            return (
              <ProductCuratedCard key={product.id} product={product} item={item} />
            );
          })}
          {!collectionItems.length && (
            <div className="col-span-full py-16 text-center text-slate-500 font-semibold bg-white rounded-2xl border border-slate-200">
              No curated products found. Add products to the collection handle "our-products" in the admin panel.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function CategoryCardsSection({ categories, data }: { categories: Category[]; data: BootstrapData }) {
  const visible = categories.filter(c => c.isActive && c.type === "product");
  if (!visible.length) return null;

  const sectionSetting = data.homepageSectionSettings.find(s => s.sectionKey === "categories");
  const sectionTitle = sectionSetting?.title || "Shop by Category";

  return (
    <section className="bg-[#f7f9fb] px-4 py-20 sm:px-6 lg:px-8 border-b border-slate-100">
      <div className="mx-auto max-w-7xl">
        <h2 className="mb-12 text-center font-['Cinzel'] text-3xl font-semibold tracking-normal text-[#092b5c] sm:text-4xl">
          {sectionTitle}
        </h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((category) => {
            const categoryProducts = data.products.filter(p => p.category === category.name && p.isActive);
            const prices = categoryProducts.map(p => p.discountPrice);
            const minPrice = prices.length > 0 ? Math.min(...prices) : null;
            const displayPrice = minPrice || (category.name.includes("Care") || category.name.includes("Spray") || category.name.includes("Polish") || category.name.includes("Kit") ? 149 : 999);

            return (
              <a
                key={category.id}
                href={`/products?category=${encodeURIComponent(category.name)}`}
                className="group relative block aspect-square overflow-hidden rounded-2xl bg-slate-100 shadow-sm transition-all duration-500 hover:shadow-xl hover:scale-[1.02]"
              >
                {/* Background Image */}
                <img
                  src={category.image || "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=600&q=80"}
                  alt={category.name}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                
                {/* Dark Overlay */}
                <div className="absolute inset-0 bg-black/40 transition-all duration-300 group-hover:bg-black/45" />

                {/* Center Content (Category name and price) */}
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white">
                  <h3 className="text-2xl font-black uppercase tracking-wider leading-tight text-white drop-shadow-sm">
                    {category.name}
                  </h3>
                  <p className="mt-2 text-xs font-bold tracking-wider opacity-90 uppercase text-white drop-shadow-sm">
                    Starting INR {displayPrice}
                  </p>
                </div>

                {/* Bottom Left Corner Button */}
                <div className="absolute bottom-5 left-5">
                  <span className="inline-flex items-center justify-center bg-white px-4 py-2 text-[10px] font-black uppercase tracking-wider text-slate-900 transition-all duration-300 group-hover:bg-slate-50 shadow-sm rounded-sm">
                    Shop Now
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function HomepageTilesSection({ tiles, data }: { tiles: HomepageTile[]; data: BootstrapData }) {
  const activeTiles = (tiles || []).filter(t => t.isEnabled !== false);
  const fallbackTile: HomepageTile = {
    id: 99,
    labelText: "Care Products",
    imageUrl: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85",
    linkUrl: "/products",
    textColorDefault: "#FFFFFF",
    textColorHover: "#dc2626",
    altText: "Shoe Care Products",
    openInNewTab: false,
    isEnabled: true,
    position: 4,
    createdAt: "",
    updatedAt: ""
  };

  const displayTiles = activeTiles.length === 3 ? [...activeTiles, fallbackTile] : activeTiles;
  if (!displayTiles.length) return null;

  const sectionSetting = data.homepageSectionSettings.find(s => s.sectionKey === "homepage_tiles");
  const sectionTitle = sectionSetting?.title || "SHOP FOR FOOTWEAR";

  return (
    <section className="bg-[#f7f9fb] px-3 py-8 sm:px-6 sm:py-16 border-b border-slate-100">
      <div className="mx-auto max-w-7xl">
        <h2 className="mb-6 sm:mb-10 text-center font-['Cinzel'] text-xl sm:text-4xl font-bold tracking-tight text-[#092b5c]">
          {sectionTitle}
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {displayTiles.map((tile) => (
            <a
              key={tile.id}
              href={tile.linkUrl}
              target={tile.openInNewTab ? "_blank" : undefined}
              rel={tile.openInNewTab ? "noopener noreferrer" : undefined}
              className="group relative block aspect-[4/5] sm:aspect-[3/4] w-full overflow-hidden rounded-2xl sm:rounded-3xl bg-slate-100 shadow-sm transition-all duration-500 hover:shadow-xl hover:scale-[1.01]"
            >
              <img
                src={tile.imageUrl}
                alt={tile.altText}
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              {/* Subtle dark overlay for contrast */}
              <div className="absolute inset-0 bg-black/25 transition-all duration-500 group-hover:bg-black/15" />
              
              {/* Centered Bold rectangular label box */}
              <div className="absolute inset-0 flex items-center justify-center p-2 sm:p-4">
                <div
                  className="transform px-4 py-2 sm:px-10 sm:py-4 text-center text-xs sm:text-lg font-black uppercase tracking-[0.15em] sm:tracking-[0.2em] shadow-md transition-all duration-300 group-hover:scale-105 rounded-sm sm:rounded-none"
                  style={{
                    backgroundColor: tile.textColorHover || "#dc2626", // Crimson red badge
                    color: tile.textColorDefault || "#FFFFFF",
                  }}
                >
                  {tile.labelText}
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function HeroSlider({ data, hero }: { data: BootstrapData; hero?: Banner }) {
  const [activeSlide, setActiveSlide] = useState(0);
  const cmsSlides = data.banners
    .slice()
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .map((banner) => ({
      key: `banner-${banner.id}`,
      eyebrow: banner.badgeText || "Prepasole",
      title: banner.title,
      description: banner.subtitle,
      imageUrl: banner.imageUrl || "/banners/prepasole-desktop-banner.jpg",
      mobileImageUrl: banner.mobileImageUrl || banner.imageUrl || "/banners/prepasole-mobile-banner.jpg",
      imageEyebrow: banner.badgeText || "Prepasole",
      imageTitle: banner.title,
      ctaText: banner.ctaText || "",
      ctaLink: banner.ctaLink || "",
      mode: "cms",
    }));

  const fallbackSlides = [
    {
      key: "main",
      eyebrow: hero?.badgeText || "Prepasole",
      title: hero?.title || "",
      description: hero?.subtitle || "",
      imageUrl: hero?.imageUrl || "/banners/prepasole-desktop-banner.jpg",
      mobileImageUrl: hero?.mobileImageUrl || "/banners/prepasole-mobile-banner.jpg",
      imageEyebrow: "Prepasole",
      imageTitle: "Prepared for Every Step",
      ctaText: "",
      ctaLink: "",
      mode: "main",
    },
  ];

  const slides = cmsSlides.length ? cmsSlides : fallbackSlides;
  const slide = slides[activeSlide] || slides[0];

  useEffect(() => {
    if (activeSlide >= slides.length) setActiveSlide(0);
  }, [activeSlide, slides.length]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % slides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  const slideImageUrl = slide.imageUrl;
  const slideMobileImageUrl = slide.mobileImageUrl || slideImageUrl;

  return (
    <section className="relative w-full overflow-hidden bg-[#f4e8db] border-b border-[#e2d2c1]">
      {/* Clickable Full-Banner Hyperlink to /products */}
      <a href={slide.ctaLink || "/products"} className="block group cursor-pointer" aria-label="Explore Prepasole Products Collection">
        {/* Background Banner Images: 16:9 Desktop (1920x1080) & 9:16 Mobile (1080x1920) - 100% Uncropped */}
        <img
          src={slideImageUrl}
          alt={slide.title || "Prepasole - Prepared For Every Step"}
          className="w-full h-auto hidden sm:block z-0 select-none pointer-events-none transition-transform duration-700 group-hover:scale-[1.008]"
        />
        <img
          src={slideMobileImageUrl}
          alt={slide.title || "Prepasole - Prepared For Every Step"}
          className="w-full h-auto block sm:hidden z-0 select-none pointer-events-none transition-transform duration-700 group-hover:scale-[1.008]"
        />
      </a>

      {/* Sparkles / ambient overlay */}
      <div className="absolute inset-0 z-10 opacity-30 pointer-events-none">
        <EnergySparkLayer />
      </div>

      {/* Interactive Overlay CTAs IF text present */}
      {(slide.title || slide.description || slide.ctaText) && (
        <div className="absolute inset-0 z-20 flex items-center">
          <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8">
            <div className="max-w-xl text-white">
              {slide.title && (
                <h1 className="font-['Cinzel'] text-3xl sm:text-5xl lg:text-6xl font-bold tracking-normal leading-tight [text-shadow:0_2px_10px_rgba(0,0,0,0.6)]">
                  {slide.title}
                </h1>
              )}
              {slide.description && (
                <p className="mt-4 text-sm sm:text-lg leading-relaxed text-slate-100 font-medium max-w-xl [text-shadow:0_1px_5px_rgba(0,0,0,0.5)]">
                  {slide.description}
                </p>
              )}
              {slide.ctaText && (
                <div className="mt-6">
                  <PrimaryButton href={slide.ctaLink}>
                    {slide.ctaText} <ArrowRight className="h-4 w-4" />
                  </PrimaryButton>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Navigation Indicators if multiple slides */}
      {slides.length > 1 && (
        <div className="absolute bottom-6 left-0 right-0 z-30 flex items-center justify-center px-4">
          <div className="flex gap-2 bg-black/40 backdrop-blur-md px-3.5 py-2 rounded-full border border-white/10">
            {slides.map((item, index) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveSlide(index)}
                className={`h-2 rounded-full transition-all ${activeSlide === index ? "w-6 bg-[#f4d883]" : "w-2 bg-white/40 hover:bg-white/70"}`}
                aria-label={`Show slide ${index + 1}`}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function DualFocusSections({ data }: { data: BootstrapData }) {
  const shoeServices = data.services
    .filter((service) => `${service.title} ${service.category}`.toLowerCase().includes("cleaning") || `${service.title} ${service.category}`.toLowerCase().includes("suede") || `${service.title} ${service.category}`.toLowerCase().includes("conditioning"))
    .slice(0, 4);
  const shoeProducts = data.products
    .filter((product) => `${product.name} ${product.category}`.toLowerCase().includes("cleaner") || `${product.name} ${product.category}`.toLowerCase().includes("polish"))
    .slice(0, 3);
  const shoeHero = shoeServices[0] || data.services[0];
  const productHero = shoeProducts[0] || data.products[0];

  return (
    <>
      <section className="bg-white px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <div className="order-2 lg:order-1">
            <p className="inline-flex rounded-full border border-[#c9a24a]/25 bg-[#fffaf0] px-4 py-2 text-sm font-bold uppercase tracking-[0.16em] text-[#805f13]">
              Shoe Restoration & Polishing
            </p>
            <h2 className="mt-5 font-['Cinzel'] text-3xl font-semibold tracking-normal text-[#092b5c] sm:text-5xl">
              Premium shoe cleaning, polish and color restoration
            </h2>
            <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600">
              Restore leather dress shoes, groom suede or nubuck, and clean premium active sneakers with professional hand care and quality conditioning.
            </p>
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              {["Premium shine finish", "Leather conditioning care", "Stain and scuff removal", "Active and formal footwear"].map((item) => (
                <div key={item} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-[#fbfcfe] p-4">
                  <Sparkles className="h-5 w-5 flex-none text-[#c9a24a]" />
                  <span className="text-sm font-bold text-slate-700">{item}</span>
                </div>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <PrimaryButton href={`/contact?service=${encodeURIComponent(shoeHero?.title || "Shoe Cleaning & Polishing")}`}>
                Book Shoe Care <ArrowRight className="h-4 w-4" />
              </PrimaryButton>
              <a href="/services" className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-[#0d3e83]">
                View Services
              </a>
            </div>
            <div className="mt-8 flex flex-wrap gap-2">
              {shoeServices.map((service) => (
                <a key={service.id} href={`/services/${service.slug}`} className="rounded-full bg-[#f7f9fb] px-4 py-2 text-xs font-bold text-slate-700">
                  {service.title}
                </a>
              ))}
            </div>
          </div>
          <div className="order-1 overflow-hidden rounded-[2rem] border border-slate-200 bg-[#f7f9fb] shadow-xl shadow-blue-950/5 lg:order-2">
            <div className="relative aspect-[5/4] bg-cover bg-center" style={{ backgroundImage: `url(${shoeHero?.coverImage || data.gallery[0]?.imageUrl || "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=1200&q=85"})` }}>
              <div className="absolute inset-0 bg-gradient-to-t from-[#092b5c]/75 via-transparent to-white/5" />
              <div className="absolute bottom-0 left-0 right-0 p-4 text-white sm:p-6">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#f4d883] sm:text-xs sm:tracking-[0.18em]">Service Finish</p>
                <h3 className="mt-1.5 font-['Cormorant_Garamond'] text-2xl font-semibold leading-tight tracking-normal sm:mt-2 sm:text-4xl">Clean shine, conditioned leather and restored color.</h3>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#f7f9fb] px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-xl shadow-blue-950/5">
            <div className="relative aspect-[5/4] bg-cover bg-center" style={{ backgroundImage: `url(${productHero?.coverImage || data.products[0]?.coverImage || "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=1200&q=85"})` }}>
              <div className="absolute inset-0 bg-gradient-to-t from-[#092b5c]/70 via-transparent to-white/10" />
              <div className="absolute bottom-0 left-0 right-0 p-4 text-white sm:p-6">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#f4d883] sm:text-xs sm:tracking-[0.18em]">Daily Shoe Care</p>
                <h3 className="mt-1.5 font-['Cormorant_Garamond'] text-2xl font-semibold leading-tight tracking-normal sm:mt-2 sm:text-4xl">Fresh, clean footwear for everyday premium wear.</h3>
              </div>
            </div>
          </div>
          <div>
            <p className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-bold uppercase tracking-[0.16em] text-emerald-700">
              Shoe Cleaner
            </p>
            <h2 className="mt-5 font-['Cinzel'] text-3xl font-semibold tracking-normal text-[#092b5c] sm:text-5xl">
              Professional shoe care products for home maintenance
            </h2>
            <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600">
              Choose practical daily shoe care products for sneakers, dress shoes, and boots. Keep uppers fresh, clean, and fully protected from weather and road stains.
            </p>
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              {["Foaming cleaner spray", "Suitable for all materials", "Carnauba wax polish", "Useful for sneakers, suede & leather"].map((item) => (
                <div key={item} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                  <Droplets className="h-5 w-5 flex-none text-emerald-600" />
                  <span className="text-sm font-bold text-slate-700">{item}</span>
                </div>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <PrimaryButton href="/products">
                View Shoe Cleaners <ArrowRight className="h-4 w-4" />
              </PrimaryButton>
              {productHero && (
                <button type="button" onClick={() => addToCart(productHero.id)} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-[#0d3e83]">
                  <ShoppingCart className="h-4 w-4" /> Add Cleaner
                </button>
              )}
            </div>
            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {shoeProducts.map((product) => (
                <a key={product.id} href={`/products/${product.slug}`} className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-400">{product.sku}</p>
                  <p className="mt-2 text-sm font-black text-slate-900">{product.name}</p>
                  <p className="mt-2 text-sm font-black text-[#0d3e83]">{money(product.discountPrice)}</p>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function WhyChooseSection({ data }: { data?: BootstrapData }) {
  const setting = data?.homepageSectionSettings?.find(s => s.sectionKey === "why_choose");
  return (
    <section className="bg-white px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#c9a24a]">{setting?.title || "Why Choose Us"}</p>
          <h2 className="mt-3 font-['Cinzel'] text-3xl font-semibold tracking-normal text-[#092b5c] sm:text-4xl">
            Service-focused work with clean, trustworthy execution
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              ["Trained team", BadgeCheck],
              ["Shoe-safe methods", ShieldCheck],
              ["Premium finish", Sparkles],
              ["Expert care guidance", Leaf],
            ].map(([label, Icon]) => (
              <div key={label as string} className="rounded-2xl border border-slate-200 bg-[#fbfcfe] p-5">
                <Icon className="mb-4 h-6 w-6 text-[#c9a24a]" />
                <p className="font-bold text-slate-900">{label as string}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl bg-[#092b5c] p-6 text-white">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#f4d883]">Before & After</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="overflow-hidden rounded-2xl bg-slate-800">
              <div className="aspect-[4/5] bg-[url('https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=800&q=80')] bg-cover bg-center opacity-75 grayscale" />
              <p className="p-4 text-sm font-bold text-slate-200">Before: dirty & faded</p>
            </div>
            <div className="overflow-hidden rounded-2xl bg-white">
              <div className="aspect-[4/5] bg-[url('https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80')] bg-cover bg-center" />
              <p className="p-4 text-sm font-bold text-[#092b5c]">After: polished & restored</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ProcessSection({ data }: { data?: BootstrapData }) {
  const steps = ["Shoe inspection", "Material check", "Deep cleaning", "Polishing treatment", "Shine finishing", "Care guidance"];
  const setting = data?.homepageSectionSettings?.find(s => s.sectionKey === "process");
  const sectionTitle = setting?.title || "Simple steps from inspection to maintenance guidance";
  return (
    <section className="bg-[#f7f9fb] px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeading eyebrow="Our Process" title={sectionTitle} />
        <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
          {steps.map((step, index) => (
            <div key={step} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="mb-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#0d3e83] text-sm font-black text-white">{index + 1}</p>
              <p className="font-bold text-slate-800">{step}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Testimonials({ testimonials }: { testimonials: Testimonial[] }) {
  const visible = testimonials.filter((t) => t.isActive);
  if (!visible.length) return null;
  const marqueeItems = [...visible, ...visible, ...visible];

  return (
    <div className="overflow-hidden">
      <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#c9a24a]">Testimonials</p>
      <h2 className="mt-3 font-['Cinzel'] text-3xl font-semibold tracking-normal text-[#092b5c] sm:text-4xl">
        Trusted by shoe owners and sneakerheads
      </h2>
      <div className="relative mt-8 w-full overflow-hidden pause-on-hover">
        <div className="flex w-max animate-marquee gap-5 py-4">
          {marqueeItems.map((testimonial, index) => (
            <div key={`${testimonial.id}-${index}`} className="w-[320px] flex-shrink-0 rounded-2xl bg-white p-6 shadow-sm border border-slate-100 transition-all hover:shadow-md">
              <div className="mb-4 flex gap-1 text-[#c9a24a]">
                {[1, 2, 3, 4, 5].map((item) => (
                  <Star key={item} className="h-5 w-5 fill-current" />
                ))}
              </div>
              <p className="text-lg leading-8 text-slate-700">{testimonial?.review || testimonial?.quoteText || "Prepasole helped us clean and restore our shoes with professional service."}</p>
              <div className="mt-5 flex items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-[#092b5c]">{testimonial?.customerName || testimonial?.name || "Customer"}</p>
                  <p className="text-xs text-slate-400">{testimonial?.location || "Mumbai"}</p>
                </div>
                {testimonial?.serviceUsed && (
                  <span className="rounded bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">
                    {testimonial.serviceUsed}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SiteFooter({ data }: { data: BootstrapData }) {
  const quickLinks = [
    ["Home", "/"],
    ["About Us", "/about-us"],
    ["Services", "/services"],
    ["Products", "/products"],
    ["Blogs", "/blogs"],
    ["Career", "/career"],
    ["Contact", "/contact"],
  ];
  const legalLinks = [
    ["Privacy Policy", "/privacy-policy"],
    ["Terms & Conditions", "/terms-and-conditions"],
    ["Refund Policy", "/refund-policy"],
    ["Shipping Policy", "/shipping-policy"],
    ["Sitemap Page", "/sitemap"],
    ["Sitemap XML", "/sitemap.xml"],
  ];

  return (
    <footer className="bg-[#092b5c] px-4 pb-32 pt-12 text-white sm:px-6 lg:px-8 lg:pb-12">
      <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-2 lg:grid-cols-[1.2fr_0.8fr_0.9fr_0.9fr_1fr]">
        <div>
          <img src={logoImage} alt="Prepasole logo" className="mb-4 h-14 w-14 rounded-full bg-white object-contain" />
          <h2 className="font-['Cinzel'] text-2xl font-semibold tracking-normal text-white">{data.settings.brandName}</h2>
          <p className="mt-3 max-w-sm text-sm leading-7 text-slate-200">{data.settings.tagline || "Premium Handcrafted Shoes & Custom Footwear"}</p>
        </div>
        <div>
          <p className="mb-4 font-bold text-[#f4d883]">Quick Links</p>
          <div className="grid gap-2 text-sm text-slate-200">
            {quickLinks.map(([label, href]) => (
              <a key={href} href={href} className="hover:text-white">
                {label}
              </a>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-4 font-bold text-[#f4d883]">Services</p>
          <div className="grid gap-2 text-sm text-slate-200">
            {data.services.slice(0, 4).map((service) => (
              <a key={service.id} href={`/services/${service.slug}`} className="hover:text-white">
                {service.title}
              </a>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-4 font-bold text-[#f4d883]">Products</p>
          <div className="grid gap-2 text-sm text-slate-200">
            {data.products.filter((p) => p.id >= 7).slice(0, 4).map((product) => (
              <a key={product.id} href={`/products/${product.slug}`} className="hover:text-white">
                {product.name}
              </a>
            ))}
          </div>
          <p className="mb-4 mt-6 font-bold text-[#f4d883]">Legal</p>
          <div className="grid gap-2 text-sm text-slate-200">
            {legalLinks.map(([label, href]) => (
              <a key={href} href={href} className="hover:text-white">
                {label}
              </a>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-4 font-bold text-[#f4d883]">Contact</p>
          <p className="text-sm leading-7 text-slate-200">{data.settings.contact.phone}</p>
          <p className="text-sm leading-7 text-slate-200">{data.settings.contact.email}</p>
          <p className="text-sm leading-7 text-slate-200">{data.settings.contact.address}</p>
        </div>
      </div>
      <div className="mx-auto mt-10 flex max-w-7xl flex-col gap-3 break-words border-t border-white/10 pt-6 text-sm text-slate-300 [overflow-wrap:anywhere] md:flex-row md:items-center md:justify-between">
        <span>Copyright Prepasole. All rights reserved.</span>
        <span className="text-slate-400">Luxury handcrafted shoes, custom branding, and premium footwear — made for every step.</span>
      </div>
    </footer>
  );
}

function FloatingActions({ settings }: { settings: SiteSettings }) {
  const path = typeof window !== "undefined" ? window.location.pathname : "";
  const showDesktopWhatsapp = !path.startsWith("/my-account");
  return (
    <>
      {showDesktopWhatsapp && (
        <>
          {/* WhatsApp Floating Action (Feature 10) */}
          <a 
            href={whatsappLink(settings)} 
            className="prepasole-soft-pulse fixed bottom-24 right-6 z-50 hidden h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white shadow-2xl shadow-emerald-950/25 lg:flex hover:scale-110 transition-transform" 
            aria-label="WhatsApp Prepasole"
          >
            <MessageCircle className="h-6 w-6" />
          </a>
          {/* Call Floating Action (Feature 10) */}
          <a 
            href={phoneLink(settings)} 
            className="fixed bottom-40 right-6 z-50 hidden h-14 w-14 items-center justify-center rounded-full bg-amber-600 text-white shadow-2xl shadow-amber-950/25 lg:flex hover:scale-110 transition-transform animate-bounce" 
            aria-label="Call Prepasole"
          >
            <Phone className="h-5 w-5" />
          </a>
        </>
      )}
      <div className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-2 border-t border-slate-700/60 bg-[#061e40]/95 backdrop-blur-md p-2 sm:p-2.5 lg:hidden shadow-2xl">
        <a href={phoneLink(settings)} className="flex items-center justify-center gap-2 rounded-full bg-[#0d3e83] hover:bg-[#092b5c] px-4 py-3 text-sm font-bold text-white shadow-sm border border-blue-400/20">
          <Phone className="h-4 w-4 text-[#f4d883]" /> <span>Call Now</span>
        </a>
        <a href={whatsappLink(settings)} className="ml-2 flex items-center justify-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-700 px-4 py-3 text-sm font-bold text-white shadow-sm border border-emerald-400/20">
          <MessageCircle className="h-4 w-4" /> <span>WhatsApp</span>
        </a>
      </div>
    </>
  );
}

function PageShell({ data, children }: { data: BootstrapData; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#092b5c] text-slate-900">
      <SiteHeader data={data} />
      {children}
      <SiteFooter data={data} />
      <FloatingActions settings={data.settings} />
      <CustomerChatWidget />
    </div>
  );
}

function PageHero({ eyebrow, title, subtitle, imageUrl }: { eyebrow: string; title: string; subtitle: string; imageUrl?: string }) {
  return (
    <section className="prepasole-energy-section relative overflow-hidden bg-white px-4 py-14 sm:px-6 lg:px-8">
      <EnergySparkLayer />
      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <p className="prepasole-spark-badge inline-flex rounded-full border border-[#c9a24a]/25 bg-[#fffaf0] px-4 py-2 text-sm font-bold uppercase tracking-[0.18em] text-[#805f13]">{eyebrow}</p>
          <h1 className="mt-3 font-['Cinzel'] text-4xl font-semibold tracking-normal text-[#092b5c] sm:text-5xl">{title}</h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600">{subtitle}</p>
        </div>
        <div className="prepasole-energy-card overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-blue-950/5">
          <div
            className="prepasole-image-shine aspect-[16/9] bg-cover bg-center"
            style={{ backgroundImage: `url(${imageUrl || "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1400&q=85"})` }}
          />
        </div>
      </div>
    </section>
  );
}

function FloatingAboutParticles() {
  return null;
}

function CustomizationShowcase() {
  const [activeTab, setActiveTab] = useState(0);

  const customOptions = [
    {
      title: "Classic White & Navy Edition",
      category: "Handcrafted Leather Sneaker",
      price: "Rs. 1,999",
      image: "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=1200&q=85",
      badge: "Full Grain Leather",
      features: ["Custom monogram embossing", "Breathable memory foam insole", "Hand-stitched cupsole"]
    },
    {
      title: "Chukka Suede Heritage",
      category: "Genuine Soft Suede Boot",
      price: "Rs. 2,499",
      image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=85",
      badge: "Water-Resistant Suede",
      features: ["Custom lace & eyelet finish", "Natural crepe rubber sole", "Personalized leather lining"]
    },
    {
      title: "Royal Oxford Formal",
      category: "Master Polish Formal Dress Shoe",
      price: "Rs. 2,999",
      image: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=1200&q=85",
      badge: "Hand-Burnished Calfskin",
      features: ["Bespoke patina finish", "Genuine leather outsole", "Custom initials stamping"]
    }
  ];

  const current = customOptions[activeTab];

  return (
    <div className="mx-auto max-w-5xl">
      {/* Customization Variant Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-3 mb-10">
        {customOptions.map((opt, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setActiveTab(idx)}
            className={`rounded-full px-6 py-3 text-xs font-bold transition-all cursor-pointer ${
              activeTab === idx
                ? "bg-[#0e2a5a] text-[#c89b3c] shadow-lg scale-105"
                : "bg-white border border-slate-200 text-slate-700 hover:border-[#c89b3c]"
            }`}
          >
            {opt.title}
          </button>
        ))}
      </div>

      {/* Main Preview Card */}
      <div className="grid gap-8 lg:grid-cols-12 items-center rounded-[2.5rem] border-2 border-slate-200 bg-white p-6 sm:p-10 shadow-xl shadow-blue-950/5">
        <div className="lg:col-span-6 overflow-hidden rounded-2xl relative aspect-square">
          <img 
            src={current.image} 
            alt={current.title}
            className="h-full w-full object-cover transition-all duration-700 hover:scale-105"
          />
          <span className="absolute top-4 left-4 rounded-full bg-[#0e2a5a] px-3.5 py-1 text-xs font-black uppercase tracking-wider text-[#c89b3c]">
            {current.badge}
          </span>
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{current.category}</span>
            <h3 className="mt-1 font-['Cinzel'] text-3xl font-bold text-[#0e2a5a]">{current.title}</h3>
            <p className="mt-2 text-2xl font-bold text-[#c89b3c]">{current.price}</p>
          </div>

          <div className="space-y-3 pt-2">
            <p className="text-xs font-black uppercase tracking-wider text-slate-500">Customization Specifications:</p>
            {current.features.map((feat, i) => (
              <div key={i} className="flex items-center gap-3 text-sm font-medium text-slate-700">
                <CheckCircle2 className="h-4 w-4 text-[#c89b3c] flex-none" />
                <span>{feat}</span>
              </div>
            ))}
          </div>

          <div className="pt-4">
            <a
              href="/products"
              className="inline-flex items-center gap-2 rounded-full bg-[#c89b3c] hover:bg-[#b58a32] px-8 py-4 text-sm font-bold text-slate-950 shadow-lg transition-all hover:scale-105 cursor-pointer"
            >
              <span>Start Customizing</span>
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

function AboutPageFaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: "What sizes do you offer?",
      a: "We offer sizes UK 5–12 across most styles, with a detailed size guide on every product page."
    },
    {
      q: "Can I customize my shoes?",
      a: "Yes — select from our range of colours, materials, and branding options at checkout."
    },
    {
      q: "What's your delivery time?",
      a: "Orders are dispatched within 48 hours and delivered in 3–7 business days depending on location."
    },
    {
      q: "What's your return policy?",
      a: "7-day easy returns on unused shoes in original packaging."
    },
    {
      q: "Are your shoes true to size?",
      a: "Yes, all our shoes are true to size — check our size guide if you're between sizes."
    }
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      {faqs.map((faq, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div 
            key={idx}
            className="rounded-2xl border border-slate-200 bg-white overflow-hidden transition-all duration-300 shadow-sm hover:border-[#c89b3c]/50"
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="flex w-full items-center justify-between p-6 text-left font-bold text-[#0e2a5a] text-base hover:bg-[#f5f0e8]/30 transition-colors"
            >
              <span>{faq.q}</span>
              <ChevronDown className={`h-5 w-5 text-[#c89b3c] transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
            </button>
            {isOpen && (
              <div className="border-t border-slate-100 px-6 py-5 text-sm leading-relaxed text-slate-600 bg-[#fffdf8]/60">
                {faq.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function AboutPage({ data }: { data: BootstrapData }) {
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);

  return (
    <PageShell data={data}>
      <main className="bg-[#FFFDF8] text-slate-800">
        
        {/* SECTION 1: HERO VIDEO SECTION */}
        <section className="relative overflow-hidden px-3 py-10 sm:px-6 sm:py-20 border-b border-slate-200/50">
          <FloatingAboutParticles />
          <div className="relative z-10 mx-auto max-w-7xl">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
              
              {/* Left Text */}
              <div className="lg:col-span-5 min-w-0 max-w-full">
                <span className="inline-flex rounded-full bg-[#f5f0e8] border border-[#c89b3c]/30 px-3.5 py-1 text-[11px] sm:text-xs font-black uppercase tracking-[0.16em] text-[#c89b3c] shadow-xs">
                  ABOUT PREPASOLE
                </span>

                <h1 className="mt-3 font-['Cinzel'] text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#0e2a5a] leading-tight break-words max-w-full">
                  More Than Shoes.<br />
                  <span className="text-[#c89b3c]">Feel Comfort.</span><br />
                  Walk With Confidence.
                </h1>

                <div className="mt-4 sm:mt-6 space-y-3 sm:space-y-4 text-sm sm:text-base leading-relaxed text-slate-600 break-words max-w-full">
                  <p className="font-semibold text-[#0e2a5a]">
                    At Prepasole, we don't simply clean footwear.
                  </p>
                  <p>
                    We restore comfort.<br />
                    We refresh confidence.<br />
                    We protect every step.
                  </p>
                  <p className="italic text-slate-500 border-l-2 border-[#c89b3c] pl-3 py-1 text-xs sm:text-sm">
                    Every shoe carries memories—your first interview, your weekend trips, your daily hustle, your celebrations.
                  </p>
                  <p className="font-medium text-[#0e2a5a]">
                    We believe great footwear deserves premium care.
                  </p>
                </div>
              </div>

              {/* Right Embedded YouTube Video */}
              <div className="relative lg:col-span-7 mt-6 lg:mt-0">
                <div className="relative aspect-video w-full overflow-hidden rounded-2xl sm:rounded-[2.5rem] border-2 border-slate-200 bg-slate-950 shadow-2xl shadow-blue-950/15">
                  {isPlayingVideo ? (
                    <iframe
                      src="https://www.youtube.com/embed/HKwN-ck7NCo?autoplay=1&rel=0&modestbranding=1"
                      title="Prepasole Sneaker Restoration Video"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      className="h-full w-full"
                    />
                  ) : (
                    <div 
                      className="group relative h-full w-full cursor-pointer bg-cover bg-center transition-transform duration-700"
                      style={{ backgroundImage: `url("https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=1200&q=85")` }}
                      onClick={() => setIsPlayingVideo(true)}
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-slate-950/40" />
                      <div className="absolute inset-0 grid place-items-center p-3">
                        <button
                          type="button"
                          className="flex items-center gap-2 sm:gap-3 rounded-full bg-[#c89b3c] px-4 py-2.5 sm:px-6 sm:py-3.5 text-[10px] sm:text-xs font-black uppercase tracking-widest text-slate-950 shadow-2xl transition-all group-hover:scale-105 group-hover:bg-[#d8ab4c]"
                        >
                          <Play className="h-4 w-4 sm:h-5 sm:w-5 fill-slate-950" />
                          <span>Watch Restoration Video</span>
                        </button>
                      </div>
                      <div className="absolute bottom-3 left-3 right-3 sm:bottom-6 sm:left-6 sm:right-6 flex items-center justify-between text-white">
                        <span className="rounded-full bg-slate-900/90 backdrop-blur-md px-2.5 py-1 sm:px-4 sm:py-1.5 text-[9px] sm:text-xs font-bold uppercase tracking-wider text-[#c89b3c]">
                          PREPASOLE BRAND VIDEO
                        </span>
                        <span className="text-[10px] sm:text-xs text-slate-300 font-medium hidden sm:inline">Click to Play HD Video</span>
                      </div>
                    </div>
                  )}
                </div>
                <div className="absolute -bottom-6 -right-6 -z-10 h-48 w-48 rounded-full bg-[#c89b3c]/20 blur-3xl" />
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: WHY WE EXIST */}
        <section className="px-4 py-20 sm:px-6 lg:px-8 bg-white border-b border-slate-200/60">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
              
              {/* Left Graphic */}
              <div className="lg:col-span-5">
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2.5rem] border border-slate-200 shadow-2xl shadow-blue-950/10 group">
                  <img 
                    src="https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=1000&q=85" 
                    alt="Why Prepasole Exists" 
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6 text-white">
                    <span className="rounded-full bg-[#c89b3c] px-3.5 py-1.5 text-xs font-black text-slate-950 uppercase tracking-wider">
                      PREMIUM FOOTWEAR CARE
                    </span>
                    <p className="mt-3 text-xl font-bold font-['Cinzel'] leading-snug">
                      Designed for your lifestyle & daily comfort
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Content & Bullet Points */}
              <div className="lg:col-span-7 space-y-6">
                <div>
                  <span className="inline-flex rounded-full bg-[#f5f0e8] border border-[#c89b3c]/30 px-4 py-1.5 text-xs font-black uppercase tracking-[0.18em] text-[#c89b3c]">
                    WHY WE EXIST
                  </span>
                  <h2 className="mt-4 font-['Cinzel'] text-4xl font-bold tracking-tight text-[#0e2a5a] sm:text-5xl">
                    Because Comfort Matters.
                  </h2>
                  <p className="mt-4 text-lg leading-relaxed text-slate-600">
                    Your footwear supports you every single day. From busy work mornings to evening walks, your shoes deserve the same premium care they give you.
                  </p>
                </div>

                {/* Key Bullet Points */}
                <div className="grid gap-4 sm:grid-cols-2 pt-2">
                  {[
                    {
                      title: "Extend Footwear Life",
                      desc: "Preserve material strength, original colors, and sole flexibility for years."
                    },
                    {
                      title: "Deep Dirt Extraction",
                      desc: "Remove stubborn stains, grime, and embedded dust safely without harsh chemicals."
                    },
                    {
                      title: "Odor & Bacteria Refresh",
                      desc: "Neutralize odors completely with eco-friendly sanitizing treatment."
                    },
                    {
                      title: "Original Cushioning & Softness",
                      desc: "Restore inner cushioning, leather softness, and that brand-new shoe feel."
                    }
                  ].map((bullet, idx) => (
                    <div key={idx} className="flex items-start gap-3.5 p-4 rounded-2xl bg-[#FFFDF8] border border-slate-200/80 shadow-xs hover:border-[#c89b3c] transition-all">
                      <div className="mt-0.5 grid h-7 w-7 flex-none place-items-center rounded-full bg-[#0e2a5a] text-[#c89b3c]">
                        <CheckCircle2 className="h-4 w-4" />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-[#0e2a5a]">{bullet.title}</h4>
                        <p className="mt-1 text-xs text-slate-500 leading-relaxed">{bullet.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Summary Highlight Box */}
                <div className="p-6 rounded-2xl bg-[#f5f0e8]/60 border-2 border-[#c89b3c]/30 text-base leading-relaxed font-medium text-[#0e2a5a] shadow-xs">
                  <p className="font-bold text-sm text-[#c89b3c] uppercase tracking-wider mb-1">OUR CORE MISSION</p>
                  Prepasole exists to extend shoe life, restore freshness, remove deep dirt, repair damage, and bring back the joyful feeling of wearing your favorite shoes for the first time.
                </div>

              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: THREE PREMIUM CARDS */}
        <section className="px-4 py-20 sm:px-6 lg:px-8 bg-[#FFFDF8] border-b border-slate-200/50">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-8 md:grid-cols-3">
              {[
                {
                  icon: Leaf,
                  title: "Comfort First",
                  desc: "Every cleaning process is designed to protect softness, maintain cushioning, and preserve the original feel."
                },
                {
                  icon: Sparkles,
                  title: "Relax & Refresh",
                  desc: "Professional cleaning removes stains, eliminates odor, and restores freshness without damaging materials."
                },
                {
                  icon: Heart,
                  title: "Crafted With Care",
                  desc: "Every pair receives detailed attention, safe products, gentle handling, and quality inspection before delivery."
                }
              ].map((card, idx) => {
                const IconComponent = card.icon;
                return (
                  <div 
                    key={idx}
                    className="group relative rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:border-[#c89b3c]/60"
                  >
                    <div className="mb-6 grid h-14 w-14 place-items-center rounded-2xl bg-[#fffdf8] border border-[#c89b3c]/30 text-[#0e2a5a] shadow-sm transition-transform duration-500 group-hover:rotate-12 group-hover:bg-[#0e2a5a] group-hover:text-white">
                      <IconComponent className="h-7 w-7" />
                    </div>
                    <h3 className="font-['Cinzel'] text-xl font-bold text-[#0e2a5a]">{card.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">{card.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 5: NUMBERS STATS COUNTER */}
        <section className="px-4 py-16 sm:px-6 lg:px-8 bg-[#0e2a5a] text-white border-b border-slate-800">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 text-center">
              {[
                { number: "10,000+", label: "Pairs Delivered" },
                { number: "98%", label: "Happy Customers" },
                { number: "48 Hours", label: "Fast Dispatch" },
                { number: "100%", label: "Handcrafted Quality" },
              ].map((stat, idx) => (
                <div key={idx} className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
                  <p className="font-['Cinzel'] text-4xl font-bold text-[#c89b3c]">{stat.number}</p>
                  <p className="mt-2 text-xs font-bold uppercase tracking-wider text-slate-300">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 6: CUSTOMIZATION SHOWCASE (OPTION B) */}
        <section className="px-4 py-20 sm:px-6 lg:px-8 bg-[#FFFDF8] border-b border-slate-200/50">
          <div className="mx-auto max-w-7xl">
            <div className="text-center max-w-3xl mx-auto mb-12">
              <span className="text-xs font-black uppercase tracking-[0.18em] text-[#c89b3c]">MAKE IT YOURS</span>
              <h2 className="mt-3 font-['Cinzel'] text-3xl font-bold text-[#0e2a5a] sm:text-4xl">
                Design a Pair as Unique as You Are
              </h2>
              <p className="mt-3 text-sm text-slate-600">Choose your colours, materials, and branding — we'll craft it exactly to spec.</p>
            </div>
            <CustomizationShowcase />
          </div>
        </section>

        {/* SECTION 7: OUR PROMISE */}
        <section className="px-4 py-20 sm:px-6 lg:px-8 bg-white border-b border-slate-200/60">
          <div className="mx-auto max-w-7xl">
            <div className="text-center max-w-3xl mx-auto mb-12">
              <span className="text-xs font-black uppercase tracking-[0.18em] text-[#c89b3c]">OUR GUARANTEE</span>
              <h2 className="mt-3 font-['Cinzel'] text-3xl font-bold text-[#0e2a5a] sm:text-4xl">
                Our Promise
              </h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {[
                "Premium Materials",
                "Ethical Sourcing",
                "Custom Branding",
                "Handcrafted Quality",
                "Comfort-First Fit",
                "Durable Soles",
                "Fast Dispatch",
                "Secure Packaging",
                "Quality Checked",
                "Customer Satisfaction"
              ].map((promise, idx) => (
                <div key={idx} className="flex items-center gap-3 p-4 rounded-2xl border border-slate-200 bg-[#FFFDF8] shadow-xs hover:border-[#c89b3c] transition-all">
                  <CheckCircle2 className="h-5 w-5 flex-none text-[#c89b3c]" />
                  <span className="text-xs font-bold text-slate-800">{promise}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 8: VIDEO GALLERY */}
        <VideoReelSection
          videos={data.videos}
          eyebrow="SEE HOW IT'S MADE"
          title="Watch Real Craftsmanship"
          subtitle="From design to delivery — see how every Prepasole pair is built to last."
        />

        {/* SECTION 9: TESTIMONIALS */}
        <section className="px-4 py-20 sm:px-6 lg:px-8 bg-[#FFFDF8] border-b border-slate-200/50">
          <div className="mx-auto max-w-7xl">
            <div className="text-center max-w-3xl mx-auto mb-12">
              <span className="text-xs font-black uppercase tracking-[0.18em] text-[#c89b3c]">TESTIMONIALS</span>
              <h2 className="mt-3 font-['Cinzel'] text-3xl font-bold text-[#0e2a5a] sm:text-4xl">
                What Our Customers Say
              </h2>
            </div>
            <div className="grid gap-8 md:grid-cols-3">
              {[
                { name: "Rohan", text: "Best quality shoes I've bought online — fit perfectly." },
                { name: "Priya", text: "Loved the custom branding option, exactly what I wanted." },
                { name: "Aditya", text: "Comfortable, stylish, and delivered fast." },
              ].map((testi, idx) => (
                <div key={idx} className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm hover:shadow-xl transition-all">
                  <div className="flex text-amber-400 gap-1 mb-4">
                    {"★★★★★".split("").map((star, i) => (
                      <span key={i} className="text-lg">{star}</span>
                    ))}
                  </div>
                  <p className="text-base italic text-slate-700">"{testi.text}"</p>
                  <p className="mt-4 font-bold text-sm text-[#0e2a5a]">— {testi.name}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 10: FAQ */}
        <section className="px-4 py-20 sm:px-6 lg:px-8 bg-white border-b border-slate-200/60">
          <div className="mx-auto max-w-7xl">
            <div className="text-center max-w-3xl mx-auto mb-12">
              <span className="text-xs font-black uppercase tracking-[0.18em] text-[#c89b3c]">FREQUENTLY ASKED QUESTIONS</span>
              <h2 className="mt-3 font-['Cinzel'] text-3xl font-bold text-[#0e2a5a] sm:text-4xl">
                Got Questions? We Have Answers.
              </h2>
            </div>
            <AboutPageFaqAccordion />
          </div>
        </section>

      </main>
    </PageShell>
  );
}

function ServicesPage({ data }: { data: BootstrapData }) {
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [bookingService, setBookingService] = useState<Service | null>(null);

  const requestGeneralBulkQuote = () => {
    setBookingService({
      id: 999,
      title: "NKB Enterprises - Bulk Footwear Order Quote",
      category: "Bulk Quotation",
      slug: "bulk-quote-request",
      categoryId: 999,
      shortDescription: "General wholesale inquiry for bulk footwear manufacturing, components, or private-label orders.",
      fullDescription: "Request a custom bulk price quote directly from NKB Enterprises.",
      startingPrice: 0,
      priceUnit: "custom quote",
      discountPrice: 0,
      coverImage: "/assets/b2b_formal_shoes_factory.png",
      images: [],
      videoType: "none",
      youtubeUrl: "",
      localVideoUrl: "",
      benefits: [],
      processSteps: [],
      suitableFor: [],
      toolsUsed: [],
      estimatedTime: "Fast Response",
      serviceAreas: ["Pan-India & Global"],
      faqs: [],
      seoTitle: "Request Bulk Quote",
      seoDescription: "",
      seoKeywords: "",
      isFeatured: true,
      isActive: true,
      createdAt: "",
      updatedAt: ""
    });
  };

  const categories = useMemo(() => ["All", ...Array.from(new Set(data.services.map((service) => service.category)))], [data.services]);
  const services = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return data.services.filter((service) => {
      const matchesCategory = category === "All" || service.category === category;
      const matchesQuery = !needle || `${service.title} ${service.shortDescription} ${service.category}`.toLowerCase().includes(needle);
      return matchesCategory && matchesQuery;
    });
  }, [category, data.services, query]);

  return (
    <PageShell data={data}>
      <main>
        <PageHero
          eyebrow="BULK MANUFACTURING & SUPPLY"
          title="NKB Enterprises — Bulk Footwear & Component Manufacturing"
          subtitle="NKB Enterprises manufactures and supplies footwear, components, and private-label collections at scale for corporates, retailers, distributors, schools, and institutions."
          imageUrl="/assets/b2b_formal_shoes_factory.png"
        />

        {/* OUR BULK ORDER SERVICES SECTION */}
        <section className="bg-[#f7f9fb] px-4 py-16 sm:px-6 lg:px-8 border-b border-slate-200/60">
          <div className="mx-auto max-w-7xl">
            {/* Section Header: Eyebrow + Heading + Subheading + Top-Right CTA Button */}
            <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between border-b border-slate-200/80 pb-8">
              <div className="max-w-3xl">
                <span className="inline-flex rounded-full bg-[#fffaf0] border border-[#f5e6cc] px-3.5 py-1 text-xs font-black uppercase tracking-[0.16em] text-[#805f13] shadow-xs">
                  BULK ORDERS
                </span>
                <h2 className="mt-3 font-['Cinzel'] text-3xl font-bold tracking-tight text-[#092b5c] sm:text-4xl">
                  NKB Enterprises — Bulk Shoe Orders
                </h2>
                <p className="mt-3 text-base leading-7 text-slate-600">
                  NKB Enterprises manufactures and supplies footwear, components, and private-label collections at scale for corporates, retailers, distributors, schools, and institutions.
                </p>
              </div>
              <button
                type="button"
                onClick={requestGeneralBulkQuote}
                className="inline-flex flex-none items-center justify-center gap-2.5 rounded-full bg-[#0d3e83] hover:bg-[#092b5c] px-6 py-3.5 text-sm font-bold text-white shadow-md hover:shadow-lg transition-all hover:scale-105"
              >
                <span>Request Bulk Quote</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* Filter & Search Bar */}
            <div className="mb-8 grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:grid-cols-[1fr_auto]">
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search bulk manufacturing services..."
                className="rounded-xl border border-slate-200 px-4 py-3 font-semibold outline-none focus:border-[#0d3e83]"
              />
              <div className="flex gap-2 overflow-x-auto">
                {categories.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setCategory(item)}
                    className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold transition-all ${
                      category === item ? "bg-[#0d3e83] text-white shadow-sm" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {/* 3x2 Grid of 6 Bulk Service Cards */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {services.map((service) => (
                <ServiceBookingCard key={service.id} service={service} onBook={setBookingService} />
              ))}
            </div>
            {!services.length && (
              <p className="mt-8 rounded-2xl bg-white p-8 text-center font-semibold text-slate-500">
                No bulk manufacturing services matched your query.
              </p>
            )}
          </div>
        </section>
      </main>
      <ServiceBookingModal service={bookingService} onClose={() => setBookingService(null)} />
    </PageShell>
  );
}

function ProductsPage({ data }: { data: BootstrapData }) {
  const [genderFilter, setGenderFilter] = useState("All");
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");

  // Exclude cleaner sprays and waxes (id 1 to 6) so ONLY actual shoes are listed
  const shoeProductsOnly = useMemo(() => {
    return data.products.filter((p) => p.id >= 7 || (!p.category.toLowerCase().includes("cleaner") && !p.category.toLowerCase().includes("spray") && !p.category.toLowerCase().includes("polish") && !p.category.toLowerCase().includes("kit") && !p.category.toLowerCase().includes("waterproofing")));
  }, [data.products]);

  const categories = useMemo(() => {
    return ["All", ...Array.from(new Set(shoeProductsOnly.map((product) => product.category)))];
  }, [shoeProductsOnly]);

  const products = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const rows = shoeProductsOnly.filter((product) => {
      const nameCat = `${product.name} ${product.category} ${product.shortDescription}`.toLowerCase();
      
      let matchesGender = true;
      if (genderFilter === "Men") {
        matchesGender = nameCat.includes("men") || nameCat.includes("oxford") || nameCat.includes("derby") || nameCat.includes("loafer") || nameCat.includes("boot") || !nameCat.includes("women");
      } else if (genderFilter === "Women") {
        matchesGender = nameCat.includes("women") || nameCat.includes("lady") || nameCat.includes("heel") || nameCat.includes("flat");
      } else if (genderFilter === "Custom/Bulk") {
        matchesGender = nameCat.includes("custom") || nameCat.includes("bulk") || nameCat.includes("b2b");
      }

      const matchesCategory = category === "All" || product.category === category;
      const matchesQuery = !needle || `${product.name} ${product.sku} ${product.category}`.toLowerCase().includes(needle);
      return matchesGender && matchesCategory && matchesQuery;
    });

    return [...rows].sort((a, b) => {
      if (sort === "price-low") return a.discountPrice - b.discountPrice;
      if (sort === "price-high") return b.discountPrice - a.discountPrice;
      if (sort === "stock") return b.stock - a.stock;
      return Number(b.isFeatured) - Number(a.isFeatured);
    });
  }, [category, genderFilter, query, shoeProductsOnly, sort]);

  return (
    <PageShell data={data}>
      <main>
        <PageHero
          eyebrow="FOOTWEAR CATALOG"
          title="Premium Handcrafted Footwear Collection"
          subtitle="Shop Men's & Women's Luxury Leather Shoes, Formal Oxfords, Casual Sneakers, and Custom Branded Footwear."
          imageUrl="https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1200&q=85"
        />

        <section className="px-4 py-14 sm:px-6 lg:px-8 bg-[#FFFDF8]">
          <div className="mx-auto max-w-7xl">
            {/* Filter Bar */}
            <div className="mb-10 grid gap-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              {/* Gender Section Pills */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black uppercase tracking-wider text-slate-400">Department:</span>
                  {[
                    { label: "All Footwear", val: "All" },
                    { label: "Men's Collection", val: "Men" },
                    { label: "Women's Collection", val: "Women" },
                    { label: "Custom / B2B Bulk", val: "Custom/Bulk" },
                  ].map((tab) => (
                    <button
                      key={tab.val}
                      type="button"
                      onClick={() => setGenderFilter(tab.val)}
                      className={`rounded-full px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                        genderFilter === tab.val
                          ? "bg-[#0e2a5a] text-[#c89b3c] shadow-md"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs font-black uppercase tracking-wider text-slate-400">Sort By:</span>
                  <select
                    value={sort}
                    onChange={(event) => setSort(event.target.value)}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 outline-none focus:border-[#c89b3c]"
                  >
                    <option value="featured">Featured First</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="stock">In Stock First</option>
                  </select>
                </div>
              </div>

              {/* Category Pills & Search Input */}
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center justify-between">
                <div className="flex max-w-full gap-2 overflow-x-auto py-1">
                  {categories.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setCategory(item)}
                      className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                        category === item
                          ? "bg-[#c89b3c] text-slate-950 shadow-sm"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>

                <div className="w-full sm:w-72">
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search shoes by name or style..."
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold outline-none focus:border-[#c89b3c]"
                  />
                </div>
              </div>
            </div>

            {/* Footwear Products Grid */}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <ProductCollectionCard key={product.id} product={product} />
              ))}
            </div>

            {!products.length && (
              <div className="mt-8 rounded-3xl bg-white p-12 text-center border border-slate-200 shadow-xs">
                <p className="text-lg font-bold text-[#0e2a5a]">No footwear matching your search filters.</p>
                <p className="mt-2 text-sm text-slate-500">Try changing your category or search keywords above.</p>
              </div>
            )}
          </div>
        </section>
      </main>
    </PageShell>
  );
}

function BlogsPage({ data }: { data: BootstrapData }) {
  const initialBlogParams = new URLSearchParams(window.location.search);
  const [category, setCategory] = useState(initialBlogParams.get("category") || "All");
  const [query, setQuery] = useState(initialBlogParams.get("q") || "");
  const [generatedResult, setGeneratedResult] = useState<GeneratedBlogSearchResult>({ total: 0, offset: 0, limit: 120, categories: [], blogs: [] });
  const [generatedLoading, setGeneratedLoading] = useState(true);
  const normalizedQuery = query.trim().toLowerCase();

  const categories = useMemo(() => {
    const values = new Set<string>();
    data.blogs.forEach((blog) => blog.category && values.add(blog.category));
    data.blogTopics.forEach((topic) => topic.category && values.add(topic.category));
    generatedResult.categories.forEach((item) => item && values.add(item));
    return ["All", ...Array.from(values).sort((a, b) => a.localeCompare(b))];
  }, [data.blogTopics, data.blogs, generatedResult.categories]);

  const blogs = useMemo(() => {
    return data.blogs.filter((blog) => {
      const matchesCategory = category === "All" || blog.category === category;
      const searchText = [
        blog.title,
        blog.slug,
        blog.category,
        blog.shortDescription,
        blog.content,
        blog.focusKeyword,
        blog.seoTitle,
        blog.seoDescription,
        blog.seoKeywords,
        blog.imageAlt,
        ...(Array.isArray(blog.tags) ? blog.tags : []),
      ].join(" ").toLowerCase();
      const matchesQuery = !normalizedQuery || searchText.includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });
  }, [category, data.blogs, normalizedQuery]);

  const topicIdeas = useMemo(() => {
    return data.blogTopics.filter((topic) => {
      const matchesCategory = category === "All" || topic.category === category;
      const searchText = [topic.title, topic.category, topic.focusKeyword, topic.suggestedSlug, topic.priority, topic.status].join(" ").toLowerCase();
      const matchesQuery = !normalizedQuery || searchText.includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });
  }, [category, data.blogTopics, normalizedQuery]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (query.trim()) params.set("q", query.trim());
    else params.delete("q");
    if (category !== "All") params.set("category", category);
    else params.delete("category");
    const nextSearch = params.toString();
    const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ""}`;
    window.history.replaceState(null, "", nextUrl);
  }, [category, query]);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    params.set("limit", "120");
    if (query.trim()) params.set("q", query.trim());
    if (category !== "All") params.set("category", category);
    setGeneratedLoading(true);
    api<GeneratedBlogSearchResult>(`/api/blogs/generated?${params.toString()}`, { signal: controller.signal })
      .then(setGeneratedResult)
      .catch((err) => {
        if (err.name !== "AbortError") setGeneratedResult({ total: 0, offset: 0, limit: 120, categories: [], blogs: [] });
      })
      .finally(() => setGeneratedLoading(false));
    return () => controller.abort();
  }, [category, query]);

  function clearBlogSearch() {
    setQuery("");
    setCategory("All");
  }

  function submitBlogSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
  }

  const hasSearch = Boolean(normalizedQuery || category !== "All");
  const totalMatches = blogs.length + topicIdeas.length + generatedResult.total;

  return (
    <PageShell data={data}>
      <main>
        <PageHero
          eyebrow="FOOTWEAR INSIGHTS"
          title="Footwear Guides & Shoe Care Tips"
          subtitle="Read expert footwear buying guides, leather shoe maintenance tips, sneaker care advice, and bulk footwear ordering specs for Mumbai."
          imageUrl={data.blogs[0]?.featuredImage}
        />
        <section className="px-4 py-14 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <form onSubmit={submitBlogSearch} className="grid gap-3 lg:grid-cols-[1fr_auto]">
                <div className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-200 px-4 focus-within:border-[#0d3e83]">
                  <Search className="h-5 w-5 flex-none text-slate-400" />
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search leather shoes, oxfords, sneakers, Vile Parle, Palghar, bulk..."
                    className="min-w-0 flex-1 py-3 font-semibold outline-none placeholder:text-slate-400"
                  />
                  {query && (
                    <button type="button" onClick={() => setQuery("")} className="rounded-full bg-slate-100 p-2 text-slate-500 hover:bg-slate-200" aria-label="Clear search">
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0d3e83] px-6 py-3 font-black text-white">
                  <Search className="h-4 w-4" /> Search Blogs
                </button>
              </form>
              <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
                {categories.map((item) => (
                  <button key={item} type="button" onClick={() => setCategory(item)} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold ${category === item ? "bg-[#0d3e83] text-white" : "bg-slate-100 text-slate-700"}`}>
                    {item}
                  </button>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm font-semibold text-slate-500">
                <span>
                  {hasSearch ? `Found ${totalMatches.toLocaleString("en-IN")} result${totalMatches === 1 ? "" : "s"}: ${blogs.length} manual blog${blogs.length === 1 ? "" : "s"}, ${generatedResult.total.toLocaleString("en-IN")} generated SEO blog${generatedResult.total === 1 ? "" : "s"}, and ${topicIdeas.length} topic idea${topicIdeas.length === 1 ? "" : "s"}.` : `Search ${data.blogs.length} manual blogs, ${generatedResult.total.toLocaleString("en-IN")} generated SEO blogs, and ${data.blogTopics.length} SEO topic ideas.`}
                </span>
                {hasSearch && (
                  <button type="button" onClick={clearBlogSearch} className="rounded-full border border-slate-200 px-4 py-2 text-xs font-black uppercase tracking-[0.12em] text-[#0d3e83]">
                    Clear filters
                  </button>
                )}
              </div>
            </div>
            <div id="blog-results" className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {blogs.map((blog) => (
                <BlogCard key={blog.id} blog={blog} />
              ))}
            </div>
            {!blogs.length && <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center font-semibold text-slate-500">No published blogs found for this search.</p>}
            <div className="mt-12">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#c9a24a]">Generated SEO Blogs</p>
                  <h2 className="mt-2 font-['Cinzel'] text-2xl font-semibold tracking-normal text-[#092b5c]">5000+ location and intent-based blog pages</h2>
                </div>
                <span className="rounded-full bg-slate-100 px-4 py-2 text-sm font-black text-slate-600">
                  {generatedLoading ? "Loading..." : `Showing ${generatedResult.blogs.length} of ${generatedResult.total.toLocaleString("en-IN")}`}
                </span>
              </div>
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {generatedResult.blogs.map((blog) => (
                  <BlogCard key={blog.id} blog={blog} />
                ))}
              </div>
              {!generatedLoading && !generatedResult.blogs.length && <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center font-semibold text-slate-500">No generated SEO blogs matched this search.</p>}
            </div>
            {topicIdeas.length > 0 && (
              <div className="mt-12">
                <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#c9a24a]">SEO Topic Ideas</p>
                    <h2 className="mt-2 font-['Cinzel'] text-2xl font-semibold tracking-normal text-[#092b5c]">Matching blog ideas from admin list</h2>
                  </div>
                  <span className="rounded-full bg-slate-100 px-4 py-2 text-sm font-black text-slate-600">{topicIdeas.length} ideas</span>
                </div>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {topicIdeas.slice(0, 18).map((topic) => (
                    <article key={topic.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                      <div className="flex items-center justify-between gap-3">
                        <span className="rounded-full bg-[#fff7e4] px-3 py-1 text-xs font-black uppercase tracking-[0.12em] text-[#9a6d12]">{topic.priority}</span>
                        <span className="text-xs font-bold uppercase tracking-[0.12em] text-slate-400">{topic.status}</span>
                      </div>
                      <h3 className="mt-4 text-lg font-black leading-6 text-slate-900">{topic.title}</h3>
                      <p className="mt-3 text-sm font-semibold text-slate-500">{topic.category}</p>
                      <p className="mt-2 text-sm text-slate-500">
                        Focus keyword: <span className="font-bold text-[#0d3e83]">{topic.focusKeyword}</span>
                      </p>
                      <p className="mt-3 break-words rounded-xl bg-[#f7f9fb] p-3 text-xs font-semibold text-slate-500">/{topic.suggestedSlug}</p>
                    </article>
                  ))}
                </div>
              </div>
            )}
            {!totalMatches && <p className="mt-6 rounded-2xl bg-[#fff7e4] p-6 text-center font-semibold text-[#8a6414]">Try a different keyword like marble polishing, floor cleaner, granite, tile, Mumbai, Dadar, Bandra, or office cleaning.</p>}
          </div>
        </section>
      </main>
    </PageShell>
  );
}

function ContactLeadForm({ data }: { data: BootstrapData }) {
  const params = new URLSearchParams(window.location.search);
  const requestedService = params.get("service") || data.services[0]?.title || "";
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    companyName: "",
    requirementType: "Service",
    serviceRequired: requestedService,
    productRequired: "",
    address: "",
    floorType: "",
    approxAreaSqFt: "",
    preferredDate: "",
    preferredTime: "",
    attachmentUrl: "",
    message: "",
  });
  const [message, setMessage] = useState("");

  async function submit() {
    setMessage("Sending...");
    try {
      await api<Lead>("/api/leads", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          attachments: form.attachmentUrl ? [form.attachmentUrl] : [],
        }),
      });
      setMessage("Your enquiry has been saved.");
      setForm({ ...form, name: "", phone: "", email: "", companyName: "", address: "", floorType: "", approxAreaSqFt: "", preferredDate: "", preferredTime: "", attachmentUrl: "", message: "" });
    } catch (err: any) {
      setMessage(err.message || "Could not submit enquiry");
    }
  }

  return (
    <form className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm" onSubmit={(event) => event.preventDefault()}>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextInput label="Name" value={form.name} onChange={(value) => setForm({ ...form, name: value })} />
        <TextInput label="Phone" value={form.phone} onChange={(value) => setForm({ ...form, phone: value })} />
        <TextInput label="Email" value={form.email} onChange={(value) => setForm({ ...form, email: value })} />
        <TextInput label="Company Name" value={form.companyName} onChange={(value) => setForm({ ...form, companyName: value })} />
        <label className="grid gap-2 text-sm font-bold text-slate-700">
          Requirement
          <select className="rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]" value={form.requirementType} onChange={(event) => setForm({ ...form, requirementType: event.target.value, serviceRequired: event.target.value === "Service" ? data.services[0]?.title || "" : "", productRequired: event.target.value === "Product" ? data.products[0]?.name || "" : "" })}>
            <option>Service</option>
            <option>Product</option>
            <option>General</option>
          </select>
        </label>
        {form.requirementType === "Service" ? (
          <label className="grid gap-2 text-sm font-bold text-slate-700">
            Service
            <select className="rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]" value={form.serviceRequired} onChange={(event) => setForm({ ...form, serviceRequired: event.target.value })}>
              {data.services.map((service) => (
                <option key={service.id}>{service.title}</option>
              ))}
            </select>
          </label>
        ) : (
          <label className="grid gap-2 text-sm font-bold text-slate-700">
            Product
            <select className="rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]" value={form.productRequired} onChange={(event) => setForm({ ...form, productRequired: event.target.value })}>
              {form.requirementType === "General" && <option value="">General enquiry</option>}
              {data.products.map((product) => (
                <option key={product.id}>{product.name}</option>
              ))}
            </select>
          </label>
        )}
        <TextInput label="Address / Area" value={form.address} onChange={(value) => setForm({ ...form, address: value })} />
        {form.requirementType === "Service" && (
          <>
            <TextInput label="Shoe Type / Material" value={form.floorType} onChange={(value) => setForm({ ...form, floorType: value })} />
            <TextInput label="Number of Pairs" value={form.approxAreaSqFt} onChange={(value) => setForm({ ...form, approxAreaSqFt: value })} />
            <TextInput label="Preferred Date" value={form.preferredDate} onChange={(value) => setForm({ ...form, preferredDate: value })} />
            <TextInput label="Preferred Time" value={form.preferredTime} onChange={(value) => setForm({ ...form, preferredTime: value })} />
            <TextInput label="Photo / Video Link (Optional)" value={form.attachmentUrl} onChange={(value) => setForm({ ...form, attachmentUrl: value })} />
          </>
        )}
      </div>
      <label className="mt-4 grid gap-2 text-sm font-bold text-slate-700">
        Message
        <textarea className="min-h-32 rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]" value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} />
      </label>
      <button type="button" onClick={submit} className="mt-5 inline-flex w-full justify-center rounded-full bg-[#0d3e83] px-5 py-3 text-sm font-bold text-white">
        Send Enquiry
      </button>
      {message && <p className="mt-4 rounded-xl bg-[#f7f9fb] p-3 text-sm font-semibold text-[#0d3e83]">{message}</p>}
    </form>
  );
}

function ContactPage({ data }: { data: BootstrapData }) {
  return (
    <PageShell data={data}>
      <main>
        <PageHero
          eyebrow="Contact"
          title="Book service or enquire about products"
          subtitle="Share your requirement, floor type, location, and product need. The Prepasole team will respond with suitable guidance."
          imageUrl={data.gallery[0]?.imageUrl || data.banners[0]?.imageUrl}
        />
        <section className="px-4 py-14 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.8fr_1.2fr]">
            <div className="rounded-3xl bg-[#092b5c] p-6 text-white">
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#f4d883]">Prepasole Contact</p>
              <div className="mt-6 grid gap-4">
                <a href={phoneLink(data.settings)} className="rounded-2xl bg-white/10 p-4 font-bold text-white">{data.settings.contact.phone}</a>
                <a href={whatsappLink(data.settings)} className="rounded-2xl bg-emerald-500 p-4 font-bold text-white">WhatsApp Now</a>
                <a href={`mailto:${data.settings.contact.email}`} className="rounded-2xl bg-white/10 p-4 font-bold text-white">{data.settings.contact.email}</a>
                <p className="rounded-2xl bg-white/10 p-4 text-sm leading-7 text-slate-100">{data.settings.contact.address}</p>
                <p className="rounded-2xl bg-white/10 p-4 text-sm font-bold text-slate-100">{data.settings.contact.workingHours}</p>
              </div>
              {data.settings.contact.googleMapLink && (
                <a href={data.settings.contact.googleMapLink} target="_blank" rel="noreferrer" className="mt-5 inline-flex rounded-full bg-white px-5 py-3 text-sm font-bold text-[#092b5c]">
                  Open Map
                </a>
              )}
            </div>
            <ContactLeadForm data={data} />
          </div>
        </section>
      </main>
    </PageShell>
  );
}

function MyAccountPage({ data }: { data: BootstrapData }) {
  const [login, setLogin] = useState({ name: "", phone: "", email: "", orderNumber: "" });
  const [customer, setCustomer] = useState<CustomerSession | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [message, setMessage] = useState("");
  const [checking, setChecking] = useState(true);

  async function loadOrders() {
    try {
      const rows = await api<Order[]>("/api/customer/orders");
      setOrders(rows);
      setMessage(rows.length ? `${rows.length} order found in your history.` : "No previous orders found for this login.");
    } catch (err: any) {
      setOrders([]);
      setMessage(err.message || "Could not find orders");
    }
  }

  useEffect(() => {
    const remembered = readRememberedCustomer();
    if (remembered) {
      setLogin((current) => ({
        ...current,
        name: current.name || remembered.name,
        phone: current.phone || remembered.phone,
        email: current.email || remembered.email,
      }));
    }
    api<{ customer: CustomerSession | null }>("/api/customer/me")
      .then(async (value) => {
        if (value.customer) {
          rememberCustomer(value.customer);
          setCustomer(value.customer);
          await loadOrders();
          return;
        }
        if (remembered) {
          const restored = await api<{ customer: CustomerSession }>("/api/customer/login", {
            method: "POST",
            body: JSON.stringify(remembered),
          });
          rememberCustomer(restored.customer);
          setCustomer(restored.customer);
          window.dispatchEvent(new Event("prepasole-customer-updated"));
          await loadOrders();
        }
      })
      .catch(() => {
        rememberCustomer(null);
        setCustomer(null);
      })
      .finally(() => setChecking(false));
  }, []);

  async function loginCustomer() {
    setMessage("Logging in...");
    try {
      const value = await api<{ customer: CustomerSession }>("/api/customer/login", {
        method: "POST",
        body: JSON.stringify(login),
      });
      rememberCustomer(value.customer);
      setCustomer(value.customer);
      setLogin((current) => ({
        ...current,
        name: value.customer.name || current.name,
        phone: value.customer.phone || current.phone,
        email: value.customer.email || current.email,
      }));
      window.dispatchEvent(new Event("prepasole-customer-updated"));
      await loadOrders();
    } catch (err: any) {
      setMessage(err.message || "Login failed");
    }
  }

  async function logoutCustomer() {
    await api<{ success: boolean }>("/api/customer/logout", { method: "POST" });
    rememberCustomer(null);
    setCustomer(null);
    setOrders([]);
    window.dispatchEvent(new Event("prepasole-customer-updated"));
    setMessage("Logged out.");
  }

  return (
    <PageShell data={data}>
      <main>
        <PageHero
          eyebrow="My Account"
          title="Customer login, order history, and support chat"
          subtitle="Login with your order phone, email, or order number to view your full order history and chat directly with admin."
          imageUrl={data.products[0]?.coverImage}
        />
        <section className="px-4 py-14 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.85fr_1.15fr]">
            <div className="min-w-0 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <h2 className="text-xl font-black text-slate-900">{customer ? "Customer Profile" : "Customer Login"}</h2>
              {checking ? (
                <p className="mt-5 rounded-2xl bg-[#f7f9fb] p-5 text-sm font-semibold text-slate-500">Checking login...</p>
              ) : customer ? (
                <div className="mt-5 grid gap-4">
                  <div className="min-w-0 overflow-hidden rounded-2xl bg-[#f7f9fb] p-4">
                    <p className="text-sm font-bold text-slate-500">Logged in as</p>
                    <p className="mt-1 break-words text-lg font-black uppercase leading-tight text-[#0d3e83] [overflow-wrap:anywhere] sm:text-xl">{customer.name}</p>
                    <div className="mt-2 flex min-w-0 flex-col gap-1 text-sm text-slate-600 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2">
                      <span className="break-all">{customer.phone || "-"}</span>
                      <span className="hidden text-slate-300 sm:inline">|</span>
                      <span className="break-all">{customer.email || "-"}</span>
                    </div>
                  </div>
                  <button type="button" onClick={loadOrders} className="rounded-full bg-[#0d3e83] px-5 py-3 text-sm font-bold text-white">Refresh Order History</button>
                  <button type="button" onClick={logoutCustomer} className="rounded-full border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700">Logout</button>
                  <CustomerChatPanel customer={customer} />
                </div>
              ) : (
                <div className="mt-5 grid gap-4">
                  <TextInput label="Name" value={login.name} onChange={(value) => setLogin({ ...login, name: value })} />
                  <TextInput label="Phone" value={login.phone} onChange={(value) => setLogin({ ...login, phone: value })} />
                  <TextInput label="Email" value={login.email} onChange={(value) => setLogin({ ...login, email: value })} />
                  <TextInput label="Order Number (Optional)" value={login.orderNumber} onChange={(value) => setLogin({ ...login, orderNumber: value })} />
                  <button type="button" onClick={loginCustomer} className="rounded-full bg-[#0d3e83] px-5 py-3 text-sm font-bold text-white">Login & View History</button>
                  <p className="rounded-2xl bg-[#f7f9fb] p-4 text-sm font-semibold text-slate-500">Login is required before order history and website chat are shown.</p>
                </div>
              )}
              {message && <p className="mt-4 rounded-xl bg-[#f7f9fb] p-3 text-sm font-semibold text-[#0d3e83]">{message}</p>}
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-black text-slate-900">My Order History</h2>
              <div className="mt-5 grid gap-4">
                {customer && orders.map((order) => (
                  <article key={order.id} className="rounded-2xl border border-slate-200 bg-[#fbfcfe] p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="break-all font-black text-slate-900">{order.orderNumber}</p>
                        <p className="mt-1 break-words text-sm text-slate-500 [overflow-wrap:anywhere]">{order.customerName} | {order.phone}</p>
                      </div>
                      <OrderStatusBadge status={order.orderStatus} />
                    </div>
                    <div className="mt-4">
                      <OrderProgress status={order.orderStatus} />
                      <p className="mt-3 text-sm font-semibold text-slate-500">{orderStatusMeta(order.orderStatus).note}</p>
                    </div>
                    <div className="mt-4 grid gap-3">
                      {orderItems(order).map((item) => {
                        const product = data.products.find((row) => row.id === item.productId);
                        return (
                          <div key={`${order.id}-${item.id}`} className="flex items-center gap-3 rounded-xl bg-white p-3">
                            {product && <img src={product.coverImage} alt={product.imageAltText} className="h-14 w-14 rounded-xl object-cover" />}
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-bold text-slate-900">{item.productName}</p>
                              <p className="text-sm text-slate-500">Qty {item.quantity} | GST {money(item.gstAmount)}</p>
                            </div>
                            <p className="font-black text-[#0d3e83]">{money(item.totalPrice)}</p>
                          </div>
                        );
                      })}
                    </div>
                    {order.orderStatus === "Delivered" && orderItems(order).length > 0 && (
                      <div className="mt-4 grid gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 p-4">
                        <p className="font-black text-emerald-900">Share product review</p>
                        {orderItems(order).map((item) => (
                          <ProductReviewForm key={`${order.id}-${item.productId}-review`} order={order} productId={item.productId} productName={item.productName} />
                        ))}
                      </div>
                    )}
                    <div className="mt-4 grid gap-2 text-sm sm:grid-cols-3">
                      <Info label="Payment" value={order.paymentStatus} />
                      <Info label="Delivery" value={money(order.deliveryCharge)} />
                      <Info label="Total" value={money(order.totalAmount)} />
                    </div>
                    <a href="/products" className="mt-5 inline-flex rounded-full border border-slate-200 px-4 py-2 text-sm font-bold text-[#0d3e83]">Reorder</a>
                  </article>
                ))}
                {!customer && <p className="rounded-2xl bg-[#f7f9fb] p-8 text-center font-semibold text-slate-500">Login first to see your order history.</p>}
                {customer && !orders.length && <p className="rounded-2xl bg-[#f7f9fb] p-8 text-center font-semibold text-slate-500">No orders found for this login.</p>}
              </div>
            </div>
          </div>
        </section>
      </main>
    </PageShell>
  );
}

function CustomerChatPanel({ customer }: { customer: CustomerSession }) {
  const [thread, setThread] = useState<ChatThread | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState("");
  const [socket, setSocket] = useState<Socket | null>(null);
  const [status, setStatus] = useState("");
  const messagesRef = useRef<HTMLDivElement | null>(null);

  function appendMessage(chatMessage: ChatMessage) {
    setMessages((current) => current.some((item) => item.id === chatMessage.id) ? current : [...current, chatMessage]);
  }

  function updateThread(chatThread: ChatThread) {
    setThread(chatThread);
    setStatus("");
  }

  useEffect(() => {
    let cancelled = false;
    setStatus("Loading chat...");
    Promise.all([
      api<ChatThread>("/api/customer/chat/thread"),
      api<ChatMessage[]>("/api/customer/chat/messages"),
    ])
      .then(([chatThread, chatMessages]) => {
        if (cancelled) return;
        setThread(chatThread);
        setMessages(chatMessages);
        setStatus("");
      })
      .catch((err) => {
        if (!cancelled) setStatus(err.message || "Could not load chat");
      });

    const nextSocket = io({ path: "/socket.io", withCredentials: true });
    setSocket(nextSocket);
    nextSocket.on("connect", () => {
      nextSocket.emit("customer:join", {}, (response: any) => {
        if (response?.thread) updateThread(response.thread);
        if (response?.messages) setMessages(response.messages);
        if (response?.error) setStatus(response.error);
      });
    });
    nextSocket.on("connect_error", () => {
      setStatus("Live chat is reconnecting. Messages can still be sent.");
    });
    nextSocket.on("chat:message", (chatMessage: ChatMessage) => {
      appendMessage(chatMessage);
    });
    nextSocket.on("chat:thread", updateThread);
    return () => {
      cancelled = true;
      nextSocket.disconnect();
    };
  }, [customer.phone, customer.email]);

  useEffect(() => {
    const node = messagesRef.current;
    if (!node) return;
    node.scrollTo({ top: node.scrollHeight, behavior: "smooth" });
  }, [messages.length]);

  async function sendMessage() {
    const message = text.trim();
    if (!message) return;
    setText("");
    if (socket?.connected) {
      socket.emit("chat:send", { message }, (response: any) => {
        if (response?.error) setStatus(response.error);
        if (response?.thread) updateThread(response.thread);
        if (response?.message) appendMessage(response.message);
      });
      return;
    }
    try {
      const result = await api<{ thread: ChatThread; message: ChatMessage }>("/api/customer/chat/messages", {
        method: "POST",
        body: JSON.stringify({ message }),
      });
      updateThread(result.thread);
      appendMessage(result.message);
    } catch (err: any) {
      setStatus(err.message || "Could not send message");
    }
  }

  return (
    <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="font-black text-slate-900">Website Chat</p>
          <p className="mt-1 text-xs font-semibold text-slate-500">Admin can reply directly here.</p>
        </div>
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-700">{thread?.status || "Open"}</span>
      </div>
      <div ref={messagesRef} className="mt-4 flex h-64 flex-col gap-3 overflow-auto overflow-x-hidden rounded-2xl bg-[#f7f9fb] p-3">
        {messages.map((chatMessage) => (
          <div key={chatMessage.id} className={`max-w-[86%] rounded-2xl p-3 text-sm shadow-sm ${chatMessage.senderType === "user" ? "ml-auto bg-[#0d3e83] text-white" : "bg-white text-slate-700"}`}>
            <p className="text-xs font-black opacity-75">{chatMessage.senderName}</p>
            <p className="mt-1 break-words leading-6 [overflow-wrap:anywhere]">{chatMessage.message}</p>
          </div>
        ))}
        {!messages.length && <p className="m-auto text-center text-sm font-semibold text-slate-500">Start a conversation with admin.</p>}
      </div>
      <div className="mt-3 flex gap-2">
        <input value={text} onChange={(event) => setText(event.target.value)} onKeyDown={(event) => event.key === "Enter" && sendMessage()} placeholder="Type your message" className="min-w-0 flex-1 rounded-full border border-slate-200 px-4 py-3 text-sm font-semibold outline-none focus:border-[#0d3e83]" />
        <button type="button" onClick={sendMessage} className="rounded-full bg-[#0d3e83] px-4 py-3 text-sm font-bold text-white">Send</button>
      </div>
      {status && <p className="mt-3 rounded-xl bg-amber-50 p-3 text-xs font-bold text-amber-800">{status}</p>}
    </div>
  );
}

function CustomerChatWidget() {
  const [customer, setCustomer] = useState<CustomerSession | null>(null);
  const [open, setOpen] = useState(false);
  const path = typeof window !== "undefined" ? window.location.pathname : "";

  useEffect(() => {
    api<{ customer: CustomerSession | null }>("/api/customer/me")
      .then((value) => setCustomer(value.customer))
      .catch(() => setCustomer(null));
  }, []);

  if (path === "/my-account" || path.startsWith("/admin")) return null;

  if (!customer) {
    return (
      <a href="/my-account" className="fixed bottom-24 right-4 z-50 inline-flex max-w-[calc(100vw-2rem)] items-center gap-2 rounded-full bg-white px-4 py-3 text-sm font-black text-[#0d3e83] shadow-xl shadow-blue-950/10 ring-1 ring-slate-200 lg:right-5">
        <MessageCircle className="h-4 w-4" /> Login to chat
      </a>
    );
  }

  return (
    <div className="fixed bottom-24 right-5 z-50 w-[min(92vw,380px)]">
      {open ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-3 shadow-2xl shadow-blue-950/15">
          <div className="mb-2 flex items-center justify-between px-2">
            <p className="text-sm font-black text-slate-900">Prepasole Support</p>
            <button type="button" onClick={() => setOpen(false)} className="grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-slate-600" aria-label="Close chat">
              <X className="h-4 w-4" />
            </button>
          </div>
          <CustomerChatPanel customer={customer} />
        </div>
      ) : (
        <button type="button" onClick={() => setOpen(true)} className="ml-auto flex items-center gap-2 rounded-full bg-[#0d3e83] px-5 py-3 text-sm font-black text-white shadow-xl shadow-blue-950/15">
          <MessageCircle className="h-4 w-4" /> Chat
        </button>
      )}
    </div>
  );
}

function ProductReviewForm({ order, productId, productName }: { order: Order; productId: number; productName: string }) {
  const [rating, setRating] = useState("5");
  const [review, setReview] = useState("");
  const [message, setMessage] = useState("");

  async function submitReview() {
    setMessage("Submitting review...");
    try {
      await api<ProductReview>("/api/reviews", {
        method: "POST",
        body: JSON.stringify({
          orderNumber: order.orderNumber,
          productId,
          phone: order.phone,
          email: order.email,
          rating: Number(rating),
          review,
        }),
      });
      setReview("");
      setMessage("Review sent for admin approval.");
    } catch (err: any) {
      setMessage(err.message || "Could not submit review");
    }
  }

  return (
    <div className="rounded-xl bg-white p-3">
      <p className="text-sm font-bold text-slate-900">{productName}</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-[110px_1fr_auto] sm:items-start">
        <select value={rating} onChange={(event) => setRating(event.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold outline-none focus:border-[#0d3e83]">
          {[5, 4, 3, 2, 1].map((value) => (
            <option key={value} value={value}>{value} stars</option>
          ))}
        </select>
        <textarea value={review} onChange={(event) => setReview(event.target.value)} placeholder="Write your review" className="min-h-20 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium outline-none focus:border-[#0d3e83]" />
        <button type="button" onClick={submitReview} className="rounded-full bg-[#0d3e83] px-4 py-2 text-sm font-bold text-white">
          Submit
        </button>
      </div>
      {message && <p className="mt-2 text-xs font-bold text-[#0d3e83]">{message}</p>}
    </div>
  );
}

function CartPage({ data }: { data: BootstrapData }) {
  const [items, setItems] = useState<LocalCartItem[]>(readCart());
  const cartRows = items
    .map((item) => {
      const product = data.products.find((product) => product.id === item.productId);
      const variant = product?.variants?.find((v) => v.id === item.variantId);
      return { item, product, variant };
    })
    .filter((row): row is { item: LocalCartItem; product: Product; variant: ProductVariant | undefined } => !!row.product);
  const subtotal = cartRows.reduce((sum, row) => sum + (row.variant?.priceOverride ?? row.product.discountPrice) * row.item.quantity, 0);
  const deliverySettings = data.settings.taxDelivery;
  const lowerDeliverySlab = deliverySlabStart(deliverySettings);
  const estimatedDelivery = estimatedDeliveryCharge(subtotal, deliverySettings);

  function updateQuantity(productId: number, variantId: number | undefined, quantity: number, maxQuantity?: number) {
    const safeQuantity = clampQuantity(quantity, 1, maxQuantity);
    const next = items
      .map((item) => (item.productId === productId && item.variantId === variantId ? { ...item, quantity: safeQuantity } : item))
      .filter((item) => item.quantity > 0);
    setItems(next);
    writeCart(next);
  }

  function remove(productId: number, variantId: number | undefined) {
    const next = items.filter((item) => !(item.productId === productId && item.variantId === variantId));
    setItems(next);
    writeCart(next);
  }

  return (
    <PageShell data={data}>
      <main className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Cart" title="Review cleaning products before checkout" />
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            {cartRows.map(({ item, product, variant }) => (
              <div key={`${product.id}-${item.variantId || 'base'}`} className="flex flex-col gap-4 border-b border-slate-100 py-5 last:border-b-0 md:flex-row md:items-center md:justify-between">
                <div className="flex items-start gap-4">
                  <img src={product.coverImage} alt={product.imageAltText} className="h-24 w-24 rounded-2xl object-cover" />
                  <div>
                    <p className="font-black text-slate-900">{product.name} {variant && <span className="text-[#0d3e83]">({variant.sizeLabel})</span>}</p>
                    <p className="mt-1 text-sm text-slate-500">{variant?.sku || product.sku} | {variant?.sizeLabel || product.unit} | Stock {variant ? variant.stockQuantity : product.stock}</p>
                    <p className="mt-2 text-sm"><span className="line-through text-slate-400">{money(product.mainPrice)}</span> <span className="font-black text-[#0d3e83]">{money(variant?.priceOverride ?? product.discountPrice)}</span></p>
                    <p className="mt-1 text-sm text-slate-500">GST estimate: {money((variant?.priceOverride ?? product.discountPrice) * item.quantity * (product.gstPercentage / 100))}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <QuantityStepper value={item.quantity} max={variant ? variant.stockQuantity : product.stock} onChange={(quantity) => updateQuantity(product.id, item.variantId, quantity, variant ? variant.stockQuantity : product.stock)} ariaLabel={`${product.name} quantity`} />
                  <button type="button" onClick={() => remove(product.id, item.variantId)} className="rounded-full bg-red-50 px-4 py-2 text-sm font-bold text-red-600">Remove</button>
                </div>
              </div>
            ))}
            {!cartRows.length && <p className="p-8 text-center font-semibold text-slate-500">Your cart is empty.</p>}
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xl font-black text-slate-900">Cart Summary</p>
            <div className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><b>{money(subtotal)}</b></div>
              <div className="flex justify-between"><span>Estimated delivery</span><b>{money(estimatedDelivery)}</b></div>
              <div className="flex justify-between"><span>Delivery below {money(lowerDeliverySlab)}</span><b>{money(deliverySettings.deliveryChargeBelow500)}</b></div>
              <div className="flex justify-between"><span>{deliveryMiddleSlabLabel(deliverySettings)}</span><b>{money(deliverySettings.deliveryChargeAbove500)}</b></div>
              <div className="flex justify-between"><span>Free delivery from</span><b>{money(deliverySettings.freeDeliveryAbove)}</b></div>
            </div>
            <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">
              No minimum order block. Orders below {money(lowerDeliverySlab)} can still checkout; delivery charge is calculated dynamically from admin settings.
            </p>
            <a href="/checkout" className={`mt-5 inline-flex w-full justify-center rounded-full px-5 py-3 text-sm font-bold text-white ${cartRows.length ? "bg-[#0d3e83]" : "pointer-events-none bg-slate-300"}`}>Proceed to checkout</a>
            <a href="/products" className="mt-3 inline-flex w-full justify-center rounded-full border border-slate-200 px-5 py-3 text-sm font-bold text-[#0d3e83]">Continue shopping</a>
          </div>
        </div>
      </main>
    </PageShell>
  );
}

function CheckoutPage({ data }: { data: BootstrapData }) {
  const [cartItems] = useState<LocalCartItem[]>(readCart());
  const [summary, setSummary] = useState<CheckoutSummary | null>(null);
  const [message, setMessage] = useState("");
  const [customer, setCustomer] = useState<CustomerSession | null>(null);
  const [customerLoading, setCustomerLoading] = useState(true);
  const [form, setForm] = useState({
    customerName: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    paymentMethod: "COD",
    orderNotes: "",
    couponCode: "",
  });

  useEffect(() => {
    api<CheckoutSummary>("/api/checkout/summary", {
      method: "POST",
      body: JSON.stringify({ items: cartItems, couponCode: form.couponCode }),
    })
      .then(setSummary)
      .catch((err) => setMessage(err.message || "Could not calculate order"));
  }, [form.couponCode]);

  useEffect(() => {
    const remembered = readRememberedCustomer();
    if (remembered) {
      setForm((current) => ({
        ...current,
        customerName: current.customerName || remembered.name,
        phone: current.phone || remembered.phone,
        email: current.email || remembered.email,
      }));
    }
    api<{ customer: CustomerSession | null }>("/api/customer/me")
      .then(async (value) => {
        if (value.customer) {
          rememberCustomer(value.customer);
          setCustomer(value.customer);
          return;
        }
        if (remembered) {
          const restored = await api<{ customer: CustomerSession }>("/api/customer/login", {
            method: "POST",
            body: JSON.stringify(remembered),
          });
          rememberCustomer(restored.customer);
          setCustomer(restored.customer);
          window.dispatchEvent(new Event("prepasole-customer-updated"));
        }
      })
      .catch(() => {
        rememberCustomer(null);
        setCustomer(null);
      })
      .finally(() => setCustomerLoading(false));
  }, []);

  useEffect(() => {
    if (!customer) return;
    setForm((current) => ({
      ...current,
      customerName: current.customerName || customer.name,
      phone: current.phone || customer.phone,
      email: current.email || customer.email,
    }));
  }, [customer]);

  async function loginForCheckout() {
    setMessage("Checking customer login...");
    try {
      const value = await api<{ customer: CustomerSession }>("/api/customer/login", {
        method: "POST",
        body: JSON.stringify({
          name: form.customerName,
          phone: form.phone,
          email: form.email,
        }),
      });
      rememberCustomer(value.customer);
      setCustomer(value.customer);
      window.dispatchEvent(new Event("prepasole-customer-updated"));
      setMessage("Login verified. You can place the order now.");
    } catch (err: any) {
      setMessage(err.message || "Login failed");
    }
  }

  async function placeOrder() {
    if (!customer) {
      setMessage("Login first to place your order securely.");
      return;
    }
    setMessage("Creating order...");
    try {
      const order = await api<Order>("/api/orders", {
        method: "POST",
        body: JSON.stringify({ ...form, items: cartItems }),
      });
      writeCart([]);
      window.location.href = `/order-success?order=${order.orderNumber}`;
    } catch (err: any) {
      setMessage(err.message || "Could not create order");
    }
  }

  return (
    <PageShell data={data}>
      <main className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Checkout" title="Place your cleaning product order" />
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className={`mb-5 rounded-2xl border p-4 ${customer ? "border-emerald-200 bg-emerald-50" : "border-amber-200 bg-[#fffaf0]"}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className={`text-sm font-black ${customer ? "text-emerald-800" : "text-[#805f13]"}`}>
                    {customerLoading ? "Checking login..." : customer ? "Secure login verified" : "Login protection required"}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-600">
                    {customer ? `${customer.name} | ${customer.phone || customer.email}` : "Enter name, phone or email below, then verify login before placing order."}
                  </p>
                </div>
                {!customer && (
                  <button type="button" onClick={loginForCheckout} disabled={customerLoading} className="rounded-full bg-[#0d3e83] px-4 py-2 text-sm font-bold text-white disabled:bg-slate-300">
                    Login & Continue
                  </button>
                )}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {(["customerName", "phone", "email", "address", "city", "state", "pincode", "couponCode"] as const).map((field) => (
                <TextInput
                  key={field}
                  label={field === "couponCode" ? "Coupon Code (Optional)" : field}
                  value={form[field]}
                  onChange={(value) => setForm({ ...form, [field]: value })}
                />
              ))}
              <div className="grid gap-2 text-sm font-bold text-slate-700">
                Payment Method
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 font-black text-emerald-800">
                  COD only
                  <p className="mt-1 text-xs font-semibold text-emerald-700">Online payment methods are hidden for now.</p>
                </div>
              </div>
            </div>
            <label className="mt-4 grid gap-2 text-sm font-bold text-slate-700">
              Order Notes
              <textarea className="min-h-24 rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]" value={form.orderNotes} onChange={(event) => setForm({ ...form, orderNotes: event.target.value })} />
            </label>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xl font-black text-slate-900">Payable Summary</p>
            <div className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><b>{money(summary?.subtotal || 0)}</b></div>
              <div className="flex justify-between"><span>GST</span><b>{money(summary?.gstAmount || 0)}</b></div>
              <div className="flex justify-between"><span>Delivery</span><b>{money(summary?.deliveryCharge || 0)}</b></div>
              <div className="flex justify-between"><span>Coupon</span><b>-{money(summary?.couponDiscount || 0)}</b></div>
              <div className="border-t border-slate-200 pt-3 flex justify-between text-lg"><span>Total</span><b>{money(summary?.totalAmount || 0)}</b></div>
            </div>
            {summary && !summary.canCheckout && <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm font-semibold text-amber-800">{summary.message}</p>}
            <button onClick={placeOrder} disabled={!customer || !summary?.canCheckout || !cartItems.length} className="mt-5 inline-flex w-full justify-center rounded-full bg-[#0d3e83] px-5 py-3 text-sm font-bold text-white disabled:bg-slate-300">Place Order</button>
            {message && <p className="mt-4 rounded-xl bg-[#f7f9fb] p-3 text-sm font-semibold text-[#0d3e83]">{message}</p>}
          </div>
        </div>
      </main>
    </PageShell>
  );
}

function OrderSuccessPage({ data }: { data: BootstrapData }) {
  const params = new URLSearchParams(window.location.search);
  const orderNumber = params.get("order") || "";
  const [status, setStatus] = useState<{ orderNumber: string; orderStatus: OrderStatus; paymentStatus: PaymentStatus; updatedAt: string; createdAt: string } | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!orderNumber) return;
    api<{ orderNumber: string; orderStatus: OrderStatus; paymentStatus: PaymentStatus; updatedAt: string; createdAt: string }>(`/api/orders/status/${encodeURIComponent(orderNumber)}`)
      .then((value) => {
        setStatus(value);
        setMessage("");
      })
      .catch((err) => setMessage(err.message || "Could not load order status"));
  }, [orderNumber]);

  const visibleStatus = status?.orderStatus || "Pending";
  return (
    <PageShell data={data}>
      <main className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
          <h1 className="mt-5 font-['Cinzel'] text-4xl font-semibold text-[#092b5c]">Order placed successfully</h1>
          <p className="mt-4 text-slate-600">Order number: <b>{orderNumber || "Created"}</b></p>
          <div className="mt-5 flex justify-center">
            <OrderStatusBadge status={visibleStatus} />
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-500">{orderStatusMeta(visibleStatus).note}</p>
          <div className="mt-6 text-left">
            <OrderProgress status={visibleStatus} />
          </div>
          <div className="mt-5 grid gap-3 rounded-2xl bg-[#f7f9fb] p-4 text-left text-sm sm:grid-cols-2">
            <Info label="Payment" value={status?.paymentStatus || "Pending"} />
            <Info label="Last update" value={status?.updatedAt ? new Date(status.updatedAt).toLocaleString("en-IN") : "-"} />
          </div>
          {message && <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm font-semibold text-amber-800">{message}</p>}
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href="/my-account" className="inline-flex rounded-full bg-[#0d3e83] px-5 py-3 text-sm font-bold text-white">Track Order</a>
            <a href="/" className="inline-flex rounded-full border border-slate-200 px-5 py-3 text-sm font-bold text-[#0d3e83]">Back to home</a>
          </div>
        </div>
      </main>
    </PageShell>
  );
}

function GalleryPage({ data }: { data: BootstrapData }) {
  return (
    <PageShell data={data}>
      <main className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Gallery" title="Before-after photos, product photos, and floor care work" />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {data.gallery.map((item) => (
            <article key={item.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="aspect-[4/3] bg-cover bg-center" style={{ backgroundImage: `url(${item.imageUrl})` }} />
              <div className="p-5">
                <p className="font-black text-slate-900">{item.title}</p>
                <p className="mt-2 text-sm text-slate-500">{item.caption}</p>
              </div>
            </article>
          ))}
        </div>
      </main>
    </PageShell>
  );
}

function VideosPage({ data }: { data: BootstrapData }) {
  return (
    <PageShell data={data}>
      <main className="bg-[#f7f9fb]">
        <VideoReelSection
          videos={data.videos}
          eyebrow="Video Library"
          title="Watch Prepasole service and product demos"
          subtitle="YouTube links added from admin are automatically converted into clean video thumbnails and watch cards."
          actionHref=""
          actionText=""
        />
        <section className="px-4 pb-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <SectionHeading eyebrow="All Videos" title="YouTube demos, product usage and shoe restoration process" />
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {data.videos.map((video) => (
                <article key={video.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <a href={videoWatchUrl(video)} target={video.videoUrl ? "_blank" : undefined} rel={video.videoUrl ? "noreferrer" : undefined} className="group relative block aspect-video overflow-hidden bg-slate-100">
                    <img src={videoThumbnail(video)} alt={video.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-black/20" />
                    <span className="absolute left-1/2 top-1/2 inline-flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#0d3e83] shadow-lg">
                      <Play className="ml-1 h-6 w-6 fill-current" />
                    </span>
                  </a>
                  <div className="p-5">
                    <p className="font-black text-slate-900">{video.title}</p>
                    <p className="mt-2 text-sm leading-6 text-slate-500">{video.description}</p>
                    <p className="mt-3 rounded-xl bg-[#f7f9fb] p-3 text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
                      {video.relatedProduct || video.relatedService || "Prepasole Video"}
                    </p>
                    {video.videoUrl ? (
                      <a href={videoWatchUrl(video)} target="_blank" rel="noreferrer" className="mt-4 inline-flex rounded-full bg-[#0d3e83] px-4 py-2 text-sm font-bold text-white">Open YouTube video</a>
                    ) : (
                      <p className="mt-4 rounded-xl bg-[#fff7e4] p-3 text-sm font-semibold text-[#8a6414]">Admin can paste a YouTube URL for this video.</p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
    </PageShell>
  );
}

function FaqPage({ data }: { data: BootstrapData }) {
  return (
    <PageShell data={data}>
      <main className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="FAQ" title="Frequently asked questions" />
        <div className="space-y-3">
          {data.faqs.map((faq) => (
            <div key={faq.id} className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="font-black text-slate-900">{faq.question}</p>
              <p className="mt-2 text-sm leading-7 text-slate-600">{faq.answer}</p>
            </div>
          ))}
        </div>
      </main>
    </PageShell>
  );
}

function PolicyPage({ data, type }: { data: BootstrapData; type: string }) {
  const titles: Record<string, string> = {
    privacy: "Privacy Policy",
    terms: "Terms & Conditions",
    refund: "Return / Refund Policy",
    shipping: "Shipping Policy",
  };
  const updatedAt = "Updated June 2026";
  const policySections: Record<string, Array<{ title: string; points: string[] }>> = {
    privacy: [
      { title: "Information We Collect", points: ["Name, phone number, email, address, service requirement, product order details, floor photos shared by the customer, and enquiry messages.", "Customer login/session details used for order history, service booking history, and chat support.", "Basic website usage data such as browser, page visits, and form activity when analytics tools are enabled."] },
      { title: "How We Use Information", points: ["To respond to marble polishing, floor cleaning, product enquiry, booking, order, delivery, and support requests.", "To contact customers through phone, email, WhatsApp, or website chat for service coordination and order updates.", "To improve product listings, blog content, customer support, stock planning, and local service communication."] },
      { title: "Payments, Cookies, and Third Parties", points: ["Payment information may be processed by third-party payment or banking providers when online payment is enabled.", "Cookies/session storage may be used for cart, login, admin security, and website experience.", "We do not sell customer personal data. Information is shared only when needed for service, delivery, payment, legal, or support purposes."] },
      { title: "Your Rights", points: ["You can request correction of your contact details.", "You can ask for support regarding your enquiry, order, or booking data.", `For privacy support, contact ${data.settings.contact.email} or ${data.settings.contact.phone}.`] },
    ],
    terms: [
      { title: "Service Booking Terms", points: ["Service prices and results depend on floor type, area size, current condition, stains, scratches, access, furniture movement, and site inspection.", "Marble polishing, crystallization, restoration, and deep cleaning results can vary based on previous chemical use, stone age, and damage level.", "Customers should provide accurate location, floor photos, area details, and access timing before booking."] },
      { title: "Product Purchase Terms", points: ["Product prices, stock, taxes, delivery charges, and offers may change from time to time.", "Use floor cleaner only as instructed. Do not mix with bleach, acid, or unknown chemicals.", "Test cleaning product on a hidden area when the surface is sensitive, old, or previously treated."] },
      { title: "Customer Responsibility", points: ["Remove delicate items before service work where possible.", "Keep children, pets, and unrelated visitors away from wet or active work areas.", "Check the work and ask maintenance questions during handover."] },
      { title: "Limitation", points: ["Prepasole is not responsible for pre-existing stone damage, hidden cracks, weak joints, or results affected by previous improper chemical treatment.", "Support is provided through the contact details shown on this website."] },
    ],
    refund: [
      { title: "Product Refunds", points: ["Refund or replacement requests are reviewed for damaged, wrong, or genuine product issues.", "Opened or heavily used cleaning products may not be eligible unless there is a verified quality issue.", "Customers should share order details, photos, and issue description quickly after delivery."] },
      { title: "Service Refunds", points: ["Service results are discussed based on site condition and scope before work begins.", "If a service concern appears after completion, customers should contact support with photos and booking details.", "Refunds or corrections are reviewed case by case depending on scope, condition, and service notes."] },
    ],
    shipping: [
      { title: "Delivery Areas", points: ["Cleaning products may be delivered in available service/delivery areas around Mumbai, Navi Mumbai, Thane, and nearby regions.", "Delivery timing depends on stock, location, order size, and delivery schedule.", "Bulk or society/commercial orders may need separate coordination."] },
      { title: "Delivery Charges", points: ["Delivery charges are calculated during checkout or confirmed during manual order support.", "COD can be available where enabled by admin settings.", "Customers must provide correct phone number, address, pincode, and delivery instructions."] },
    ],
  };

  return (
    <PageShell data={data}>
      <main>
        <PageHero
          eyebrow="Policy"
          title={titles[type] || "Policy"}
          subtitle={`This page explains how Prepasole handles ${titles[type]?.toLowerCase() || "policy"} matters for cleaning products, floor cleaning services, marble polishing bookings, customer support, orders, and communication.`}
          imageUrl={data.banners[0]?.imageUrl}
        />
        <section className="px-4 py-14 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl">
            <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 text-sm font-semibold text-slate-600 shadow-sm">
              {updatedAt}. For urgent support, contact <a href={phoneLink(data.settings)} className="font-black text-[#0d3e83]">{data.settings.contact.phone}</a> or <a href={`mailto:${data.settings.contact.email}`} className="font-black text-[#0d3e83]">{data.settings.contact.email}</a>.
            </div>
            <div className="grid gap-5">
              {(policySections[type] || policySections.privacy).map((section) => (
                <article key={section.title} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h2 className="font-['Cinzel'] text-2xl font-semibold tracking-normal text-[#092b5c]">{section.title}</h2>
                  <div className="mt-5 grid gap-3">
                    {section.points.map((point) => (
                      <p key={point} className="flex gap-3 text-sm font-semibold leading-7 text-slate-600">
                        <CheckCircle2 className="mt-1 h-5 w-5 flex-none text-emerald-600" />
                        {point}
                      </p>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
    </PageShell>
  );
}

function SitemapPage({ data }: { data: BootstrapData }) {
  const [generatedSitemapBlogs, setGeneratedSitemapBlogs] = useState<Blog[]>([]);
  const [generatedSitemapTotal, setGeneratedSitemapTotal] = useState(0);

  useEffect(() => {
    api<GeneratedBlogSearchResult>("/api/blogs/generated?limit=5200")
      .then((result) => {
        setGeneratedSitemapBlogs(result.blogs);
        setGeneratedSitemapTotal(result.total);
      })
      .catch(() => {
        setGeneratedSitemapBlogs([]);
        setGeneratedSitemapTotal(0);
      });
  }, []);

  const sections = [
    {
      title: "Main Pages",
      links: [
        ["Home", "/", "Homepage hero, services, products, videos, blogs, FAQ, and contact."],
        ["About Us", "/about-us", "Company profile and Prepasole service positioning."],
        ["Services", "/services", "All marble polishing, floor cleaning, and stone care services."],
        ["Products", "/products", "Lizonex floor cleaner product listing."],
        ["Blogs", "/blogs", "Long-form SEO floor care guides."],
        ["Career", "/career", "Open vacancies and job application form."],
        ["Contact", "/contact", "Service booking and product enquiry form."],
      ],
    },
    {
      title: "Service Pages",
      links: data.services.map((service) => [service.title, `/services/${service.slug}`, service.shortDescription]),
    },
    {
      title: "Product Pages",
      links: data.products.map((product) => [product.name, `/products/${product.slug}`, product.shortDescription]),
    },
    {
      title: "Blog Pages",
      links: data.blogs.map((blog) => [blog.title, `/blogs/${blog.slug}`, blog.shortDescription]),
    },
    {
      title: "Media, Support & Legal",
      links: [
        ["Gallery", "/gallery", "Project and work images."],
        ["Videos", "/videos", "YouTube service and product videos."],
        ["FAQ", "/faq", "Common questions and answers."],
        ["Privacy Policy", "/privacy-policy", "Customer data and privacy details."],
        ["Terms & Conditions", "/terms-and-conditions", "Service and product usage terms."],
        ["Refund Policy", "/refund-policy", "Refund and replacement review details."],
        ["Shipping Policy", "/shipping-policy", "Product delivery information."],
        ["XML Sitemap", "/sitemap.xml", "Search engine XML sitemap with image tags."],
      ],
    },
  ];
  const imageItems = [
    ...data.banners.map((item) => ({ title: item.title, url: item.imageUrl, href: "/" })),
    ...data.services.map((item) => ({ title: item.title, url: item.coverImage, href: `/services/${item.slug}` })),
    ...data.products.map((item) => ({ title: item.name, url: item.coverImage, href: `/products/${item.slug}` })),
    ...data.blogs.map((item) => ({ title: item.title, url: item.featuredImage, href: `/blogs/${item.slug}` })),
    ...data.gallery.map((item) => ({ title: item.title, url: item.imageUrl, href: "/gallery" })),
    ...data.videos.map((item) => ({ title: item.title, url: item.thumbnailUrl, href: "/videos" })),
  ].filter((item, index, rows) => item.url && rows.findIndex((row) => row.url === item.url) === index);

  return (
    <PageShell data={data}>
      <main>
        <PageHero
          eyebrow="Sitemap"
          title="All Prepasole website links"
          subtitle="Browse every public page in one clean place, including services, products, blogs, media, policy pages, and the search-engine XML sitemap."
          imageUrl={data.banners[2]?.imageUrl || data.banners[0]?.imageUrl}
        />
        <section className="px-4 py-14 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="grid gap-6">
              {sections.map((section) => (
                <article key={section.title} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h2 className="font-['Cinzel'] text-2xl font-semibold tracking-normal text-[#092b5c]">{section.title}</h2>
                  <div className="mt-5 grid gap-3 md:grid-cols-2">
                    {section.links.map(([label, href, description]) => (
                      <a key={href} href={href} className="rounded-2xl border border-slate-200 bg-[#fbfcfe] p-4 transition hover:-translate-y-0.5 hover:border-[#0d3e83]/30 hover:shadow-sm">
                        <span className="font-black text-[#0d3e83]">{label}</span>
                        <span className="mt-2 block text-sm font-semibold leading-6 text-slate-600">{description}</span>
                      </a>
                    ))}
                  </div>
                </article>
              ))}
              <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h2 className="font-['Cinzel'] text-2xl font-semibold tracking-normal text-[#092b5c]">Generated SEO Blog Pages</h2>
                    <p className="mt-2 text-sm font-semibold leading-6 text-slate-600">Location, service, intent, floor type, and property-type blog pages generated from the SEO brief.</p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-4 py-2 text-sm font-black text-slate-600">{generatedSitemapTotal.toLocaleString("en-IN")} pages</span>
                </div>
                <div className="mt-5 max-h-[620px] overflow-auto rounded-2xl border border-slate-200 bg-[#fbfcfe] p-4">
                  <div className="grid gap-3 md:grid-cols-2">
                    {generatedSitemapBlogs.map((blog) => (
                      <a key={blog.slug} href={`/blogs/${blog.slug}`} className="rounded-xl bg-white p-3 text-sm font-bold leading-6 text-[#0d3e83] shadow-sm hover:underline">
                        {blog.title}
                        <span className="mt-1 block text-xs font-semibold text-slate-500">{blog.category}</span>
                      </a>
                    ))}
                  </div>
                  {!generatedSitemapBlogs.length && <p className="p-6 text-center text-sm font-semibold text-slate-500">Loading generated blog links...</p>}
                </div>
              </article>
            </div>
            <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-28">
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#c9a24a]">Search Engine File</p>
              <h2 className="mt-3 font-['Cinzel'] text-2xl font-semibold tracking-normal text-[#092b5c]">XML Sitemap</h2>
              <p className="mt-4 text-sm leading-7 text-slate-600">The XML sitemap includes public URLs with last modified date, change frequency, priority, and image sitemap tags.</p>
              <a href="/sitemap.xml" className="mt-5 inline-flex w-full justify-center rounded-full bg-[#0d3e83] px-5 py-3 text-sm font-bold text-white">Open Sitemap XML</a>
            </aside>
          </div>
        </section>
        <section className="bg-[#f7f9fb] px-4 py-14 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <SectionHeading eyebrow="Image Sitemap" title="Images included across the public website" />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {imageItems.map((item) => (
                <a key={item.url} href={item.href} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-950/5">
                  <img src={item.url} alt={item.title} loading="lazy" className="aspect-[16/11] w-full object-cover" />
                  <span className="block p-4 text-sm font-black leading-6 text-slate-800">{item.title}</span>
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>
    </PageShell>
  );
}

function DetailPage({ data, detail }: { data: BootstrapData; detail: { type: string; row: Service | Product | Blog } }) {
  const row = detail.row as any;
  const title = row.title || row.name;
  const mediaUrl = row.coverImage || row.featuredImage || row.images?.[0]?.url || "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1400&q=85";
  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(detail.type === "products" && (row as Product).variants?.length ? (row as Product).variants[0].id : null);
  const galleryImages = (row.images || []).length ? row.images : [{ id: 0, url: mediaUrl, title, altText: title, caption: title }];
  const hasVideo = Boolean(row.youtubeUrl || row.localVideoUrl);
  const productReviews = detail.type === "products" ? data.reviews.filter((review) => review.productId === row.id && review.status === "Published") : [];
  const relatedRows = detail.type === "products"
    ? data.products.filter((product) => product.category === row.category && product.id !== row.id).slice(0, 3)
    : detail.type === "services"
      ? data.services.filter((service) => service.category === row.category && service.id !== row.id).slice(0, 3)
      : [];

  function buyNow() {
    addToCart(row.id, quantity, selectedVariantId || undefined);
    window.location.href = "/checkout";
  }

  if (detail.type === "blogs") {
    return <BlogDetailPage data={data} blog={row as Blog} />;
  }

  if (detail.type === "products") {
    const product = row as Product;
    const activeImage = galleryImages[activeImageIndex]?.url || mediaUrl;
    const highlights = (product.benefits?.length ? product.benefits : product.suitableSurfaces || []).slice(0, 4);
    const currentVariant = product.variants?.find((v) => v.id === selectedVariantId) || null;
    const currentPrice = currentVariant?.priceOverride ?? product.discountPrice;
    const currentStock = currentVariant ? currentVariant.stockQuantity : product.stock;

    return (
      <div className="min-h-screen bg-white text-slate-900">
        <SiteHeader data={data} />
        <main className="px-4 py-10 sm:px-6 lg:px-8">
          <article className="mx-auto max-w-7xl">
            <div className="grid min-w-0 gap-10 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-start">
              <section className="min-w-0 lg:sticky lg:top-28">
                <div className="overflow-hidden rounded-3xl border border-slate-200 bg-[#f7f9fb]">
                  <div className="relative aspect-[4/5] max-h-[760px] bg-white">
                    <img src={activeImage} alt={product.imageAltText || title} className="h-full w-full object-contain" />
                    {galleryImages.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() => setActiveImageIndex((current) => (current - 1 + galleryImages.length) % galleryImages.length)}
                          className="absolute left-4 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-slate-800 shadow-lg"
                          aria-label="Previous product image"
                        >
                          <ChevronLeft className="h-5 w-5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveImageIndex((current) => (current + 1) % galleryImages.length)}
                          className="absolute right-4 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-slate-900 text-white shadow-lg"
                          aria-label="Next product image"
                        >
                          <ChevronRight className="h-5 w-5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
                {galleryImages.length > 1 && (
                  <div className="mt-4 flex min-w-0 gap-3 overflow-x-auto pb-2">
                    {galleryImages.map((item: any, index: number) => (
                      <button
                        key={`${item.id}-${item.url}`}
                        type="button"
                        onClick={() => setActiveImageIndex(index)}
                        className={`h-24 w-24 flex-none overflow-hidden rounded-2xl border bg-white ${activeImageIndex === index ? "border-[#0d3e83] ring-2 ring-[#0d3e83]/20" : "border-slate-200"}`}
                        aria-label={`Show product image ${index + 1}`}
                      >
                        <img src={item.url} alt={item.caption || item.title} className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </section>

              <section className="min-w-0">
                <a href="/products" className="mb-5 inline-flex text-sm font-bold text-slate-600 underline underline-offset-4">Back to Products</a>
                <div className="flex flex-wrap items-center gap-3">
                  <p className="inline-flex rounded-full bg-[#fffaf0] px-4 py-2 text-sm font-bold text-[#805f13]">{product.category}</p>
                  <p className="inline-flex rounded-full bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-700">COD Available</p>
                </div>
                <h1 className="mt-5 font-['Cinzel'] text-4xl font-semibold tracking-normal text-[#092b5c] sm:text-5xl">{title}</h1>
                <p className="mt-4 text-lg leading-8 text-slate-600">{product.shortDescription}</p>

                {highlights.length > 0 && (
                  <div className="mt-7 grid gap-3 border-y border-slate-200 py-5 sm:grid-cols-2">
                    {highlights.map((item) => (
                      <p key={item} className="flex items-center gap-3 text-sm font-semibold text-slate-700">
                        <CheckCircle2 className="h-5 w-5 flex-none rounded-full bg-emerald-50 p-0.5 text-emerald-600" />
                        {item}
                      </p>
                    ))}
                  </div>
                )}

                <div className="mt-7 grid gap-3 rounded-3xl bg-[#f7f9fb] p-5 sm:grid-cols-2">
                  <Info label="SKU" value={currentVariant?.sku || product.sku} />
                  <Info 
                    label="Stock" 
                    value={
                      <span className="flex items-center gap-2">
                        {currentStock > 0 ? `${currentStock} ${product.unit}` : "Out of stock"}
                        {currentStock > 0 && currentStock <= 20 && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-black text-amber-800 animate-pulse">
                            ⚠️ Low Stock
                          </span>
                        )}
                      </span>
                    } 
                  />
                  <Info label="MRP" value={money(product.mainPrice)} />
                  <Info label="Discount Price" value={money(currentPrice)} />
                  <Info label="GST" value={`${product.gstPercentage}%`} />
                  <Info label="Final Estimate" value={money(currentPrice * (1 + product.gstPercentage / 100) + product.deliveryCharge)} />
                </div>

                <div className="mt-7">
                  <p className="mb-3 text-sm font-black text-slate-900">Pack Size</p>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {product.variants?.length ? (
                      product.variants.filter((v) => v.isEnabled).map((variant) => {
                        const isLowVariant = variant.stockQuantity > 0 && variant.stockQuantity <= 20;
                        return (
                          <button
                            key={variant.id}
                            onClick={() => setSelectedVariantId(variant.id)}
                            className={`rounded-2xl border-2 p-4 text-center transition-colors relative ${selectedVariantId === variant.id ? "border-[#0d3e83] bg-white" : "border-slate-200 bg-[#fbfcfe] hover:border-[#0d3e83]"}`}
                          >
                            {isLowVariant && (
                              <span className="absolute top-2 right-2 text-[9px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 animate-pulse">
                                Low Stock
                              </span>
                            )}
                            <p className="text-lg font-black text-slate-900 mt-2">{variant.sizeLabel}</p>
                            <p className={`mt-1 text-sm font-black ${selectedVariantId === variant.id ? "text-[#0d3e83]" : "text-slate-500"}`}>{money(variant.priceOverride ?? product.discountPrice)}</p>
                          </button>
                        );
                      })
                    ) : (
                      <div className="rounded-2xl border-2 border-[#0d3e83] bg-white p-4 text-center">
                        <p className="text-lg font-black text-slate-900">{product.packSize || product.unit}</p>
                        <p className="mt-1 text-sm font-black text-[#0d3e83]">{money(product.discountPrice)}</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-7 grid min-w-0 gap-3 sm:grid-cols-[170px_minmax(190px,1fr)_minmax(130px,0.8fr)]">
                  <QuantityStepper value={quantity} max={currentStock} onChange={setQuantity} ariaLabel={`${product.name} quantity`} className="h-14 rounded-full" />
                  <button
                    type="button"
                    disabled={currentStock <= 0}
                    onClick={() => addToCart(product.id, quantity, selectedVariantId || undefined)}
                    className="inline-flex h-14 min-w-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#0d3e83] px-6 text-sm font-black text-white disabled:bg-slate-300"
                  >
                    <ShoppingCart className="h-5 w-5" /> Add to cart
                  </button>
                  <button type="button" disabled={currentStock <= 0} onClick={buyNow} className="inline-flex h-14 min-w-0 items-center justify-center whitespace-nowrap rounded-full bg-slate-950 px-6 text-sm font-black text-white disabled:bg-slate-300">
                    Buy Now
                  </button>
                </div>

                <div className="mt-6 grid gap-3 rounded-3xl bg-emerald-50 p-5 sm:grid-cols-2">
                  <div className="flex items-center gap-3">
                    <div className="grid h-11 w-11 place-items-center rounded-full bg-white text-lg shadow-sm">₹</div>
                    <p className="font-black text-emerald-900">COD Available</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="grid h-11 w-11 place-items-center rounded-full bg-white shadow-sm">
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    </div>
                    <p className="font-black text-emerald-900">Fast Delivery</p>
                  </div>
                </div>

                <div className="mt-7 divide-y divide-slate-200 overflow-hidden rounded-3xl border border-slate-200 bg-white">
                  <details open className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between bg-[#fffaf0] px-5 py-4 font-black text-slate-900">
                      Overview <span className="text-xl">-</span>
                    </summary>
                    <p className="px-5 py-4 text-sm leading-7 text-slate-600">{product.fullDescription || product.shortDescription}</p>
                  </details>
                  {product.usageInstructions && (
                    <details className="group">
                      <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 font-black text-slate-900">
                        How To Use <span className="text-xl">+</span>
                      </summary>
                      <p className="px-5 pb-4 text-sm leading-7 text-slate-600">{product.usageInstructions}</p>
                    </details>
                  )}
                  {product.safetyInstructions?.length > 0 && (
                    <details className="group">
                      <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 font-black text-slate-900">
                        Safety Instructions <span className="text-xl">+</span>
                      </summary>
                      <div className="grid gap-3 px-5 pb-4">
                        {product.safetyInstructions.map((item) => (
                          <p key={item} className="flex gap-3 text-sm leading-6 text-slate-600">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-emerald-600" />
                            {item}
                          </p>
                        ))}
                      </div>
                    </details>
                  )}
                </div>

                <a href={whatsappLink(data.settings)} className="mt-6 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm font-bold text-emerald-700">
                  <MessageCircle className="h-4 w-4" /> WhatsApp Now
                </a>
              </section>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-2">
              <DetailList title="Benefits" items={product.benefits || []} />
              <DetailList title="Suitable Surfaces" items={product.suitableSurfaces || []} />
            </div>

            {productReviews.length > 0 && (
              <section className="mt-10 rounded-3xl border border-slate-200 bg-white p-6">
                <h2 className="text-xl font-black text-slate-900">Customer Reviews</h2>
                <div className="mt-4 grid gap-3">
                  {productReviews.map((review) => (
                    <div key={review.id} className="rounded-xl bg-[#f7f9fb] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-bold text-slate-900">{review.customerName}</p>
                        <p className="text-sm font-black text-[#c9a24a]">{review.rating}/5</p>
                      </div>
                      <p className="mt-2 text-sm leading-6 text-slate-600">{review.review}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {relatedRows.length > 0 && (
              <section className="mt-12">
                <h2 className="font-['Cinzel'] text-2xl font-semibold tracking-normal text-[#092b5c]">Related Products</h2>
                <div className="mt-4 grid gap-4 md:grid-cols-3">
                  {relatedRows.map((item: any) => (
                    <a key={item.id} href={`/products/${item.slug}`} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                      <div className="aspect-[4/3] bg-[#f7f9fb]">
                        <img src={item.coverImage} alt={item.imageAltText || item.name} className="h-full w-full object-contain" />
                      </div>
                      <div className="p-4">
                        <p className="font-bold text-slate-900">{item.name}</p>
                        <p className="mt-1 text-sm font-black text-[#0d3e83]">{money(item.discountPrice)}</p>
                      </div>
                    </a>
                  ))}
                </div>
              </section>
            )}
          </article>
        </main>
        <SiteFooter data={data} />
        <FloatingActions settings={data.settings} />
        <CustomerChatWidget />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f9fb] text-slate-900">
      <SiteHeader data={data} />
      <main className="px-4 py-16 sm:px-6 lg:px-8">
        <article className="mx-auto max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-blue-950/5">
          <div className="aspect-[16/7] bg-cover bg-center" style={{ backgroundImage: `url(${mediaUrl})` }} />
          <div className="p-6 sm:p-10">
            <p className="mb-4 inline-flex rounded-full bg-[#fffaf0] px-3 py-1 text-xs font-bold text-[#805f13]">{row.category}</p>
            <h1 className="font-['Cinzel'] text-4xl font-semibold tracking-normal text-[#092b5c]">{title}</h1>
            <p className="mt-5 text-lg leading-8 text-slate-600">{row.shortDescription}</p>
            {detail.type === "products" && (
              <div className="mt-6 grid gap-3 rounded-2xl bg-[#f7f9fb] p-5 sm:grid-cols-4">
                <Info label="SKU" value={row.sku} />
                <Info label="MRP" value={money(row.mainPrice)} />
                <Info label="Discount Price" value={money(row.discountPrice)} />
                <Info label="Final Estimate" value={money(row.finalPayablePrice)} />
                <Info label="Stock" value={row.stock > 0 ? `${row.stock} ${row.unit}` : "Out of stock"} />
              </div>
            )}
            {detail.type === "services" && (
              <div className="mt-6 grid gap-3 rounded-2xl bg-[#f7f9fb] p-5 sm:grid-cols-3">
                <Info label="Pricing Model" value={row.startingPrice && row.startingPrice > 0 ? `${money(row.startingPrice)} ${row.priceUnit}` : (row.moq ? `${row.moq} (Custom B2B Quote)` : "Custom B2B Quote")} />
                <Info label="Estimated Production" value={row.estimatedTime || "15-25 business days"} />
                <Info label="Bulk Supply" value="Pan-India & International Export" />
              </div>
            )}
            <div className="mt-8 prose max-w-none text-slate-700">
              <p>{row.fullDescription || row.content}</p>
            </div>
            {detail.type === "products" && (
              <div className="mt-8 grid gap-4 md:grid-cols-3">
                {galleryImages.map((item: any) => (
                  <div key={item.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-[#fbfcfe]">
                    <div className="aspect-[4/3] bg-cover bg-center" style={{ backgroundImage: `url(${item.url})` }} />
                    <p className="p-3 text-sm font-bold text-slate-700">{item.caption || item.title}</p>
                  </div>
                ))}
              </div>
            )}
            {detail.type === "products" && (
              <div className="mt-8 grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 md:grid-cols-4">
                <Info label="GST" value={`${row.gstPercentage}% (${money(row.gstAmount)})`} />
                <Info label="Product delivery" value={money(row.deliveryCharge)} />
                <Info label="Minimum quantity" value={String(row.minimumOrderQuantity || 1)} />
                <Info label="Pack size" value={row.packSize} />
              </div>
            )}
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              <DetailList title="Benefits" items={row.benefits || row.tags || []} />
              <DetailList title={detail.type === "services" ? "Process" : "Suitable For"} items={row.processSteps || row.suitableSurfaces || row.tags || []} />
            </div>
            {detail.type === "products" && row.usageInstructions && (
              <div className="mt-8 rounded-2xl border border-slate-200 bg-[#fbfcfe] p-5">
                <h2 className="font-bold text-slate-900">How to use</h2>
                <p className="mt-3 text-sm leading-7 text-slate-600">{row.usageInstructions}</p>
              </div>
            )}
            {detail.type === "products" && (
              <div className="mt-8 grid gap-6 md:grid-cols-2">
                <DetailList title="Safety Instructions" items={row.safetyInstructions || []} />
                <div className="rounded-2xl border border-slate-200 bg-[#fbfcfe] p-5">
                  <h2 className="font-bold text-slate-900">Product Information</h2>
                  <div className="mt-4 divide-y divide-slate-100">
                    {(row.infoTable || []).map((info: any) => (
                      <div key={info.label} className="flex justify-between gap-4 py-3 text-sm">
                        <span className="font-bold text-slate-600">{info.label}</span>
                        <span className="text-slate-600">{info.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
            {detail.type === "services" && (
              <div className="mt-8 grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 md:grid-cols-3">
                <Info label="Suitable for" value={(row.suitableFor || []).slice(0, 2).join(", ") || "Homes and businesses"} />
                <Info label="Service areas" value={(row.serviceAreas || []).slice(0, 2).join(", ") || "Nearby areas"} />
                <Info label="Tools" value={(row.toolsUsed || []).slice(0, 2).join(", ") || "Professional tools"} />
              </div>
            )}
            {hasVideo && (
              <div className="mt-8 rounded-2xl border border-slate-200 bg-[#fbfcfe] p-5">
                <h2 className="font-bold text-slate-900">Video Demo</h2>
                <a href={row.youtubeUrl || row.localVideoUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#0d3e83] px-4 py-2 text-sm font-bold text-white">
                  Open Video <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            )}
            {row.faqs?.length > 0 && (
              <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5">
                <h2 className="font-bold text-slate-900">FAQ</h2>
                <div className="mt-4 grid gap-3">
                  {row.faqs.map((faq: any) => (
                    <div key={faq.question} className="rounded-xl bg-[#f7f9fb] p-4">
                      <p className="font-bold text-slate-900">{faq.question}</p>
                      <p className="mt-2 text-sm leading-6 text-slate-600">{faq.answer}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {detail.type === "products" && (
              <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5">
                <h2 className="font-bold text-slate-900">Customer Reviews</h2>
                <div className="mt-4 grid gap-3">
                  {productReviews.map((review) => (
                    <div key={review.id} className="rounded-xl bg-[#f7f9fb] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-bold text-slate-900">{review.customerName}</p>
                        <p className="text-sm font-black text-[#c9a24a]">{review.rating}/5</p>
                      </div>
                      <p className="mt-2 text-sm leading-6 text-slate-600">{review.review}</p>
                    </div>
                  ))}
                  {!productReviews.length && <p className="rounded-xl bg-[#f7f9fb] p-4 text-sm font-semibold text-slate-500">No published reviews yet.</p>}
                </div>
              </div>
            )}
            <div className="mt-8 flex flex-wrap gap-3">
              {detail.type === "products" && (
                <>
                  <label className="flex min-h-12 flex-none items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700">
                    Qty
                    <QuantityStepper value={quantity} max={row.stock} onChange={setQuantity} ariaLabel={`${title} quantity`} className="h-10 min-w-[128px] rounded-full shadow-none" />
                  </label>
                  <button
                    type="button"
                    disabled={row.stock <= 0}
                    onClick={() => addToCart(row.id, quantity)}
                    className="inline-flex min-h-12 items-center gap-2 whitespace-nowrap rounded-full bg-[#0d3e83] px-5 py-3 text-sm font-bold text-white disabled:bg-slate-300"
                  >
                    <ShoppingCart className="h-4 w-4" /> Add to cart
                  </button>
                  <button type="button" disabled={row.stock <= 0} onClick={buyNow} className="inline-flex min-h-12 items-center gap-2 whitespace-nowrap rounded-full bg-slate-900 px-5 py-3 text-sm font-bold text-white disabled:bg-slate-300">
                    Buy Now
                  </button>
                </>
              )}
              {detail.type === "services" && <PrimaryButton href={`/contact?service=${encodeURIComponent(title)}`}>Book Service</PrimaryButton>}
              <a href={whatsappLink(data.settings)} className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm font-bold text-emerald-700">
                <MessageCircle className="h-4 w-4" /> WhatsApp Now
              </a>
            </div>
            {relatedRows.length > 0 && (
              <div className="mt-10">
                <h2 className="text-xl font-black text-slate-900">Related {detail.type === "products" ? "products" : "services"}</h2>
                <div className="mt-4 grid gap-4 md:grid-cols-3">
                  {relatedRows.map((item: any) => (
                    <a key={item.id} href={`/${detail.type}/${item.slug}`} className="overflow-hidden rounded-2xl border border-slate-200 bg-[#fbfcfe]">
                      <div className="aspect-[16/10] bg-cover bg-center" style={{ backgroundImage: `url(${item.coverImage})` }} />
                      <div className="p-4">
                        <p className="font-bold text-slate-900">{item.title || item.name}</p>
                        <p className="mt-1 text-sm text-slate-500">{item.category}</p>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </article>
      </main>
      <SiteFooter data={data} />
      <FloatingActions settings={data.settings} />
    </div>
  );
}

function Info({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">{label}</p>
      <div className="mt-1 font-black text-[#0d3e83]">{value}</div>
    </div>
  );
}

function DetailList({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <div className="rounded-2xl border border-slate-200 bg-[#fbfcfe] p-5">
      <h2 className="font-bold text-slate-900">{title}</h2>
      <div className="mt-4 grid gap-3">
        {items.map((item) => (
          <p key={item} className="flex gap-3 text-sm leading-6 text-slate-600">
            <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-emerald-600" />
            {item}
          </p>
        ))}
      </div>
    </div>
  );
}

function TextInput({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (value: string) => void; placeholder?: string }) {
  const lowerLabel = label.toLowerCase();
  const inputMode = lowerLabel.includes("phone") || lowerLabel.includes("number") || lowerLabel.includes("pincode") ? "tel" : undefined;
  const autoComplete = lowerLabel.includes("email") ? "email" : lowerLabel.includes("phone") ? "tel" : lowerLabel.includes("name") ? "name" : undefined;
  return (
    <label className="grid gap-2 text-sm font-bold text-slate-700 min-w-0 max-w-full">
      {label}
      <input type="text" inputMode={inputMode} autoComplete={autoComplete} className="w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 sm:px-4 sm:py-3 text-sm font-medium outline-none focus:border-[#0d3e83]" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
    </label>
  );
}

const adminModules: Array<{ id: AdminModule; label: string }> = [
  { id: "dashboard", label: "Dashboard" },
  { id: "product-categories", label: "Product Categories" },
  { id: "service-categories", label: "Service Categories" },
  { id: "services", label: "Services" },
  { id: "products", label: "Products" },
  { id: "orders", label: "Orders" },
  { id: "customers", label: "Customers" },
  { id: "enquiries", label: "Enquiries" },
  { id: "leads", label: "Lead CRM" },
  { id: "product-enquiries", label: "Product Enquiries" },
  { id: "service-bookings", label: "Service Bookings" },
  { id: "chat", label: "Chat Inbox" },
  { id: "reviews", label: "Product Reviews" },
  { id: "blogs", label: "Blogs" },
  { id: "blog-topics", label: "Blog Topics" },
  { id: "careerJobs", label: "Career Jobs" },
  { id: "careerApplications", label: "Career Applications" },
  { id: "faqs", label: "FAQs" },
  { id: "testimonials", label: "Testimonials" },
  { id: "banners", label: "Banners" },
  { id: "gallery", label: "Gallery" },
  { id: "videos", label: "Videos" },
  { id: "video-reels", label: "Video Reels" },
  { id: "coupons", label: "Coupons / Offers" },
  { id: "homepage-tiles", label: "Homepage Tiles" },
  { id: "collections", label: "Collections" },
  { id: "homepage-sections", label: "Homepage Sections" },
  { id: "homepage-about", label: "Home - About Section" },
  { id: "settings", label: "Settings" },
  { id: "adminUsers", label: "Admin Users" },
];

function AdminLogin({ onLogin }: { onLogin: (user: any) => void }) {
  const [email, setEmail] = useState("admin@prepasole.com");
  const [password, setPassword] = useState("admin123");
  const [message, setMessage] = useState("");

  async function login() {
    setMessage("Logging in...");
    try {
      const value = await api<{ user: any }>("/api/admin/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      onLogin(value.user);
    } catch (err: any) {
      setMessage(err.message || "Login failed");
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f4f7fb] px-4">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl shadow-blue-950/5">
        <img src={logoImage} alt="Prepasole logo" className="mx-auto h-20 w-20 rounded-full object-contain" />
        <h1 className="mt-5 text-center font-['Cinzel'] text-3xl font-semibold text-[#092b5c]">Prepasole Admin</h1>
        <p className="mt-2 text-center text-sm text-slate-500">Protected admin panel for products, services, orders, leads, CMS and settings.</p>
        <div className="mt-6 grid gap-4">
          <TextInput label="Email" value={email} onChange={setEmail} />
          <TextInput label="Password" value={password} onChange={setPassword} />
          <button onClick={login} className="rounded-full bg-[#0d3e83] px-5 py-3 text-sm font-bold text-white">Login</button>
        </div>
        <p className="mt-4 rounded-xl bg-[#fffaf0] p-3 text-xs font-bold text-[#805f13]">Development login: admin@prepasole.com / admin123</p>
        {message && <p className="mt-3 text-sm font-semibold text-[#0d3e83]">{message}</p>}
      </div>
    </div>
  );
}

function adminEndpoint(module: AdminModule) {
  if (module === "product-categories" || module === "service-categories") return "categories";
  if (module === "product-enquiries" || module === "service-bookings") return "leads";
  if (module === "homepage-tiles") return "homepageTiles";
  if (module === "homepage-sections" || module === "homepage-about") return "homepageSectionSettings";
  if (module === "video-reels") return "videoReels";
  return module;
}

function filterAdminRows(module: AdminModule, rows: any[]) {
  if (module === "product-categories") return rows.filter((row) => row.type === "product");
  if (module === "service-categories") return rows.filter((row) => row.type === "service");
  if (module === "product-enquiries") return rows.filter((row) => row.requirementType === "Product");
  if (module === "service-bookings") return rows.filter((row) => row.requirementType === "Service");
  if (module === "banners") return rows.slice().sort((a, b) => Number(a.displayOrder || 0) - Number(b.displayOrder || 0));
  return rows;
}

function AdminApp() {
  const [adminUser, setAdminUser] = useState<any | undefined>(undefined);
  const [active, setActive] = useState<AdminModule>("dashboard");
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [rows, setRows] = useState<any[]>([]);
  const [settings, setSettings] = useState<SiteSettings>(emptySettings);
  const [form, setForm] = useState<Record<string, string>>({});
  const [editingId, setEditingId] = useState<number | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    api<{ user: any | null }>("/api/admin/me")
      .then((value) => setAdminUser(value.user))
      .catch(() => setAdminUser(null));
  }, []);

  async function loadDashboard() {
    const value = await api<DashboardStats>("/api/admin/dashboard");
    setStats(value);
  }

  async function loadModule(module: AdminModule = active) {
    setMessage("");
    if (module === "dashboard") {
      await loadDashboard();
      return;
    }
    if (module === "settings") {
      const value = await api<SiteSettings>("/api/admin/settings");
      setSettings(value);
      setForm(flattenSettings(value));
      return;
    }
    if (module === "chat") {
      const value = await api<ChatThread[]>("/api/admin/chat/threads");
      setRows(value);
      setForm({});
      setEditingId(null);
      return;
    }
    const value = await api<any[]>(`/api/admin/${adminEndpoint(module)}`);
    const filteredRows = filterAdminRows(module, value);
    setRows(filteredRows);
    if (module === "orders" && filteredRows[0]) {
      setForm(rowToForm(module, filteredRows[0]));
      setEditingId(filteredRows[0].id);
      return;
    }
    setForm(defaultForm(module));
    setEditingId(null);
  }

  useEffect(() => {
    if (adminUser) {
      loadModule(active).catch((err) => setMessage(err.message || "Failed to load admin data"));
    }
  }, [active, adminUser]);

  function editRow(row: any) {
    setEditingId(row.id);
    setForm(rowToForm(active, row));
  }

  async function saveRow() {
    setMessage("Saving...");
    try {
      if (active === "settings") {
        await api<SiteSettings>("/api/admin/settings", {
          method: "PUT",
          body: JSON.stringify(unflattenSettings(form, settings)),
        });
        setMessage("Settings saved.");
        await loadModule(active);
        return;
      }
      const payload = formToPayload(active, form);
      const endpoint = adminEndpoint(active);
      const url = editingId ? `/api/admin/${endpoint}/${editingId}` : `/api/admin/${endpoint}`;
      await api(url, {
        method: editingId ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });
      setMessage("Saved successfully.");
      await loadModule(active);
    } catch (err: any) {
      setMessage(err.message || "Save failed");
    }
  }

  async function deleteRow(id: number) {
    if (!window.confirm("Delete this item?")) return;
    setMessage("Deleting...");
    try {
      await api(`/api/admin/${adminEndpoint(active)}/${id}`, { method: "DELETE" });
      setMessage("Deleted successfully.");
      await loadModule(active);
    } catch (err: any) {
      const message = String(err?.message || "");
      if (message.includes("Item not found")) {
        setRows((current) => current.filter((row) => row.id !== id));
        if (editingId === id) {
          setEditingId(null);
          setForm(defaultForm(active));
        }
        setMessage("This item was already deleted. Records refreshed.");
        return;
      }
      setMessage(message || "Delete failed");
    }
  }

  async function logoutAdmin() {
    setMessage("Logging out...");
    try {
      await api<{ success: boolean }>("/api/admin/logout", { method: "POST" });
    } catch {
      // If the session is already gone, still return to the login screen.
    }
    setAdminUser(null);
    setMessage("");
  }

  if (adminUser === undefined) {
    return <div className="flex min-h-screen items-center justify-center bg-white text-sm font-bold text-slate-600">Checking admin session...</div>;
  }

  if (!adminUser) {
    return <AdminLogin onLogin={setAdminUser} />;
  }

  return (
    <div className="min-h-screen bg-[#f4f7fb] text-slate-900">
      <aside className="fixed inset-y-0 left-0 hidden h-dvh w-72 flex-col overflow-y-auto overscroll-contain border-r border-slate-200 bg-white p-5 lg:flex">
        <a href="/" className="flex flex-none items-center gap-3">
          <img src={logoImage} alt="Prepasole logo" className="h-12 w-12 rounded-full object-contain" />
          <div>
            <p className="font-['Cinzel'] text-xl font-semibold tracking-normal text-[#0d3e83]">Prepasole</p>
            <p className="text-xs font-semibold text-slate-500">Admin Panel</p>
          </div>
        </a>
        <nav className="mt-8 grid flex-none gap-2 pb-10">
          {adminModules.map((module) => (
            <button key={module.id} onClick={() => setActive(module.id)} className={`rounded-xl px-4 py-3 text-left text-sm font-bold ${active === module.id ? "bg-[#0d3e83] text-white" : "text-slate-600 hover:bg-slate-50"}`}>
              {module.label}
            </button>
          ))}
        </nav>
      </aside>

      <main className="lg:pl-72">
        <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 px-4 py-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img src={logoImage} alt="Prepasole logo" className="h-11 w-11 rounded-full object-contain lg:hidden" />
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#c9a24a]">Admin Panel</p>
                <h1 className="font-['Cinzel'] text-2xl font-semibold tracking-normal text-[#092b5c] sm:text-3xl">
                  {adminModules.find((item) => item.id === active)?.label}
                </h1>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <a href="/" className="rounded-full bg-[#0d3e83] px-4 py-2 text-sm font-bold text-white">View Website</a>
              <button onClick={() => loadModule(active)} className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700">Refresh</button>
              <button onClick={logoutAdmin} className="rounded-full border border-red-100 bg-red-50 px-4 py-2 text-sm font-bold text-red-600">Logout</button>
            </div>
          </div>
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1 lg:hidden">
            {adminModules.map((module) => (
              <button key={module.id} onClick={() => setActive(module.id)} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold ${active === module.id ? "bg-[#0d3e83] text-white" : "bg-slate-100 text-slate-700"}`}>
                {module.label}
              </button>
            ))}
          </div>
        </header>

        <section className="px-4 py-8 sm:px-6 lg:px-8">
          {active === "dashboard" ? (
            <DashboardView stats={stats} />
          ) : (
            <AdminModuleView
              active={active}
              rows={rows}
              form={form}
              setForm={setForm}
              editingId={editingId}
              setEditingId={setEditingId}
              saveRow={saveRow}
              editRow={editRow}
              deleteRow={deleteRow}
            />
          )}
          {message && <p className="mt-5 rounded-xl bg-white p-4 text-sm font-bold text-[#0d3e83] shadow-sm">{message}</p>}
        </section>
      </main>
    </div>
  );
}

function orderItems(order: Partial<Order> | null | undefined) {
  return Array.isArray(order?.items) ? order.items : [];
}

function orderProductNames(order: Partial<Order>) {
  const names = orderItems(order).map((item) => item.productName).filter(Boolean);
  return names.length ? names.join(", ") : "No products";
}

function orderItemCount(order: Partial<Order>) {
  return orderItems(order).reduce((sum, item) => sum + Number(item.quantity || 0), 0);
}

function sameCustomerOrders(order: Order, orders: Order[]) {
  const phone = (order.phone || "").replace(/\D/g, "");
  const email = (order.email || "").toLowerCase();
  return orders.filter((row) => {
    if (row.id === order.id) return false;
    const rowPhone = (row.phone || "").replace(/\D/g, "");
    const rowEmail = (row.email || "").toLowerCase();
    const phoneMatch = phone && rowPhone && rowPhone === phone;
    const emailMatch = email && rowEmail && rowEmail === email;
    return phoneMatch || emailMatch;
  });
}

function OrderDetailPanel({ order, orders }: { order: Order; orders: Order[] }) {
  const previousOrders = sameCustomerOrders(order, orders);
  const customerTotalSpend = [order, ...previousOrders].reduce((sum, row) => sum + row.totalAmount, 0);
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#c9a24a]">Order Detail</p>
          <h3 className="mt-1 text-2xl font-black text-slate-900">{order.orderNumber}</h3>
          <p className="mt-1 text-sm text-slate-500">{new Date(order.createdAt).toLocaleString("en-IN")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <OrderStatusBadge status={order.orderStatus} />
          <a href={`/api/admin/orders/${order.id}/invoice`} target="_blank" rel="noreferrer" className="rounded-full bg-[#0d3e83] px-4 py-2 text-sm font-bold text-white">
            Invoice
          </a>
        </div>
      </div>

      <div className="mt-5">
        <OrderProgress status={order.orderStatus} />
        <p className="mt-3 text-sm font-semibold text-slate-500">{orderStatusMeta(order.orderStatus).note}</p>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-3">
        <Info label="Customer" value={order.customerName || "Customer"} />
        <Info label="Phone" value={order.phone || "-"} />
        <Info label="Email" value={order.email || "-"} />
        <Info label="Address" value={`${order.address}, ${order.city}, ${order.state} ${order.pincode}`} />
        <Info label="Payment" value={order.paymentStatus} />
        <Info label="Order status" value={order.orderStatus} />
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200">
        {orderItems(order).map((item) => (
          <div key={item.id} className="grid gap-3 border-b border-slate-100 p-4 last:border-b-0 md:grid-cols-[64px_1fr_auto] md:items-center">
            <img src={item.productImage || "https://images.unsplash.com/photo-1585421514738-01798e348b17?auto=format&fit=crop&w=300&q=80"} alt={item.productName} className="h-16 w-16 rounded-xl object-cover" />
            <div>
              <p className="font-black text-slate-900">{item.productName}</p>
              <p className="mt-1 text-sm text-slate-500">SKU {item.sku} | Qty {item.quantity} | GST {money(item.gstAmount)}</p>
            </div>
            <p className="font-black text-[#0d3e83]">{money(item.totalPrice)}</p>
          </div>
        ))}
        {!orderItems(order).length && <p className="p-5 text-center text-sm font-semibold text-slate-500">No product items available for this order.</p>}
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-4">
        <Info label="Subtotal" value={money(order.subtotal)} />
        <Info label="GST" value={money(order.gstAmount)} />
        <Info label="Delivery" value={money(order.deliveryCharge)} />
        <Info label="Total" value={money(order.totalAmount)} />
      </div>

      <div className="mt-6 rounded-2xl bg-[#f7f9fb] p-5">
        <p className="font-black text-slate-900">Previous Orders by This Customer</p>
        <p className="mt-2 text-sm text-slate-600">Order count: {previousOrders.length + 1} | Total spend: {money(customerTotalSpend)}</p>
        {previousOrders.length ? (
          <div className="mt-4 grid gap-2">
            {previousOrders.slice(0, 5).map((row) => (
              <div key={row.id} className="flex flex-wrap justify-between gap-2 rounded-xl bg-white p-3 text-sm">
                <span className="font-bold text-slate-900">{row.orderNumber}</span>
                <span className="text-slate-500">{orderProductNames(row)}</span>
                <span className="font-black text-[#0d3e83]">{money(row.totalAmount)}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm font-semibold text-slate-500">No previous orders found.</p>
        )}
      </div>

      {order.adminNotes && <p className="mt-5 rounded-xl bg-[#fffaf0] p-4 text-sm font-semibold text-[#805f13]">Admin notes: {order.adminNotes}</p>}
    </div>
  );
}

function AdminCustomersView({ initialRows }: { initialRows: CustomerSummary[] }) {
  const [customers, setCustomers] = useState<CustomerSummary[]>(initialRows);
  const [selectedId, setSelectedId] = useState<number | null>(initialRows[0]?.id || null);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const [notesDraft, setNotesDraft] = useState("");

  useEffect(() => {
    setCustomers(initialRows);
    setSelectedId((current) => current && initialRows.some((row) => row.id === current) ? current : initialRows[0]?.id || null);
  }, [initialRows]);

  const filteredCustomers = useMemo(() => {
    const text = query.trim().toLowerCase();
    if (!text) return customers;
    return customers.filter((customer) => [
      customer.customerName,
      customer.phone,
      customer.email,
      customer.city,
      customer.state,
      customer.lastOrderNumber,
      customer.isLoggedIn ? "logged in" : "logged out",
      customer.isBlocked ? "blocked" : "active",
    ].join(" ").toLowerCase().includes(text));
  }, [customers, query]);

  const activeCustomer = (selectedId ? customers.find((customer) => customer.id === selectedId) : null) || filteredCustomers[0] || customers[0] || null;

  useEffect(() => {
    setNotesDraft(activeCustomer?.adminNotes || "");
  }, [activeCustomer?.id, activeCustomer?.adminNotes]);

  const totals = {
    customers: customers.length,
    loggedIn: customers.filter((customer) => customer.isLoggedIn).length,
    blocked: customers.filter((customer) => customer.isBlocked).length,
    spend: customers.reduce((sum, customer) => sum + Number(customer.totalSpend || 0), 0),
  };
  const activeCustomerOrders = activeCustomer?.orders || [];

  function replaceCustomer(updated: CustomerSummary) {
    setCustomers((current) => current.map((customer) => customer.id === updated.id ? updated : customer));
    setSelectedId(updated.id);
  }

  async function toggleBlock(customer: CustomerSummary) {
    const nextBlocked = !customer.isBlocked;
    const blockReason = nextBlocked ? window.prompt("Reason for blocking this customer?", customer.blockReason || "Blocked by admin") || "Blocked by admin" : "";
    setMessage(nextBlocked ? "Blocking customer..." : "Unblocking customer...");
    try {
      const updated = await api<CustomerSummary>(`/api/admin/customers/${customer.id}/access`, {
        method: "PUT",
        body: JSON.stringify({ isBlocked: nextBlocked, blockReason, adminNotes: customer.adminNotes }),
      });
      replaceCustomer(updated);
      setMessage(nextBlocked ? "Customer blocked. They cannot login, chat, or place orders." : "Customer unblocked.");
    } catch (err: any) {
      setMessage(err.message || "Customer access update failed");
    }
  }

  async function saveNotes() {
    if (!activeCustomer) return;
    setMessage("Saving customer notes...");
    try {
      const updated = await api<CustomerSummary>(`/api/admin/customers/${activeCustomer.id}/access`, {
        method: "PUT",
        body: JSON.stringify({ isBlocked: activeCustomer.isBlocked, blockReason: activeCustomer.blockReason, adminNotes: notesDraft }),
      });
      replaceCustomer(updated);
      setMessage("Customer notes saved.");
    } catch (err: any) {
      setMessage(err.message || "Could not save notes");
    }
  }

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 md:grid-cols-4">
        {[
          ["Customers", totals.customers],
          ["Logged In", totals.loggedIn],
          ["Blocked", totals.blocked],
          ["Total Spend", money(totals.spend)],
        ].map(([label, value]) => (
          <div key={label as string} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-bold text-slate-500">{label as string}</p>
            <p className="mt-3 text-2xl font-black text-[#0d3e83]">{value as string | number}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-black text-slate-900">Customers ({filteredCustomers.length})</h2>
              <p className="mt-1 text-sm text-slate-500">Track login state, customer spend, order history, and account access.</p>
            </div>
            <a href="/api/admin/customers/export.csv" className="rounded-full bg-[#0d3e83] px-4 py-2 text-sm font-bold text-white">Export Customers CSV</a>
          </div>

          <label className="mt-5 flex items-center gap-2 rounded-2xl border border-slate-200 bg-[#f7f9fb] px-4 py-3 focus-within:border-[#0d3e83]">
            <Search className="h-4 w-4 flex-none text-slate-400" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, phone, email, order, login or block status" className="min-w-0 flex-1 bg-transparent text-sm font-semibold outline-none placeholder:text-slate-400" />
            {query && <button type="button" onClick={() => setQuery("")} className="rounded-full bg-white px-3 py-1 text-xs font-black text-slate-500 shadow-sm">Clear</button>}
          </label>

          <div className="mt-5 overflow-auto rounded-xl border border-slate-200">
            <table className="min-w-[1150px] w-full text-left text-sm">
              <thead className="bg-[#f7f9fb] text-xs uppercase tracking-[0.12em] text-slate-500">
                <tr>
                  {["Customer", "Login", "Access", "Orders", "Total Spend", "Last Order", "Location", "Action"].map((heading) => (
                    <th key={heading} className="px-4 py-3 font-black">{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id} onClick={() => setSelectedId(customer.id)} className={`cursor-pointer border-t border-slate-100 ${activeCustomer?.id === customer.id ? "bg-blue-50/70" : "hover:bg-[#f7f9fb]"}`}>
                    <td className="px-4 py-3">
                      <p className="font-black text-slate-900">{customer.customerName}</p>
                      <p className="mt-1 text-xs text-slate-500">{customer.phone || "-"} | {customer.email || "-"}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-3 py-1 text-xs font-black ${customer.isLoggedIn ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{customer.isLoggedIn ? "Logged in" : "Logged out"}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-3 py-1 text-xs font-black ${customer.isBlocked ? "bg-red-50 text-red-600" : "bg-[#fffaf0] text-[#805f13]"}`}>{customer.isBlocked ? "Blocked" : "Active"}</span>
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-700">{customer.orderCount || customer.orders?.length || 0}</td>
                    <td className="px-4 py-3 font-black text-[#0d3e83]">{money(Number(customer.totalSpend || 0))}</td>
                    <td className="px-4 py-3 text-slate-600">{customer.lastOrderNumber || "-"}<br /><span className="text-xs text-slate-400">{formatDateTime(customer.lastOrderDate)}</span></td>
                    <td className="px-4 py-3 text-slate-600">{[customer.city, customer.state].filter(Boolean).join(", ") || "-"}</td>
                    <td className="px-4 py-3">
                      <button type="button" onClick={(event) => { event.stopPropagation(); toggleBlock(customer); }} className={`rounded-full px-4 py-2 text-xs font-black ${customer.isBlocked ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-600"}`}>
                        {customer.isBlocked ? "Unblock" : "Block"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!filteredCustomers.length && <p className="p-6 text-center font-semibold text-slate-500">No customers found.</p>}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          {activeCustomer ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#c9a24a]">Customer Detail</p>
                  <h2 className="mt-1 text-2xl font-black text-slate-900">{activeCustomer.customerName}</h2>
                  <p className="mt-1 text-sm text-slate-500">{activeCustomer.phone || "-"} | {activeCustomer.email || "-"}</p>
                </div>
                <button type="button" onClick={() => toggleBlock(activeCustomer)} className={`rounded-full px-4 py-2 text-sm font-black ${activeCustomer.isBlocked ? "bg-emerald-600 text-white" : "bg-red-50 text-red-600"}`}>
                  {activeCustomer.isBlocked ? "Unblock User" : "Block User"}
                </button>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <Info label="Login status" value={activeCustomer.isLoggedIn ? "Logged in" : "Logged out"} />
                <Info label="Access status" value={activeCustomer.isBlocked ? `Blocked: ${activeCustomer.blockReason || "No reason"}` : "Active"} />
                <Info label="Total orders" value={String(activeCustomer.orderCount || activeCustomerOrders.length)} />
                <Info label="Total spend" value={money(Number(activeCustomer.totalSpend || 0))} />
                <Info label="Average order" value={money(Number(activeCustomer.averageOrderValue || 0))} />
                <Info label="Last order" value={activeCustomer.lastOrderNumber || "-"} />
                <Info label="Last login" value={formatDateTime(activeCustomer.lastLoginAt)} />
                <Info label="Last logout" value={formatDateTime(activeCustomer.lastLogoutAt)} />
              </div>

              <div className="mt-5 rounded-2xl bg-[#f7f9fb] p-4">
                <label className="grid gap-2 text-sm font-bold text-slate-700">
                  Admin Notes
                  <textarea value={notesDraft} onChange={(event) => setNotesDraft(event.target.value)} className="min-h-24 rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]" />
                </label>
                <button type="button" onClick={saveNotes} className="mt-3 rounded-full bg-[#0d3e83] px-4 py-2 text-sm font-bold text-white">Save Notes</button>
              </div>

              <div className="mt-6">
                <h3 className="text-lg font-black text-slate-900">All Orders ({activeCustomerOrders.length})</h3>
                <div className="mt-3 max-h-[42vh] overflow-auto rounded-xl border border-slate-200">
                  {activeCustomerOrders.map((order) => (
                    <div key={order.id} className="border-b border-slate-100 p-4 last:border-b-0">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="font-black text-[#0d3e83]">{order.orderNumber}</p>
                          <p className="mt-1 text-xs text-slate-500">{formatDateTime(order.createdAt)}</p>
                        </div>
                        <div className="text-right">
                          <OrderStatusBadge status={order.orderStatus} />
                          <p className="mt-2 font-black text-slate-900">{money(order.totalAmount)}</p>
                        </div>
                      </div>
                      <p className="mt-2 text-sm font-semibold text-slate-600">{orderProductNames(order)}</p>
                      <p className="mt-1 text-xs text-slate-500">Items: {orderItemCount(order)} | Payment: {order.paymentStatus}</p>
                    </div>
                  ))}
                  {!activeCustomerOrders.length && <p className="p-6 text-center text-sm font-semibold text-slate-500">No orders yet for this customer.</p>}
                </div>
              </div>

              {message && <p className="mt-4 rounded-xl bg-[#fffaf0] p-3 text-sm font-bold text-[#805f13]">{message}</p>}
            </>
          ) : (
            <p className="rounded-2xl bg-[#f7f9fb] p-8 text-center font-semibold text-slate-500">Select a customer.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function AdminCareerApplicationsView({
  rows,
  form,
  setForm,
  editingId,
  setEditingId,
  saveRow,
  editRow,
  deleteRow,
}: {
  rows: CareerApplication[];
  form: Record<string, string>;
  setForm: (value: Record<string, string>) => void;
  editingId: number | null;
  setEditingId: (value: number | null) => void;
  saveRow: () => void;
  editRow: (row: CareerApplication) => void;
  deleteRow: (id: number) => void;
}) {
  const [query, setQuery] = useState("");
  const filteredRows = useMemo(() => {
    const text = query.trim().toLowerCase();
    if (!text) return rows;
    return rows.filter((application) => [
      application.name,
      application.jobTitle,
      application.phone,
      application.email,
      application.resumeFileName,
      application.status,
      application.message,
      application.adminNotes,
    ].join(" ").toLowerCase().includes(text));
  }, [query, rows]);
  const activeApplication = editingId ? rows.find((application) => application.id === editingId) || null : null;
  const totals = careerApplicationStatusOptions.map((status) => ({
    status,
    count: rows.filter((application) => application.status === status).length,
  }));

  function updateField(field: string, value: string) {
    setForm({ ...form, [field]: value });
  }

  function closeEditor() {
    setEditingId(null);
    setForm(defaultForm("careerApplications"));
  }

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-5">
        {totals.map(({ status, count }) => (
          <div key={status} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-black uppercase tracking-[0.14em] text-slate-500">{status}</p>
            <p className="mt-2 text-3xl font-black text-[#0d3e83]">{count}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-black text-slate-900">Career Applications ({filteredRows.length})</h2>
              <p className="mt-1 text-sm text-slate-500">Review applicants, open uploaded resumes, and update hiring status.</p>
            </div>
          </div>

          <label className="mt-5 flex items-center gap-2 rounded-2xl border border-slate-200 bg-[#f7f9fb] px-4 py-3 focus-within:border-[#0d3e83]">
            <Search className="h-4 w-4 flex-none text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search applicant, job, phone, email, resume or status"
              className="min-w-0 flex-1 bg-transparent text-sm font-semibold outline-none placeholder:text-slate-400"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} className="rounded-full bg-white px-3 py-1 text-xs font-black text-slate-500 shadow-sm">
                Clear
              </button>
            )}
          </label>

          <div className="mt-5 grid gap-4">
            {filteredRows.map((application) => (
              <article key={application.id} className={`rounded-2xl border p-4 transition ${editingId === application.id ? "border-[#0d3e83] bg-blue-50/60" : "border-slate-200 bg-white"}`}>
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-black text-slate-900">{application.name || "Applicant"}</h3>
                      <span className={`rounded-full px-3 py-1 text-xs font-black ${careerStatusClass(application.status)}`}>
                        {application.status || "New"}
                      </span>
                    </div>
                    <p className="mt-2 font-bold text-[#0d3e83]">{application.jobTitle || "Career application"}</p>
                    <div className="mt-3 grid gap-2 text-sm font-semibold text-slate-600 md:grid-cols-2">
                      <span>Phone: {application.phone || "-"}</span>
                      <span>Email: {application.email || "-"}</span>
                      <span>Applied: {formatDateTime(application.createdAt)}</span>
                      <span className="truncate">Resume: {application.resumeFileName || "Not uploaded"}</span>
                    </div>
                    {application.message && (
                      <p className="mt-3 rounded-xl bg-[#f7f9fb] p-3 text-sm leading-6 text-slate-600">{application.message}</p>
                    )}
                    {application.adminNotes && (
                      <p className="mt-3 rounded-xl bg-[#fffaf0] p-3 text-sm font-semibold leading-6 text-[#805f13]">Admin notes: {application.adminNotes}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 lg:justify-end">
                    {application.resumeUrl ? (
                      <a
                        href={application.resumeUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0d3e83] px-4 py-2 text-sm font-bold text-white"
                      >
                        <Eye className="h-4 w-4" /> View Resume
                      </a>
                    ) : (
                      <span className="inline-flex items-center justify-center rounded-full bg-slate-100 px-4 py-2 text-sm font-bold text-slate-400">No Resume</span>
                    )}
                    <button type="button" onClick={() => editRow(application)} className="rounded-full bg-slate-100 px-4 py-2 text-sm font-bold text-slate-700">
                      Update
                    </button>
                    <button type="button" onClick={() => deleteRow(application.id)} className="rounded-full bg-red-50 px-4 py-2 text-sm font-bold text-red-600">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
            {!filteredRows.length && <p className="rounded-2xl bg-[#f7f9fb] p-8 text-center font-semibold text-slate-500">No career applications found.</p>}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <h2 className="text-xl font-black text-slate-900">Application Status</h2>
          {activeApplication ? (
            <>
              <p className="mt-2 text-sm font-semibold text-slate-500">
                Updating {activeApplication.name || "applicant"} for {activeApplication.jobTitle || "selected job"}.
              </p>
              <div className="mt-5 grid gap-4">
                <label className="grid gap-2 text-sm font-bold text-slate-700">
                  Status
                  <select
                    className="rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]"
                    value={form.status || "New"}
                    onChange={(event) => updateField("status", event.target.value)}
                  >
                    {careerApplicationStatusOptions.map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-2 text-sm font-bold text-slate-700">
                  Admin Notes
                  <textarea
                    className="min-h-32 rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]"
                    value={form.adminNotes || ""}
                    onChange={(event) => updateField("adminNotes", event.target.value)}
                    placeholder="Add internal hiring notes"
                  />
                </label>
                <button type="button" onClick={saveRow} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0d3e83] px-5 py-3 text-sm font-bold text-white">
                  <Save className="h-4 w-4" /> Save Application Update
                </button>
                <button type="button" onClick={closeEditor} className="rounded-full bg-slate-100 px-5 py-3 text-sm font-bold text-slate-700">
                  Close
                </button>
              </div>
            </>
          ) : (
            <p className="mt-4 rounded-2xl bg-[#f7f9fb] p-5 text-sm font-semibold leading-6 text-slate-500">
              Click Update on any application to change its status or add admin notes. Resume files open directly from the application card.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function careerStatusClass(status: CareerApplicationStatus | string) {
  if (status === "Hired") return "bg-emerald-50 text-emerald-700";
  if (status === "Shortlisted") return "bg-blue-50 text-[#0d3e83]";
  if (status === "Rejected") return "bg-red-50 text-red-600";
  if (status === "Reviewed") return "bg-[#fffaf0] text-[#805f13]";
  return "bg-slate-100 text-slate-600";
}

function DashboardView({ stats }: { stats: DashboardStats | null }) {
  const [activeTab, setActiveTab] = useState("Latest Orders");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const cards = [
    ["Total Products", stats?.totalProducts || 0],
    ["Total Services", stats?.totalServices || 0],
    ["Total Orders", stats?.totalOrders || 0],
    ["New Orders", stats?.newOrders || 0],
    ["Pending Orders", stats?.pendingOrders || 0],
    ["Processing Orders", stats?.processingOrders || 0],
    ["Upcoming Delivery", stats?.upcomingDeliveryOrders || 0],
    ["Delivered Orders", stats?.deliveredOrders || 0],
    ["Cancelled Orders", stats?.cancelledOrders || 0],
    ["Total Leads", stats?.totalLeads || 0],
    ["New Leads", stats?.newLeads || 0],
    ["Service Bookings", stats?.totalServiceBookings || 0],
    ["Total Reviews", stats?.totalReviews || 0],
    ["Pending Reviews", stats?.pendingReviews || 0],
    ["Revenue Today", stats?.revenueToday || 0],
    ["Monthly Revenue", stats?.monthlyRevenue || 0],
    ["Low Stock Products", stats?.lowStockProducts || 0],
    ["Out of Stock", stats?.outOfStockProducts || 0],
  ];
  const tabs = ["Latest Orders", "Latest Service Bookings", "Latest Product Enquiries", "Latest Reviews", "Low Stock Products", "Recent Customers"];
  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2">
        {[
          ["Export Orders", "/api/admin/orders/export.csv"],
          ["Export Products", "/api/admin/products/export.csv"],
          ["Export Leads", "/api/admin/leads/export.csv"],
          ["Export Service Bookings", "/api/admin/service-bookings/export.csv"],
          ["Export Customers", "/api/admin/customers/export.csv"],
        ].map(([label, href]) => (
          <a key={href} href={href} className="rounded-full bg-white px-4 py-2 text-sm font-bold text-[#0d3e83] shadow-sm">
            {label}
          </a>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, value]) => (
          <div key={label as string} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-bold text-slate-500">{label as string}</p>
            <p className="mt-3 text-4xl font-black text-[#0d3e83]">{value as number}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {tabs.map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold ${activeTab === tab ? "bg-[#0d3e83] text-white" : "bg-slate-100 text-slate-700"}`}>
              {tab}
            </button>
          ))}
        </div>

        {activeTab === "Latest Orders" && (
          <div className="mt-5 overflow-auto rounded-xl border border-slate-200">
            <table className="min-w-[900px] w-full text-left text-sm">
              <thead className="bg-[#f7f9fb] text-xs uppercase tracking-[0.12em] text-slate-500">
                <tr>
                  {["Order ID", "Customer", "Phone", "Products", "Total", "Payment", "Status", "Date", "Action"].map((heading) => (
                    <th key={heading} className="px-4 py-3 font-black">{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(stats?.latestOrders || []).map((order) => (
                  <tr key={order.id} className="border-t border-slate-100">
                    <td className="px-4 py-3 font-black text-[#0d3e83]">{order.orderNumber}</td>
                    <td className="px-4 py-3 font-bold text-slate-900">{order.customerName}</td>
                    <td className="px-4 py-3 text-slate-600">{order.phone}</td>
                    <td className="px-4 py-3 text-slate-600">{orderProductNames(order)}</td>
                    <td className="px-4 py-3 font-black text-slate-900">{money(order.totalAmount)}</td>
                    <td className="px-4 py-3 text-slate-600">{order.paymentStatus}</td>
                    <td className="px-4 py-3"><OrderStatusBadge status={order.orderStatus} /></td>
                    <td className="px-4 py-3 text-slate-500">{new Date(order.createdAt).toLocaleDateString("en-IN")}</td>
                    <td className="px-4 py-3"><button onClick={() => setSelectedOrder(order)} className="rounded-full bg-[#0d3e83] px-3 py-1.5 text-xs font-bold text-white">View</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!(stats?.latestOrders || []).length && <p className="p-6 text-center font-semibold text-slate-500">No orders yet.</p>}
          </div>
        )}

        {activeTab === "Latest Service Bookings" && (
          <LeadMiniTable rows={stats?.latestServiceBookings || []} />
        )}
        {activeTab === "Latest Product Enquiries" && (
          <LeadMiniTable rows={stats?.latestProductEnquiries || []} />
        )}
        {activeTab === "Latest Reviews" && (
          <ReviewMiniTable rows={stats?.latestReviews || []} />
        )}
        {activeTab === "Low Stock Products" && (
          <StockMiniTable rows={(stats?.productStockOverview || []).filter((product) => product.stock <= product.lowStockAlert)} />
        )}
        {activeTab === "Recent Customers" && (
          <div className="mt-5 grid gap-3">
            {(stats?.recentCustomers || []).map((customer) => (
              <div key={`${customer.phone}-${customer.email}`} className="grid gap-3 rounded-xl bg-[#f7f9fb] p-4 md:grid-cols-5 md:items-center">
                <p className="font-black text-slate-900">{customer.customerName}</p>
                <p className="text-sm text-slate-600">{customer.phone}</p>
                <p className="text-sm text-slate-600">{customer.email}</p>
                <p className="text-sm font-bold text-slate-700">{customer.orderCount} orders</p>
                <p className="text-sm font-black text-[#0d3e83]">{money(customer.totalSpend)}</p>
              </div>
            ))}
            {!(stats?.recentCustomers || []).length && <p className="p-6 text-center font-semibold text-slate-500">No customers yet.</p>}
          </div>
        )}
      </div>

      {selectedOrder && (
        <div className="mt-6">
          <OrderDetailPanel order={selectedOrder} orders={stats?.latestOrders || []} />
        </div>
      )}

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-black text-slate-900">Latest enquiries</h2>
          <div className="mt-5 space-y-3">
            {(stats?.latestEnquiries || []).map((row) => (
              <div key={row.id} className="rounded-xl bg-[#f7f9fb] p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-bold text-slate-900">{row.name}</p>
                  <span className="rounded-full bg-[#fffaf0] px-3 py-1 text-xs font-bold text-[#805f13]">{row.status}</span>
                </div>
                <p className="mt-1 text-sm text-slate-500">{row.serviceRequired || row.productRequired}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-black text-slate-900">Product stock overview</h2>
          <div className="mt-5 space-y-4">
            {(stats?.productStockOverview || []).map((product) => (
              <div key={product.id}>
                <div className="mb-2 flex justify-between text-sm font-bold">
                  <span>{product.name}</span>
                  <span>{product.stock} {product.unit}</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100">
                  <div className="h-2 rounded-full bg-[#0d3e83]" style={{ width: `${Math.min(100, product.stock)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function LeadMiniTable({ rows }: { rows: Lead[] }) {
  return (
    <div className="mt-5 overflow-auto rounded-xl border border-slate-200">
      <table className="min-w-[980px] w-full text-left text-sm">
        <thead className="bg-[#f7f9fb] text-xs uppercase tracking-[0.12em] text-slate-500">
          <tr>
            {["Lead ID", "Name", "Company", "Phone", "Service / Requirement", "Source", "Status", "Priority"].map((heading) => (
              <th key={heading} className="px-4 py-3 font-black">{heading}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((lead) => (
            <tr key={lead.id} className="border-t border-slate-100">
              <td className="px-4 py-3 font-black text-[#0d3e83]">{lead.leadNumber}</td>
              <td className="px-4 py-3 font-bold text-slate-900">{lead.name}</td>
              <td className="px-4 py-3 text-slate-600">{lead.companyName || "-"}</td>
              <td className="px-4 py-3 text-slate-600">{lead.phone}</td>
              <td className="px-4 py-3">
                <p className="font-bold text-slate-900">{lead.serviceRequired || lead.productRequired || lead.requirementType}</p>
                <p className="mt-1 text-xs font-black uppercase tracking-[0.12em] text-[#c9a24a]">{lead.requirementType}</p>
              </td>
              <td className="px-4 py-3 text-slate-600">{lead.source}</td>
              <td className="px-4 py-3 text-slate-600">{lead.status}</td>
              <td className="px-4 py-3 text-slate-600">{lead.priority}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <p className="p-6 text-center font-semibold text-slate-500">No records yet.</p>}
    </div>
  );
}

function ReviewMiniTable({ rows }: { rows: ProductReview[] }) {
  return (
    <div className="mt-5 overflow-auto rounded-xl border border-slate-200">
      <table className="min-w-[780px] w-full text-left text-sm">
        <thead className="bg-[#f7f9fb] text-xs uppercase tracking-[0.12em] text-slate-500">
          <tr>
            {["Product", "Customer", "Rating", "Review", "Status", "Date"].map((heading) => (
              <th key={heading} className="px-4 py-3 font-black">{heading}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((review) => (
            <tr key={review.id} className="border-t border-slate-100">
              <td className="px-4 py-3 font-bold text-slate-900">{review.productName}</td>
              <td className="px-4 py-3 text-slate-600">{review.customerName}</td>
              <td className="px-4 py-3 font-black text-[#c9a24a]">{review.rating}/5</td>
              <td className="px-4 py-3 text-slate-600">{review.review}</td>
              <td className="px-4 py-3 text-slate-600">{review.status}</td>
              <td className="px-4 py-3 text-slate-500">{new Date(review.createdAt).toLocaleDateString("en-IN")}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <p className="p-6 text-center font-semibold text-slate-500">No reviews yet.</p>}
    </div>
  );
}

function StockMiniTable({ rows }: { rows: DashboardStats["productStockOverview"] }) {
  return (
    <div className="mt-5 grid gap-3">
      {rows.map((product) => (
        <div key={product.id} className="grid gap-2 rounded-xl bg-[#f7f9fb] p-4 md:grid-cols-4 md:items-center">
          <p className="font-black text-slate-900">{product.name}</p>
          <p className="text-sm text-slate-500">{product.sku}</p>
          <p className="text-sm font-bold text-slate-700">Stock {product.stock} {product.unit}</p>
          <p className="text-sm font-bold text-red-600">Alert at {product.lowStockAlert}</p>
        </div>
      ))}
      {!rows.length && <p className="p-6 text-center font-semibold text-slate-500">No low stock products.</p>}
    </div>
  );
}

function ProductImageUploadPanel({
  form,
  setForm,
  setMessage,
}: {
  form: Record<string, string>;
  setForm: (value: Record<string, string>) => void;
  setMessage: (value: string) => void;
}) {
  const galleryUrls = splitLines(form.imageUrls);

  async function uploadCover(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setMessage("Uploading cover image...");
    try {
      const url = await uploadAdminImage(file);
      setForm({ ...form, coverImage: url });
      setMessage("Cover image uploaded.");
    } catch (err: any) {
      setMessage(err.message || "Cover image upload failed");
    }
  }

  async function uploadGallery(files: FileList | null) {
    const selectedFiles = Array.from(files || []);
    if (!selectedFiles.length) return;
    setMessage(`Uploading ${selectedFiles.length} gallery image${selectedFiles.length > 1 ? "s" : ""}...`);
    try {
      const uploadedUrls = [];
      for (const file of selectedFiles) {
        uploadedUrls.push(await uploadAdminImage(file));
      }
      const nextUrls = [...galleryUrls, ...uploadedUrls].filter(Boolean);
      setForm({ ...form, imageUrls: nextUrls.join("\n") });
      setMessage(`${uploadedUrls.length} gallery image${uploadedUrls.length > 1 ? "s" : ""} uploaded.`);
    } catch (err: any) {
      setMessage(err.message || "Gallery upload failed");
    }
  }

  function removeGalleryUrl(url: string) {
    setForm({ ...form, imageUrls: galleryUrls.filter((item) => item !== url).join("\n") });
  }

  return (
    <div className="mb-5 grid min-w-0 gap-4 overflow-hidden rounded-xl border border-slate-200 bg-[#f7f9fb] p-4">
      <div>
        <p className="text-sm font-black text-slate-900">Product Images</p>
        <p className="mt-1 text-xs font-semibold text-slate-500">Upload a cover image and multiple gallery images. PNG, JPG, WEBP or GIF up to 5MB each.</p>
      </div>
      <div className="grid min-w-0 gap-4 lg:grid-cols-2">
        <label className="grid min-w-0 gap-2 text-sm font-bold text-slate-700">
          Cover Image Upload
          <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(event) => uploadCover(event.target.files)} className="block w-full min-w-0 max-w-full truncate rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs text-slate-500 file:mr-3 file:max-w-full file:rounded-full file:border-0 file:bg-[#0d3e83] file:px-4 file:py-2 file:text-xs file:font-bold file:text-white" />
        </label>
        <label className="grid min-w-0 gap-2 text-sm font-bold text-slate-700">
          Gallery Images Upload
          <input type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif" onChange={(event) => uploadGallery(event.target.files)} className="block w-full min-w-0 max-w-full truncate rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs text-slate-500 file:mr-3 file:max-w-full file:rounded-full file:border-0 file:bg-[#0d3e83] file:px-4 file:py-2 file:text-xs file:font-bold file:text-white" />
        </label>
      </div>
      <div className="grid min-w-0 gap-4 lg:grid-cols-[180px_minmax(0,1fr)]">
        <div className="min-w-0">
          <p className="mb-2 text-xs font-black uppercase tracking-[0.14em] text-slate-400">Cover</p>
          {form.coverImage ? (
            <img src={form.coverImage} alt="Product cover preview" className="h-36 w-full rounded-2xl border border-slate-200 object-cover" />
          ) : (
            <div className="flex h-36 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white text-xs font-bold text-slate-400">No cover</div>
          )}
        </div>
        <div className="min-w-0">
          <p className="mb-2 text-xs font-black uppercase tracking-[0.14em] text-slate-400">Gallery</p>
          <div className="grid min-w-0 gap-3 sm:grid-cols-2 2xl:grid-cols-3">
            {galleryUrls.map((url) => (
              <div key={url} className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <img src={url} alt="Product gallery preview" className="h-28 w-full object-cover" />
                <button type="button" onClick={() => removeGalleryUrl(url)} className="absolute right-2 top-2 rounded-full bg-white/95 px-2 py-1 text-xs font-black text-red-600 shadow">
                  Remove
                </button>
              </div>
            ))}
            {!galleryUrls.length && <div className="flex h-28 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white text-xs font-bold text-slate-400 sm:col-span-2 2xl:col-span-3">No gallery images</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminChatInbox({ initialThreads }: { initialThreads: ChatThread[] }) {
  const [threads, setThreads] = useState<ChatThread[]>(initialThreads);
  const [selectedId, setSelectedId] = useState<number | null>(initialThreads[0]?.id || null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [reply, setReply] = useState("");
  const [socket, setSocket] = useState<Socket | null>(null);
  const [message, setMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const messagesRef = useRef<HTMLDivElement | null>(null);
  const selectedThread = threads.find((thread) => thread.id === selectedId) || null;
  const filteredThreads = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return threads;
    return threads.filter((thread) => (
      [
        thread.customerName,
        thread.phone,
        thread.email,
        thread.lastMessage,
        thread.status,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query)
    ));
  }, [threads, searchQuery]);

  useEffect(() => {
    setThreads(initialThreads);
    if (!selectedId && initialThreads[0]) setSelectedId(initialThreads[0].id);
  }, [initialThreads]);

  useEffect(() => {
    if (threads.length && (!selectedId || !threads.some((thread) => thread.id === selectedId))) {
      setSelectedId(threads[0].id);
    }
  }, [threads, selectedId]);

  function upsertThread(thread: ChatThread) {
    setThreads((current) => [thread, ...current.filter((item) => item.id !== thread.id)]);
  }

  function appendMessage(chatMessage: ChatMessage) {
    setMessages((current) => current.some((item) => item.id === chatMessage.id) ? current : [...current, chatMessage]);
  }

  useEffect(() => {
    const nextSocket = io({ path: "/socket.io", withCredentials: true });
    setSocket(nextSocket);
    nextSocket.on("connect", () => {
      nextSocket.emit("admin:join", {}, (response: any) => {
        if (response?.threads) {
          setThreads(response.threads);
          setSelectedId((current) => current || response.threads?.[0]?.id || null);
        }
        if (response?.error) setMessage(response.error);
      });
    });
    nextSocket.on("connect_error", () => setMessage("Live chat is reconnecting. Replies will still save."));
    nextSocket.on("chat:thread", (thread: ChatThread) => {
      upsertThread(thread);
      setSelectedId((current) => current || thread.id);
    });
    return () => {
      nextSocket.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!selectedId) {
      setMessages([]);
      return;
    }
    api<ChatMessage[]>(`/api/admin/chat/threads/${selectedId}/messages`)
      .then((chatMessages) => {
        setMessages(chatMessages);
        setThreads((current) => current.map((thread) => thread.id === selectedId ? { ...thread, unreadForAdmin: 0 } : thread));
      })
      .catch((err) => setMessage(err.message || "Could not load messages"));
    socket?.emit("chat:join-thread", { threadId: selectedId }, (response: any) => {
      if (response?.thread) upsertThread({ ...response.thread, unreadForAdmin: 0 });
      if (response?.messages) setMessages(response.messages);
      if (response?.error) setMessage(response.error);
    });
  }, [selectedId, socket]);

  useEffect(() => {
    if (!socket) return;
    const onMessage = (chatMessage: ChatMessage) => {
      if (chatMessage.threadId !== selectedId) return;
      appendMessage(chatMessage);
    };
    socket.on("chat:message", onMessage);
    return () => {
      socket.off("chat:message", onMessage);
    };
  }, [selectedId, socket]);

  useEffect(() => {
    const node = messagesRef.current;
    if (!node) return;
    node.scrollTo({ top: node.scrollHeight, behavior: "smooth" });
  }, [messages.length]);

  async function sendReply() {
    const text = reply.trim();
    if (!text || !selectedId) return;
    setReply("");
    if (socket?.connected) {
      socket.emit("chat:send", { threadId: selectedId, message: text }, (response: any) => {
        if (response?.error) setMessage(response.error);
        if (response?.thread) upsertThread(response.thread);
        if (response?.message) appendMessage(response.message);
      });
      return;
    }
    try {
      const result = await api<{ thread: ChatThread; message: ChatMessage }>(`/api/admin/chat/threads/${selectedId}/messages`, {
        method: "POST",
        body: JSON.stringify({ message: text }),
      });
      upsertThread(result.thread);
      appendMessage(result.message);
    } catch (err: any) {
      setMessage(err.message || "Could not send reply");
    }
  }

  async function updateStatus(status: ChatThread["status"]) {
    if (!selectedId) return;
    const thread = await api<ChatThread>(`/api/admin/chat/threads/${selectedId}/status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    });
    setThreads((current) => [thread, ...current.filter((item) => item.id !== thread.id)]);
  }

  function openFirstSearchResult() {
    if (filteredThreads[0]) setSelectedId(filteredThreads[0].id);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-black text-slate-900">Chat Inbox</h2>
            <p className="mt-1 text-sm text-slate-500">Reply directly to logged-in website users.</p>
          </div>
          <span className="rounded-full bg-[#f7f9fb] px-3 py-1 text-xs font-black text-[#0d3e83]">{threads.length}</span>
        </div>
        <div className="mt-5">
          <label className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-[#f7f9fb] px-4 py-3 focus-within:border-[#0d3e83]">
            <Search className="h-4 w-4 flex-none text-slate-400" />
            <input
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") openFirstSearchResult();
              }}
              placeholder="Search user name, phone, email or message"
              className="min-w-0 flex-1 bg-transparent text-sm font-semibold text-slate-700 outline-none placeholder:text-slate-400"
            />
            {searchQuery && (
              <button type="button" onClick={() => setSearchQuery("")} className="rounded-full bg-white px-3 py-1 text-xs font-black text-slate-500 shadow-sm">
                Clear
              </button>
            )}
          </label>
          <p className="mt-2 text-xs font-bold text-slate-500">
            {searchQuery.trim() ? `${filteredThreads.length} user${filteredThreads.length === 1 ? "" : "s"} found` : "Search and click any user to open chat."}
          </p>
        </div>
        <div className="mt-5 grid max-h-[70vh] gap-3 overflow-auto">
          {filteredThreads.map((thread) => (
            <button
              key={thread.id}
              type="button"
              onClick={() => setSelectedId(thread.id)}
              className={`rounded-2xl border p-4 text-left transition ${selectedId === thread.id ? "border-[#0d3e83] bg-blue-50" : "border-slate-200 bg-white hover:bg-[#f7f9fb]"}`}
            >
              <div className="flex items-center justify-between gap-3">
                <p className="font-black text-slate-900">{thread.customerName}</p>
                {thread.unreadForAdmin > 0 && <span className="rounded-full bg-red-600 px-2 py-0.5 text-xs font-black text-white">{thread.unreadForAdmin}</span>}
              </div>
              <p className="mt-1 text-xs font-semibold text-slate-500">{thread.phone || thread.email}</p>
              <p className="mt-2 line-clamp-2 text-sm text-slate-600">{thread.lastMessage || "No messages yet."}</p>
              <p className="mt-2 text-xs font-black uppercase tracking-[0.12em] text-[#c9a24a]">{thread.status}</p>
            </button>
          ))}
          {!threads.length && <p className="rounded-2xl bg-[#f7f9fb] p-6 text-center text-sm font-semibold text-slate-500">No user chats yet.</p>}
          {threads.length > 0 && !filteredThreads.length && <p className="rounded-2xl bg-[#f7f9fb] p-6 text-center text-sm font-semibold text-slate-500">No user found for this search.</p>}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        {selectedThread ? (
          <>
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-xl font-black text-slate-900">{selectedThread.customerName}</h2>
                <p className="mt-1 text-sm text-slate-500">{selectedThread.phone || "-"} | {selectedThread.email || "-"}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => updateStatus("Open")} className="rounded-full border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700">Open</button>
                <button type="button" onClick={() => updateStatus("Resolved")} className="rounded-full bg-emerald-600 px-4 py-2 text-sm font-bold text-white">Resolved</button>
              </div>
            </div>
            <div ref={messagesRef} className="mt-5 flex h-[48vh] flex-col gap-3 overflow-auto rounded-2xl bg-[#f7f9fb] p-4">
              {messages.map((chatMessage) => (
                <div key={chatMessage.id} className={`max-w-[82%] rounded-2xl p-3 text-sm shadow-sm ${chatMessage.senderType === "admin" ? "ml-auto bg-[#0d3e83] text-white" : "bg-white text-slate-700"}`}>
                  <p className="text-xs font-black opacity-75">{chatMessage.senderName}</p>
                  <p className="mt-1 leading-6">{chatMessage.message}</p>
                  <p className="mt-1 text-[11px] opacity-60">{new Date(chatMessage.createdAt).toLocaleString("en-IN")}</p>
                </div>
              ))}
              {!messages.length && <p className="m-auto text-sm font-semibold text-slate-500">No messages in this conversation.</p>}
            </div>
            <div className="mt-4 flex gap-3">
              <input value={reply} onChange={(event) => setReply(event.target.value)} onKeyDown={(event) => event.key === "Enter" && sendReply()} placeholder="Type admin reply" className="min-w-0 flex-1 rounded-full border border-slate-200 px-4 py-3 font-semibold outline-none focus:border-[#0d3e83]" />
              <button type="button" onClick={sendReply} className="rounded-full bg-[#0d3e83] px-5 py-3 text-sm font-bold text-white">Send</button>
            </div>
          </>
        ) : (
          <p className="rounded-2xl bg-[#f7f9fb] p-10 text-center font-semibold text-slate-500">Select a chat thread.</p>
        )}
        {message && <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm font-semibold text-amber-800">{message}</p>}
      </div>
    </div>
  );
}

function AdminBannerCMS({
  rows,
  form,
  setForm,
  editingId,
  setEditingId,
  saveRow,
  editRow,
  deleteRow,
}: {
  rows: Banner[];
  form: Record<string, string>;
  setForm: (value: Record<string, string>) => void;
  editingId: number | null;
  setEditingId: (value: number | null) => void;
  saveRow: () => void;
  editRow: (row: Banner) => void;
  deleteRow: (id: number) => void;
}) {
  const [message, setMessage] = useState("");
  const sortedRows = rows.slice().sort((a, b) => Number(a.displayOrder || 0) - Number(b.displayOrder || 0));

  function startNewBanner() {
    setEditingId(null);
    const lastBanner = sortedRows[sortedRows.length - 1];
    setForm({
      ...defaultForm("banners"),
      displayOrder: String((lastBanner?.displayOrder || 0) + 1),
    });
    setMessage("");
  }

  async function uploadDesktopImage(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setMessage("Uploading desktop banner image...");
    try {
      const url = await uploadAdminImage(file);
      setForm({ ...form, imageUrl: url });
      setMessage("Desktop banner image uploaded.");
    } catch (err: any) {
      setMessage(err.message || "Desktop banner image upload failed");
    }
  }

  async function uploadMobileImage(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setMessage("Uploading mobile banner image...");
    try {
      const url = await uploadAdminImage(file);
      setForm({ ...form, mobileImageUrl: url });
      setMessage("Mobile banner image uploaded.");
    } catch (err: any) {
      setMessage(err.message || "Mobile banner image upload failed");
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[0.82fr_1.18fr]">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-black text-slate-900">{editingId ? "Edit banner" : "Add homepage banner"}</h2>
            <p className="mt-1 text-sm text-slate-500">Create unlimited hero slider banners for the homepage.</p>
          </div>
          <button type="button" onClick={startNewBanner} className="rounded-full bg-[#0d3e83] px-4 py-2 text-sm font-bold text-white">
            Add New Banner
          </button>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-[#f7f9fb]">
            {form.imageUrl ? (
              <img src={form.imageUrl} alt="Desktop Banner preview" className="aspect-[16/9] w-full object-cover" />
            ) : (
              <div className="flex aspect-[16/9] items-center justify-center text-xs font-bold text-slate-400 p-6 text-center">Desktop Banner preview (16:9)</div>
            )}
          </div>
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-[#f7f9fb]">
            {form.mobileImageUrl ? (
              <img src={form.mobileImageUrl} alt="Mobile Banner preview" className="aspect-[9/16] h-40 mx-auto object-cover" />
            ) : (
              <div className="flex h-40 items-center justify-center text-xs font-bold text-slate-400 p-6 text-center">Mobile Banner preview (9:16)</div>
            )}
          </div>
        </div>

        <div className="mt-5 grid gap-4">
          <label className="grid min-w-0 gap-1.5 text-sm font-bold text-slate-700">
            Desktop Banner (1920×1080)
            <span className="text-xs font-normal text-slate-450">Recommended dimensions: 1920x1080 px for wide screens</span>
            <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(event) => uploadDesktopImage(event.target.files)} className="block w-full min-w-0 max-w-full truncate rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs text-slate-500 file:mr-3 file:max-w-full file:rounded-full file:border-0 file:bg-[#0d3e83] file:px-4 file:py-2 file:text-xs file:font-bold file:text-white" />
          </label>
          <TextInput label="Desktop Image URL" value={form.imageUrl || ""} onChange={(value) => setForm({ ...form, imageUrl: value })} />
          
          <label className="grid min-w-0 gap-1.5 text-sm font-bold text-slate-700">
            Mobile Banner (1080×1920)
            <span className="text-xs font-normal text-slate-450">Recommended dimensions: 1080x1920 px for mobile viewports</span>
            <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(event) => uploadMobileImage(event.target.files)} className="block w-full min-w-0 max-w-full truncate rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs text-slate-500 file:mr-3 file:max-w-full file:rounded-full file:border-0 file:bg-[#0d3e83] file:px-4 file:py-2 file:text-xs file:font-bold file:text-white" />
          </label>
          <TextInput label="Mobile Image URL" value={form.mobileImageUrl || ""} onChange={(value) => setForm({ ...form, mobileImageUrl: value })} />

          <TextInput label="Title" value={form.title || ""} onChange={(value) => setForm({ ...form, title: value })} />
          <label className="grid gap-2 text-sm font-bold text-slate-700">
            Subtitle
            <textarea className="min-h-24 rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]" value={form.subtitle || ""} onChange={(event) => setForm({ ...form, subtitle: event.target.value })} />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput label="Badge Text" value={form.badgeText || ""} onChange={(value) => setForm({ ...form, badgeText: value })} />
            <TextInput label="Display Order" value={form.displayOrder || "0"} onChange={(value) => setForm({ ...form, displayOrder: value })} />
            <TextInput label="CTA Text" value={form.ctaText || ""} onChange={(value) => setForm({ ...form, ctaText: value })} />
            <TextInput label="CTA Link" value={form.ctaLink || ""} onChange={(value) => setForm({ ...form, ctaLink: value })} />
          </div>
          <label className="grid gap-2 text-sm font-bold text-slate-700">
            Status
            <select className="rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]" value={form.isActive || "true"} onChange={(event) => setForm({ ...form, isActive: event.target.value })}>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </label>
          <button type="button" onClick={saveRow} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0d3e83] px-5 py-3 text-sm font-bold text-white">
            <Save className="h-4 w-4" /> {editingId ? "Update Banner" : "Create Banner"}
          </button>
          {message && <p className="rounded-xl bg-[#fffaf0] p-3 text-sm font-bold text-[#805f13]">{message}</p>}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-black text-slate-900">Homepage Banners ({sortedRows.length})</h2>
            <p className="mt-1 text-sm text-slate-500">Active banners appear in the homepage hero slider by display order.</p>
          </div>
        </div>
        <div className="mt-5 grid gap-4">
          {sortedRows.map((banner) => (
            <article key={banner.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-[#fbfcfe]">
              <div className="grid gap-4 md:grid-cols-[220px_1fr]">
                <img src={banner.imageUrl || "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=700&q=80"} alt={banner.title} className="h-full min-h-40 w-full object-cover" />
                <div className="p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-black uppercase tracking-[0.14em] text-[#c9a24a]">Order {banner.displayOrder}</p>
                      <h3 className="mt-1 text-lg font-black text-slate-900">{banner.title}</h3>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-black ${banner.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                      {banner.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">{banner.subtitle}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="rounded-full bg-[#fffaf0] px-3 py-1 text-xs font-bold text-[#805f13]">{banner.badgeText || "No badge"}</span>
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-[#0d3e83]">{banner.ctaText || "No CTA"}</span>
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-500">{banner.ctaLink || "-"}</span>
                  </div>
                  <div className="mt-5 flex gap-2">
                    <button type="button" onClick={() => editRow(banner)} className="rounded-full bg-[#0d3e83] px-4 py-2 text-sm font-bold text-white">Edit</button>
                    <button type="button" onClick={() => deleteRow(banner.id)} className="rounded-full bg-red-50 px-4 py-2 text-sm font-bold text-red-600">Delete</button>
                  </div>
                </div>
              </div>
            </article>
          ))}
          {!sortedRows.length && <p className="rounded-2xl bg-[#f7f9fb] p-8 text-center font-semibold text-slate-500">No banners yet. Create your first homepage banner.</p>}
        </div>
      </div>
    </div>
  );
}

function AdminHomeAboutEditor({
  rows,
  saveRow,
  setForm,
  form,
}: {
  rows: any[];
  saveRow: () => void;
  setForm: (val: any) => void;
  form: Record<string, string>;
}) {
  const aboutRow = rows.find((r) => r.sectionKey === "about") || {
    id: 4,
    sectionKey: "about",
    title: "Professional shoe care and footwear that lasts.",
    subtitle: "ABOUT PREPASOLE",
    content: "Prepasole provides professional shoe cleaning, polishing, restoration, and footwear care products. Our mission is to engineer high-grade shoe care solutions built for comfort, shine, and longevity while delivering expert care techniques across every material.",
    videoUrl: "https://youtu.be/ke4P3xLM16o?si=KY_Yub3bZaX6MwiZ",
    features: [
      "Proper Craftsmanship Techniques",
      "Certified High-Grade Materials",
      "Complete Care For Every Shoe Type",
      "100% Quality & Service Guarantee"
    ],
    isEnabled: true
  };

  useEffect(() => {
    if (aboutRow) {
      setForm({
        id: String(aboutRow.id || ""),
        sectionKey: "about",
        title: aboutRow.title || "Professional shoe care and footwear that lasts.",
        subtitle: (aboutRow.subtitle || "ABOUT PREPASOLE").replace(/& NKB ENTERPRISES/gi, "").replace(/✨/gi, "").trim(),
        content: aboutRow.content || "Prepasole provides professional shoe cleaning, polishing, restoration, and footwear care products. Our mission is to engineer high-grade shoe care solutions built for comfort, shine, and longevity while delivering expert care techniques across every material.",
        videoUrl: aboutRow.videoUrl || "https://youtu.be/ke4P3xLM16o?si=KY_Yub3bZaX6MwiZ",
        features: Array.isArray(aboutRow.features) ? aboutRow.features.map((f: string) => f.replace(/^([^\s\w\d]+)\s*/, "").trim()).join("\n") : (aboutRow.features || ""),
        isEnabled: String(aboutRow.isEnabled !== false),
      });
    }
  }, [rows]);

  const update = (key: string, value: string) => {
    setForm((prev: any) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xl shadow-blue-950/5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-6">
        <div>
          <span className="inline-flex rounded-full bg-[#fffaf0] border border-[#f5e6cc] px-3 py-1 text-xs font-black uppercase tracking-[0.16em] text-[#805f13]">
            CMS MANAGER
          </span>
          <h2 className="mt-2 font-['Cinzel'] text-2xl font-bold text-[#092b5c]">
            Homepage - About Section Settings
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Edit the brand motto, tagline, feature highlights with emojis, and embedded video URL shown on the homepage.
          </p>
        </div>

        <button
          type="button"
          onClick={saveRow}
          className="inline-flex items-center gap-2 rounded-full bg-[#0d3e83] hover:bg-[#092c5d] px-6 py-3 text-xs font-bold text-white shadow-md transition-all cursor-pointer"
        >
          <Save className="h-4 w-4" />
          <span>Save About Section</span>
        </button>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <label className="grid gap-2 text-xs font-bold uppercase tracking-wider text-slate-700 sm:col-span-2">
          <span>Subtitle / Eyebrow Badge</span>
          <input
            type="text"
            className="rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm font-medium outline-none focus:border-[#0d3e83] focus:bg-white"
            value={form.subtitle || ""}
            onChange={(e) => update("subtitle", e.target.value)}
            placeholder="e.g. ABOUT PREPASOLE & NKB ENTERPRISES"
          />
        </label>

        <label className="grid gap-2 text-xs font-bold uppercase tracking-wider text-slate-700 sm:col-span-2">
          <span>Main Section Heading</span>
          <input
            type="text"
            className="rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm font-medium outline-none focus:border-[#0d3e83] focus:bg-white"
            value={form.title || ""}
            onChange={(e) => update("title", e.target.value)}
            placeholder="e.g. Professional shoe care and footwear that lasts."
          />
        </label>

        <label className="grid gap-2 text-xs font-bold uppercase tracking-wider text-slate-700 sm:col-span-2">
          <span>Brand Motto / Description Paragraph</span>
          <textarea
            rows={4}
            className="rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm font-medium outline-none focus:border-[#0d3e83] focus:bg-white"
            value={form.content || ""}
            onChange={(e) => update("content", e.target.value)}
            placeholder="Explain brand motto and manufacturing care mission..."
          />
        </label>

        <label className="grid gap-2 text-xs font-bold uppercase tracking-wider text-slate-700 sm:col-span-2">
          <span>YouTube Video URL</span>
          <input
            type="text"
            className="rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm font-medium outline-none focus:border-[#0d3e83] focus:bg-white"
            value={form.videoUrl || ""}
            onChange={(e) => update("videoUrl", e.target.value)}
            placeholder="e.g. https://www.youtube.com/watch?v=qCFYvlHkDcE"
          />
          <span className="text-[11px] text-slate-400 font-normal">
            Supports any YouTube video URL, YouTube Shorts link, or embed link.
          </span>
        </label>

        <label className="grid gap-2 text-xs font-bold uppercase tracking-wider text-slate-700 sm:col-span-2">
          <span>Feature Cards (One per line, include emojis!)</span>
          <textarea
            rows={5}
            className="rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm font-medium outline-none focus:border-[#0d3e83] focus:bg-white font-mono text-xs"
            value={form.features || ""}
            onChange={(e) => update("features", e.target.value)}
            placeholder="👟 Proper Craftsmanship Techniques&#10;⚡ Certified High-Grade Materials&#10;🛡️ Complete Care For Every Shoe Type&#10;💎 100% Quality & Service Guarantee"
          />
        </label>

        <label className="grid gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
          <span>Section Status</span>
          <select
            className="rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm font-medium outline-none focus:border-[#0d3e83] focus:bg-white"
            value={form.isEnabled || "true"}
            onChange={(e) => update("isEnabled", e.target.value)}
          >
            <option value="true">Enabled (Visible on Homepage)</option>
            <option value="false">Disabled (Hidden)</option>
          </select>
        </label>
      </div>

      <div className="pt-4 border-t border-slate-100 flex justify-end">
        <button
          type="button"
          onClick={saveRow}
          className="inline-flex items-center gap-2 rounded-full bg-[#0d3e83] hover:bg-[#092c5d] px-8 py-3 text-sm font-bold text-white shadow-md transition-all cursor-pointer"
        >
          <Save className="h-4 w-4" />
          <span>Save About Section</span>
        </button>
      </div>
    </div>
  );
}

function AdminModuleView(props: {
  active: AdminModule;
  rows: any[];
  form: Record<string, string>;
  setForm: (value: Record<string, string>) => void;
  editingId: number | null;
  setEditingId: (value: number | null) => void;
  saveRow: () => void;
  editRow: (row: any) => void;
  deleteRow: (id: number) => void;
}) {
  const { active, rows, form, setForm, editingId, setEditingId, saveRow, editRow, deleteRow } = props;
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [localMessage, setLocalMessage] = useState("");
  const [productFormOpen, setProductFormOpen] = useState(false);

  if (active === "homepage-about") {
    return <AdminHomeAboutEditor rows={rows} saveRow={saveRow} setForm={setForm} form={form} />;
  }
  const exportLinks: Partial<Record<AdminModule, Array<{ label: string; href: string }>>> = {
    products: [
      { label: "Export Products CSV", href: "/api/admin/products/export.csv" },
      { label: "Download Import Template", href: "/api/admin/products/import-template.csv" },
    ],
    orders: [{ label: "Export Orders CSV", href: "/api/admin/orders/export.csv" }],
    customers: [{ label: "Export Customers CSV", href: "/api/admin/customers/export.csv" }],
    leads: [{ label: "Export Leads CSV", href: "/api/admin/leads/export.csv" }],
    "service-bookings": [{ label: "Export Service Bookings CSV", href: "/api/admin/service-bookings/export.csv" }],
    "product-enquiries": [{ label: "Export Product Enquiries CSV", href: "/api/admin/product-enquiries/export.csv" }],
    reviews: [{ label: "Export Reviews CSV", href: "/api/admin/reviews/export.csv" }],
  };
  const showProductForm = active !== "products" || productFormOpen || editingId !== null;

  function startNewProduct() {
    setEditingId(null);
    setForm(defaultForm("products"));
    setProductFormOpen(true);
    setLocalMessage("");
  }

  function editAdminRow(row: any) {
    if (active === "products") setProductFormOpen(true);
    editRow(row);
  }

  async function importProductsFromCsv() {
    const csv = window.prompt("Paste product CSV content from the import template. You can open the template in Excel, edit it, then paste the CSV here.");
    if (!csv) return;
    setLocalMessage("Importing products...");
    try {
      const result = await api<{ createdCount: number }>("/api/admin/products/import.csv", {
        method: "POST",
        body: JSON.stringify({ csv }),
      });
      setLocalMessage(`${result.createdCount} products imported. Refresh the module to see them.`);
    } catch (err: any) {
      setLocalMessage(err.message || "Product import failed");
    }
  }

  if (active === "chat") {
    return <AdminChatInbox initialThreads={rows as ChatThread[]} />;
  }

  if (active === "banners") {
    return (
      <AdminBannerCMS
        rows={rows as Banner[]}
        form={form}
        setForm={setForm}
        editingId={editingId}
        setEditingId={setEditingId}
        saveRow={saveRow}
        editRow={editRow}
        deleteRow={deleteRow}
      />
    );
  }

  if (active === "blog-topics") {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-black text-slate-900">SEO Blog Topic Suggestions ({rows.length})</h2>
        <div className="mt-5 max-h-[70vh] overflow-auto rounded-xl border border-slate-200">
          {rows.map((topic: BlogTopic) => (
            <div key={topic.id} className="border-b border-slate-100 p-4 last:border-b-0">
              <p className="font-bold text-slate-900">{topic.title}</p>
              <p className="mt-1 text-sm text-slate-500">{topic.category} | {topic.focusKeyword}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (active === "orders") {
    const orderRows = rows as Order[];
    const activeOrder = selectedOrder ? orderRows.find((row) => row.id === selectedOrder.id) || null : orderRows[0] || null;
    const selectOrderForUpdate = (order: Order) => {
      setSelectedOrder(order);
      editRow(order);
    };
    return (
      <div className="grid gap-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-black text-slate-900">Orders ({orderRows.length})</h2>
              <p className="mt-1 text-sm text-slate-500">Customer, product, payment, status, and invoice details.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {(exportLinks.orders || []).map((link) => (
                <a key={link.href} href={link.href} className="rounded-full bg-[#0d3e83] px-4 py-2 text-sm font-bold text-white">
                  {link.label}
                </a>
              ))}
            </div>
          </div>
          <div className="mt-5 overflow-auto rounded-xl border border-slate-200">
            <table className="min-w-[1100px] w-full text-left text-sm">
              <thead className="bg-[#f7f9fb] text-xs uppercase tracking-[0.12em] text-slate-500">
                <tr>
                  {["Order ID", "Customer", "Phone", "Email", "Products count", "Product names", "Total", "Payment", "Status", "Date", "Actions"].map((heading) => (
                    <th key={heading} className="px-4 py-3 font-black">{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {orderRows.map((order) => (
                  <tr key={order.id} className="border-t border-slate-100">
                    <td className="px-4 py-3 font-black text-[#0d3e83]">{order.orderNumber}</td>
                    <td className="px-4 py-3 font-bold text-slate-900">{order.customerName}</td>
                    <td className="px-4 py-3 text-slate-600">{order.phone}</td>
                    <td className="px-4 py-3 text-slate-600">{order.email}</td>
                    <td className="px-4 py-3 text-slate-600">{orderItemCount(order)}</td>
                    <td className="px-4 py-3 text-slate-600">{orderProductNames(order)}</td>
                    <td className="px-4 py-3 font-black text-slate-900">{money(order.totalAmount)}</td>
                    <td className="px-4 py-3 text-slate-600">{order.paymentStatus}</td>
                    <td className="px-4 py-3"><OrderStatusBadge status={order.orderStatus} /></td>
                    <td className="px-4 py-3 text-slate-500">{new Date(order.createdAt).toLocaleDateString("en-IN")}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => selectOrderForUpdate(order)} className="rounded-full bg-[#0d3e83] px-3 py-1.5 text-xs font-bold text-white">View</button>
                        <button onClick={() => selectOrderForUpdate(order)} className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700">Edit</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!orderRows.length && <p className="p-6 text-center font-semibold text-slate-500">No orders yet.</p>}
          </div>
        </div>

        {activeOrder && <OrderDetailPanel order={activeOrder} orders={orderRows} />}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-black text-slate-900">{editingId ? "Update order status" : "Order status editor"}</h2>
          <p className="mt-1 text-sm text-slate-500">Select any order row, change the status, and save the update directly.</p>
          <p className="mt-3 rounded-2xl bg-[#f7f9fb] p-3 text-sm font-semibold text-slate-600">
            Flow: Pending to Processing to Upcoming Delivery to Delivered. Use Cancelled when the order should not be delivered.
          </p>
          <div className="mt-5">
            <DynamicForm active={active} form={form} setForm={setForm} />
            <button onClick={saveRow} disabled={!editingId} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0d3e83] px-5 py-3 text-sm font-bold text-white disabled:bg-slate-300">
              <Save className="h-4 w-4" /> Save Order Update
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (active === "customers") {
    return <AdminCustomersView initialRows={rows as CustomerSummary[]} />;
  }

  if (active === "careerApplications") {
    return (
      <AdminCareerApplicationsView
        rows={rows as CareerApplication[]}
        form={form}
        setForm={setForm}
        editingId={editingId}
        setEditingId={setEditingId}
        saveRow={saveRow}
        editRow={editRow}
        deleteRow={deleteRow}
      />
    );
  }

  return (
    <div className={`grid gap-6 ${active === "products" && showProductForm ? "2xl:grid-cols-[minmax(720px,0.95fr)_minmax(420px,1.05fr)]" : "xl:grid-cols-[0.8fr_1.2fr]"}`}>
      <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        {active === "products" && !showProductForm ? (
          <div className="grid gap-5">
            <div>
              <h2 className="text-xl font-black text-slate-900">Product Manager</h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">Click Add New Product to open the full product form with pricing, stock, SEO, cover image, and gallery image uploads.</p>
            </div>
            <button onClick={startNewProduct} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0d3e83] px-5 py-3 text-sm font-bold text-white">
              <ShoppingCart className="h-4 w-4" /> Add New Product
            </button>
            <div className="grid gap-2 rounded-xl bg-[#f7f9fb] p-3">
              <p className="text-sm font-bold text-slate-700">Import / Export</p>
              <div className="flex flex-wrap gap-2">
                {(exportLinks.products || []).map((link) => (
                  <a key={link.href} href={link.href} className="rounded-full bg-white px-3 py-2 text-xs font-bold text-[#0d3e83] shadow-sm">
                    {link.label}
                  </a>
                ))}
                <button onClick={importProductsFromCsv} className="rounded-full bg-[#0d3e83] px-3 py-2 text-xs font-bold text-white">
                  Import Products CSV
                </button>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-5 flex items-center justify-between gap-3">
              <h2 className="text-xl font-black text-slate-900">{active === "products" ? editingId ? "Edit product" : "Add new product" : editingId ? "Edit item" : "Add item"}</h2>
              {(editingId || active === "products") && (
                <button onClick={() => { setEditingId(null); setForm(defaultForm(active)); if (active === "products") setProductFormOpen(false); }} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                  {active === "products" ? "Close" : "New"}
                </button>
              )}
            </div>
            {active === "products" && (
              <div className="mb-5 grid gap-2 rounded-xl bg-[#f7f9fb] p-3">
                <p className="text-sm font-bold text-slate-700">Import / Export</p>
                <div className="flex flex-wrap gap-2">
                  {(exportLinks.products || []).map((link) => (
                    <a key={link.href} href={link.href} className="rounded-full bg-white px-3 py-2 text-xs font-bold text-[#0d3e83] shadow-sm">
                      {link.label}
                    </a>
                  ))}
                  <button onClick={importProductsFromCsv} className="rounded-full bg-[#0d3e83] px-3 py-2 text-xs font-bold text-white">
                    Import Products CSV
                  </button>
                </div>
              </div>
            )}
            {active === "products" ? (
              <ProductFormPanel
                form={form}
                setForm={setForm}
                saveRow={saveRow}
                editingId={editingId}
                localMessage={localMessage}
                setLocalMessage={setLocalMessage}
              />
            ) : (
              <>
                <DynamicForm active={active} form={form} setForm={setForm} />
                <button onClick={saveRow} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0d3e83] px-5 py-3 text-sm font-bold text-white">
                  <Save className="h-4 w-4" /> Save
                </button>
                {localMessage && <p className="mt-4 rounded-xl bg-[#fffaf0] p-3 text-sm font-bold text-[#805f13]">{localMessage}</p>}
              </>
            )}
          </>
        )}
      </div>

      <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-black text-slate-900">Records ({rows.length})</h2>
          {exportLinks[active]?.length ? (
            <div className="flex flex-wrap gap-2">
              {exportLinks[active]?.map((link) => (
                <a key={link.href} href={link.href} className="rounded-full bg-[#0d3e83] px-3 py-2 text-xs font-bold text-white">
                  {link.label}
                </a>
              ))}
            </div>
          ) : null}
        </div>
        <div className="mt-5 max-h-[72vh] overflow-auto rounded-xl border border-slate-200">
          {rows.map((row) => (
            <div key={row.id} className="flex flex-col gap-3 border-b border-slate-100 p-4 last:border-b-0 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="font-bold text-slate-900">{row.orderNumber || row.leadNumber || row.jobTitle || row.title || row.name || row.question || row.customerName || row.companyName || row.code || row.labelText || row.sectionKey || `Item #${row.id}`}</p>
                <p className="mt-1 text-sm text-slate-500">{row.category || row.sku || row.phone || row.email || row.serviceUsed || row.type || row.status || row.orderStatus}</p>
                {row.resumeUrl && (
                  <a href={row.resumeUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex text-sm font-bold text-[#0d3e83] underline underline-offset-4">
                    Open resume
                  </a>
                )}
              </div>
              <div className="flex gap-2">
                <button onClick={() => editAdminRow(row)} className="rounded-full bg-slate-100 px-4 py-2 text-sm font-bold text-slate-700">{active === "products" ? "Edit Product" : "Edit"}</button>
                <button onClick={() => deleteRow(row.id)} className="rounded-full bg-red-50 px-4 py-2 text-sm font-bold text-red-600">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
          {!rows.length && <p className="p-6 text-sm font-semibold text-slate-500">No records yet.</p>}
        </div>
      </div>
    </div>
  );
}

const singleAdminImageFields = new Set(["coverImage", "featuredImage", "imageUrl", "image", "thumbnailUrl", "logoUrl", "openGraphImage"]);
const multiAdminImageFields = new Set(["imageUrls"]);
const adminFieldLabels: Record<string, string> = {
  defaultGstPercentage: "Default GST percentage",
  deliveryCharge: "Fallback delivery charge",
  deliveryChargeBelow500: "Delivery charge below slab amount",
  deliveryChargeAbove500: "Delivery charge after slab amount",
  freeDeliveryAbove: "Free delivery from amount",
  minimumOrderAmount: "Delivery slab amount",
  highlights: "Product Highlights (4 bullet points, one per line)",
  isPlaceholderImage: "Is AI Placeholder Image",
  mobileImageUrl: "Mobile Banner Image (1080×1920)",
};

function adminFieldLabel(field: string) {
  return adminFieldLabels[field] || field;
}

function AdminImageInput({
  field,
  value,
  multiple,
  onChange,
}: {
  field: string;
  value: string;
  multiple: boolean;
  onChange: (value: string) => void;
}) {
  const [message, setMessage] = useState("");
  const urls = multiple ? splitLines(value) : splitLines(value).slice(0, 1);

  async function uploadFiles(files: FileList | null) {
    const selectedFiles = Array.from(files || []);
    if (!selectedFiles.length) return;
    setMessage(`Uploading ${selectedFiles.length} image${selectedFiles.length > 1 ? "s" : ""}...`);
    try {
      const uploadedUrls: string[] = [];
      for (const file of selectedFiles) {
        uploadedUrls.push(await uploadAdminImage(file));
      }
      onChange(multiple ? [...urls, ...uploadedUrls].join("\n") : uploadedUrls[0]);
      setMessage(`${uploadedUrls.length} image${uploadedUrls.length > 1 ? "s" : ""} uploaded.`);
    } catch (err: any) {
      setMessage(err.message || "Image upload failed");
    }
  }

  function removeUrl(url: string) {
    onChange(urls.filter((item) => item !== url).join("\n"));
  }

  return (
    <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-[#fbfcfe] p-4">
      <div className="grid min-w-0 gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-black uppercase tracking-[0.14em] text-[#0d3e83]">{multiple ? "URL + local images" : "URL + local image"}</span>
          <span className="rounded-full bg-white px-3 py-1 text-[11px] font-black text-slate-500">{field}</span>
        </div>
        {multiple ? (
          <textarea
            className="min-h-24 min-w-0 rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]"
            value={value || ""}
            onChange={(event) => onChange(event.target.value)}
            placeholder="Paste one image URL per line, or upload local images below."
          />
        ) : (
          <input
            className="min-w-0 rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]"
            value={value || ""}
            onChange={(event) => onChange(event.target.value)}
            placeholder="Paste image URL, or upload a local image below."
          />
        )}
        <input
          type="file"
          multiple={multiple}
          accept="image/png,image/jpeg,image/webp,image/gif"
          onChange={(event) => uploadFiles(event.target.files)}
          className="block w-full min-w-0 max-w-full truncate rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs text-slate-500 file:mr-3 file:max-w-full file:rounded-full file:border-0 file:bg-[#0d3e83] file:px-4 file:py-2 file:text-xs file:font-bold file:text-white"
        />
        {urls.length ? (
          <div className="grid min-w-0 gap-3 sm:grid-cols-2">
            {urls.map((url) => (
              <div key={url} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <img src={url} alt={`${field} preview`} className="h-36 w-full object-cover" />
                <div className="flex items-center justify-between gap-2 p-2">
                  <p className="truncate text-xs font-semibold text-slate-500">{url}</p>
                  <button type="button" onClick={() => removeUrl(url)} className="rounded-full bg-red-50 px-3 py-1 text-xs font-black text-red-600">
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex h-28 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white text-xs font-bold text-slate-400">No image selected</div>
        )}
        {message && <p className="rounded-xl bg-[#fffaf0] p-3 text-xs font-bold text-[#805f13]">{message}</p>}
      </div>
    </div>
  );
}

// --- PRODUCT FORM REDESIGN COMPONENTS ---

function isFootwearCategory(categoryName: string): boolean {
  if (!categoryName) return false;
  const name = categoryName.toLowerCase();
  const nonFootwearKeywords = ["kit", "spray", "polish", "shine", "waterproof", "cream", "brush", "eraser", "shield", "cleaner"];
  const matchesNonFootwear = nonFootwearKeywords.some(keyword => name.includes(keyword));
  if (matchesNonFootwear) return false;
  
  const footwearKeywords = ["shoe", "sneaker", "sandal", "slipper", "boot", "footwear", "heel", "loafers", "clogs"];
  const matchesFootwear = footwearKeywords.some(keyword => name.includes(keyword));
  
  const footwearCategoriesList = [
    "casual shoes", "leather shoes", "sports shoes", "sneakers", "formal shoes", 
    "sandals & slippers", "kids' shoes", "bulk / corporate orders"
  ];
  return footwearCategoriesList.includes(name) || (matchesFootwear && !matchesNonFootwear);
}

function generateSKU(name: string, category: string, unit: string) {
  if (!name) return "";
  const catAbbr = (category || "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4) || "SHOE";
  const nameSlug = (name || "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "-")
    .split("-")
    .filter(Boolean)
    .slice(0, 2)
    .join("-");
  const sizeUnit = (unit || "1-PAIR")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
  return `${catAbbr}-${nameSlug}-${sizeUnit}`;
}

const AVAILABLE_COLORS = [
  { name: "Black", hex: "#000000" },
  { name: "White", hex: "#FFFFFF" },
  { name: "Brown", hex: "#8B4513" },
  { name: "Tan", hex: "#D2B48C" },
  { name: "Navy", hex: "#000080" },
  { name: "Grey", hex: "#808080" },
  { name: "Cherry", hex: "#800020" },
  { name: "Neutral", hex: "#F5F5DC" },
];

const hsnCodes = [
  { code: "6403", label: "Leather Footwear (Rubber/Leather soles & leather uppers)" },
  { code: "6404", label: "Textile Footwear (Rubber/Leather soles & textile uppers)" },
  { code: "6402", label: "Other Footwear (Rubber/Plastic uppers & soles)" },
  { code: "6401", label: "Waterproof Footwear" },
  { code: "6405", label: "Other Footwear (Miscellaneous)" },
  { code: "6406", label: "Footwear Parts (Uppers, Soles, Inner soles)" },
  { code: "3405", label: "Shoe Polishes, Creams, and Restorers" },
  { code: "3809", label: "Waterproofing and Finishing Agents" },
];

function CategorySelect({
  value,
  onChange,
  categories,
  onCategoryCreated,
}: {
  value: string;
  onChange: (val: string) => void;
  categories: any[];
  onCategoryCreated: (newCat: any) => void;
}) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filtered = categories.filter((cat) =>
    cat.name.toLowerCase().includes(query.toLowerCase())
  );

  const exactMatch = categories.find(
    (cat) => cat.name.toLowerCase() === query.trim().toLowerCase()
  );

  const handleCreateNew = async () => {
    const trimmed = query.trim();
    if (!trimmed) return;
    try {
      const newCat = await api<any>("/api/admin/categories", {
        method: "POST",
        body: JSON.stringify({
          name: trimmed,
          type: "product",
          description: `${trimmed} category created inline.`,
          isActive: true,
        }),
      });
      onCategoryCreated(newCat);
      onChange(newCat.name);
      setQuery("");
      setIsOpen(false);
    } catch (err: any) {
      alert(err.message || "Failed to create category");
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="flex gap-2">
        <input
          type="text"
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]"
          placeholder="Search or select category..."
          value={isOpen ? query : value}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => {
            setQuery("");
            setIsOpen(true);
          }}
        />
        {isOpen && (
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 hover:bg-slate-100"
          >
            <X className="h-4 w-4 text-slate-500" />
          </button>
        )}
      </div>
      {isOpen && (
        <div className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
          {filtered.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-100 focus:bg-slate-100"
              onClick={() => {
                onChange(cat.name);
                setIsOpen(false);
              }}
            >
              {cat.name}
            </button>
          ))}
          {query.trim() && !exactMatch && (
            <button
              type="button"
              className="w-full rounded-lg px-3 py-2 text-left text-sm text-[#0d3e83] font-bold hover:bg-[#f0f5fa] focus:bg-[#f0f5fa]"
              onClick={handleCreateNew}
            >
              + Create new category: "{query.trim()}"
            </button>
          )}
          {filtered.length === 0 && !query.trim() && (
            <p className="p-3 text-center text-xs text-slate-400">No categories found</p>
          )}
        </div>
      )}
    </div>
  );
}

function HsnCodeSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (val: string) => void;
}) {
  const [isCustom, setIsCustom] = useState(() => {
    if (!value) return false;
    return !hsnCodes.some((h) => h.code === value);
  });

  return (
    <div className="grid gap-2 min-w-0">
      <select
        className="w-full max-w-full truncate rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]"
        value={isCustom ? "custom" : value}
        onChange={(e) => {
          const val = e.target.value;
          if (val === "custom") {
            setIsCustom(true);
            onChange("");
          } else {
            setIsCustom(false);
            onChange(val);
          }
        }}
      >
        <option value="">Select HSN Code...</option>
        {hsnCodes.map((h) => (
          <option key={h.code} value={h.code}>
            {h.code} - {h.label}
          </option>
        ))}
        <option value="custom">Other / Enter Custom HSN Code</option>
      </select>
      {isCustom && (
        <input
          type="text"
          className="w-full max-w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]"
          placeholder="Enter Custom 4 to 8-digit HSN Code..."
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/[^0-9]/g, ""))}
        />
      )}
    </div>
  );
}

function TagInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (val: string) => void;
  placeholder: string;
}) {
  const [input, setInput] = useState("");
  
  const tags: string[] = useMemo(() => {
    if (!value) return [];
    try {
      if (value.startsWith("[")) {
        return JSON.parse(value);
      }
    } catch (e) {}
    return value.split("\n").filter(Boolean);
  }, [value]);

  const handleAdd = () => {
    const trimmed = input.trim();
    if (trimmed && !tags.includes(trimmed)) {
      const nextTags = [...tags, trimmed];
      onChange(JSON.stringify(nextTags));
      setInput("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAdd();
    }
  };

  const handleRemove = (tag: string) => {
    const nextTags = tags.filter((t) => t !== tag);
    onChange(JSON.stringify(nextTags));
  };

  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-2">
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-800"
          >
            {tag}
            <button
              type="button"
              onClick={() => handleRemove(tag)}
              className="text-slate-400 hover:text-slate-600"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        <input
          type="text"
          className="flex-1 min-w-32 bg-transparent px-2 py-1 text-sm outline-none"
          placeholder={placeholder}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleAdd}
        />
      </div>
      <p className="text-xs text-slate-400 font-medium">Type and press Enter to add a tag.</p>
    </div>
  );
}

function SerpPreview({
  title,
  description,
  slug,
}: {
  title: string;
  description: string;
  slug: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-[#f8fafc] p-4 shadow-sm">
      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Google Search Result Preview</p>
      <div className="mt-3">
        <p className="text-xs text-[#202124] truncate">https://prepasole.com/products/{slug || "product-slug"}</p>
        <h3 className="mt-1 text-lg font-medium text-[#1a0dab] hover:underline cursor-pointer leading-tight truncate">
          {title || "Please enter SEO Title"}
        </h3>
        <p className="mt-1 text-sm text-[#4d5156] leading-relaxed line-clamp-2">
          {description || "Please enter SEO Description to see how it will appear in search results."}
        </p>
      </div>
    </div>
  );
}

function CharCount({
  value,
  min,
  max,
}: {
  value: string;
  min: number;
  max: number;
}) {
  const count = (value || "").length;
  const isGood = count >= min && count <= max;
  const isOver = count > max;
  
  let color = "text-slate-400";
  if (isGood) color = "text-green-600";
  else if (isOver) color = "text-red-600";

  return (
    <span className={`text-[11px] font-semibold ${color}`}>
      {count} characters {isGood ? "(Optimal Length)" : isOver ? "(Too Long)" : `(Recommended: ${min}-${max})`}
    </span>
  );
}

function ToggleSwitch({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (val: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-slate-100 p-4 hover:bg-slate-50 transition-colors">
      <div className="grid gap-1">
        <span className="text-sm font-bold text-slate-900">{label}</span>
        {description && <span className="text-xs font-semibold text-slate-500">{description}</span>}
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
          checked ? "bg-[#0d3e83]" : "bg-slate-200"
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}

function ProductFormPanel({
  form,
  setForm,
  saveRow,
  editingId,
  localMessage,
  setLocalMessage,
}: {
  form: Record<string, string>;
  setForm: (value: Record<string, string>) => void;
  saveRow: () => void;
  editingId: number | null;
  localMessage: string;
  setLocalMessage: (val: string) => void;
}) {
  const [activeTab, setActiveTab] = useState("basic");
  const update = (key: string, value: string) => setForm({ ...form, [key]: value });

  // Get categories from API
  const [categories, setCategories] = useState<any[]>([]);
  useEffect(() => {
    api<any[]>("/api/admin/categories")
      .then((data) => setCategories(data.filter((c) => c.type === "product")))
      .catch((err) => console.error(err));
  }, []);

  const handleCategoryCreated = (newCat: any) => {
    setCategories((current) => [...current, newCat]);
  };

  // Snapshot for dirty state tracking
  const [initialSnapshot, setInitialSnapshot] = useState("");
  useEffect(() => {
    if (editingId) {
      setInitialSnapshot(JSON.stringify(form));
    } else {
      setInitialSnapshot(JSON.stringify(defaultForm("products")));
    }
  }, [editingId, form.id]);

  const isDirty = initialSnapshot && JSON.stringify(form) !== initialSnapshot;

  const handleCategoryChange = (val: string) => {
    const nextIsFootwear = isFootwearCategory(val);
    setForm({
      ...form,
      category: val,
      hasVariants: nextIsFootwear ? "true" : "false",
      hsnCode: nextIsFootwear ? "6403" : "3405",
    });
  };

  // SKU auto generation trigger
  const handleRegenSku = () => {
    const nextSku = generateSKU(form.name, form.category, form.unit);
    update("sku", nextSku);
  };

  // SEO auto generation trigger
  const handleRegenSeo = () => {
    const title = form.name ? `${form.name} | Prepasole Shoe Care` : "";
    const desc = form.shortDescription ? `${form.shortDescription} Buy premium shoe care from Prepasole.` : "";
    const keywords = form.name && form.category ? `${form.name.toLowerCase()}, ${form.category.toLowerCase()}, prepasole, shoe care` : "";
    setForm({
      ...form,
      seoTitle: title,
      seoDescription: desc,
      seoKeywords: keywords,
    });
  };

  // Media Tab URL parsing
  const galleryUrls = useMemo(() => splitLines(form.imageUrls), [form.imageUrls]);

  // Cover & Gallery upload validation & trigger
  const [uploadError, setUploadError] = useState("");
  
  const uploadCover = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setUploadError("");
    
    // validation
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Cover Image Error: File size exceeds 5MB limit.");
      return;
    }
    if (!["image/png", "image/jpeg", "image/webp", "image/gif"].includes(file.type)) {
      setUploadError("Cover Image Error: Invalid format. Only PNG, JPG, WEBP, and GIF are allowed.");
      return;
    }

    setLocalMessage("Uploading cover image...");
    try {
      const url = await uploadAdminImage(file);
      setForm({ ...form, coverImage: url });
      setLocalMessage("Cover image uploaded.");
    } catch (err: any) {
      setLocalMessage(err.message || "Cover image upload failed");
    }
  };

  const uploadGallery = async (files: FileList | null) => {
    const selectedFiles = Array.from(files || []);
    if (!selectedFiles.length) return;
    setUploadError("");

    // validation
    for (const file of selectedFiles) {
      if (file.size > 5 * 1024 * 1024) {
        setUploadError(`Gallery Error: File "${file.name}" exceeds 5MB limit.`);
        return;
      }
      if (!["image/png", "image/jpeg", "image/webp", "image/gif"].includes(file.type)) {
        setUploadError(`Gallery Error: File "${file.name}" has an invalid format.`);
        return;
      }
    }

    setLocalMessage(`Uploading ${selectedFiles.length} gallery image${selectedFiles.length > 1 ? "s" : ""}...`);
    try {
      const uploadedUrls = [];
      for (const file of selectedFiles) {
        uploadedUrls.push(await uploadAdminImage(file));
      }
      const nextUrls = [...galleryUrls, ...uploadedUrls].filter(Boolean);
      setForm({ ...form, imageUrls: nextUrls.join("\n") });
      setLocalMessage(`${uploadedUrls.length} gallery image${uploadedUrls.length > 1 ? "s" : ""} uploaded.`);
    } catch (err: any) {
      setLocalMessage(err.message || "Gallery upload failed");
    }
  };

  const removeGalleryUrl = (url: string) => {
    setForm({ ...form, imageUrls: galleryUrls.filter((item) => item !== url).join("\n") });
  };

  const setAsCover = (url: string) => {
    const nextGallery = galleryUrls.filter((item) => item !== url);
    if (form.coverImage) {
      nextGallery.push(form.coverImage);
    }
    setForm({
      ...form,
      coverImage: url,
      imageUrls: nextGallery.filter(Boolean).join("\n"),
    });
  };

  // Drag and Drop Gallery reorder
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);

  const handleDragStart = (idx: number) => {
    setDraggedIdx(idx);
  };

  const handleDragOver = (e: React.DragEvent, idx: number) => {
    e.preventDefault();
  };

  const handleDrop = (idx: number) => {
    if (draggedIdx === null || draggedIdx === idx) return;
    const nextUrls = [...galleryUrls];
    const draggedItem = nextUrls[draggedIdx];
    nextUrls.splice(draggedIdx, 1);
    nextUrls.splice(idx, 0, draggedItem);
    setForm({ ...form, imageUrls: nextUrls.join("\n") });
    setDraggedIdx(null);
  };

  // Variants Parsing
  const isFootwear = isFootwearCategory(form.category);
  const hasVariants = form.hasVariants === "true";
  
  const variantAttributes = useMemo(() => {
    try {
      return form.variantAttributes ? JSON.parse(form.variantAttributes) : { sizes: [], colors: [] };
    } catch (e) {
      return { sizes: [], colors: [] };
    }
  }, [form.variantAttributes]);

  const selectedSizes: (string | number)[] = variantAttributes.sizes || [];
  const selectedColors: string[] = variantAttributes.colors || [];

  const variantsList = useMemo(() => {
    try {
      return form.variants ? JSON.parse(form.variants) : [];
    } catch (e) {
      return [];
    }
  }, [form.variants]);

  // Roller up stock count
  const totalStock = useMemo(() => {
    if (!hasVariants) return Number(form.stock || 0);
    return variantsList.reduce((sum: number, v: any) => sum + (v.isActive ? Number(v.stock || 0) : 0), 0);
  }, [hasVariants, form.stock, variantsList]);

  // Sync stock automatically
  useEffect(() => {
    if (hasVariants) {
      update("stock", String(totalStock));
    }
  }, [totalStock, hasVariants]);

  // Combination grid generator
  const generateVariantCombinations = (sizes: any[], colors: any[]) => {
    const sizeList = sizes.length > 0 ? sizes : ["Default"];
    const colorList = colors.length > 0 ? colors : ["Default"];
    const nextVariants: any[] = [];
    let idxCounter = 0;

    for (const size of sizeList) {
      for (const color of colorList) {
        // Find existing
        const existing = variantsList.find(
          (v: any) => String(v.size) === String(size === "Default" ? "" : size) && String(v.color) === String(color === "Default" ? "" : color)
        );

        const sizeVal = size === "Default" ? "" : size;
        const colorVal = color === "Default" ? "" : color;
        
        const sizeStr = sizeVal ? `-${sizeVal}` : "";
        const colorStr = colorVal ? `-${colorVal.toUpperCase().slice(0, 3)}` : "";
        const autoSku = `${form.sku || "SKU"}${sizeStr}${colorStr}`;

        const sizeLabel = sizeVal && colorVal 
          ? `${sizeVal} / ${colorVal}` 
          : sizeVal 
            ? `Size ${sizeVal}` 
            : colorVal 
              ? colorVal 
              : "Default";

        nextVariants.push({
          id: existing?.id || (editingId || 0) * 100 + idxCounter + 1000,
          productId: Number(editingId || 0),
          sku: existing?.sku || autoSku,
          size: sizeVal,
          color: colorVal,
          sizeLabel: existing?.sizeLabel || sizeLabel,
          stock: existing?.stock !== undefined ? Number(existing.stock) : 50,
          stockQuantity: existing?.stockQuantity !== undefined ? Number(existing.stockQuantity) : 50,
          priceOverride: existing?.priceOverride !== undefined ? existing.priceOverride : null,
          isActive: existing?.isActive !== undefined ? !!existing.isActive : true,
          isEnabled: existing?.isEnabled !== undefined ? !!existing.isEnabled : true,
        });
        idxCounter++;
      }
    }
    update("variants", JSON.stringify(nextVariants));
  };

  const handleToggleSize = (size: string | number) => {
    const nextSizes = selectedSizes.includes(size)
      ? selectedSizes.filter((s) => s !== size)
      : [...selectedSizes, size];
    const nextAttributes = { ...variantAttributes, sizes: nextSizes };
    update("variantAttributes", JSON.stringify(nextAttributes));
    generateVariantCombinations(nextSizes, selectedColors);
  };

  const handleToggleColor = (color: string) => {
    const nextColors = selectedColors.includes(color)
      ? selectedColors.filter((c) => c !== color)
      : [...selectedColors, color];
    const nextAttributes = { ...variantAttributes, colors: nextColors };
    update("variantAttributes", JSON.stringify(nextAttributes));
    generateVariantCombinations(selectedSizes, nextColors);
  };

  const handleUpdateVariant = (idx: number, key: string, val: any) => {
    const nextVariants = [...variantsList];
    nextVariants[idx] = {
      ...nextVariants[idx],
      [key]: val,
      ...(key === "stock" ? { stockQuantity: Number(val) } : {}),
      ...(key === "isActive" ? { isEnabled: !!val } : {}),
    };
    update("variants", JSON.stringify(nextVariants));
  };

  const [bulkStock, setBulkStock] = useState("");
  const handleApplyBulkStock = () => {
    const parsed = parseInt(bulkStock);
    if (isNaN(parsed)) return;
    const nextVariants = variantsList.map((v: any) => ({
      ...v,
      stock: parsed,
      stockQuantity: parsed,
    }));
    update("variants", JSON.stringify(nextVariants));
    setBulkStock("");
  };

  // Pricing calculations
  const mainPriceNum = Number(form.mainPrice || 0);
  const discountPriceNum = Number(form.discountPrice || 0);
  const gstPercentNum = Number(form.gstPercentage || 0);
  const deliveryChargeNum = Number(form.deliveryCharge || 0);

  const priceSavings = mainPriceNum - discountPriceNum;
  const savingsPct = mainPriceNum > 0 ? Math.round((priceSavings / mainPriceNum) * 100) : 0;
  
  const gstAmount = Math.round(discountPriceNum * (gstPercentNum / 100));
  const finalPrice = discountPriceNum + gstAmount + deliveryChargeNum;

  // Tabs layout configuration
  const tabs = [
    { id: "basic", label: "Basic Info", icon: InfoIcon },
    { id: "media", label: "Media", icon: ImageIcon },
    { id: "variants", label: "Variants & Inventory", icon: Layers },
    { id: "pricing", label: "Pricing & Shipping", icon: Percent },
    { id: "descriptions", label: "Descriptions", icon: FileText },
    { id: "seo", label: "SEO", icon: Globe },
    { id: "visibility", label: "Visibility & Flags", icon: SettingsIcon },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Tab Navigation Rail */}
      <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <div className="flex flex-row gap-1 overflow-x-auto border-b border-slate-200 pb-2 lg:flex-col lg:border-b-0 lg:border-r lg:border-slate-100 lg:pb-0 lg:pr-4">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isSel = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition-all shrink-0 lg:shrink ${
                  isSel
                    ? "bg-[#0d3e83]/10 text-[#0d3e83]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-800"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Area */}
        <div className="min-w-0 space-y-5">
          {/* TAB 1: BASIC INFO */}
          {activeTab === "basic" && (
            <div className="grid gap-4">
              <label className="grid gap-1.5 text-sm font-bold text-slate-700">
                Product Name
                <input
                  type="text"
                  className="w-full max-w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]"
                  placeholder="e.g. Premium Shoe Cleaner Spray 250ml"
                  value={form.name || ""}
                  onChange={(e) => update("name", e.target.value)}
                />
              </label>
              <label className="grid gap-1.5 text-sm font-bold text-slate-700">
                Category
                <CategorySelect
                  value={form.category || ""}
                  onChange={handleCategoryChange}
                  categories={categories}
                  onCategoryCreated={handleCategoryCreated}
                />
              </label>
              <div className="grid gap-4 sm:grid-cols-2 min-w-0">
                <label className="grid gap-1.5 text-sm font-bold text-slate-700 min-w-0">
                  <div className="flex items-center justify-between">
                    <span>SKU Code</span>
                    <button
                      type="button"
                      onClick={handleRegenSku}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#0d3e83] hover:underline"
                    >
                      <RefreshCw className="h-3 w-3" /> Auto-suggest
                    </button>
                  </div>
                  <input
                    type="text"
                    className="w-full max-w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]"
                    placeholder="e.g. SHOE-CLEAN-250ML"
                    value={form.sku || ""}
                    onChange={(e) => update("sku", e.target.value)}
                  />
                  <span className="text-[11px] text-slate-400 font-semibold">Auto-generated from product name and category — edit if needed.</span>
                </label>
                <label className="grid gap-1.5 text-sm font-bold text-slate-700 min-w-0">
                  HSN Code
                  <HsnCodeSelect
                    value={form.hsnCode || ""}
                    onChange={(val) => update("hsnCode", val)}
                  />
                </label>
              </div>
              <label className="grid gap-1.5 text-sm font-bold text-slate-700">
                Short Description
                <textarea
                  className="w-full max-w-full min-h-20 rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]"
                  placeholder="e.g. Everyday deep cleaning spray for premium sneakers and leather footwear."
                  value={form.shortDescription || ""}
                  onChange={(e) => update("shortDescription", e.target.value)}
                />
              </label>
            </div>
          )}

          {/* TAB 2: MEDIA */}
          {activeTab === "media" && (
            <div className="grid gap-5">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-100 bg-[#f8fafc] p-4">
                  <p className="text-sm font-bold text-slate-700">Cover Image</p>
                  <p className="mt-0.5 text-xs text-slate-400 font-semibold mb-3">Square 1:1 ratio, min 1000x1000px, light neutral background.</p>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => uploadCover(e.target.files)}
                    className="block w-full text-xs text-slate-500 file:mr-3 file:rounded-full file:border-0 file:bg-[#0d3e83] file:px-4 file:py-2 file:text-xs file:font-bold file:text-white"
                  />
                  <div className="mt-4 flex justify-center">
                    {form.coverImage ? (
                      <div className="relative group h-40 w-40 rounded-xl overflow-hidden border border-slate-200 shadow-sm">
                        <img src={form.coverImage} alt="Cover" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => update("coverImage", "")}
                          className="absolute right-1.5 top-1.5 rounded-full bg-red-600/90 p-1.5 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="h-4 w-4" />
                        </button>
                        <span className="absolute bottom-1.5 left-1.5 rounded bg-[#0d3e83] px-2 py-0.5 text-[10px] font-black text-white uppercase tracking-wider shadow">
                          Cover
                        </span>
                      </div>
                    ) : (
                      <div className="flex h-40 w-40 items-center justify-center rounded-xl border-2 border-dashed border-slate-200 text-xs font-bold text-slate-400">
                        No Cover Image
                      </div>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-100 bg-[#f8fafc] p-4">
                  <p className="text-sm font-bold text-slate-700">Gallery Images</p>
                  <p className="mt-0.5 text-xs text-slate-400 font-semibold mb-3">Drag images to reorder them. The first is hover secondary preview.</p>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => uploadGallery(e.target.files)}
                    className="block w-full text-xs text-slate-500 file:mr-3 file:rounded-full file:border-0 file:bg-[#0d3e83] file:px-4 file:py-2 file:text-xs file:font-bold file:text-white"
                  />
                </div>
              </div>

              {uploadError && (
                <p className="text-xs font-bold text-red-600 bg-red-50 p-2.5 rounded-xl border border-red-100">{uploadError}</p>
              )}

              <div>
                <p className="mb-2 text-xs font-black uppercase tracking-[0.14em] text-slate-400">Gallery Preview (Drag to reorder)</p>
                <div className="grid min-w-0 gap-3 sm:grid-cols-2 2xl:grid-cols-3">
                  {galleryUrls.map((url, idx) => (
                    <div
                      key={url}
                      draggable
                      onDragStart={() => handleDragStart(idx)}
                      onDragOver={(e) => handleDragOver(e, idx)}
                      onDrop={() => handleDrop(idx)}
                      className={`relative overflow-hidden rounded-2xl border bg-white cursor-grab active:cursor-grabbing transition-all ${
                        draggedIdx === idx ? "border-[#0d3e83] opacity-40 scale-95" : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <img src={url} alt="Product gallery preview" className="h-28 w-full object-cover pointer-events-none" />
                      <div className="absolute right-2 top-2 flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setAsCover(url)}
                          className="rounded-full bg-white/95 px-2 py-1 text-[10px] font-black text-[#0d3e83] shadow hover:bg-white transition-colors"
                        >
                          Cover
                        </button>
                        <button
                          type="button"
                          onClick={() => removeGalleryUrl(url)}
                          className="rounded-full bg-white/95 px-2 py-1 text-[10px] font-black text-red-600 shadow hover:bg-white transition-colors"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="absolute bottom-2 left-2 rounded bg-black/60 px-1.5 py-0.5 text-[9px] font-bold text-white uppercase tracking-wider pointer-events-none">
                        ☰ Drag
                      </div>
                    </div>
                  ))}
                  {!galleryUrls.length && (
                    <div className="flex h-28 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white text-xs font-bold text-slate-400 sm:col-span-2 2xl:col-span-3">
                      No gallery images uploaded.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: VARIANTS & INVENTORY */}
          {activeTab === "variants" && (
            <div className="grid gap-5">
              <ToggleSwitch
                checked={hasVariants}
                onChange={(val) => update("hasVariants", String(val))}
                label="Enable Sizes & Colors Variants"
                description="Enable this to add sizes/colors variant combinations instead of a single flat product stock."
              />

              {hasVariants ? (
                <>
                  {/* SIZES */}
                  <div className="rounded-xl border border-slate-100 bg-white p-4">
                    <p className="text-sm font-bold text-slate-700 mb-2">Sizes Available</p>
                    <div className="flex flex-wrap gap-2">
                      {[5, 6, 7, 8, 9, 10, 11, 12].map((size) => {
                        const isSel = selectedSizes.includes(size) || selectedSizes.includes(String(size));
                        return (
                          <button
                            key={size}
                            type="button"
                            onClick={() => handleToggleSize(size)}
                            className={`h-10 w-10 rounded-xl border text-sm font-bold transition-colors ${
                              isSel
                                ? "border-[#0d3e83] bg-[#0d3e83] text-white shadow-sm"
                                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                            }`}
                          >
                            {size}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* COLORS */}
                  <div className="rounded-xl border border-slate-100 bg-white p-4">
                    <p className="text-sm font-bold text-slate-700 mb-2">Colors Available</p>
                    <div className="flex flex-wrap gap-2">
                      {AVAILABLE_COLORS.map((col) => {
                        const isSel = selectedColors.includes(col.name);
                        return (
                          <button
                            key={col.name}
                            type="button"
                            onClick={() => handleToggleColor(col.name)}
                            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition-all hover:scale-105 ${
                              isSel
                                ? "border-[#0d3e83] bg-[#0d3e83]/5 text-[#0d3e83] ring-1 ring-[#0d3e83]"
                                : "border-slate-200 bg-white text-slate-600"
                            }`}
                          >
                            <span
                              className="h-3.5 w-3.5 rounded-full border border-slate-300 shadow-inner"
                              style={{ backgroundColor: col.hex }}
                            />
                            {col.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* BULK SET & STOCK ROLLUP */}
                  <div className="flex flex-col gap-4 rounded-xl border border-slate-100 bg-[#f8fafc] p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="grid gap-1">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Rollup Stock</span>
                      <span className="text-2xl font-black text-slate-900">{totalStock} Units</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        className="w-32 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold outline-none focus:border-[#0d3e83]"
                        placeholder="Bulk Stock"
                        value={bulkStock}
                        onChange={(e) => setBulkStock(e.target.value)}
                      />
                      <button
                        type="button"
                        onClick={handleApplyBulkStock}
                        className="rounded-xl bg-[#0d3e83] px-4 py-2 text-xs font-bold text-white hover:bg-[#092c5d] transition-colors"
                      >
                        Apply to All
                      </button>
                    </div>
                  </div>

                  {/* TABLE */}
                  <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                    <table className="min-w-full divide-y divide-slate-200 text-sm">
                      <thead className="bg-slate-50">
                        <tr>
                          <th className="px-4 py-3 text-left font-bold text-slate-600">Variant</th>
                          <th className="px-4 py-3 text-left font-bold text-slate-600">SKU Code</th>
                          <th className="px-4 py-3 text-left font-bold text-slate-600">Stock</th>
                          <th className="px-4 py-3 text-left font-bold text-slate-600">Price Override</th>
                          <th className="px-4 py-3 text-center font-bold text-slate-600">Active</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {variantsList.map((variant: any, idx: number) => (
                          <tr key={variant.id || `${variant.size}-${variant.color}`}>
                            <td className="px-4 py-3 font-bold text-slate-900">
                              {variant.sizeLabel}
                            </td>
                            <td className="px-4 py-3">
                              <input
                                type="text"
                                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium outline-none focus:border-[#0d3e83]"
                                value={variant.sku || ""}
                                onChange={(e) => handleUpdateVariant(idx, "sku", e.target.value)}
                              />
                            </td>
                            <td className="px-4 py-3">
                              <input
                                type="number"
                                className="w-20 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium outline-none focus:border-[#0d3e83]"
                                value={variant.stock !== undefined ? variant.stock : 0}
                                onChange={(e) => handleUpdateVariant(idx, "stock", parseInt(e.target.value) || 0)}
                              />
                            </td>
                            <td className="px-4 py-3">
                              <input
                                type="number"
                                className="w-24 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium outline-none focus:border-[#0d3e83]"
                                placeholder="None"
                                value={variant.priceOverride || ""}
                                onChange={(e) => handleUpdateVariant(idx, "priceOverride", e.target.value ? Number(e.target.value) : null)}
                              />
                            </td>
                            <td className="px-4 py-3 text-center">
                              <input
                                type="checkbox"
                                className="h-4.5 w-4.5 rounded border-slate-300 text-[#0d3e83] focus:ring-[#0d3e83]/30"
                                checked={variant.isActive !== undefined ? !!variant.isActive : true}
                                onChange={(e) => handleUpdateVariant(idx, "isActive", e.target.checked)}
                              />
                            </td>
                          </tr>
                        ))}
                        {variantsList.length === 0 && (
                          <tr>
                            <td colSpan={5} className="py-6 text-center font-semibold text-slate-400">
                              Select sizes/colors above to generate variants.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : (
                <div className="grid gap-4 min-w-0">
                  <div className="grid gap-4 sm:grid-cols-2 min-w-0">
                    <label className="grid gap-1.5 text-sm font-bold text-slate-700 min-w-0">
                      Stock Unit / Pack Size
                      <input
                        type="text"
                        className="w-full max-w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]"
                        placeholder="e.g. 250ml Spray or 1 Pair"
                        value={form.unit || ""}
                        onChange={(e) => { update("unit", e.target.value); update("packSize", e.target.value); }}
                      />
                    </label>
                    <label className="grid gap-1.5 text-sm font-bold text-slate-700 min-w-0">
                      Flat Stock Count
                      <input
                        type="number"
                        className="w-full max-w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]"
                        value={form.stock || "0"}
                        onChange={(e) => update("stock", e.target.value)}
                      />
                    </label>
                  </div>
                  <label className="grid gap-1.5 text-sm font-bold text-slate-700 min-w-0">
                    Low Stock Alert Threshold
                    <input
                      type="number"
                      className="w-full max-w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]"
                      value={form.lowStockAlert || "20"}
                      onChange={(e) => update("lowStockAlert", e.target.value)}
                    />
                  </label>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: PRICING & SHIPPING */}
          {activeTab === "pricing" && (
            <div className="grid gap-4 min-w-0">
              <div className="grid gap-4 sm:grid-cols-2 min-w-0">
                <label className="grid gap-1.5 text-sm font-bold text-slate-700 min-w-0">
                  Original Price (₹)
                  <input
                    type="number"
                    className="w-full max-w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]"
                    value={form.mainPrice || "0"}
                    onChange={(e) => update("mainPrice", e.target.value)}
                  />
                </label>
                <label className="grid gap-1.5 text-sm font-bold text-slate-700 min-w-0">
                  Selling Price (Discount Price) (₹)
                  <input
                    type="number"
                    className="w-full max-w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]"
                    value={form.discountPrice || "0"}
                    onChange={(e) => update("discountPrice", e.target.value)}
                  />
                </label>
              </div>

              {/* SAVINGS CHIP */}
              {priceSavings > 0 && mainPriceNum > 0 && (
                <div className="flex">
                  <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-700 border border-green-200">
                    🎉 You Save: ₹{priceSavings} ({savingsPct}%)
                  </span>
                </div>
              )}

              {/* PRICING WARNING */}
              {discountPriceNum >= mainPriceNum && mainPriceNum > 0 && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-bold text-amber-700">
                  ⚠️ Warning: Selling Price should be less than the Original Price.
                </div>
              )}

              <label className="grid gap-1.5 text-sm font-bold text-slate-700">
                GST Percentage Slab (%)
                <select
                  className="w-full max-w-full truncate rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]"
                  value={form.gstPercentage || "18"}
                  onChange={(e) => update("gstPercentage", e.target.value)}
                >
                  <option value="0">0% (GST Exempted)</option>
                  <option value="5">5% GST</option>
                  <option value="12">12% GST</option>
                  <option value="18">18% GST (Standard Care Slabs)</option>
                  <option value="28">28% GST</option>
                </select>
              </label>

              {/* PRICING BREAKDOWN */}
              <div className="rounded-xl border border-slate-200 bg-[#f8fafc] p-4">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Live Price Breakdown</p>
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between font-semibold text-slate-600">
                    <span>Base Selling Price:</span>
                    <span>₹{discountPriceNum}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-slate-600">
                    <span>GST ({gstPercentNum}%):</span>
                    <span>+₹{gstAmount}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-slate-600">
                    <span>Fallback Delivery Charge:</span>
                    <span>+₹{deliveryChargeNum}</span>
                  </div>
                  <div className="h-px bg-slate-200 my-2" />
                  <div className="flex justify-between text-base font-black text-slate-900">
                    <span>Final Payable Price:</span>
                    <span>₹{finalPrice}</span>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 min-w-0">
                <label className="grid gap-1.5 text-sm font-bold text-slate-700 min-w-0">
                  Fallback Delivery Charge (₹)
                  <input
                    type="number"
                    className="w-full max-w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]"
                    value={form.deliveryCharge || "40"}
                    onChange={(e) => update("deliveryCharge", e.target.value)}
                  />
                  <span className="text-[10px] text-slate-400 font-semibold">Standard shipping charge for low-amount orders.</span>
                </label>
                <label className="grid gap-1.5 text-sm font-bold text-slate-700 min-w-0">
                  Delivery Slab Amount (₹)
                  <input
                    type="number"
                    className="w-full max-w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]"
                    value={form.minimumOrderAmount || "500"}
                    onChange={(e) => update("minimumOrderAmount", e.target.value)}
                  />
                  <span className="text-[10px] text-slate-400 font-semibold">Subtotal required to qualify for free shipping.</span>
                </label>
              </div>
              
              <label className="grid gap-1.5 text-sm font-bold text-slate-700">
                Minimum Order Quantity
                <input
                  type="number"
                  className="w-full max-w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]"
                  value={form.minimumOrderQuantity || "1"}
                  onChange={(e) => update("minimumOrderQuantity", e.target.value)}
                />
              </label>
            </div>
          )}

          {/* TAB 5: DESCRIPTIONS */}
          {activeTab === "descriptions" && (
            <div className="grid gap-4 min-w-0">
              <label className="grid gap-1.5 text-sm font-bold text-slate-700">
                Full Description
                <textarea
                  className="w-full max-w-full min-h-24 rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]"
                  value={form.fullDescription || ""}
                  onChange={(e) => update("fullDescription", e.target.value)}
                />
              </label>
              <label className="grid gap-1.5 text-sm font-bold text-slate-700">
                Benefits (One per line)
                <textarea
                  className="w-full max-w-full min-h-20 rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]"
                  value={form.benefits || ""}
                  onChange={(e) => update("benefits", e.target.value)}
                />
              </label>
              <label className="grid gap-1.5 text-sm font-bold text-slate-700">
                Highlights (One per line)
                <textarea
                  className="w-full max-w-full min-h-20 rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]"
                  value={form.highlights || ""}
                  onChange={(e) => update("highlights", e.target.value)}
                />
              </label>
              <label className="grid gap-1.5 text-sm font-bold text-slate-700">
                Usage Instructions
                <textarea
                  className="w-full max-w-full min-h-20 rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]"
                  value={form.usageInstructions || ""}
                  onChange={(e) => update("usageInstructions", e.target.value)}
                />
              </label>
              
              <label className="grid gap-1.5 text-sm font-bold text-slate-700">
                Suitable Surfaces
                <TagInput
                  value={form.suitableSurfaces || ""}
                  onChange={(val) => update("suitableSurfaces", val)}
                  placeholder="Type surface (e.g. Leather) and hit Enter"
                />
              </label>

              <label className="grid gap-1.5 text-sm font-bold text-slate-700">
                Safety Instructions
                <TagInput
                  value={form.safetyInstructions || ""}
                  onChange={(val) => update("safetyInstructions", val)}
                  placeholder="Type safety rule and hit Enter"
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2 min-w-0">
                <label className="grid gap-1.5 text-sm font-bold text-slate-700 min-w-0">
                  Ingredients
                  <textarea
                    className="w-full max-w-full min-h-20 rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]"
                    value={form.ingredients || ""}
                    onChange={(e) => update("ingredients", e.target.value)}
                  />
                </label>
                <label className="grid gap-1.5 text-sm font-bold text-slate-700 min-w-0">
                  Storage Instructions
                  <textarea
                    className="w-full max-w-full min-h-20 rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]"
                    value={form.storageInstructions || ""}
                    onChange={(e) => update("storageInstructions", e.target.value)}
                  />
                </label>
              </div>
            </div>
          )}

          {/* TAB 6: SEO */}
          {activeTab === "seo" && (
            <div className="grid gap-4 min-w-0">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleRegenSeo}
                  className="inline-flex items-center gap-1 rounded-full bg-[#0d3e83]/10 px-3 py-1.5 text-xs font-bold text-[#0d3e83] hover:bg-[#0d3e83]/20"
                >
                  <RefreshCw className="h-3 w-3" /> Auto-generate SEO
                </button>
              </div>

              <label className="grid gap-1.5 text-sm font-bold text-slate-700">
                <div className="flex justify-between">
                  <span>SEO Title</span>
                  <CharCount value={form.seoTitle} min={50} max={60} />
                </div>
                <input
                  type="text"
                  className="w-full max-w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]"
                  value={form.seoTitle || ""}
                  onChange={(e) => update("seoTitle", e.target.value)}
                />
              </label>

              <label className="grid gap-1.5 text-sm font-bold text-slate-700">
                <div className="flex justify-between">
                  <span>SEO Description</span>
                  <CharCount value={form.seoDescription} min={120} max={160} />
                </div>
                <textarea
                  className="w-full max-w-full min-h-20 rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]"
                  value={form.seoDescription || ""}
                  onChange={(e) => update("seoDescription", e.target.value)}
                />
              </label>

              <label className="grid gap-1.5 text-sm font-bold text-slate-700">
                SEO Keywords (Comma-separated)
                <input
                  type="text"
                  className="w-full max-w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]"
                  placeholder="e.g. shoe care, shoe cleaner, prepasole"
                  value={form.seoKeywords || ""}
                  onChange={(e) => update("seoKeywords", e.target.value)}
                />
              </label>

              <SerpPreview
                title={form.seoTitle}
                description={form.seoDescription}
                slug={form.slug}
              />
            </div>
          )}

          {/* TAB 7: VISIBILITY & FLAGS */}
          {activeTab === "visibility" && (
            <div className="grid gap-4">
              <ToggleSwitch
                checked={form.isFeatured === "true"}
                onChange={(val) => update("isFeatured", String(val))}
                label="Featured Product"
                description="Show this product inside the homepage Featured Products carousel."
              />
              <ToggleSwitch
                checked={form.isBestSeller === "true"}
                onChange={(val) => update("isBestSeller", String(val))}
                label="Bestseller Badge"
                description="Tag this product with a Bestseller label and promote it accordingly."
              />
              <ToggleSwitch
                checked={form.isNewLaunch === "true"}
                onChange={(val) => update("isNewLaunch", String(val))}
                label="New Launch Badge"
                description="Tag this product as a new arrival and display it in new collections."
              />
              <ToggleSwitch
                checked={form.isActive === "true"}
                onChange={(val) => update("isActive", String(val))}
                label="Publish Status (Active)"
                description="Enable this product to make it visible and purchasable on the storefront."
              />
            </div>
          )}
        </div>
      </div>

      {/* Sticky Bottom Actions Bar */}
      <div className="sticky bottom-0 z-10 -mx-6 -mb-6 mt-6 flex items-center justify-between border-t border-slate-200 bg-white p-4 shadow-[0_-4px_12px_rgba(0,0,0,0.05)] sm:rounded-b-2xl">
        <div className="flex items-center gap-2">
          {isDirty ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700">
              <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
              Unsaved Changes
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-700">
              <Check className="h-3 w-3" />
              All Changes Saved
            </span>
          )}
          {localMessage && (
            <span className="text-xs font-semibold text-slate-500 line-clamp-1 max-w-[200px] sm:max-w-xs">{localMessage}</span>
          )}
        </div>
        <button
          type="button"
          onClick={saveRow}
          className="inline-flex items-center gap-2 rounded-full bg-[#0d3e83] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#092c5d] transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0d3e83]/40"
        >
          <Save className="h-4 w-4" />
          Save Product
        </button>
      </div>
    </div>
  );
}

function DynamicForm({ active, form, setForm }: { active: AdminModule; form: Record<string, string>; setForm: (value: Record<string, string>) => void }) {
  const update = (key: string, value: string) => setForm({ ...form, [key]: value });
  const fieldSets: Record<string, string[]> = {
    services: ["title", "category", "startingPrice", "priceUnit", "discountPrice", "shortDescription", "fullDescription", "benefits", "processSteps", "suitableFor", "toolsUsed", "estimatedTime", "serviceAreas", "coverImage", "imageUrls", "videoType", "youtubeUrl", "localVideoUrl", "faqItems", "seoTitle", "seoDescription", "seoKeywords", "isFeatured", "isActive"],
    products: ["name", "category", "sku", "hsnCode", "mainPrice", "discountPrice", "gstPercentage", "deliveryCharge", "unit", "packSize", "minimumOrderAmount", "minimumOrderQuantity", "stock", "lowStockAlert", "shortDescription", "fullDescription", "benefits", "highlights", "isPlaceholderImage", "usageInstructions", "suitableSurfaces", "safetyInstructions", "ingredients", "storageInstructions", "videoType", "youtubeUrl", "localVideoUrl", "faqItems", "variants", "htmlContent", "seoTitle", "seoDescription", "seoKeywords", "isFeatured", "isBestSeller", "isNewLaunch", "isActive"],
    orders: ["orderStatus", "paymentStatus", "adminNotes"],
    reviews: ["orderNumber", "productName", "customerName", "phone", "email", "rating", "review", "status", "adminNotes"],
    leads: ["name", "phone", "email", "companyName", "requirementType", "productRequired", "serviceRequired", "address", "floorType", "approxAreaSqFt", "preferredDate", "preferredTime", "source", "status", "priority", "assignedTo", "followUpDate", "adminNotes", "message"],
    "product-enquiries": ["name", "phone", "email", "companyName", "requirementType", "productRequired", "address", "source", "status", "priority", "assignedTo", "followUpDate", "adminNotes", "message"],
    "service-bookings": ["name", "phone", "email", "companyName", "requirementType", "serviceRequired", "address", "floorType", "approxAreaSqFt", "preferredDate", "preferredTime", "source", "status", "priority", "assignedTo", "followUpDate", "adminNotes", "message"],
    blogs: ["title", "category", "shortDescription", "content", "featuredImage", "imageAlt", "focusKeyword", "author", "tags", "seoTitle", "seoDescription", "seoKeywords", "status"],
    enquiries: ["name", "phone", "email", "serviceRequired", "productRequired", "address", "message", "status", "adminNotes"],
    faqs: ["category", "question", "answer", "displayOrder", "isActive"],
    testimonials: ["customerName", "rating", "review", "image", "serviceUsed", "location", "isActive"],
    banners: ["title", "subtitle", "imageUrl", "mobileImageUrl", "ctaText", "ctaLink", "badgeText", "displayOrder", "isActive"],
    categories: ["name", "type", "description", "image", "icon", "seoTitle", "seoDescription", "seoKeywords", "sortOrder", "isActive"],
    "product-categories": ["name", "type", "description", "image", "icon", "seoTitle", "seoDescription", "seoKeywords", "sortOrder", "isActive"],
    "service-categories": ["name", "type", "description", "image", "icon", "seoTitle", "seoDescription", "seoKeywords", "sortOrder", "isActive"],
    gallery: ["title", "imageUrl", "altText", "caption", "category", "sortOrder", "isActive"],
    videos: ["title", "videoType", "videoUrl", "thumbnailUrl", "description", "relatedProduct", "relatedService", "isActive"],
    coupons: ["code", "discountType", "discountValue", "minimumOrder", "maximumDiscount", "expiryDate", "usageLimit", "isActive"],
    careerJobs: ["title", "department", "location", "jobType", "salaryRange", "shortDescription", "fullDescription", "checklist", "responsibilities", "requirements", "seoTitle", "seoDescription", "seoKeywords", "status", "isActive"],
    careerApplications: ["jobTitle", "name", "phone", "email", "resumeUrl", "resumeFileName", "message", "status", "adminNotes"],
    adminUsers: ["name", "email", "role", "password", "isActive"],
    "video-reels": ["title", "youtubeUrl", "thumbnailUrl", "isEnabled", "position"],
    "homepage-tiles": ["labelText", "linkUrl", "imageUrl", "altText", "textColorDefault", "textColorHover", "openInNewTab", "isEnabled", "position"],
    "homepage-sections": ["sectionKey", "title", "subtitle", "content", "videoUrl", "features", "isEnabled"],
    collections: ["title", "handle", "isEnabled", "position", "items"],
    settings: ["brandName", "tagline", "logoUrl", "phone", "whatsappNumber", "email", "address", "googleMapLink", "instagramLink", "facebookLink", "youtubeLink", "linkedinLink", "workingHours", "codEnabled", "razorpayEnabled", "upiManualEnabled", "bankTransferEnabled", "upiId", "bankName", "accountNumber", "ifscCode", "defaultGstPercentage", "deliveryCharge", "deliveryChargeBelow500", "deliveryChargeAbove500", "freeDeliveryAbove", "minimumOrderAmount", "siteTitle", "defaultMetaDescription", "openGraphImage", "robotsTxt"],
  };

  return (
    <div className="grid gap-4">
      {(fieldSets[active] || []).map((field) => {
        const isLong = ["shortDescription", "fullDescription", "benefits", "highlights", "processSteps", "suitableFor", "toolsUsed", "serviceAreas", "content", "tags", "message", "adminNotes", "answer", "review", "subtitle", "safetyInstructions", "suitableSurfaces", "usageInstructions", "seoDescription", "htmlContent", "robotsTxt", "imageUrls", "faqItems", "variants", "checklist", "responsibilities", "requirements", "items"].includes(field);
        const selectOptions = active === "orders" && field === "orderStatus" ? orderStatusOptions
          : active === "orders" && field === "paymentStatus" ? paymentStatusOptions
            : active === "careerJobs" && field === "status" ? careerJobStatusOptions
              : active === "careerApplications" && field === "status" ? careerApplicationStatusOptions
              : ["isPlaceholderImage", "isFeatured", "isBestSeller", "isNewLaunch", "isActive", "isEnabled"].includes(field) ? ["true", "false"]
              : null;
        const isSingleImage = singleAdminImageFields.has(field);
        const isMultiImage = multiAdminImageFields.has(field);
        return (
          <label key={field} className="grid gap-2 text-sm font-bold text-slate-700">
            {adminFieldLabel(field)}
            {isSingleImage || isMultiImage ? (
              <AdminImageInput field={field} value={form[field] || ""} multiple={isMultiImage} onChange={(value) => update(field, value)} />
            ) : selectOptions ? (
              <select className="rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]" value={form[field] || ""} onChange={(event) => update(field, event.target.value)}>
                {selectOptions.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            ) : isLong ? (
              <textarea className="min-h-24 rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]" value={form[field] || ""} onChange={(event) => update(field, event.target.value)} />
            ) : (
              <input className="rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium outline-none focus:border-[#0d3e83]" value={form[field] || ""} onChange={(event) => update(field, event.target.value)} />
            )}
          </label>
        );
      })}
    </div>
  );
}

function defaultForm(active: AdminModule): Record<string, string> {
  if (active === "services") return { title: "", category: "Marble Polishing", startingPrice: "0", priceUnit: "custom quote", discountPrice: "0", shortDescription: "", fullDescription: "", benefits: "", processSteps: "", suitableFor: "Homes\nOffices\nSocieties", toolsUsed: "", estimatedTime: "", serviceAreas: "", coverImage: "", imageUrls: "", videoType: "none", youtubeUrl: "", localVideoUrl: "", faqItems: "", seoTitle: "", seoDescription: "", seoKeywords: "", isFeatured: "true", isActive: "true" };
  if (active === "products") return { name: "", category: "Casual Shoes", sku: "", hsnCode: "", mainPrice: "0", discountPrice: "0", gstPercentage: "18", deliveryCharge: "0", unit: "1 Pair", packSize: "1 Pair", minimumOrderAmount: "500", minimumOrderQuantity: "1", stock: "0", lowStockAlert: "20", shortDescription: "", fullDescription: "", benefits: "", highlights: "", isPlaceholderImage: "false", usageInstructions: "", suitableSurfaces: "[]", safetyInstructions: "[]", ingredients: "", storageInstructions: "", coverImage: "", imageUrls: "", videoType: "none", youtubeUrl: "", localVideoUrl: "", faqItems: "", variants: "[]", variantAttributes: '{"sizes":[],"colors":[]}', hasVariants: "false", htmlContent: "", seoTitle: "", seoDescription: "", seoKeywords: "", isFeatured: "false", isBestSeller: "false", isNewLaunch: "false", isActive: "true" };
  if (active === "blogs") return { title: "", category: "Floor Cleaning", shortDescription: "", content: "", author: "Prepasole Experts", tags: "", seoTitle: "", seoDescription: "", seoKeywords: "", status: "draft" };
  if (active === "enquiries") return { name: "", phone: "", email: "", serviceRequired: "", productRequired: "", address: "", message: "", status: "New", adminNotes: "" };
  if (active === "leads" || active === "product-enquiries" || active === "service-bookings") return { name: "", phone: "", email: "", companyName: "", requirementType: active === "product-enquiries" ? "Product" : active === "service-bookings" ? "Service" : "General", productRequired: "", serviceRequired: "", address: "", floorType: "", approxAreaSqFt: "", preferredDate: "", preferredTime: "", source: "manual", status: "New", priority: "Medium", assignedTo: "", followUpDate: "", adminNotes: "", message: "" };
  if (active === "orders") return { orderStatus: "Pending", paymentStatus: "COD", adminNotes: "" };
  if (active === "reviews") return { orderNumber: "", productName: "", customerName: "", phone: "", email: "", rating: "5", review: "", status: "Pending", adminNotes: "" };
  if (active === "faqs") return { category: "General", question: "", answer: "", displayOrder: "0", isActive: "true" };
  if (active === "testimonials") return { customerName: "", rating: "5", review: "", image: "", serviceUsed: "", location: "", isActive: "true" };
  if (active === "banners") return { title: "", subtitle: "", imageUrl: "", mobileImageUrl: "", ctaText: "Book Service", ctaLink: "/contact", badgeText: "", displayOrder: "0", isActive: "true" };
  if (active === "categories" || active === "product-categories" || active === "service-categories") return { name: "", type: active === "product-categories" ? "product" : active === "service-categories" ? "service" : "service", description: "", image: "", icon: "", seoTitle: "", seoDescription: "", seoKeywords: "", sortOrder: "0", isActive: "true" };
  if (active === "gallery") return { title: "", imageUrl: "", altText: "", caption: "", category: "Before After", sortOrder: "0", isActive: "true" };
  if (active === "videos") return { title: "", videoType: "youtube", videoUrl: "", thumbnailUrl: "", description: "", relatedProduct: "", relatedService: "", isActive: "true" };
  if (active === "video-reels") return { title: "", youtubeUrl: "", thumbnailUrl: "", isEnabled: "true", position: "0" };
  if (active === "homepage-tiles") return { labelText: "", linkUrl: "", imageUrl: "", altText: "", textColorDefault: "#FFFFFF", textColorHover: "#0D3E83", openInNewTab: "false", isEnabled: "true", position: "0" };
  if (active === "homepage-sections") return { sectionKey: "", title: "", subtitle: "", content: "", videoUrl: "", features: "", isEnabled: "true" };
  if (active === "collections") return { title: "", handle: "", isEnabled: "true", position: "0", items: "[]" };
  if (active === "coupons") return { code: "", discountType: "flat", discountValue: "0", minimumOrder: "0", maximumDiscount: "0", expiryDate: "", usageLimit: "0", isActive: "true" };
  if (active === "careerJobs") return { title: "", department: "Service Team", location: "Mumbai", jobType: "Full Time", salaryRange: "As per experience", shortDescription: "", fullDescription: "", checklist: "", responsibilities: "", requirements: "", seoTitle: "", seoDescription: "", seoKeywords: "", status: "Open", isActive: "true" };
  if (active === "careerApplications") return { jobTitle: "", name: "", phone: "", email: "", resumeUrl: "", resumeFileName: "", message: "", status: "New", adminNotes: "" };
  if (active === "adminUsers") return { name: "", email: "", role: "Admin", password: "", isActive: "true" };
  return {};
}

function rowToForm(active: AdminModule, row: any): Record<string, string> {
  if (active === "services") return { ...defaultForm(active), ...stringifyRow(row), benefits: (row.benefits || []).join("\n"), processSteps: (row.processSteps || []).join("\n"), suitableFor: (row.suitableFor || []).join("\n"), toolsUsed: (row.toolsUsed || []).join("\n"), serviceAreas: (row.serviceAreas || []).join("\n"), imageUrls: (row.images || []).map((image: any) => image.url).join("\n"), faqItems: (row.faqs || []).map((faq: any) => `${faq.question} | ${faq.answer}`).join("\n") };
  if (active === "products") {
    const suitableSurfaces = row.suitableSurfaces
      ? (Array.isArray(row.suitableSurfaces) ? JSON.stringify(row.suitableSurfaces) : JSON.stringify(row.suitableSurfaces.split("\n").filter(Boolean)))
      : "[]";
    const safetyInstructions = row.safetyInstructions
      ? (Array.isArray(row.safetyInstructions) ? JSON.stringify(row.safetyInstructions) : JSON.stringify(row.safetyInstructions.split("\n").filter(Boolean)))
      : "[]";
    return {
      ...defaultForm(active),
      ...stringifyRow(row),
      benefits: (row.benefits || []).join("\n"),
      highlights: (row.highlights || []).join("\n"),
      suitableSurfaces,
      safetyInstructions,
      imageUrls: (row.images || []).map((image: any) => image.url).join("\n"),
      faqItems: (row.faqs || []).map((faq: any) => `${faq.question} | ${faq.answer}`).join("\n"),
      hasVariants: String(row.hasVariants || false),
      variantAttributes: JSON.stringify(row.variantAttributes || { sizes: [], colors: [] }),
      variants: JSON.stringify(row.variants || []),
    };
  }
  if (active === "blogs") return { ...defaultForm(active), ...row, tags: (row.tags || []).join("\n") };
  if (active === "careerJobs") return { ...defaultForm(active), ...stringifyRow(row), checklist: (row.checklist || []).join("\n"), responsibilities: (row.responsibilities || []).join("\n"), requirements: (row.requirements || []).join("\n") };
  if (active === "collections") return { ...defaultForm(active), ...row, items: JSON.stringify(row.items || [], null, 2) };
  if (active === "homepage-sections") return { ...defaultForm(active), ...row, features: Array.isArray(row.features) ? row.features.join("\n") : (row.features || ""), isEnabled: String(row.isEnabled !== false) };
  return Object.fromEntries(Object.entries({ ...defaultForm(active), ...row }).map(([key, value]) => [key, String(value ?? "")]));
}

function formToPayload(active: AdminModule, form: Record<string, string>) {
  if (active === "services") {
    const imageUrls = form.imageUrls || form.coverImage;
    const images = mediaImagesFromUrls(imageUrls, form.title || "Prepasole service");
    return { ...form, startingPrice: Number(form.startingPrice || 0), discountPrice: Number(form.discountPrice || 0), coverImage: form.coverImage || images[0]?.url || "", benefits: splitLines(form.benefits), processSteps: splitLines(form.processSteps), suitableFor: splitLines(form.suitableFor), toolsUsed: splitLines(form.toolsUsed), serviceAreas: splitLines(form.serviceAreas), videoType: form.youtubeUrl ? "youtube" : form.localVideoUrl ? "local" : "none", isFeatured: toBool(form.isFeatured), isActive: toBool(form.isActive), images, faqs: faqItemsFromLines(form.faqItems) };
  }
  if (active === "products") {
    const discountPrice = Number(form.discountPrice || 0);
    const gstPercentage = Number(form.gstPercentage || 0);
    const deliveryCharge = Number(form.deliveryCharge || 0);
    const gstAmount = Math.round(discountPrice * (gstPercentage / 100));
    const imageUrls = form.imageUrls || form.coverImage;
    const images = mediaImagesFromUrls(imageUrls, form.name || "Prepasole product");
    
    let parsedVariants = [];
    try {
      parsedVariants = form.variants
        ? (form.variants.startsWith("[") ? JSON.parse(form.variants) : productVariantsFromLines(form.variants))
        : [];
    } catch (e) {
      parsedVariants = productVariantsFromLines(form.variants);
    }
    
    let parsedAttributes = { sizes: [], colors: [] };
    try {
      parsedAttributes = form.variantAttributes ? JSON.parse(form.variantAttributes) : { sizes: [], colors: [] };
    } catch (e) {}

    let suitableSurfaces = [];
    try {
      suitableSurfaces = form.suitableSurfaces ? (form.suitableSurfaces.startsWith("[") ? JSON.parse(form.suitableSurfaces) : splitLines(form.suitableSurfaces)) : [];
    } catch (e) {
      suitableSurfaces = splitLines(form.suitableSurfaces);
    }

    let safetyInstructions = [];
    try {
      safetyInstructions = form.safetyInstructions ? (form.safetyInstructions.startsWith("[") ? JSON.parse(form.safetyInstructions) : splitLines(form.safetyInstructions)) : [];
    } catch (e) {
      safetyInstructions = splitLines(form.safetyInstructions);
    }

    return {
      ...form,
      mainPrice: Number(form.mainPrice || 0),
      discountPrice,
      gstPercentage,
      gstAmount,
      deliveryCharge,
      finalPayablePrice: discountPrice + gstAmount + deliveryCharge,
      minimumOrderAmount: Number(form.minimumOrderAmount || 0),
      minimumOrderQuantity: Number(form.minimumOrderQuantity || 1),
      stock: Number(form.stock || 0),
      lowStockAlert: Number(form.lowStockAlert || 0),
      coverImage: form.coverImage || images[0]?.url || "",
      videoType: form.youtubeUrl ? "youtube" : form.localVideoUrl ? "local" : "none",
      benefits: splitLines(form.benefits),
      highlights: splitLines(form.highlights),
      isPlaceholderImage: toBool(form.isPlaceholderImage),
      suitableSurfaces,
      safetyInstructions,
      isFeatured: toBool(form.isFeatured),
      isBestSeller: toBool(form.isBestSeller),
      isNewLaunch: toBool(form.isNewLaunch),
      isActive: toBool(form.isActive),
      images,
      infoTable: [],
      faqs: faqItemsFromLines(form.faqItems),
      hasVariants: toBool(form.hasVariants),
      variantAttributes: parsedAttributes,
      variants: parsedVariants,
    };
  }
  if (active === "blogs") return { ...form, tags: splitLines(form.tags) };
  if (active === "careerJobs") return { ...form, checklist: splitLines(form.checklist), responsibilities: splitLines(form.responsibilities), requirements: splitLines(form.requirements), isActive: toBool(form.isActive), status: form.status || "Open" };
  if (active === "careerApplications") return { ...form, status: form.status || "New" };
  if (active === "reviews") return { ...form, rating: Number(form.rating || 5) };
  if (active === "faqs") return { ...form, displayOrder: Number(form.displayOrder || 0), isActive: toBool(form.isActive) };
  if (active === "testimonials") return { ...form, rating: Number(form.rating || 5), isActive: toBool(form.isActive) };
  if (active === "banners") return { ...form, displayOrder: Number(form.displayOrder || 0), isActive: toBool(form.isActive) };
  if (active === "categories" || active === "product-categories" || active === "service-categories") return { ...form, type: active === "product-categories" ? "product" : active === "service-categories" ? "service" : form.type, sortOrder: Number(form.sortOrder || 0), isActive: toBool(form.isActive) };
  if (active === "gallery") return { ...form, sortOrder: Number(form.sortOrder || 0), isActive: toBool(form.isActive) };
  if (active === "videos") return { ...form, isActive: toBool(form.isActive) };
  if (active === "video-reels") return { ...form, position: Number(form.position || 0), isEnabled: toBool(form.isEnabled) };
  if (active === "homepage-tiles") return { ...form, position: Number(form.position || 0), openInNewTab: toBool(form.openInNewTab), isEnabled: toBool(form.isEnabled) };
  if (active === "homepage-sections") return { ...form, isEnabled: toBool(form.isEnabled), features: typeof form.features === "string" ? splitLines(form.features) : (form.features || []) };
  if (active === "collections") {
    let parsedItems = [];
    try {
      parsedItems = JSON.parse(form.items || "[]");
    } catch (e) {
      // Keep empty array on parse error
    }
    return { ...form, position: Number(form.position || 0), isEnabled: toBool(form.isEnabled), items: parsedItems };
  }
  if (active === "coupons") return { ...form, discountValue: Number(form.discountValue || 0), minimumOrder: Number(form.minimumOrder || 0), maximumDiscount: Number(form.maximumDiscount || 0), usageLimit: Number(form.usageLimit || 0), isActive: toBool(form.isActive), usedCount: 0 };
  if (active === "adminUsers") return { ...form, isActive: toBool(form.isActive) };
  return form;
}

function toBool(value: string) {
  return value === "true" || value === "yes" || value === "1";
}

function stringifyRow(row: any) {
  return Object.fromEntries(Object.entries(row).map(([key, value]) => [key, String(value ?? "")]));
}

function flattenSettings(settings: SiteSettings): Record<string, string> {
  return {
    brandName: settings.brandName,
    tagline: settings.tagline,
    logoUrl: settings.logoUrl || "",
    phone: settings.contact.phone,
    whatsappNumber: settings.contact.whatsappNumber,
    email: settings.contact.email,
    address: settings.contact.address,
    googleMapLink: settings.contact.googleMapLink,
    instagramLink: settings.contact.instagramLink,
    facebookLink: settings.contact.facebookLink,
    youtubeLink: settings.contact.youtubeLink,
    linkedinLink: settings.contact.linkedinLink,
    workingHours: settings.contact.workingHours,
    codEnabled: String(settings.payment.codEnabled),
    razorpayEnabled: String(settings.payment.razorpayEnabled),
    upiManualEnabled: String(settings.payment.upiManualEnabled),
    bankTransferEnabled: String(settings.payment.bankTransferEnabled),
    upiId: settings.payment.upiId,
    bankName: settings.payment.bankName,
    accountNumber: settings.payment.accountNumber,
    ifscCode: settings.payment.ifscCode,
    defaultGstPercentage: String(settings.taxDelivery.defaultGstPercentage),
    deliveryCharge: String(settings.taxDelivery.deliveryCharge),
    deliveryChargeBelow500: String(settings.taxDelivery.deliveryChargeBelow500),
    deliveryChargeAbove500: String(settings.taxDelivery.deliveryChargeAbove500),
    freeDeliveryAbove: String(settings.taxDelivery.freeDeliveryAbove),
    minimumOrderAmount: String(settings.taxDelivery.minimumOrderAmount),
    siteTitle: settings.seo.siteTitle,
    defaultMetaDescription: settings.seo.defaultMetaDescription,
    openGraphImage: settings.seo.openGraphImage || "",
    robotsTxt: settings.seo.robotsTxt,
  };
}

function unflattenSettings(form: Record<string, string>, settings: SiteSettings): SiteSettings {
  return {
    ...settings,
    brandName: form.brandName,
    tagline: form.tagline,
    logoUrl: form.logoUrl || settings.logoUrl || "",
    contact: {
      ...settings.contact,
      phone: form.phone,
      whatsappNumber: form.whatsappNumber,
      email: form.email,
      address: form.address,
      googleMapLink: form.googleMapLink,
      instagramLink: form.instagramLink,
      facebookLink: form.facebookLink,
      youtubeLink: form.youtubeLink,
      linkedinLink: form.linkedinLink,
      workingHours: form.workingHours,
    },
    payment: {
      ...settings.payment,
      codEnabled: toBool(form.codEnabled),
      razorpayEnabled: toBool(form.razorpayEnabled),
      upiManualEnabled: toBool(form.upiManualEnabled),
      bankTransferEnabled: toBool(form.bankTransferEnabled),
      upiId: form.upiId,
      bankName: form.bankName,
      accountNumber: form.accountNumber,
      ifscCode: form.ifscCode,
    },
    taxDelivery: {
      ...settings.taxDelivery,
      defaultGstPercentage: Number(form.defaultGstPercentage || settings.taxDelivery.defaultGstPercentage),
      deliveryCharge: Number(form.deliveryCharge || settings.taxDelivery.deliveryCharge),
      deliveryChargeBelow500: Number(form.deliveryChargeBelow500 || settings.taxDelivery.deliveryChargeBelow500),
      deliveryChargeAbove500: Number(form.deliveryChargeAbove500 || settings.taxDelivery.deliveryChargeAbove500),
      freeDeliveryAbove: Number(form.freeDeliveryAbove || settings.taxDelivery.freeDeliveryAbove),
      minimumOrderAmount: Number(form.minimumOrderAmount || settings.taxDelivery.minimumOrderAmount),
    },
    seo: {
      ...settings.seo,
      siteTitle: form.siteTitle,
      defaultMetaDescription: form.defaultMetaDescription,
      openGraphImage: form.openGraphImage || settings.seo.openGraphImage || "",
      robotsTxt: form.robotsTxt,
    },
  };
}

function App() {
  const isAdmin = typeof window !== "undefined" && window.location.pathname.startsWith("/admin");
  return isAdmin ? <AdminApp /> : <PublicSite />;
}

export default App;
