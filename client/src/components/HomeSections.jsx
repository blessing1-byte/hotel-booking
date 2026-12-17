import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { publicApi } from "../lib/api";
import PropertyCard, { PropertyCardSkeleton } from "./PropertyCard";
import Title from "./Title";
import { ArrowRight, BadgeCheck, MapPin, CalendarCheck, MessageCircle, Search, Building2, LandPlot, Sparkles, Home } from "./Icons";
import { BRAND } from "../lib/brand";
import lagosImg from "../assets/landmarks/lagos.jpg";
import abujaImg from "../assets/landmarks/abuja.jpg";
import phImg from "../assets/landmarks/port-harcourt.jpg";
import ibadanImg from "../assets/landmarks/ibadan.jpg";
import enuguImg from "../assets/landmarks/enugu.jpg";
import abeokutaImg from "../assets/landmarks/abeokuta.jpg";

const section = "px-4 md:px-16 lg:px-24 xl:px-32";

function useListings(query) {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    publicApi(`/properties${query}`).then((d) => setItems(d.items)).catch((e) => { setError(e.message); setItems([]); });
  }, [query]);
  return { items, error };
}

function Grid({ items, error, empty = "No listings yet." }) {
  if (!items) return <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">{[0, 1, 2].map((i) => <PropertyCardSkeleton key={i} />)}</div>;
  if (!items.length) return <p className="text-center text-gray-500 mt-10">{error || empty}</p>;
  return <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">{items.map((p) => <PropertyCard key={p.id} property={p} />)}</div>;
}

