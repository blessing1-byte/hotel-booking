import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PURPOSES, STATE_NAMES, citiesFor, PROPERTY_TYPES, PRICE_STEPS } from "../data/nigeria";
import { toQuery } from "../lib/api";
import { compactNaira } from "../lib/format";
import { Search, BadgeCheck, MapPin } from "./Icons";

const HERO_IMG = "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=2000&q=70";

const field = "w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none focus:border-emerald-600";

export default function Hero() {
  const navigate = useNavigate();
  const [purpose, setPurpose] = useState("SALE");
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [type, setType] = useState("");
  const [beds, setBeds] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const submit = (e) => {
    e.preventDefault();
    navigate(`/properties${toQuery({ purpose, state, city, type, beds, maxPrice })}`);
  };

  return (
    <section
      className="relative flex flex-col justify-center px-4 md:px-16 lg:px-24 xl:px-32 min-h-[92vh] pt-28 pb-16 text-white bg-cover bg-center"
      style={{ backgroundImage: `linear-gradient(rgba(2,44,34,.55),rgba(2,44,34,.65)), url(${HERO_IMG})` }}
    >
      <p className="inline-flex items-center gap-1.5 self-start bg-white/15 backdrop-blur px-3.5 py-1 rounded-full text-sm">
        <BadgeCheck className="w-4 h-4" /> Verified listings across Nigeria
      </p>
      <h1 className="font-Rubik text-3xl md:text-5xl lg:text-[56px] md:leading-[1.1] font-bold max-w-3xl mt-5">
        Find a home you'll love, without the stress
      </h1>
      <p className="max-w-xl mt-4 text-base md:text-lg text-white/85">
        Search houses, flats, land and commercial spaces for sale, rent or shortlet — with exact locations on the map.
      </p>

      <form onSubmit={submit} className="mt-8 w-full max-w-5xl bg-white rounded-2xl shadow-2xl text-gray-700 overflow-hidden">
        <div className="flex border-b border-gray-100 overflow-x-auto">
          {PURPOSES.map((p) => (
            <button
              type="button"
              key={p.value}
              onClick={() => setPurpose(p.value)}
              className={`px-6 py-3 text-sm font-medium whitespace-nowrap cursor-pointer border-b-2 transition ${purpose === p.value ? "border-emerald-600 text-emerald-700" : "border-transparent text-gray-500 hover:text-gray-800"}`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3 p-4">
          <label className="col-span-2 md:col-span-1">
            <span className="text-xs text-gray-500">State</span>
            <select value={state} onChange={(e) => { setState(e.target.value); setCity(""); }} className={field}>
              <option value="">All Nigeria</option>
              {STATE_NAMES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <label className="col-span-2 md:col-span-1">
            <span className="text-xs text-gray-500">City / area</span>
            <div className="relative">
              <MapPin className="w-4 h-4 absolute left-2.5 top-3 text-gray-400" />
              <input list="hero-cities" value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. Lekki" className={`${field} pl-8`} />
              <datalist id="hero-cities">
                {(state ? citiesFor(state) : ["Lekki", "Ikoyi", "Victoria Island", "Ajah", "Ikeja", "Yaba", "Maitama", "Gwarinpa", "Wuse 2", "Port Harcourt", "Ibadan", "Enugu"]).map((c) => <option key={c} value={c} />)}
              </datalist>
            </div>
          </label>
          <label>
            <span className="text-xs text-gray-500">Property type</span>
            <select value={type} onChange={(e) => setType(e.target.value)} className={field}>
              <option value="">Any type</option>
              {PROPERTY_TYPES.map((g) => (
                <optgroup key={g.group} label={g.group}>{g.items.map((t) => <option key={t}>{t}</option>)}</optgroup>
              ))}
            </select>
          </label>
          <label>
            <span className="text-xs text-gray-500">Bedrooms</span>
            <select value={beds} onChange={(e) => setBeds(e.target.value)} className={field}>
              <option value="">Any</option>
              {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}+ beds</option>)}
            </select>
          </label>
          <label>
            <span className="text-xs text-gray-500">Max price</span>
            <select value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} className={field}>
              <option value="">No max</option>
              {PRICE_STEPS.map((p) => <option key={p} value={p}>{compactNaira(p)}</option>)}
            </select>
          </label>
          <div className="flex items-end">
            <button className="w-full flex items-center justify-center gap-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white py-2.5 font-medium cursor-pointer">
              <Search className="w-4 h-4" /> Search
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
