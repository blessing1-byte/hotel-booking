import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useClerk, useUser } from "@clerk/clerk-react";
import toast from "react-hot-toast";
import { useApi } from "../lib/api";

const AppContext = createContext(null);
const EMPTY_FAVOURITES = new Set();

export function AppProvider({ children }) {
  const { user, isLoaded, isSignedIn } = useUser();
  const { openSignIn } = useClerk();
  const api = useApi();
  const [profile, setProfile] = useState({ userId: null, me: null, favouriteIds: EMPTY_FAVOURITES, loading: true });
  const userId = user?.id ?? null;
  const me = isSignedIn && profile.userId === userId ? profile.me : null;
  const favouriteIds = isSignedIn && profile.userId === userId ? profile.favouriteIds : EMPTY_FAVOURITES;
  const meLoading = !isLoaded || (isSignedIn && (profile.userId !== userId || profile.loading));

  const loadProfile = useCallback(async () => {
    if (!isSignedIn || !userId) return null;
    const data = await api("/me");
    // Role may have just been granted server-side; refresh Clerk's copy of publicMetadata.
    const clerkRole = user?.publicMetadata?.role;
    if ((data.user.role === "ADMIN") !== (clerkRole === "admin")) user?.reload?.();
    return { userId, me: data.user, favouriteIds: new Set(data.favouriteIds), loading: false };
  }, [api, isSignedIn, userId, user]);

  const refreshMe = useCallback(async () => {
    try {
      const next = await loadProfile();
      if (next) setProfile(next);
    } catch (e) {
      console.warn("Could not load profile:", e.message);
      setProfile((current) => current.userId === userId
        ? { ...current, loading: false }
        : { userId, me: null, favouriteIds: EMPTY_FAVOURITES, loading: false });
    }
  }, [loadProfile, userId]);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    let cancelled = false;
    loadProfile()
      .then((next) => {
        if (!cancelled && next) setProfile(next);
      })
      .catch((e) => {
        console.warn("Could not load profile:", e.message);
        if (!cancelled) {
          setProfile((current) => current.userId === userId
            ? { ...current, loading: false }
            : { userId, me: null, favouriteIds: EMPTY_FAVOURITES, loading: false });
        }
      });
    return () => { cancelled = true; };
  }, [isLoaded, isSignedIn, loadProfile, userId]);

  const toggleFavourite = async (propertyId) => {
    if (!isSignedIn) {
      openSignIn();
      return;
    }
    const saved = favouriteIds.has(propertyId);
    const next = new Set(favouriteIds);
    saved ? next.delete(propertyId) : next.add(propertyId);
    setProfile((current) => ({ ...current, userId, favouriteIds: next }));
    try {
      await api(`/favourites/${propertyId}`, { method: saved ? "DELETE" : "POST" });
      toast.success(saved ? "Removed from saved" : "Saved to your list");
    } catch (e) {
      setProfile((current) => ({ ...current, userId, favouriteIds }));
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