export function FeaturedProperties() {
  const navigate = useNavigate();
  const featured = useListings("?featured=true&limit=6");
  const latest = useListings("?limit=6");
  const showFeatured = featured.items === null || featured.items.length > 0;
  const data = showFeatured ? featured : latest;
  return (
    <section className={`${section} py-20 bg-slate-50`}>
      <Title title={showFeatured ? "Featured properties" : "Latest properties"} subTitle="Hand-picked homes and spaces, inspected and verified by our team." />
      <Grid {...data} />
      <div className="text-center mt-10">
        <button onClick={() => navigate("/properties")} className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-medium border border-gray-300 rounded-full bg-white hover:bg-gray-50 cursor-pointer">
          View all properties <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}

export function LatestByPurpose({ purpose, title, subTitle }) {
  const data = useListings(`?purpose=${purpose}&limit=3`);
  if (data.items && !data.items.length) return null;
  return (
    <section className={`${section} py-16`}>
      <div className="flex items-end justify-between gap-4">
        <Title title={title} subTitle={subTitle} align="left" />
        <Link to={`/properties?purpose=${purpose}`} className="hidden sm:inline-flex items-center gap-1 text-emerald-700 font-medium whitespace-nowrap">
          See all <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
      <Grid {...data} />
    </section>
  );
}

// Landmark photos from Wikimedia Commons (CC BY-SA) — credits rendered below the grid.
const CITIES = [
  { label: "Lagos", state: "Lagos", img: lagosImg, landmark: "Lekki–Ikoyi Link Bridge", credit: ["S.aderogba", "CC BY-SA 4.0", "Lekki-link-bridge--full-view2.jpg"] },
  { label: "Abuja", state: "FCT (Abuja)", img: abujaImg, landmark: "National Mosque", credit: ["Mark Fischer", "CC BY-SA 2.0", "Abuja_National_Mosque.jpg"] },
  { label: "Port Harcourt", state: "Rivers", img: phImg, landmark: "Pleasure Park", credit: ["Degini2", "CC BY-SA 4.0", "Port_Harcourt_Pleasure_Park.jpg"] },
  { label: "Ibadan", state: "Oyo", img: ibadanImg, landmark: "Cocoa House", credit: ["Ibadan234", "CC BY-SA 4.0", "Cocoa_House,_Ibadan.JPG"] },
  { label: "Enugu", state: "Enugu", img: enuguImg, landmark: "The Coal City", credit: ["OgbuefiPascal", "CC BY-SA 4.0", "Climate_and_weather_in_Nigeria_11.jpg"] },
  { label: "Ogun", state: "Ogun", img: abeokutaImg, landmark: "Abeokuta", credit: ["Obibillion1", "CC BY-SA 4.0", "Abeokuta_city_01.jpg"] },
];

const QUICK = [
  { label: "₦100M & below", to: "/properties?purpose=SALE&maxPrice=100000000", icon: Home },
  { label: "Land for sale", to: "/properties?purpose=SALE&type=Land", icon: LandPlot },
  { label: "Shortlets", to: "/properties?purpose=SHORTLET", icon: Sparkles },
  { label: "Office & shops", to: "/properties?type=Office Space,Shop,Plaza / Mall", icon: Building2 },
];

export function BrowseByCity() {
  const [counts, setCounts] = useState({});
  useEffect(() => {
    publicApi("/properties/stats/locations")
      .then((d) => setCounts(Object.fromEntries(d.items.map((r) => [r.state, r.count]))))
      .catch(() => {});
  }, []);
  return (
    <section className={`${section} py-20`}>
      <Title title="Browse by location" subTitle="Popular cities and quick searches across Nigeria." />
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mt-10">
        {CITIES.map((c) => (
          <Link
            key={c.label}
            to={`/properties?state=${encodeURIComponent(c.state)}`}
            className="group relative h-48 md:h-56 rounded-2xl overflow-hidden shadow-lg shadow-gray-900/20 hover:shadow-2xl hover:shadow-gray-900/30 hover:-translate-y-1 transition duration-300"
          >
            <img src={c.img} alt={`${c.landmark}, ${c.label}`} loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
            {/* Shadow overlay so the text stays readable on any photo */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/5" />
            <div className="relative h-full p-4 flex flex-col justify-end text-white">
              <p className="flex items-center gap-1 text-[11px] uppercase tracking-wide text-white/80 [text-shadow:0_1px_3px_rgb(0_0_0/0.6)]">
                <MapPin className="w-3 h-3" /> {c.landmark}
              </p>
              <p className="font-semibold text-xl leading-tight mt-0.5 [text-shadow:0_2px_6px_rgb(0_0_0/0.6)]">{c.label}</p>
              <p className="text-sm text-white/85 flex items-center gap-1 mt-0.5">
                {counts[c.state] ? `${counts[c.state]} listing${counts[c.state] > 1 ? "s" : ""}` : "Explore"}
                <ArrowRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition" />
              </p>
            </div>
          </Link>
        ))}
      </div>
      <p className="text-[11px] text-gray-400 mt-3">
        Photos via Wikimedia Commons:{" "}
        {CITIES.map((c, i) => (
          <span key={c.label}>
            <a href={`https://commons.wikimedia.org/wiki/File:${c.credit[2]}`} target="_blank" rel="noreferrer" className="hover:underline">
              {c.label} by {c.credit[0]}
            </a>{" "}({c.credit[1]}){i < CITIES.length - 1 ? ", " : ""}
          </span>
        ))}
      </p>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
        {QUICK.map((q) => (
          <Link key={q.label} to={q.to} className="flex items-center gap-3 rounded-2xl border border-gray-200 px-5 py-4 hover:border-emerald-600 hover:text-emerald-700 transition">
            <q.icon className="w-5 h-5 text-emerald-700" />
            <span className="font-medium">{q.label}</span>
            <ArrowRight className="w-4 h-4 ml-auto" />
          </Link>
        ))}
      </div>
    </section>
  );
}

const STEPS = [
  { icon: Search, title: "Search & shortlist", text: "Filter by location, budget and property type. Save the ones you like." },
  { icon: MapPin, title: "See the exact location", text: "Every pinned listing shows on the map, so you know the neighbourhood before you go." },
  { icon: CalendarCheck, title: "Book an inspection", text: "Pick a date and time slot. We confirm with you and arrange the visit." },
  { icon: MessageCircle, title: "Talk to us directly", text: "Chat on WhatsApp, call, or send an enquiry from any listing." },
];

export function HowItWorks() {
  return (
    <section className={`${section} py-20 bg-emerald-950 text-white`}>
      <div className="text-center">
        <h2 className="font-Rubik text-3xl md:text-[40px]">How {BRAND.name} works</h2>
        <p className="text-white/70 mt-2">From search to keys, in four simple steps.</p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
        {STEPS.map((s, i) => (
          <div key={s.title} className="rounded-2xl bg-white/5 border border-white/10 p-6">
            <div className="flex items-center justify-between">
              <s.icon className="w-8 h-8 text-emerald-400" />
              <span className="text-2xl font-semibold text-white/30">0{i + 1}</span>
            </div>
            <h3 className="text-lg font-semibold mt-5">{s.title}</h3>
            <p className="text-sm text-white/70 mt-2 leading-relaxed">{s.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function TrustStrip() {
  const items = [
    ["Verified listings", "Our team checks every listing and its documents before it goes live."],
    ["Exact locations", "Listings are pinned on the map — no guessing the neighbourhood."],
    ["No hidden fees", "Prices are shown clearly, including the payment period."],
  ];
  return (
    <section className={`${section} py-14`}>
      <div className="grid md:grid-cols-3 gap-6">
        {items.map(([t, d]) => (
          <div key={t} className="flex gap-3">
            <BadgeCheck className="w-6 h-6 text-emerald-600 shrink-0" />
            <div><p className="font-semibold text-gray-900">{t}</p><p className="text-sm text-gray-500 mt-1">{d}</p></div>
          </div>
        ))}
      </div>
    </section>
  );
}
