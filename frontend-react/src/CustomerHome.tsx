import Hero from "./components/Hero";
import Navbar from "./components/Navbar";
import MenuGrid from "./components/MenuGrid";
import SeasonalHighlights from "./components/SeasonalHighlights";
import QRSection from "./components/QRSection";
import ContactCards from "./components/ContactCards";
import Footer from "./components/Footer";

interface Props {
  baseUrl: string;
}

export default function CustomerHome({ baseUrl }: Props) {
  return (
    <div id="top" className="min-h-screen flex flex-col bg-gradient-to-b from-onyx via-charcoal to-onyx">
      <Navbar baseUrl={baseUrl} />
      <main className="flex-1 container mx-auto px-4 md:px-8 pt-8 pb-16 space-y-16">
        <Hero />
        <MenuGrid baseUrl={baseUrl} />
        <SeasonalHighlights baseUrl={baseUrl} />
        <QRSection baseUrl={baseUrl} />
        <ContactCards />
      </main>
      <Footer />
    </div>
  );
}
