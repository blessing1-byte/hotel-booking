import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import { Link } from "react-router-dom";
import { compactNaira, PERIOD_SUFFIX, locationLine } from "../lib/format";
import { NIGERIA_CENTER } from "../data/nigeria";

const TILE_URL = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

// Leaflet's default PNG marker breaks under bundlers, so use an inline SVG pin.
export const pinIcon = L.divIcon({
  className: "",
  html: `<svg width="34" height="44" viewBox="0 0 34 44" xmlns="http://www.w3.org/2000/svg"><path d="M17 0C7.6 0 0 7.6 0 17c0 12.7 17 27 17 27s17-14.3 17-27C34 7.6 26.4 0 17 0z" fill="#047857"/><circle cx="17" cy="17" r="6.5" fill="#fff"/></svg>`,
  iconSize: [34, 44],
  iconAnchor: [17, 44],
  popupAnchor: [0, -40],
});

const priceIcon = (p, active) =>
  L.divIcon({
    className: "",
    html: `<div class="price-pin${active ? " active" : ""}">${compactNaira(p.price)}${PERIOD_SUFFIX[p.pricePeriod] ? `<small>${PERIOD_SUFFIX[p.pricePeriod]}</small>` : ""}</div>`,
    iconSize: null,
    iconAnchor: [30, 34],
  });

function FitBounds({ points }) {
  const map = useMap();
  useEffect(() => {
    if (!points.length) return;
    if (points.length === 1) map.setView(points[0], 14);
    else map.fitBounds(L.latLngBounds(points), { padding: [40, 40], maxZoom: 15 });
  }, [map, JSON.stringify(points)]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

// Results map: one price label per listing, popup links to details.
export function PropertiesMap({ items, className = "h-[70vh]" }) {
  const [active, setActive] = useState(null);
  const points = items.filter((p) => p.lat != null && p.lng != null).map((p) => [p.lat, p.lng]);
  return (
    <div className={`rounded-2xl overflow-hidden border border-gray-200 ${className}`}>
      <MapContainer center={NIGERIA_CENTER} zoom={6} scrollWheelZoom className="h-full w-full">
        <TileLayer url={TILE_URL} attribution={ATTRIBUTION} />
        <FitBounds points={points} />
        {items.filter((p) => p.lat != null).map((p) => (
          <Marker key={p.id} position={[p.lat, p.lng]} icon={priceIcon(p, active === p.id)} eventHandlers={{ click: () => setActive(p.id) }}>
            <Popup closeButton={false} minWidth={220}>
              <Link to={`/properties/${p.slug}`} className="block w-56 !text-inherit">
                {p.images?.[0] && <img src={p.images[0]} alt="" className="w-full h-28 object-cover rounded-md mb-2" />}
                <p className="font-semibold text-gray-900 text-sm m-0">{compactNaira(p.price)}{PERIOD_SUFFIX[p.pricePeriod]}</p>
                <p className="text-gray-700 text-xs m-0 line-clamp-2">{p.title}</p>
                <p className="text-gray-500 text-xs m-0">{locationLine(p)}</p>
              </Link>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}

// Detail page: single pin.
export function PropertyMap({ lat, lng, title, className = "h-80" }) {
  if (lat == null || lng == null) return null;
  return (
    <div className={`rounded-2xl overflow-hidden border border-gray-200 ${className}`}>
      <MapContainer center={[lat, lng]} zoom={15} scrollWheelZoom={false} className="h-full w-full">
        <TileLayer url={TILE_URL} attribution={ATTRIBUTION} />
        <Marker position={[lat, lng]} icon={pinIcon}>
          {title && <Popup>{title}</Popup>}
        </Marker>
      </MapContainer>
    </div>
  );
}

function ClickToSet({ onChange }) {
  useMapEvents({ click: (e) => onChange(+e.latlng.lat.toFixed(6), +e.latlng.lng.toFixed(6)) });
  return null;
}

function Recenter({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.setView(center, zoom);
  }, [map, center?.[0], center?.[1], zoom]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

// Admin form: click or drag to place the pin; search an address with OSM Nominatim.
export function LocationPicker({ lat, lng, onChange, fallbackCenter, searchHint }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [viewCenter, setViewCenter] = useState(null);
  const hasPin = lat != null && lng != null && lat !== "" && lng !== "";

  useEffect(() => {
    if (!hasPin && fallbackCenter) setViewCenter(fallbackCenter);
  }, [fallbackCenter?.[0], fallbackCenter?.[1]]); // eslint-disable-line react-hooks/exhaustive-deps

  const search = async (e) => {
    e?.preventDefault();
    const q = (query || searchHint || "").trim();
    if (!q) return;
    setSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=5&countrycodes=ng&q=${encodeURIComponent(q)}`,
        { headers: { Accept: "application/json" } }
      );
      setResults(await res.json());
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  };

  const pick = (r) => {
    const la = +(+r.lat).toFixed(6), ln = +(+r.lon).toFixed(6);
    onChange(la, ln);
    setViewCenter([la, ln]);
    setResults([]);
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && search(e)}
          placeholder={searchHint ? `Search e.g. "${searchHint}"` : "Search an address or landmark"}
          className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"
        />
        <button type="button" onClick={search} className="px-4 rounded-lg bg-gray-900 text-white text-sm cursor-pointer">
          {searching ? "Searching…" : "Find"}
        </button>
      </div>
      {results.length > 0 && (
        <ul className="border border-gray-200 rounded-lg divide-y text-sm max-h-48 overflow-auto bg-white">
          {results.map((r) => (
            <li key={r.place_id}>
              <button type="button" onClick={() => pick(r)} className="w-full text-left px-3 py-2 hover:bg-gray-50 cursor-pointer">
                {r.display_name}
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="h-80 rounded-xl overflow-hidden border border-gray-200">
        <MapContainer center={hasPin ? [lat, lng] : fallbackCenter || NIGERIA_CENTER} zoom={hasPin ? 15 : 11} className="h-full w-full">
          <TileLayer url={TILE_URL} attribution={ATTRIBUTION} />
          <ClickToSet onChange={onChange} />
          {viewCenter && <Recenter center={viewCenter} zoom={hasPin ? 16 : 12} />}
          {hasPin && (
            <Marker
              position={[lat, lng]}
              icon={pinIcon}
              draggable
              eventHandlers={{ dragend: (e) => { const ll = e.target.getLatLng(); onChange(+ll.lat.toFixed(6), +ll.lng.toFixed(6)); } }}
            />
          )}
        </MapContainer>
      </div>
      <p className="text-xs text-gray-500">
        {hasPin ? `Pin at ${lat}, ${lng} — drag it to adjust.` : "Click on the map to drop a pin at the exact location."}
        {hasPin && (
          <button type="button" onClick={() => onChange(null, null)} className="ml-2 text-rose-600 underline cursor-pointer">Remove pin</button>
        )}
      </p>
    </div>
  );
}
