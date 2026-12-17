import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { useApi } from "../../lib/api";
import { PURPOSES, PROPERTY_TYPES, STATE_NAMES, citiesFor, centerFor, TITLE_DOCUMENTS, FEATURES, PRICE_PERIODS } from "../../data/nigeria";
import { formatNaira } from "../../lib/format";
import { BRAND } from "../../lib/brand";
import { LocationPicker } from "../../components/maps";
import { PageHeader } from "./AdminLayout";
import { Spinner } from "../../components/RequireAuth";
import { Upload, X, ChevronLeft, ChevronRight, Star, Loader2 } from "../../components/Icons";

const EMPTY = {
  title: "", description: "", purpose: "SALE", propertyType: "Detached Duplex", price: "", pricePeriod: "TOTAL",
  state: "Lagos", city: "", area: "", address: "", lat: null, lng: null,
  bedrooms: 0, bathrooms: 0, toilets: 0, sizeSqm: "", furnishing: "UNFURNISHED", serviced: false, newlyBuilt: false,
  titleDocument: "", features: [], images: [], status: "DRAFT", featured: false, verified: false,
  contactPhone: BRAND.phone, contactWhatsapp: BRAND.phone,
};

// Sensible default payment period per purpose.
const DEFAULT_PERIOD = { SALE: "TOTAL", RENT: "YEAR", SHORTLET: "NIGHT", LEASE: "YEAR" };

const input = "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 bg-white";
const label = "block text-sm font-medium text-gray-700";

