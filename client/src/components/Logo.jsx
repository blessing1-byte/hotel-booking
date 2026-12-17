import { Link } from "react-router-dom";
import { BRAND } from "../lib/brand";
import { Home } from "./Icons";

export default function Logo({ light = false, className = "" }) {
  return (
    <Link to="/" className={`flex items-center gap-2 font-semibold text-xl ${light ? "text-white" : "text-gray-900"} ${className}`}>
      <span className="h-9 w-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
        <Home className="w-5 h-5" />
      </span>
      {BRAND.name}
    </Link>
  );
}
