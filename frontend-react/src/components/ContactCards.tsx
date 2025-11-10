export default function ContactCards() {
  const cards = [
    {
      title: "Hours",
      content: ["Sat - Thu: 8am - 11pm", "Fri: 9am - midnight"],
    },
    {
      title: "Location",
      content: ["Valiasr St. Alley 40 - Tehran", "Phone: 021-12345678"],
    },
    {
      title: "Social",
      content: ["@cafe40 on Instagram", "@cafe40 on Telegram"],
    },
  ];

  return (
    <section id="contact" className="py-16 space-y-8">
      <div>
        <span className="uppercase tracking-[0.45em] text-xs text-lux-gold/80">
          Concierge Desk
        </span>
        <h2 className="mt-3 text-3xl font-light text-pearl">ارتباط با کافه ۴۰</h2>
      </div>
      <div className="divider-lux" />
      <div className="grid gap-6 md:grid-cols-3">
        {cards.map((card) => (
          <article
            key={card.title}
            className="card-elevated p-6 space-y-4"
          >
            <h3 className="text-lg font-semibold text-pearl">{card.title}</h3>
            <ul className="text-sm text-pearl/70 space-y-2">
              {card.content.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
