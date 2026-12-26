import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { publicApi, useApi } from "../lib/api";
import { useApp } from "../context/AppContext";
import { priceWithPeriod, locationLine, PURPOSE_LABEL, FURNISHING_LABEL, whatsappLink, timeAgo } from "../lib/format";
import { TIME_SLOTS } from "../data/nigeria";
import { BRAND } from "../lib/brand";
import { PropertyMap } from "../components/maps";
import PropertyCard from "../components/PropertyCard";
import {
  Bed, Bath, Toilet, Ruler, MapPin, Heart, Phone, MessageCircle, BadgeCheck, Check, X,
  ChevronLeft, ChevronRight, Calendar, Share2, FileText, Sofa, Loader2,
} from "../components/Icons";

const input = "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-emerald-600";

function Gallery({ images, title }) {
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "ArrowRight") setI((x) => (x + 1) % images.length);
      if (e.key === "ArrowLeft") setI((x) => (x - 1 + images.length) % images.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, images?.length]);
  if (!images?.length) return <div className="aspect-[16/9] rounded-2xl bg-gray-100 flex items-center justify-center text-gray-400">No photos</div>;
  const go = (d) => setI((x) => (x + d + images.length) % images.length);
  return (
    <>
      <div className="grid md:grid-cols-4 md:grid-rows-2 gap-2 h-72 md:h-[460px]">
        <button onClick={() => setOpen(true)} className="md:col-span-3 md:row-span-2 relative rounded-2xl overflow-hidden cursor-zoom-in">
          <img src={images[i]} alt={title} className="w-full h-full object-cover" />
          <span className="absolute bottom-3 right-3 bg-black/60 text-white text-xs px-2.5 py-1 rounded-full">{i + 1} / {images.length}</span>
        </button>
        {images.slice(1, 3).map((src, k) => (
          <button key={src} onClick={() => { setI(k + 1); setOpen(true); }} className="hidden md:block relative rounded-2xl overflow-hidden cursor-zoom-in">
            <img src={src} alt="" className="w-full h-full object-cover" />
            {k === 1 && images.length > 3 && (
              <span className="absolute inset-0 bg-black/45 text-white flex items-center justify-center font-medium">+{images.length - 3} photos</span>
            )}
          </button>
        ))}
      </div>
      {images.length > 1 && (
        <div className="flex gap-2 mt-2 overflow-x-auto md:hidden">
          {images.map((src, k) => (
            <button key={src} onClick={() => setI(k)} className={`shrink-0 w-20 h-14 rounded-lg overflow-hidden border-2 ${k === i ? "border-emerald-600" : "border-transparent"}`}>
              <img src={src} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
      {open && (
        <div className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center" onClick={() => setOpen(false)}>
          <button className="absolute top-4 right-4 text-white p-2 cursor-pointer" aria-label="Close"><X className="w-7 h-7" /></button>
          <button onClick={(e) => { e.stopPropagation(); go(-1); }} className="absolute left-3 text-white p-2 cursor-pointer" aria-label="Previous"><ChevronLeft className="w-9 h-9" /></button>
          <img src={images[i]} alt="" className="max-h-[85vh] max-w-[90vw] object-contain" onClick={(e) => e.stopPropagation()} />
          <button onClick={(e) => { e.stopPropagation(); go(1); }} className="absolute right-3 text-white p-2 cursor-pointer" aria-label="Next"><ChevronRight className="w-9 h-9" /></button>
          <span className="absolute bottom-4 text-white/80 text-sm">{i + 1} / {images.length}</span>
        </div>
      )}
    </>
  );
}

function EnquiryForm({ property }) {
  const { me } = useApp();
  const api = useApi();
  const [form, setForm] = useState({ name: null, email: null, phone: null, message: `Hello, I'm interested in "${property.title}". Is it still available?` });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const values = {
    name: form.name ?? me?.name ?? "",
    email: form.email ?? me?.email ?? "",
    phone: form.phone ?? me?.phone ?? "",
  };

  const submit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      // Works signed in or out: the token is simply omitted for guests.
      await api("/enquiries", { method: "POST", body: { ...form, ...values, propertyId: property.id } });
      setSent(true);
      toast.success("Enquiry sent — we'll get back to you shortly");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSending(false);
    }
  };

  if (sent) return <p className="text-sm text-emerald-700 bg-emerald-50 rounded-lg p-3 flex gap-2"><Check className="w-4 h-4 mt-0.5" /> Thanks! Your enquiry has been sent.</p>;
  return (
    <form onSubmit={submit} className="space-y-2">
      <input required value={values.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" className={input} />
      <input required type="email" value={values.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email" className={input} />
      <input value={values.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Phone (optional)" className={input} />
      <textarea required rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className={input} />
      <button disabled={sending} className="w-full bg-gray-900 hover:bg-black text-white rounded-lg py-2.5 text-sm font-medium cursor-pointer disabled:opacity-60">
        {sending ? "Sending…" : "Send enquiry"}
      </button>
    </form>
  );
}

function InspectionModal({ property, onClose }) {
  const api = useApi();
  const { me } = useApp();
  const [tomorrow] = useState(() => new Date(Date.now() + 86400000).toISOString().slice(0, 10));
  const [form, setForm] = useState({ date: tomorrow, timeSlot: TIME_SLOTS[0], phone: me?.phone || "", note: "" });
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api("/inspections", { method: "POST", body: { ...form, propertyId: property.id } });
      toast.success("Inspection requested. We'll confirm shortly.");
      onClose(true);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[90] bg-black/50 flex items-center justify-center p-4" onClick={() => onClose(false)}>
      <form onSubmit={submit} onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl w-full max-w-md p-6 space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-semibold">Book an inspection</h3>
            <p className="text-sm text-gray-500 line-clamp-1">{property.title}</p>
          </div>
          <button type="button" onClick={() => onClose(false)} className="cursor-pointer"><X className="w-5 h-5" /></button>
        </div>
        <label className="block text-sm font-medium">Date
          <input type="date" required min={tomorrow} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={`${input} mt-1`} />
        </label>
        <div>
          <p className="text-sm font-medium mb-1">Time</p>
          <div className="grid grid-cols-2 gap-2">
            {TIME_SLOTS.map((s) => (
              <button type="button" key={s} onClick={() => setForm({ ...form, timeSlot: s })} className={`py-2 rounded-lg border text-sm cursor-pointer ${form.timeSlot === s ? "bg-emerald-700 text-white border-emerald-700" : "border-gray-300"}`}>{s}</button>
            ))}
          </div>
        </div>
        <label className="block text-sm font-medium">Phone number
          <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="080..." className={`${input} mt-1`} />
        </label>
        <label className="block text-sm font-medium">Note (optional)
          <textarea rows={2} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} className={`${input} mt-1`} />
        </label>
        <button disabled={saving} className="w-full bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg py-3 font-medium cursor-pointer disabled:opacity-60">
          {saving ? "Booking…" : "Request inspection"}
        </button>
      </form>
    </div>
  );
}

export default function PropertyDetails() {
  const { slug } = useParams();
  const { favouriteIds, toggleFavourite, isSignedIn, openSignIn } = useApp();
  const [result, setResult] = useState(null);
  const [booking, setBooking] = useState(false);

  const currentResult = result?.slug === slug ? result : null;
  const data = currentResult?.data ?? null;
  const error = currentResult?.error ?? "";

  useEffect(() => {
    let cancelled = false;
    window.scrollTo(0, 0);
    publicApi(`/properties/${slug}`)
      .then((response) => {
        if (!cancelled) setResult({ slug, data: response, error: "" });
      })
      .catch((e) => {
        if (!cancelled) setResult({ slug, data: null, error: e.message });
      });
    return () => { cancelled = true; };
  }, [slug]);

  if (error) return (
    <div className="pt-40 text-center px-4">
      <p className="text-xl font-medium">{error}</p>
      <Link to="/properties" className="text-emerald-700 mt-3 inline-block">Browse other properties</Link>
    </div>
  );
  if (!data) return <div className="pt-40 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-emerald-700" /></div>;

  const { property: p, similar } = data;
  const saved = favouriteIds.has(p.id);
  const phone = p.contactPhone || BRAND.phone;
  const whatsapp = p.contactWhatsapp || phone;
  const pageUrl = window.location.href;
  const unavailable = p.status === "SOLD" || p.status === "LET";

  const specs = [
    p.bedrooms > 0 && { icon: Bed, label: `${p.bedrooms} Bedroom${p.bedrooms > 1 ? "s" : ""}` },
    p.bathrooms > 0 && { icon: Bath, label: `${p.bathrooms} Bathroom${p.bathrooms > 1 ? "s" : ""}` },
    p.toilets > 0 && { icon: Toilet, label: `${p.toilets} Toilet${p.toilets > 1 ? "s" : ""}` },
    p.sizeSqm && { icon: Ruler, label: `${p.sizeSqm.toLocaleString()} sqm` },
    { icon: Sofa, label: FURNISHING_LABEL[p.furnishing] },
    p.titleDocument && { icon: FileText, label: p.titleDocument },
  ].filter(Boolean);

  const details = [
    ["Property type", p.propertyType],
    ["Purpose", PURPOSE_LABEL[p.purpose]],
    ["Price", priceWithPeriod(p)],
    ["Title document", p.titleDocument || "—"],
    ["Furnishing", FURNISHING_LABEL[p.furnishing]],
    ["Serviced", p.serviced ? "Yes" : "No"],
    ["Newly built", p.newlyBuilt ? "Yes" : "No"],
    ["Listed", timeAgo(p.createdAt)],
  ];

  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: p.title, url: pageUrl });
      else { await navigator.clipboard.writeText(pageUrl); toast.success("Link copied"); }
    } catch { /* cancelled */ }
  };

  return (
    <div className="pt-24 md:pt-28 px-4 md:px-16 lg:px-24 xl:px-32">
      <nav className="text-sm text-gray-500 mb-4 flex gap-1 flex-wrap">
        <Link to="/properties" className="hover:text-emerald-700">Properties</Link> /
        <Link to={`/properties?state=${encodeURIComponent(p.state)}`} className="hover:text-emerald-700">{p.state}</Link> /
        <Link to={`/properties?state=${encodeURIComponent(p.state)}&city=${encodeURIComponent(p.city)}`} className="hover:text-emerald-700">{p.city}</Link>
      </nav>

      <Gallery images={p.images} title={p.title} />

      <div className="grid lg:grid-cols-3 gap-10 mt-8">
        <div className="lg:col-span-2 space-y-8">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800">{PURPOSE_LABEL[p.purpose]}</span>
              {p.verified && <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-50 text-sky-800"><BadgeCheck className="w-3.5 h-3.5" /> Verified</span>}
              {p.newlyBuilt && <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800">Newly built</span>}
              {p.serviced && <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-violet-50 text-violet-800">Serviced</span>}
              {unavailable && <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700">{p.status === "SOLD" ? "Sold" : "Let out"}</span>}
            </div>
            <h1 className="font-Rubik text-2xl md:text-3xl text-gray-900">{p.title}</h1>
            <p className="flex items-center gap-1 text-gray-500 mt-2"><MapPin className="w-4 h-4" /> {p.address || locationLine(p)}</p>
            <p className="text-3xl font-semibold text-gray-900 mt-4">{priceWithPeriod(p)}</p>
            <div className="flex gap-2 mt-4">
              <button onClick={() => toggleFavourite(p.id)} className="flex items-center gap-1.5 border border-gray-300 rounded-full px-4 py-2 text-sm cursor-pointer hover:bg-gray-50">
                <Heart className={`w-4 h-4 ${saved ? "fill-rose-500 text-rose-500" : ""}`} /> {saved ? "Saved" : "Save"}
              </button>
              <button onClick={share} className="flex items-center gap-1.5 border border-gray-300 rounded-full px-4 py-2 text-sm cursor-pointer hover:bg-gray-50">
                <Share2 className="w-4 h-4" /> Share
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {specs.map((s) => (
              <div key={s.label} className="flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-700">
                <s.icon className="w-5 h-5 text-emerald-700" /> {s.label}
              </div>
            ))}
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-3">Description</h2>
            <p className="text-gray-600 whitespace-pre-line leading-relaxed">{p.description}</p>
          </div>

          {p.features?.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-3">Features & amenities</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-2 gap-x-4">
                {p.features.map((f) => <p key={f} className="flex items-center gap-2 text-gray-700 text-sm"><Check className="w-4 h-4 text-emerald-600" /> {f}</p>)}
              </div>
            </div>
          )}

          <div>
            <h2 className="text-xl font-semibold mb-3">Property details</h2>
            <dl className="grid sm:grid-cols-2 border border-gray-200 rounded-xl overflow-hidden text-sm">
              {details.map(([k, v]) => (
                <div key={k} className="flex justify-between px-4 py-3 border-b border-gray-100 sm:odd:border-r">
                  <dt className="text-gray-500">{k}</dt><dd className="font-medium text-gray-800 text-right">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-3">Location</h2>
            {p.lat != null ? (
              <>
                <PropertyMap lat={p.lat} lng={p.lng} title={p.title} />
                <a href={`https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lng}#map=17/${p.lat}/${p.lng}`} target="_blank" rel="noreferrer" className="text-sm text-emerald-700 mt-2 inline-block">Open in full map ↗</a>
              </>
            ) : (
              <p className="text-gray-500 text-sm">{locationLine(p)} — exact location shared on inspection.</p>
            )}
          </div>
        </div>

        <aside>
          <div className="lg:sticky lg:top-24 rounded-2xl border border-gray-200 p-5 space-y-4 shadow-sm bg-white">
            <p className="font-semibold text-gray-900">Interested in this property?</p>
            <div className="grid grid-cols-2 gap-2">
              <a href={whatsappLink(whatsapp, `Hello, I'm interested in "${p.title}" (${priceWithPeriod(p)}) — ${pageUrl}`)} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 rounded-lg bg-[#25D366] hover:brightness-95 text-white py-2.5 text-sm font-medium">
                <MessageCircle className="w-4 h-4" /> WhatsApp
              </a>
              <a href={`tel:${phone}`} className="flex items-center justify-center gap-1.5 rounded-lg border border-gray-300 hover:bg-gray-50 py-2.5 text-sm font-medium">
                <Phone className="w-4 h-4" /> Call
              </a>
            </div>
            {!unavailable && (
              <button onClick={() => (isSignedIn ? setBooking(true) : openSignIn())} className="w-full flex items-center justify-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg py-3 font-medium cursor-pointer">
                <Calendar className="w-4 h-4" /> Book an inspection
              </button>
            )}
            <div className="border-t border-gray-100 pt-4">
              <p className="text-sm font-medium mb-2">Send an enquiry</p>
              <EnquiryForm property={p} />
            </div>
          </div>
        </aside>
      </div>

      {similar?.length > 0 && (
        <section className="mt-16">
          <h2 className="font-Rubik text-2xl mb-6">Similar properties</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {similar.map((s) => <PropertyCard key={s.id} property={s} />)}
          </div>
        </section>
      )}

      {booking && <InspectionModal property={p} onClose={() => setBooking(false)} />}
    </div>
  );
}
