export default function Hero() {
  return (
    <section className="relative overflow-hidden rounded-[32px] border border-white/10 bg-gradient-to-br from-rolex-green/70 via-[#0c1a15] to-onyx px-6 py-14 md:px-16 md:py-20 text-center shadow-2xl shadow-black/40">
      <div className="absolute inset-0 opacity-40 bg-[radial-gradient(circle_at_top,_rgba(197,162,83,0.35),_transparent_55%)]" />
      <div className="relative flex flex-col items-center gap-6">
        <span className="uppercase tracking-[0.6em] text-xs text-lux-gold/80">
          Signature Experience
        </span>
        <h1 className="text-4xl md:text-5xl font-light text-pearl">
          کافه ۴۰؛ تجمل طعم‌های دست‌ساز
        </h1>
        <p className="max-w-2xl text-base md:text-lg leading-8 text-pearl/80">
          منوی دیجیتال ما ترکیبی از نوشیدنی‌های اسپشیالتی، خوراکی‌های هنرمندانه و پیشنهادهای پویا است
          که متناسب با فصل و ذائقهٔ شما تغییر می‌کند.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <a className="btn-coffee min-w-[180px]" href="#menu">مشاهدهٔ منو</a>
          <a className="btn-outline-coffee min-w-[180px]" href="#qr">دریافت QR اختصاصی</a>
        </div>
      </div>
    </section>
  );
}
