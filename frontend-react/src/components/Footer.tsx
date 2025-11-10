export default function Footer() {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="bg-gradient-to-r from-onyx via-charcoal to-onyx text-pearl py-10 mt-20 border-t border-white/10">
      <div className="container mx-auto px-4 md:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <span className="text-sm tracking-[0.6em] uppercase text-lux-gold">Cafe 40</span>
        <span className="text-xs text-pearl/50">
          © {currentYear} Cafe 40. Crafted with care for every guest.
        </span>
        <a
          href="https://github.com/Team-A-Menu"
          target="_blank"
          rel="noreferrer"
          className="text-xs text-lux-gold hover:text-lux-gold-light transition-colors"
        >
          View project repo
        </a>
      </div>
    </footer>
  );
}
