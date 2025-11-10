import { useState } from "react";

interface NavbarProps {
  baseUrl: string;
}

export default function Navbar({ baseUrl }: NavbarProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navLinks = [
    { href: "#menu", label: "منو" },
    { href: "#seasonal", label: "فصلی" },
    { href: "#qr", label: "QR" },
    { href: "#contact", label: "تماس" },
  ];

  const handleNavClick = () => setIsMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-gradient-to-r from-onyx/95 via-charcoal/95 to-onyx/90 backdrop-blur">
      <div className="container mx-auto flex items-center justify-between px-4 md:px-8 py-4">
        <a
          href="#top"
          className="text-xl md:text-2xl font-semibold uppercase tracking-[0.5em] text-lux-gold"
        >
          Cafe 40
        </a>
        <nav className="hidden md:flex items-center gap-8 text-sm text-pearl/80">
          {navLinks.map((link) => (
            <a
              key={link.href}
              className="hover:text-lux-gold transition-colors"
              href={link.href}
            >
              {link.label}
            </a>
          ))}
        </nav>
        <button
          className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-[#101311] text-pearl/80 hover:text-lux-gold transition-colors"
          onClick={() => setIsMenuOpen((prev) => !prev)}
          aria-label="باز کردن فهرست"
          aria-expanded={isMenuOpen}
        >
          <span className="text-base">{isMenuOpen ? "×" : "≡"}</span>
        </button>
        <div className="hidden sm:flex text-[11px] tracking-wide text-pearl/60 bg-[#101311] px-3 py-1.5 rounded-full border border-white/10">
          <span className="text-pearl/40 mr-2">API</span>
          <span className="font-medium text-lux-gold">{baseUrl}</span>
        </div>
      </div>
      {isMenuOpen && (
        <nav className="md:hidden border-t border-white/10 bg-[#0f1211]/95 backdrop-blur pb-6">
          <div className="container mx-auto px-4 pt-4 flex flex-col gap-4 text-sm text-pearl/80">
            {navLinks.map((link) => (
              <a
                key={link.href}
                className="rounded-full border border-white/10 px-5 py-2 text-center hover:border-lux-gold hover:text-lux-gold transition-colors"
                href={link.href}
                onClick={handleNavClick}
              >
                {link.label}
              </a>
            ))}
            <div className="text-center text-[11px] tracking-wide text-pearl/60">
              <span className="text-pearl/40 mr-1">API</span>
              <span className="font-medium text-lux-gold">{baseUrl}</span>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
