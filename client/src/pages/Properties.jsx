import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { publicApi } from "../lib/api";
import { PURPOSES, STATE_NAMES, citiesFor, PROPERTY_TYPES, PRICE_STEPS } from "../data/nigeria";
import { compactNaira } from "../lib/format";
import PropertyCard, { PropertyCardSkeleton } from "../components/PropertyCard";
import { PropertiesMap } from "../components/maps";
import { MapIcon, List, SlidersHorizontal, X, ChevronLeft, ChevronRight } from "../components/Icons";

const FILTER_KEYS = ["purpose", "state", "city", "type", "minPrice", "maxPrice", "beds", "baths", "furnishing", "serviced", "verified", "exact", "q"];
const input = "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 bg-white";

function Filters({ params, set, onClose }) {
  const types = (params.get("type") || "").split(",").filter(Boolean);
  const toggleType = (t) => {
    const next = types.includes(t) ? types.filter((x) => x !== t) : [...types, t];
    set({ type: next.join(",") });
  };
  const state = params.get("state") || "";

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="font-semibold text-gray-900">Filters</p>
        <div className="flex gap-3">
          <button onClick={() => set(Object.fromEntries(FILTER_KEYS.map((k) => [k, ""])))} className="text-sm text-emerald-700 cursor-pointer">Clear all</button>
          {onClose && <button onClick={onClose} className="lg:hidden cursor-pointer" aria-label="Close filters"><X className="w-5 h-5" /></button>}
        </div>
      </div>

      <div>
        <p className="text-sm font-medium mb-2">Keyword</p>
        <input defaultValue={params.get("q") || ""} onKeyDown={(e) => e.key === "Enter" && set({ q: e.target.value })} onBlur={(e) => e.target.value !== (params.get("q") || "") && set({ q: e.target.value })} placeholder="e.g. duplex, Lekki Phase 1" className={input} />
      </div>

      <div>
        <p className="text-sm font-medium mb-2">Looking to</p>
        <div className="grid grid-cols-2 gap-2">
          {[{ value: "", label: "Any" }, ...PURPOSES].map((p) => (
            <button key={p.value} onClick={() => set({ purpose: p.value })} className={`py-2 rounded-lg text-sm border cursor-pointer ${(params.get("purpose") || "") === p.value ? "bg-emerald-700 text-white border-emerald-700" : "border-gray-300 hover:border-gray-400"}`}>
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium">Location</p>
        <select value={state} onChange={(e) => set({ state: e.target.value, city: "" })} className={input}>
          <option value="">All states</option>
          {STATE_NAMES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <input list="filter-cities" key={state + (params.get("city") || "")} defaultValue={params.get("city") || ""} onBlur={(e) => e.target.value !== (params.get("city") || "") && set({ city: e.target.value })} onKeyDown={(e) => e.key === "Enter" && set({ city: e.target.value })} placeholder="City or area" className={input} />
        <datalist id="filter-cities">{citiesFor(state).map((c) => <option key={c} value={c} />)}</datalist>
      </div>

      <div>
        <p className="text-sm font-medium mb-2">Price range</p>
        <div className="grid grid-cols-2 gap-2">
          <select value={params.get("minPrice") || ""} onChange={(e) => set({ minPrice: e.target.value })} className={input}>
            <option value="">No min</option>
            {PRICE_STEPS.map((p) => <option key={p} value={p}>{compactNaira(p)}</option>)}
          </select>
          <select value={params.get("maxPrice") || ""} onChange={(e) => set({ maxPrice: e.target.value })} className={input}>
            <option value="">No max</option>
            {PRICE_STEPS.map((p) => <option key={p} value={p}>{compactNaira(p)}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <label className="text-sm font-medium">Bedrooms
          <select value={params.get("beds") || ""} onChange={(e) => set({ beds: e.target.value })} className={`${input} mt-2 font-normal`}>
            <option value="">Any</option>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}+</option>)}
          </select>
        </label>
        <label className="text-sm font-medium">Bathrooms
          <select value={params.get("baths") || ""} onChange={(e) => set({ baths: e.target.value })} className={`${input} mt-2 font-normal`}>
            <option value="">Any</option>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}+</option>)}
          </select>
        </label>
      </div>

      <label className="block text-sm font-medium">Furnishing
        <select value={params.get("furnishing") || ""} onChange={(e) => set({ furnishing: e.target.value })} className={`${input} mt-2 font-normal`}>
          <option value="">Any</option><option value="FURNISHED">Furnished</option><option value="SEMI">Semi-furnished</option><option value="UNFURNISHED">Unfurnished</option>
        </select>
      </label>

      <div className="space-y-2 text-sm">
        {[["serviced", "Serviced only"], ["verified", "Verified listings only"], ["exact", "Only listings with exact location"]].map(([k, label]) => (
          <label key={k} className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={params.get(k) === "true"} onChange={(e) => set({ [k]: e.target.checked ? "true" : "" })} className="accent-emerald-700 w-4 h-4" />
            {label}
          </label>
        ))}
      </div>

      <div>
        <p className="text-sm font-medium mb-2">Property type</p>
        {PROPERTY_TYPES.map((g) => (
          <div key={g.group} className="mb-3">
            <p className="text-xs uppercase tracking-wide text-gray-400 mb-1.5">{g.group}</p>
            <div className="flex flex-wrap gap-1.5">
              {g.items.map((t) => (
                <button key={t} onClick={() => toggleType(t)} className={`px-2.5 py-1 rounded-full text-xs border cursor-pointer ${types.includes(t) ? "bg-emerald-50 border-emerald-600 text-emerald-800" : "border-gray-300 text-gray-600 hover:border-gray-400"}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const headingFor = (params) => {
  const p = PURPOSES.find((x) => x.value === params.get("purpose"));
  const type = params.get("type")?.split(",").length === 1 ? params.get("type") : "Properties";
  const where = params.get("city") || params.get("state") || "Nigeria";
  return `${type}${p ? ` ${p.long.toLowerCase()}` : ""} in ${where}`;
};

export default function Properties() {
  const [params, setParams] = useSearchParams();
  const [result, setResult] = useState(null);
  const [mapItems, setMapItems] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const view = params.get("view") === "map" ? "map" : "list";
  const page = Number(params.get("page") || 1);

  const set = (patch, keepPage = false) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v === "" || v == null ? next.delete(k) : next.set(k, v)));
    if (!keepPage) next.delete("page");
    setParams(next);
  };

  const apiQuery = useMemo(() => {
    const q = new URLSearchParams(params);
    q.delete("view");
    q.set("limit", "12");
    return q.toString();
  }, [params]);

  const currentResult = result?.query === apiQuery ? result : null;
  const data = currentResult?.data ?? null;
  const error = currentResult?.error ?? "";

  useEffect(() => {
    let cancelled = false;
    publicApi(`/properties?${apiQuery}`)
      .then((response) => {
        if (!cancelled) setResult({ query: apiQuery, data: response, error: "" });
      })
      .catch((e) => {
        if (!cancelled) setResult({ query: apiQuery, data: { items: [], total: 0, pages: 1 }, error: e.message });
      });
    window.scrollTo(0, 0);
    return () => { cancelled = true; };
  }, [apiQuery]);

  useEffect(() => {
    if (view !== "map") return;
    const q = new URLSearchParams(params);
    ["view", "page"].forEach((k) => q.delete(k));
    publicApi(`/properties/map?${q}`).then((d) => setMapItems(d.items)).catch(() => setMapItems([]));
  }, [view, params]);

  return (
    <div className="pt-24 md:pt-28 px-4 md:px-16 lg:px-24 xl:px-32">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-Rubik text-2xl md:text-4xl text-gray-900">{headingFor(params)}</h1>
          <p className="text-gray-500 mt-1 text-sm">{data ? `${data.total.toLocaleString()} result${data.total === 1 ? "" : "s"}` : "Searching…"}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <button onClick={() => setShowFilters(true)} className="lg:hidden flex items-center gap-1.5 border border-gray-300 rounded-lg px-3 py-2 text-sm cursor-pointer">
            <SlidersHorizontal className="w-4 h-4" /> Filters
          </button>
          <select value={params.get("sort") || ""} onChange={(e) => set({ sort: e.target.value })} className="flex-1 sm:flex-none min-w-0 border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white">
            <option value="">Newest</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
          </select>
          <div className="flex border border-gray-300 rounded-lg overflow-hidden text-sm">
            <button onClick={() => set({ view: "" }, true)} className={`flex items-center gap-1 px-3 py-2 cursor-pointer ${view === "list" ? "bg-gray-900 text-white" : ""}`}><List className="w-4 h-4" /> List</button>
            <button onClick={() => set({ view: "map" }, true)} className={`flex items-center gap-1 px-3 py-2 cursor-pointer ${view === "map" ? "bg-gray-900 text-white" : ""}`}><MapIcon className="w-4 h-4" /> Map</button>
          </div>
        </div>
      </div>

      <div className="flex gap-8 mt-8">
        <aside className={`${showFilters ? "fixed inset-0 z-[60] bg-white p-5 overflow-y-auto" : "hidden"} lg:block lg:static lg:p-0 lg:w-72 shrink-0`}>
          <div className="lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:pr-2">
            <Filters params={params} set={set} onClose={() => setShowFilters(false)} />
            <button onClick={() => setShowFilters(false)} className="lg:hidden mt-6 w-full bg-emerald-700 text-white py-3 rounded-lg cursor-pointer">
              Show {data?.total ?? ""} results
            </button>
          </div>
        </aside>

        <div className="flex-1 min-w-0">
          {view === "map" ? (
            <>
              <PropertiesMap items={mapItems} />
              <p className="text-xs text-gray-500 mt-2">
                Showing {mapItems.length} listing{mapItems.length === 1 ? "" : "s"} with an exact location. {data && data.total > mapItems.length && `${data.total - mapItems.length} without a map pin are only in the list view.`}
              </p>
            </>
          ) : !data ? (
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">{Array.from({ length: 6 }, (_, i) => <PropertyCardSkeleton key={i} />)}</div>
          ) : data.items.length === 0 ? (
            <div className="text-center py-20 border border-dashed border-gray-300 rounded-2xl">
              <p className="text-lg font-medium text-gray-800">{error ? "Couldn't load listings" : "No properties match your search"}</p>
              <p className="text-gray-500 mt-1 text-sm">{error || "Try widening the price range or removing some filters."}</p>
            </div>
          ) : (
            <>
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {data.items.map((p) => <PropertyCard key={p.id} property={p} />)}
              </div>
              {data.pages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-10">
                  <button disabled={page <= 1} onClick={() => set({ page: page - 1 }, true)} className="p-2 rounded-lg border border-gray-300 disabled:opacity-40 cursor-pointer"><ChevronLeft className="w-4 h-4" /></button>
                  <span className="text-sm text-gray-600 px-3">Page {page} of {data.pages}</span>
                  <button disabled={page >= data.pages} onClick={() => set({ page: page + 1 }, true)} className="p-2 rounded-lg border border-gray-300 disabled:opacity-40 cursor-pointer"><ChevronRight className="w-4 h-4" /></button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
