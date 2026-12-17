// Nigerian states (36 + FCT) with popular cities/areas, and approximate centres for the map.
export const STATES = [
  { name: "Abia", center: [5.5320, 7.4860], cities: ["Umuahia", "Aba", "Ohafia"] },
  { name: "Adamawa", center: [9.2035, 12.4954], cities: ["Yola", "Mubi", "Jimeta"] },
  { name: "Akwa Ibom", center: [5.0377, 7.9128], cities: ["Uyo", "Eket", "Ikot Ekpene"] },
  { name: "Anambra", center: [6.2104, 7.0670], cities: ["Awka", "Onitsha", "Nnewi"] },
  { name: "Bauchi", center: [10.3158, 9.8442], cities: ["Bauchi", "Azare"] },
  { name: "Bayelsa", center: [4.9267, 6.2676], cities: ["Yenagoa"] },
  { name: "Benue", center: [7.7322, 8.5391], cities: ["Makurdi", "Gboko", "Otukpo"] },
  { name: "Borno", center: [11.8333, 13.1500], cities: ["Maiduguri"] },
  { name: "Cross River", center: [4.9757, 8.3417], cities: ["Calabar", "Ikom", "Ogoja"] },
  { name: "Delta", center: [5.5320, 5.8987], cities: ["Asaba", "Warri", "Sapele", "Ughelli"] },
  { name: "Ebonyi", center: [6.3249, 8.1137], cities: ["Abakaliki", "Afikpo"] },
  { name: "Edo", center: [6.3350, 5.6037], cities: ["Benin City", "Auchi", "Ekpoma"] },
  { name: "Ekiti", center: [7.6211, 5.2214], cities: ["Ado-Ekiti", "Ikere"] },
  { name: "Enugu", center: [6.4584, 7.5464], cities: ["Enugu", "Independence Layout", "Trans-Ekulu", "Nsukka"] },
  { name: "FCT (Abuja)", center: [9.0765, 7.3986], cities: ["Maitama", "Asokoro", "Wuse 2", "Garki", "Gwarinpa", "Jabi", "Lokogoma", "Life Camp", "Katampe", "Lugbe", "Kubwa"] },
  { name: "Gombe", center: [10.2897, 11.1673], cities: ["Gombe"] },
  { name: "Imo", center: [5.4840, 7.0351], cities: ["Owerri", "Orlu", "Okigwe"] },
  { name: "Jigawa", center: [11.7564, 9.3388], cities: ["Dutse", "Hadejia"] },
  { name: "Kaduna", center: [10.5105, 7.4165], cities: ["Kaduna", "Zaria", "Kafanchan"] },
  { name: "Kano", center: [12.0022, 8.5920], cities: ["Kano", "Nassarawa GRA", "Bompai"] },
  { name: "Katsina", center: [12.9908, 7.6018], cities: ["Katsina", "Funtua"] },
  { name: "Kebbi", center: [12.4539, 4.1975], cities: ["Birnin Kebbi"] },
  { name: "Kogi", center: [7.8023, 6.7333], cities: ["Lokoja", "Okene"] },
  { name: "Kwara", center: [8.4966, 4.5426], cities: ["Ilorin", "Offa"] },
  { name: "Lagos", center: [6.5244, 3.3792], cities: ["Lekki", "Ikoyi", "Victoria Island", "Ajah", "Ikeja", "Ikeja GRA", "Yaba", "Surulere", "Magodo", "Gbagada", "Maryland", "Ogudu", "Ojodu", "Festac", "Ikorodu", "Epe", "Ibeju-Lekki", "Isolo", "Oshodi", "Agege", "Ogba"] },
  { name: "Nasarawa", center: [8.4900, 8.5200], cities: ["Lafia", "Keffi", "Karu"] },
  { name: "Niger", center: [9.6139, 6.5569], cities: ["Minna", "Suleja", "Bida"] },
  { name: "Ogun", center: [7.1475, 3.3619], cities: ["Abeokuta", "Ijebu-Ode", "Sagamu", "Mowe", "Ibafo", "Ota", "Arepo"] },
  { name: "Ondo", center: [7.2571, 5.2058], cities: ["Akure", "Ondo", "Owo"] },
  { name: "Osun", center: [7.7827, 4.5418], cities: ["Osogbo", "Ile-Ife", "Ilesa"] },
  { name: "Oyo", center: [7.3775, 3.9470], cities: ["Ibadan", "Bodija", "Oluyole", "Akobo", "Ogbomoso", "Oyo"] },
  { name: "Plateau", center: [9.8965, 8.8583], cities: ["Jos", "Bukuru"] },
  { name: "Rivers", center: [4.8156, 7.0498], cities: ["Port Harcourt", "Old GRA", "New GRA", "Trans Amadi", "Rumuola", "Obio-Akpor", "Bonny"] },
  { name: "Sokoto", center: [13.0059, 5.2476], cities: ["Sokoto"] },
  { name: "Taraba", center: [8.8937, 11.3596], cities: ["Jalingo"] },
  { name: "Yobe", center: [11.7480, 11.9608], cities: ["Damaturu", "Potiskum"] },
  { name: "Zamfara", center: [12.1704, 6.6641], cities: ["Gusau"] },
];

