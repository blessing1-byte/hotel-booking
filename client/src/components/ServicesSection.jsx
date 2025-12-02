import React from "react";
import { Search, BarChart3, Key, ShieldCheck, ArrowRight } from "lucide-react";
import Title from "./Title";

const services = [
  {
    id: "01",
    icon: <Search className="w-10 h-10 text-emerald-600" />,
    title: "Property Search",
    desc: "Lorem ipsum dolor sit amet consectetur adipiscing elit sed eiusmod tempor incididunt labore dolore magna",
    features: [
      "Advanced Search Filters",
      "360° Virtual Tours",
      "Real-time Updates",
    ],
    btnText: "Explore Properties",
    color: "bg-white",
  },
  {
    id: "02",
    icon: <BarChart3 className="w-10 h-10 text-white" />,
    title: "Market Analysis",
    desc: "Ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip commodo consequat duis aute",
    features: [
      "Price Trend Reports",
      "Investment Insights",
      "Market Forecasting",
    ],
    btnText: "Get Analysis",
    color: "bg-emerald-700 text-white",
  },
  {
    id: "03",
    icon: <Key className="w-10 h-10 text-emerald-600" />,
    title: "Property Management",
    desc: "Excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim laborum sed",
    features: [
      "Tenant Screening",
      "Rental Collection",
      "Maintenance Services",
    ],
    btnText: "Manage Now",
    color: "bg-white",
  },
  {
    id: "04",
    icon: <ShieldCheck className="w-10 h-10 text-emerald-600" />,
    title: "Legal Support",
    desc: "Sed ut perspiciatis unde omnis iste natus error voluptatem accusantium doloremque laudantium totam rem aperiam",
    features: [
      "Contract Review",
      "Title Verification",
      "Legal Documentation",
    ],
    btnText: "Learn More",
    color: "bg-white",
  },
];

const ServicesSection = () => {
  return (
    <>
   
    <section className=" px-6 md:px-16 lg:px-24 bg-slate-50 text-gray-800 ">
     <Title  title='Featured Destination' subTitle='Discover luxerious Hotels  and Shortlets Near You,Your Home Far Away from Home. Your Next Best Unforgetable Experince '  /> 
    <br />
      <div className="flex flex-wrap justify-center gap-8">
        {services.map((service, i) => (
          <div
            key={i}
            className={`relative flex flex-col justify-between w-full sm:w-[280px] md:w-[300px] lg:w-[320px] rounded-3xl shadow-md transition-all duration-500 p-8 ${service.color} hover:-translate-y-2 hover:shadow-2xl `}
          >
            <div>
              <div className="flex items-center justify-between mb-6">
                <div className="transition-colors duration-500 group-hover:text-white">
                  {service.icon}
                </div>
                <span className="text-2xl font-semibold opacity-70">
                  {service.id}
                </span>
              </div>

              <h3 className="text-xl font-semibold mb-3">
                {service.title}
              </h3>
              <p className="text-sm leading-relaxed mb-5 opacity-80">
                {service.desc}
              </p>

              <ul className="space-y-2 mb-8">
                {service.features.map((feat, index) => (
                  <li key={index} className="flex items-center gap-2">
                    <span className="text-emerald-500 group-hover:text-white">✔</span>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button className="flex items-center gap-2 text-sm font-medium border border-gray-400 group-hover:border-white py-2 px-4 rounded-full transition-all hover:gap-3">
              {service.btnText} <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <div className="text-center mt-16">
        <button className="flex items-center gap-2 mx-auto bg-emerald-700 hover:bg-emerald-600 text-white font-medium py-3 px-6 rounded-full transition-all">
          Discover All Our Services <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
 </>
  );
};

export default ServicesSection;
