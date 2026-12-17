import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { priceWithPeriod, locationLine, PURPOSE_LABEL } from "../lib/format";
import { Bed, Bath, Toilet, Ruler, MapPin, Heart, BadgeCheck } from "./Icons";

const purposeColor = {
  SALE: "bg-emerald-600",
  RENT: "bg-sky-600",
  SHORTLET: "bg-amber-500",
  LEASE: "bg-violet-600",
};

export default function PropertyCard({ property: p, compact = false }) {
  const { favouriteIds, toggleFavourite } = useApp();
  const saved = favouriteIds.has(p.id);

  return (
    <div className="group relative flex flex-col rounded-2xl overflow-hidden bg-white border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300">
      <Link to={`/properties/${p.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-gray-100">
        {p.images?.[0] ? (
          <img src={p.images[0]} alt={p.title} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">No photo</div>
        )}
        <span className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold text-white ${purposeColor[p.purpose]}`}>
          {PURPOSE_LABEL[p.purpose]}
        </span>
        {p.images?.length > 1 && (
          <span className="absolute bottom-3 left-3 px-2 py-0.5 rounded bg-black/60 text-white text-[11px]">{p.images.length} photos</span>
        )}
      </Link>

      <button
        onClick={() => toggleFavourite(p.id)}
        aria-label={saved ? "Remove from saved" : "Save property"}
        className="absolute top-3 right-3 h-9 w-9 rounded-full bg-white/90 hover:bg-white flex items-center justify-center shadow cursor-pointer"
      >
        <Heart className={`w-4.5 h-4.5 ${saved ? "fill-rose-500 text-rose-500" : "text-gray-700"}`} />
      </button>

      <Link to={`/properties/${p.slug}`} className="flex flex-col gap-1.5 p-4 flex-1">
        <div className="flex items-center gap-1.5">
          <p className="text-lg font-semibold text-gray-900">{priceWithPeriod(p)}</p>
          {p.verified && <BadgeCheck className="w-4.5 h-4.5 text-emerald-600 shrink-0" aria-label="Verified" />}
          <span className="ml-auto text-xs text-gray-400 text-right line-clamp-1">{p.propertyType}</span>
        </div>
        <h3 className="text-[15px] font-medium text-gray-800 line-clamp-1">{p.title}</h3>
        <p className="flex items-center gap-1 text-sm text-gray-500 line-clamp-1">
          <MapPin className="w-3.5 h-3.5 shrink-0" /> {locationLine(p)}
        </p>
        {!compact && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-auto pt-3 border-t border-gray-100 text-sm text-gray-600 whitespace-nowrap">
            {p.bedrooms > 0 && <span className="flex items-center gap-1"><Bed className="w-4 h-4" />{p.bedrooms}</span>}
            {p.bathrooms > 0 && <span className="flex items-center gap-1"><Bath className="w-4 h-4" />{p.bathrooms}</span>}
            {p.toilets > 0 && <span className="flex items-center gap-1"><Toilet className="w-4 h-4" />{p.toilets}</span>}
            {p.sizeSqm && <span className="flex items-center gap-1"><Ruler className="w-4 h-4" />{p.sizeSqm.toLocaleString()} sqm</span>}
          </div>
        )}
      </Link>
    </div>
  );
}

export function PropertyCardSkeleton() {
  return (
    <div className="rounded-2xl overflow-hidden bg-white border border-gray-100 animate-pulse">
      <div className="aspect-[4/3] bg-gray-200" />
      <div className="p-4 space-y-2">
        <div className="h-5 w-1/2 bg-gray-200 rounded" />
        <div className="h-4 w-3/4 bg-gray-200 rounded" />
        <div className="h-4 w-2/3 bg-gray-100 rounded" />
      </div>
    </div>
  );
}