export const STATE_NAMES = STATES.map((s) => s.name);
export const citiesFor = (state) => STATES.find((s) => s.name === state)?.cities || [];
export const centerFor = (state) => STATES.find((s) => s.name === state)?.center || NIGERIA_CENTER;
export const NIGERIA_CENTER = [9.082, 8.6753];

export const PURPOSES = [
  { value: "SALE", label: "Buy", long: "For Sale" },
  { value: "RENT", label: "Rent", long: "For Rent" },
  { value: "SHORTLET", label: "Shortlet", long: "Shortlet" },
  { value: "LEASE", label: "Lease", long: "For Lease" },
];

export const PROPERTY_TYPES = [
  { group: "Residential", items: ["Flat / Apartment", "Mini Flat", "Self Contain", "Room & Parlour", "Detached Duplex", "Semi-Detached Duplex", "Terraced Duplex", "Detached Bungalow", "Semi-Detached Bungalow", "Maisonette", "Penthouse", "Townhouse", "Block of Flats", "Hostel"] },
  { group: "Land", items: ["Land", "Commercial Land", "Mixed-Use Land", "Farmland"] },
  { group: "Commercial", items: ["Office Space", "Shop", "Plaza / Mall", "Warehouse", "Hotel / Guest House", "Event Centre", "Filling Station", "School", "Factory"] },
];
export const ALL_PROPERTY_TYPES = PROPERTY_TYPES.flatMap((g) => g.items);

export const TITLE_DOCUMENTS = [
  "C of O", "Governor's Consent", "Deed of Assignment", "Registered Survey", "Excision", "Gazette",
  "R of O", "Letter of Allocation", "Deed of Conveyance", "Contract of Sale", "Other",
];

export const FEATURES = [
  "24hr Power", "Prepaid Meter", "Borehole", "Water Treatment", "24hr Security", "Security", "CCTV",
  "Gated Estate", "Boys Quarters (BQ)", "Ample Parking", "Fitted Kitchen", "Wardrobes", "POP Ceiling",
  "Tiled Floors", "Air Conditioning", "Swimming Pool", "Gym", "Garden", "Balcony", "Elevator",
  "Wi-Fi", "Smart TV", "Cinema", "Laundry", "Children's Playground", "Fenced", "Dry Land",
  "Good Road Access", "Waste Disposal", "Serviced",
];

export const PRICE_PERIODS = [
  { value: "TOTAL", label: "Total (one-off)" },
  { value: "YEAR", label: "Per year" },
  { value: "MONTH", label: "Per month" },
  { value: "NIGHT", label: "Per night" },
];

export const PRICE_STEPS = [500_000, 1_000_000, 2_000_000, 5_000_000, 10_000_000, 20_000_000, 50_000_000, 100_000_000, 200_000_000, 500_000_000, 1_000_000_000];

export const TIME_SLOTS = ["09:00 - 11:00", "11:00 - 13:00", "13:00 - 15:00", "15:00 - 17:00"];
