import { Routes, Route, useLocation, Link } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Properties from "./pages/Properties";
import PropertyDetails from "./pages/PropertyDetails";
import Saved from "./pages/Saved";
import MyInspections from "./pages/MyInspections";
import AdminLayout from "./pages/admin/AdminLayout";
import Dashboard from "./pages/admin/Dashboard";
import Listings from "./pages/admin/Listings";
import ListingForm from "./pages/admin/ListingForm";
import Enquiries from "./pages/admin/Enquiries";
import Inspections from "./pages/admin/Inspections";
import Users from "./pages/admin/Users";

function NotFound() {
  return (
    <div className="pt-40 text-center px-4">
      <p className="text-5xl font-semibold text-gray-300">404</p>
      <p className="text-lg mt-2">This page doesn't exist.</p>
      <Link to="/" className="text-emerald-700 mt-3 inline-block">Go home</Link>
    </div>
  );
}

export default function App() {
  const isAdminPath = useLocation().pathname.startsWith("/admin");

  return (
    <>
      <Toaster position="top-center" toastOptions={{ duration: 3500 }} />
      {!isAdminPath && <Navbar />}
      <div className="min-h-[70vh]">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/properties" element={<Properties />} />
          <Route path="/properties/:slug" element={<PropertyDetails />} />
          <Route path="/saved" element={<Saved />} />
          <Route path="/my-inspections" element={<MyInspections />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="listings" element={<Listings />} />
            <Route path="listings/new" element={<ListingForm />} />
            <Route path="listings/:id/edit" element={<ListingForm />} />
            <Route path="enquiries" element={<Enquiries />} />
            <Route path="inspections" element={<Inspections />} />
            <Route path="users" element={<Users />} />
          </Route>
          {/* Old hotel URLs */}
          <Route path="/rooms" element={<Properties />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
      {!isAdminPath && <Footer />}
    </>
  );
}
