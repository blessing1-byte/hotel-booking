import Hero from "../components/Hero";
import { FeaturedProperties, BrowseByCity, HowItWorks, LatestByPurpose, TrustStrip } from "../components/HomeSections";

export default function Home() {
  return (
    <>
      <Hero />
      <TrustStrip />
      <FeaturedProperties />
      <BrowseByCity />
      <LatestByPurpose purpose="RENT" title="Latest homes for rent" subTitle="Fresh rental listings, updated daily." />
      <HowItWorks />
      <LatestByPurpose purpose="SALE" title="Latest homes for sale" subTitle="Houses, flats and land with verified titles." />
    </>
  );
}
