import { useState } from "react";

interface Props {
  baseUrl: string;
}

export default function QRSection({ baseUrl }: Props) {
  const [url, setUrl] = useState<string>("https://example.com/menu");
  const [qrSrc, setQrSrc] = useState<string>("");
  const [error, setError] = useState<string>("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setQrSrc("");

    try {
      const response = await fetch(
        `${baseUrl.replace(/\/$/, "")}/qr/menu/?url=${encodeURIComponent(url)}`
      );
      if (!response.ok) throw new Error(await response.text());
      const blob = await response.blob();
      setQrSrc(URL.createObjectURL(blob));
    } catch (err) {
      setError((err as Error).message || "Failed to generate QR code");
    }
  };

  return (
    <section id="qr" className="py-16">
      <div className="card-elevated p-8 md:p-10 grid gap-8 md:grid-cols-[2fr,1fr]">
        <div className="space-y-6">
          <div>
            <span className="uppercase tracking-[0.45em] text-xs text-lux-gold/80">
              Concierge Tool
            </span>
            <h2 className="mt-3 text-3xl font-light text-pearl">QR اختصاصی منو</h2>
          </div>
          <p className="text-sm text-pearl/70 leading-7">
            لینک منوی دیجیتال را وارد کنید تا QR با کیفیت چاپی دریافت نمایید؛ مناسب برای میزها، بروشورها و
            رویدادهای ویژهٔ کافه.
          </p>
          <form className="flex gap-3 flex-col" onSubmit={handleSubmit}>
            <label className="text-sm font-medium text-pearl" htmlFor="menu-url">
              آدرس منو
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                id="menu-url"
                className="flex-1 form-control"
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                aria-describedby="menu-url-help"
                required
              />
              <button className="btn-coffee" type="submit">
                ساخت QR
              </button>
            </div>
            <p id="menu-url-help" className="text-xs text-pearl/60">
              هر URL عمومی مربوط به منو یا صفحهٔ فرود را می‌توانید وارد کنید.
            </p>
          </form>
          {error && (
            <div className="alert alert-warning" role="alert" aria-live="polite">
              {error}
            </div>
          )}
        </div>
        <div className="flex items-center justify-center rounded-2xl border border-white/5 bg-gradient-to-br from-rolex-green/40 via-[#101412] to-onyx p-6">
          {qrSrc ? (
            <img src={qrSrc} alt="QR menu" className="w-44 h-44 object-contain" />
          ) : (
            <span className="text-sm text-pearl/50">هنوز QR ساخته نشده است.</span>
          )}
        </div>
      </div>
    </section>
  );
}
