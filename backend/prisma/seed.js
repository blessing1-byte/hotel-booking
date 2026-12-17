// Sample listings so the site isn't empty. Run: npm run seed
// Images are Unsplash placeholders — replace with real photos from the admin panel.
import "dotenv/config";
import prisma from "../configs/prisma.js";

const img = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=70`;
const EXTERIOR = ["photo-1600596542815-ffad4c1539a9", "photo-1600585154340-be6161a56a0c", "photo-1564013799919-ab600027ffc6", "photo-1512917774080-9991f1c4c750", "photo-1613490493576-7fde63acd811", "photo-1580587771525-78b9dba3b914", "photo-1568605114967-8130f3a36994", "photo-1570129477492-45c003edd2be"];
const INTERIOR = ["photo-1502672260266-1c1ef2d93688", "photo-1522708323590-d24dbb6b0267", "photo-1560448204-e02f11c3d0e2", "photo-1493809842364-78817add7ffb", "photo-1484154218962-a197022b5858", "photo-1505691938895-1758d7feb511"];
const gallery = (i) => [img(EXTERIOR[i % EXTERIOR.length]), img(INTERIOR[i % INTERIOR.length]), img(INTERIOR[(i + 2) % INTERIOR.length]), img(INTERIOR[(i + 4) % INTERIOR.length])];

const desc = (t, area) =>
  `${t} in a well-planned, secure neighbourhood of ${area}. The property is finished to a high standard with spacious rooms, ample natural light and good road access. Close to schools, shopping and major link roads.\n\nInspection is by appointment. Contact us to book a viewing.`;

const listings = [
  { title: "5 Bedroom Fully Detached Duplex with BQ", purpose: "SALE", propertyType: "Detached Duplex", price: 450_000_000, state: "Lagos", city: "Lekki", area: "Chevron Drive", lat: 6.4446, lng: 3.5357, bedrooms: 5, bathrooms: 5, toilets: 6, sizeSqm: 600, titleDocument: "C of O", features: ["Boys Quarters (BQ)", "Swimming Pool", "Fitted Kitchen", "24hr Security", "Ample Parking", "POP Ceiling"], featured: true, verified: true, newlyBuilt: true },
  { title: "Luxury 3 Bedroom Apartment with Ocean View", purpose: "RENT", propertyType: "Flat / Apartment", price: 25_000_000, pricePeriod: "YEAR", state: "Lagos", city: "Ikoyi", area: "Banana Island", lat: 6.4584, lng: 3.4426, bedrooms: 3, bathrooms: 4, toilets: 4, furnishing: "FURNISHED", serviced: true, features: ["24hr Power", "Gym", "Swimming Pool", "Elevator", "Air Conditioning", "CCTV"], featured: true, verified: true },
  { title: "Newly Built 2 Bedroom Flat", purpose: "RENT", propertyType: "Flat / Apartment", price: 3_500_000, pricePeriod: "YEAR", state: "Lagos", city: "Yaba", area: "Sabo", lat: 6.5059, lng: 3.3779, bedrooms: 2, bathrooms: 2, toilets: 3, newlyBuilt: true, features: ["Prepaid Meter", "Borehole", "Tiled Floors", "Gated Estate"] },
  { title: "Self Contained Studio Apartment", purpose: "RENT", propertyType: "Self Contain", price: 900_000, pricePeriod: "YEAR", state: "Lagos", city: "Ikeja", area: "Allen Avenue", lat: 6.6018, lng: 3.3515, bedrooms: 1, bathrooms: 1, toilets: 1, features: ["Prepaid Meter", "Borehole", "Security"] },
  { title: "Executive 4 Bedroom Terrace Duplex", purpose: "SALE", propertyType: "Terraced Duplex", price: 180_000_000, state: "Lagos", city: "Ajah", area: "Sangotedo", lat: 6.4698, lng: 3.6285, bedrooms: 4, bathrooms: 4, toilets: 5, titleDocument: "Governor's Consent", features: ["Boys Quarters (BQ)", "Fitted Kitchen", "Gated Estate", "Ample Parking"], verified: true },
  { title: "Cosy 2 Bedroom Shortlet Apartment", purpose: "SHORTLET", propertyType: "Flat / Apartment", price: 85_000, pricePeriod: "NIGHT", state: "Lagos", city: "Victoria Island", area: "Oniru", lat: 6.4281, lng: 3.4219, bedrooms: 2, bathrooms: 2, toilets: 3, furnishing: "FURNISHED", serviced: true, features: ["Wi-Fi", "24hr Power", "Smart TV", "Air Conditioning", "Swimming Pool"], featured: true },
  { title: "6 Bedroom Mansion with Cinema", purpose: "SALE", propertyType: "Detached Duplex", price: 1_200_000_000, state: "FCT (Abuja)", city: "Maitama", area: "Maitama District", lat: 9.0882, lng: 7.4934, bedrooms: 6, bathrooms: 7, toilets: 8, sizeSqm: 1200, titleDocument: "C of O", features: ["Swimming Pool", "Cinema", "Boys Quarters (BQ)", "24hr Security", "Garden", "Ample Parking"], featured: true, verified: true },
  { title: "3 Bedroom Semi-Detached Bungalow", purpose: "SALE", propertyType: "Semi-Detached Bungalow", price: 75_000_000, state: "FCT (Abuja)", city: "Gwarinpa", area: "6th Avenue", lat: 9.1099, lng: 7.4042, bedrooms: 3, bathrooms: 3, toilets: 4, titleDocument: "R of O", features: ["Gated Estate", "Borehole", "Fitted Kitchen"] },
  { title: "Serviced 1 Bedroom Apartment", purpose: "RENT", propertyType: "Mini Flat", price: 4_000_000, pricePeriod: "YEAR", state: "FCT (Abuja)", city: "Wuse 2", area: "Aminu Kano Crescent", lat: 9.0801, lng: 7.4729, bedrooms: 1, bathrooms: 1, toilets: 2, serviced: true, furnishing: "SEMI", features: ["24hr Power", "Security", "Water Treatment"] },
  { title: "4 Bedroom Detached House in GRA", purpose: "RENT", propertyType: "Detached Duplex", price: 12_000_000, pricePeriod: "YEAR", state: "Rivers", city: "Port Harcourt", area: "Old GRA", lat: 4.7924, lng: 7.0064, bedrooms: 4, bathrooms: 4, toilets: 5, features: ["Boys Quarters (BQ)", "Ample Parking", "Garden", "Security"], verified: true },
  { title: "1,000 sqm Dry Land with C of O", purpose: "SALE", propertyType: "Land", price: 35_000_000, state: "Oyo", city: "Ibadan", area: "Bodija", lat: 7.4352, lng: 3.9133, bedrooms: 0, bathrooms: 0, toilets: 0, sizeSqm: 1000, titleDocument: "C of O", features: ["Fenced", "Dry Land", "Good Road Access"], images: [img("photo-1500382017468-9049fed747ef")] },
  { title: "Open-Plan Office Space", purpose: "LEASE", propertyType: "Office Space", price: 18_000_000, pricePeriod: "YEAR", state: "Lagos", city: "Victoria Island", area: "Adeola Odeku", lat: 6.4310, lng: 3.4178, bedrooms: 0, bathrooms: 2, toilets: 4, sizeSqm: 350, features: ["24hr Power", "Elevator", "Ample Parking", "Air Conditioning"], images: [img("photo-1497366216548-37526070297c"), img("photo-1545324418-cc1a3fa10c00")] },
];

async function main() {
  for (const [i, l] of listings.entries()) {
    const slug = `${l.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}-seed${i + 1}`;
    const data = {
      ...l,
      slug,
      price: BigInt(l.price),
      description: desc(l.title, `${l.area}, ${l.city}`),
      address: `${l.area}, ${l.city}, ${l.state}`,
      images: l.images || gallery(i),
      status: "PUBLISHED",
      contactPhone: process.env.SEED_CONTACT_PHONE || "+2348000000000",
      contactWhatsapp: process.env.SEED_CONTACT_PHONE || "+2348000000000",
    };
    await prisma.property.upsert({ where: { slug }, create: data, update: data });
  }
  console.log(`Seeded ${listings.length} listings`);
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
