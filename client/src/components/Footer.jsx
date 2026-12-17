import { Link } from "react-router-dom";
import Logo from "./Logo";
import { BRAND } from "../lib/brand";

const cols = [
  { title: "Explore", links: [["Buy a home", "/properties?purpose=SALE"], ["Rent a home", "/properties?purpose=RENT"], ["Shortlets", "/properties?purpose=SHORTLET"], ["Commercial", "/properties?purpose=LEASE"], ["Land", "/properties?type=Land"]] },
  { title: "Top cities", links: [["Lagos", "/properties?state=Lagos"], ["Abuja", "/properties?state=FCT (Abuja)"], ["Port Harcourt", "/properties?state=Rivers"], ["Ibadan", "/properties?state=Oyo"], ["Enugu", "/properties?state=Enugu"]] },
];

export default function Footer() {
  return (
    <footer className="text-gray-600 pt-12 px-6 md:px-16 lg:px-24 xl:px-32 bg-gray-50 border-t border-gray-200 mt-20">
      <div className="flex flex-wrap justify-between gap-10">
        <div className="max-w-80">
          <Logo />
          <p className="text-sm mt-4">{BRAND.tagline}. Every listing is reviewed by our team before it goes live.</p>
          <p className="text-sm mt-4">{BRAND.phone}<br />{BRAND.email}</p>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <p className="text-base font-semibold text-gray-900">{c.title}</p>
            <ul className="mt-3 flex flex-col gap-2 text-sm">
              {c.links.map(([label, to]) => (<li key={label}><Link to={to} className="hover:text-emerald-700">{label}</Link></li>))}
            </ul>
          </div>
        ))}
        <div className="max-w-72">
          <p className="text-base font-semibold text-gray-900">Stay safe</p>
          <p className="mt-3 text-sm">
            Always inspect a property in person and verify title documents before making any payment. Never pay inspection fees to unverified agents.
          </p>
        </div>
      </div>
      <hr className="border-gray-200 mt-10" />
      <div className="flex flex-col md:flex-row gap-2 items-center justify-between py-5 text-sm">
        <p>© {new Date().getFullYear()} {BRAND.name}. All rights reserved.</p>
        <p>Made in Nigeria 🇳🇬</p>
      </div>
    </footer>
  );
}