function Section({ title, hint, children }) {
  return (
    <section className="bg-white rounded-xl border border-gray-200 p-5 md:p-6">
      <h2 className="font-semibold text-gray-900">{title}</h2>
      {hint && <p className="text-xs text-gray-500 mt-0.5">{hint}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

function Counter({ name, value, onChange }) {
  return (
    <div>
      <p className={label}>{name}</p>
      <div className="flex items-center mt-1 border border-gray-300 rounded-lg overflow-hidden bg-white w-fit">
        <button type="button" onClick={() => onChange(Math.max(0, value - 1))} className="px-3 py-2 hover:bg-gray-50 cursor-pointer">−</button>
        <span className="w-10 text-center text-sm">{value}</span>
        <button type="button" onClick={() => onChange(value + 1)} className="px-3 py-2 hover:bg-gray-50 cursor-pointer">+</button>
      </div>
    </div>
  );
}

function Photos({ images, onChange }) {
  const api = useApi();
  const fileRef = useRef();
  const [uploading, setUploading] = useState(false);
  const [drag, setDrag] = useState(false);
  const [url, setUrl] = useState("");

  const upload = async (files) => {
    const list = [...files].filter((f) => f.type.startsWith("image/"));
    if (!list.length) return;
    if (images.length + list.length > 20) return toast.error("Maximum 20 photos per listing");
    setUploading(true);
    try {
      const urls = [];
      for (let i = 0; i < list.length; i += 10) {
        const fd = new FormData();
        list.slice(i, i + 10).forEach((f) => fd.append("images", f));
        const d = await api("/admin/uploads", { method: "POST", body: fd, form: true });
        urls.push(...d.urls);
      }
      onChange([...images, ...urls]);
      toast.success(`${urls.length} photo${urls.length > 1 ? "s" : ""} uploaded`);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setUploading(false);
    }
  };

  const move = (i, d) => {
    const next = [...images];
    const j = i + d;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  return (
    <div className="space-y-3">
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); upload(e.dataTransfer.files); }}
        onClick={() => fileRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition ${drag ? "border-emerald-600 bg-emerald-50" : "border-gray-300 hover:border-gray-400"}`}
      >
        {uploading ? <Loader2 className="w-7 h-7 mx-auto animate-spin text-emerald-700" /> : <Upload className="w-7 h-7 mx-auto text-gray-400" />}
        <p className="text-sm mt-2 text-gray-700">{uploading ? "Uploading…" : "Drag photos here or click to choose"}</p>
        <p className="text-xs text-gray-400">JPG/PNG/WebP, up to 8MB each. The first photo is the cover.</p>
        <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => { upload(e.target.files); e.target.value = ""; }} />
      </div>
      <div className="flex gap-2">
        <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="…or paste an image URL" className={input} />
        <button type="button" onClick={() => { if (/^https?:\/\//.test(url)) { onChange([...images, url.trim()]); setUrl(""); } else toast.error("Enter a valid image URL"); }} className="px-4 rounded-lg border border-gray-300 text-sm cursor-pointer hover:bg-gray-50">Add</button>
      </div>
      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {images.map((src, i) => (
            <div key={src + i} className="relative group rounded-lg overflow-hidden border border-gray-200 aspect-[4/3] bg-gray-100">
              <img src={src} alt="" className="w-full h-full object-cover" />
              {i === 0 && <span className="absolute top-1.5 left-1.5 text-[10px] font-semibold bg-emerald-700 text-white px-1.5 py-0.5 rounded">COVER</span>}
              <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/55 p-1 opacity-100 md:opacity-0 group-hover:opacity-100 transition">
                <div className="flex">
                  <button type="button" title="Move left" onClick={() => move(i, -1)} className="p-1 text-white cursor-pointer"><ChevronLeft className="w-4 h-4" /></button>
                  <button type="button" title="Move right" onClick={() => move(i, 1)} className="p-1 text-white cursor-pointer"><ChevronRight className="w-4 h-4" /></button>
                  {i > 0 && <button type="button" title="Make cover" onClick={() => onChange([src, ...images.filter((_, k) => k !== i)])} className="p-1 text-white cursor-pointer"><Star className="w-4 h-4" /></button>}
                </div>
                <button type="button" title="Remove" onClick={() => onChange(images.filter((_, k) => k !== i))} className="p-1 text-white cursor-pointer"><X className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ListingForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const api = useApi();
  const navigate = useNavigate();
  const [form, setForm] = useState(editing ? null : EMPTY);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!editing) return;
    api(`/admin/properties/${id}`)
      .then((d) => setForm({ ...EMPTY, ...Object.fromEntries(Object.entries(d.property).map(([k, v]) => [k, v ?? EMPTY[k] ?? ""])), lat: d.property.lat, lng: d.property.lng }))
      .catch((e) => { toast.error(e.message); navigate("/admin/listings"); });
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!form) return <Spinner className="pt-20" />;

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const isLand = /land|farm/i.test(form.propertyType);
  const toggleFeature = (f) => set({ features: form.features.includes(f) ? form.features.filter((x) => x !== f) : [...form.features, f] });

  const save = async (status) => {
    if (status === "PUBLISHED" && form.images.length === 0) return toast.error("Add at least one photo before publishing");
    setSaving(true);
    try {
      const body = { ...form, status, price: String(form.price).replace(/[^\d.]/g, ""), sizeSqm: form.sizeSqm === "" ? null : form.sizeSqm };
      delete body.id; delete body.slug; delete body.createdAt; delete body.updatedAt; delete body.createdById; delete body.views;
      const d = editing
        ? await api(`/admin/properties/${id}`, { method: "PUT", body })
        : await api("/admin/properties", { method: "POST", body });
      toast.success(status === "PUBLISHED" ? "Listing is live" : "Saved");
      navigate(status === "PUBLISHED" && !editing ? `/admin/listings?status=PUBLISHED` : "/admin/listings");
      return d;
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    save(e.nativeEvent.submitter?.value || form.status);
  };

  const priceNum = Number(String(form.price).replace(/[^\d.]/g, ""));

  return (
    <form onSubmit={onSubmit} className="max-w-4xl">
      <PageHeader title={editing ? "Edit listing" : "Add a listing"} subtitle={editing ? form.title : "Fill in the details below. You can save as a draft and publish later."} />

      <div className="space-y-6">
        <Section title="Basics">
          <div>
            <p className={label}>Listing type</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-1">
              {PURPOSES.map((p) => (
                <button type="button" key={p.value} onClick={() => set({ purpose: p.value, pricePeriod: DEFAULT_PERIOD[p.value] })} className={`py-2 rounded-lg border text-sm cursor-pointer ${form.purpose === p.value ? "bg-emerald-700 text-white border-emerald-700" : "border-gray-300 bg-white"}`}>{p.long}</button>
              ))}
            </div>
          </div>
          <label className={label}>Property type
            <select value={form.propertyType} onChange={(e) => set({ propertyType: e.target.value })} className={`${input} mt-1`}>
              {PROPERTY_TYPES.map((g) => <optgroup key={g.group} label={g.group}>{g.items.map((t) => <option key={t}>{t}</option>)}</optgroup>)}
            </select>
          </label>
          <label className={label}>Title
            <input required maxLength={120} value={form.title} onChange={(e) => set({ title: e.target.value })} placeholder="e.g. 4 Bedroom Semi-Detached Duplex with BQ" className={`${input} mt-1`} />
          </label>
          <label className={label}>Description
            <textarea required rows={6} value={form.description} onChange={(e) => set({ description: e.target.value })} placeholder="Describe the property, neighbourhood, access roads, payment terms…" className={`${input} mt-1`} />
          </label>
        </Section>

        <Section title="Price">
          <div className="grid sm:grid-cols-2 gap-4">
            <label className={label}>Price (₦)
              <input required inputMode="numeric" value={form.price} onChange={(e) => set({ price: e.target.value.replace(/[^\d]/g, "") })} placeholder="e.g. 150000000" className={`${input} mt-1`} />
              {priceNum > 0 && <span className="text-xs text-gray-500 font-normal">{formatNaira(priceNum)}</span>}
            </label>
            <label className={label}>Payment period
              <select value={form.pricePeriod} onChange={(e) => set({ pricePeriod: e.target.value })} className={`${input} mt-1`}>
                {PRICE_PERIODS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
            </label>
          </div>
        </Section>

        <Section title="Location" hint="Dropping a pin shows the listing on the map and lets buyers see the exact area.">
          <div className="grid sm:grid-cols-3 gap-4">
            <label className={label}>State
              <select value={form.state} onChange={(e) => set({ state: e.target.value, city: "" })} className={`${input} mt-1`}>
                {STATE_NAMES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
            <label className={label}>City / LGA
              <input required list="form-cities" value={form.city} onChange={(e) => set({ city: e.target.value })} className={`${input} mt-1`} />
              <datalist id="form-cities">{citiesFor(form.state).map((c) => <option key={c} value={c} />)}</datalist>
            </label>
            <label className={label}>Area / estate
              <input value={form.area} onChange={(e) => set({ area: e.target.value })} placeholder="e.g. Chevron Drive" className={`${input} mt-1`} />
            </label>
          </div>
          <label className={label}>Street address (optional)
            <input value={form.address} onChange={(e) => set({ address: e.target.value })} className={`${input} mt-1`} />
          </label>
          <LocationPicker
            lat={form.lat}
            lng={form.lng}
            onChange={(lat, lng) => set({ lat, lng })}
            fallbackCenter={centerFor(form.state)}
            searchHint={[form.area, form.city, form.state === "FCT (Abuja)" ? "Abuja" : form.state].filter(Boolean).join(", ")}
          />
        </Section>

        <Section title="Specifications">
          {!isLand && (
            <div className="flex flex-wrap gap-6">
              <Counter name="Bedrooms" value={Number(form.bedrooms)} onChange={(v) => set({ bedrooms: v })} />
              <Counter name="Bathrooms" value={Number(form.bathrooms)} onChange={(v) => set({ bathrooms: v })} />
              <Counter name="Toilets" value={Number(form.toilets)} onChange={(v) => set({ toilets: v })} />
            </div>
          )}
          <div className="grid sm:grid-cols-3 gap-4">
            <label className={label}>Size (sqm)
              <input inputMode="numeric" value={form.sizeSqm} onChange={(e) => set({ sizeSqm: e.target.value.replace(/\D/g, "") })} className={`${input} mt-1`} />
            </label>
            <label className={label}>Title document
              <select value={form.titleDocument} onChange={(e) => set({ titleDocument: e.target.value })} className={`${input} mt-1`}>
                <option value="">Not specified</option>
                {TITLE_DOCUMENTS.map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>
            {!isLand && (
              <label className={label}>Furnishing
                <select value={form.furnishing} onChange={(e) => set({ furnishing: e.target.value })} className={`${input} mt-1`}>
                  <option value="UNFURNISHED">Unfurnished</option><option value="SEMI">Semi-furnished</option><option value="FURNISHED">Furnished</option>
                </select>
              </label>
            )}
          </div>
          {!isLand && (
            <div className="flex flex-wrap gap-6 text-sm">
              <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.serviced} onChange={(e) => set({ serviced: e.target.checked })} className="accent-emerald-700 w-4 h-4" /> Serviced</label>
              <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.newlyBuilt} onChange={(e) => set({ newlyBuilt: e.target.checked })} className="accent-emerald-700 w-4 h-4" /> Newly built</label>
            </div>
          )}
        </Section>

        <Section title="Features & amenities">
          <div className="flex flex-wrap gap-2">
            {FEATURES.map((f) => (
              <button type="button" key={f} onClick={() => toggleFeature(f)} className={`px-3 py-1.5 rounded-full text-sm border cursor-pointer ${form.features.includes(f) ? "bg-emerald-50 border-emerald-600 text-emerald-800" : "border-gray-300 text-gray-600 bg-white"}`}>{f}</button>
            ))}
          </div>
        </Section>

        <Section title="Photos" hint="Good photos get far more enquiries. Add the exterior first.">
          <Photos images={form.images} onChange={(images) => set({ images })} />
        </Section>

        <Section title="Contact & visibility" hint="Buyers reach this number by WhatsApp and phone from the listing page.">
          <div className="grid sm:grid-cols-2 gap-4">
            <label className={label}>Phone number
              <input value={form.contactPhone} onChange={(e) => set({ contactPhone: e.target.value })} className={`${input} mt-1`} />
            </label>
            <label className={label}>WhatsApp number
              <input value={form.contactWhatsapp} onChange={(e) => set({ contactWhatsapp: e.target.value })} className={`${input} mt-1`} />
            </label>
          </div>
          <div className="flex flex-wrap gap-6 text-sm">
            <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.featured} onChange={(e) => set({ featured: e.target.checked })} className="accent-emerald-700 w-4 h-4" /> Feature on home page</label>
            <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.verified} onChange={(e) => set({ verified: e.target.checked })} className="accent-emerald-700 w-4 h-4" /> Verified (documents checked)</label>
          </div>
          {editing && (
            <label className={label}>Status
              <select value={form.status} onChange={(e) => set({ status: e.target.value })} className={`${input} mt-1 sm:w-60`}>
                <option value="DRAFT">Draft (hidden)</option><option value="PUBLISHED">Published</option><option value="SOLD">Sold</option><option value="LET">Let out</option>
              </select>
            </label>
          )}
        </Section>
      </div>

      <div className="sticky bottom-0 mt-6 -mx-4 md:mx-0 bg-white/95 backdrop-blur border-t md:border border-gray-200 md:rounded-xl p-4 flex flex-wrap justify-end gap-2">
        <button type="button" onClick={() => navigate("/admin/listings")} className="px-4 py-2.5 rounded-lg text-sm border border-gray-300 cursor-pointer">Cancel</button>
        {editing ? (
          <button disabled={saving} value={form.status} className="px-5 py-2.5 rounded-lg text-sm bg-emerald-700 text-white font-medium cursor-pointer disabled:opacity-60">{saving ? "Saving…" : "Save changes"}</button>
        ) : (
          <>
            <button disabled={saving} value="DRAFT" className="px-4 py-2.5 rounded-lg text-sm border border-gray-300 cursor-pointer disabled:opacity-60">Save as draft</button>
            <button disabled={saving} value="PUBLISHED" className="px-5 py-2.5 rounded-lg text-sm bg-emerald-700 text-white font-medium cursor-pointer disabled:opacity-60">{saving ? "Saving…" : "Publish listing"}</button>
          </>
        )}
      </div>
    </form>
  );
}
