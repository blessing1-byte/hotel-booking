import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useClerk, useUser } from "@clerk/clerk-react";
import toast from "react-hot-toast";
import { useApi } from "../lib/api";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const { user, isLoaded, isSignedIn } = useUser();
  const { openSignIn } = useClerk();
  const api = useApi();
  const [me, setMe] = useState(null);
  const [meLoading, setMeLoading] = useState(true);
  const [favouriteIds, setFavouriteIds] = useState(new Set());

  const refreshMe = useCallback(async () => {
    if (!isSignedIn) {
      setMe(null);
      setFavouriteIds(new Set());
      setMeLoading(false);
      return;
    }
    setMeLoading(true);
    try {
      const data = await api("/me");
      setMe(data.user);
      setFavouriteIds(new Set(data.favouriteIds));
      // Role may have just been granted server-side; refresh Clerk's copy of publicMetadata.
      const clerkRole = user?.publicMetadata?.role;
      if ((data.user.role === "ADMIN") !== (clerkRole === "admin")) user?.reload?.();
    } catch (e) {
      console.warn("Could not load profile:", e.message);
    } finally {
      setMeLoading(false);
    }
  }, [api, isSignedIn, user]);

  useEffect(() => {
    if (isLoaded) refreshMe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoaded, isSignedIn, user?.id]);

  const toggleFavourite = async (propertyId) => {
    if (!isSignedIn) {
      openSignIn();
      return;
    }
    const saved = favouriteIds.has(propertyId);
    const next = new Set(favouriteIds);
    saved ? next.delete(propertyId) : next.add(propertyId);
    setFavouriteIds(next);
    try {
      await api(`/favourites/${propertyId}`, { method: saved ? "DELETE" : "POST" });
      toast.success(saved ? "Removed from saved" : "Saved to your list");
    } catch (e) {
      setFavouriteIds(favouriteIds);
      toast.error(e.message);
    }
  };

  // UI hint from Clerk session; the server checks the DB role on every admin call.
  const isAdmin = me ? me.role === "ADMIN" : user?.publicMetadata?.role === "admin";

  return (
    <AppContext.Provider value={{ me, meLoading, isAdmin, refreshMe, favouriteIds, toggleFavourite, isSignedIn, isLoaded, openSignIn }}>
      {children}
    </AppContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useApp = () => useContext(AppContext);
