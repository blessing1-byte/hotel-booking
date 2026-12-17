import { useEffect } from "react";
import { useApp } from "../context/AppContext";
import { Loader2 } from "./Icons";

export function Spinner({ className = "pt-40" }) {
  return <div className={`flex justify-center ${className}`}><Loader2 className="w-8 h-8 animate-spin text-emerald-700" /></div>;
}

// Opens Clerk sign-in for signed-out visitors instead of rendering the page.
export default function RequireAuth({ children }) {
  const { isLoaded, isSignedIn, openSignIn } = useApp();
  useEffect(() => {
    if (isLoaded && !isSignedIn) openSignIn();
  }, [isLoaded, isSignedIn, openSignIn]);
  if (!isLoaded) return <Spinner />;
  if (!isSignedIn)
    return (
      <div className="pt-40 text-center px-4">
        <p className="text-lg font-medium">Please sign in to continue</p>
        <button onClick={() => openSignIn()} className="mt-4 bg-emerald-700 text-white px-6 py-2.5 rounded-full cursor-pointer">Sign in</button>
      </div>
    );
  return children;
}
