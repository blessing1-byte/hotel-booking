const full = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 });

export const formatNaira = (n) => full.format(Number(n) || 0);

// ₦450M, ₦3.5M, ₦850K
export const compactNaira = (n) => {
  const v = Number(n) || 0;
  if (v >= 1e9) return `₦${+(v / 1e9).toFixed(2)}B`;
  if (v >= 1e6) return `₦${+(v / 1e6).toFixed(1)}M`;
  if (v >= 1e3) return `₦${+(v / 1e3).toFixed(0)}K`;
  return `₦${v}`;
};

export const PERIOD_SUFFIX = { TOTAL: "", YEAR: "/year", MONTH: "/month", NIGHT: "/night" };
export const PURPOSE_LABEL = { SALE: "For Sale", RENT: "For Rent", SHORTLET: "Shortlet", LEASE: "For Lease" };
export const FURNISHING_LABEL = { UNFURNISHED: "Unfurnished", SEMI: "Semi-furnished", FURNISHED: "Furnished" };

export const priceWithPeriod = (p, compact = false) =>
  `${compact ? compactNaira(p.price) : formatNaira(p.price)}${PERIOD_SUFFIX[p.pricePeriod] || ""}`;

export const locationLine = (p) => [p.area, p.city, p.state].filter(Boolean).join(", ");

export const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-NG", { weekday: "short", day: "numeric", month: "short", year: "numeric" });

export const timeAgo = (d) => {
  const s = (Date.now() - new Date(d).getTime()) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)}d ago`;
  return new Date(d).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" });
};

// wa.me needs digits only, in international format (234...)
export const whatsappLink = (number, text) => {
  let digits = String(number || "").replace(/\D/g, "");
  if (digits.startsWith("0")) digits = "234" + digits.slice(1);
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
};
