import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useApi } from "../lib/api";
import { useApp } from "../context/AppContext";
import PropertyCard from "../components/PropertyCard";
import RequireAuth, { Spinner } from "../components/RequireAuth";

function SavedList() {
  const api = useApi();
  const { favouriteIds } = useApp();
  const [items, setItems] = useState(null);

  useEffect(() => {
    api("/favourites").then((d) => setItems(d.items)).catch(() => setItems([]));
  }, [api]);

  if (!items) return <Spinner />;
  // Hide cards the user just un-saved without refetching.
  const visible = items.filter((p) => favouriteIds.has(p.id));
  return (
    <div className="pt-28 px-4 md:px-16 lg:px-24 xl:px-32">
      <h1 className="font-Rubik text-3xl">Saved properties</h1>
      <p className="text-gray-500 mt-1">{visible.length} saved</p>
      {visible.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-gray-300 rounded-2xl mt-8">
          <p className="text-lg font-medium">Nothing saved yet</p>
          <p className="text-gray-500 text-sm mt-1">Tap the heart on any listing to keep it here.</p>
          <Link to="/properties" className="inline-block mt-4 text-emerald-700 font-medium">Browse properties</Link>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-8">
          {visible.map((p) => <PropertyCard key={p.id} property={p} />)}
        </div>
      )}
    </div>
  );
}

export default function Saved() {
  return <RequireAuth><SavedList /></RequireAuth>;
}
