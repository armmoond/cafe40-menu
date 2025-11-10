import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import isBetween from "dayjs/plugin/isBetween";
import { api } from "../api/client";

dayjs.extend(isBetween);

interface Props {
  baseUrl: string;
}

type MenuItem = {
  id: number;
  name: string;
  description?: string;
  dynamic_price_enabled: boolean;
  dynamic_price?: string;
  seasonal_start?: string;
  seasonal_end?: string;
  image?: string;
};

export default function SeasonalHighlights({ baseUrl }: Props) {
  const { data = [] } = useQuery<MenuItem[]>({
    queryKey: ["seasonal", baseUrl],
    queryFn: async () => {
      const { data } = await api.get<MenuItem[]>("/menu-items/");
      return data;
    },
  });

  const today = dayjs();
  const seasonal = data.filter(
    (item) =>
      item.dynamic_price_enabled &&
      item.seasonal_start &&
      item.seasonal_end &&
      today.isBetween(item.seasonal_start, item.seasonal_end, "day", "[]")
  );

  return (
    <section id="seasonal" className="py-16 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <span className="uppercase tracking-[0.45em] text-xs text-lux-gold/80">
            Curated for the season
          </span>
          <h2 className="mt-3 text-3xl font-light text-pearl">گزیده‌های فصلی</h2>
        </div>
        <span className="text-sm text-pearl/60">
          {seasonal.length ? `${seasonal.length} آیتم فعال` : "در حال حاضر آیتم فصلی موجود نیست"}
        </span>
      </div>
      <div className="divider-lux" />
      {seasonal.length ? (
        <div className="grid gap-8 md:grid-cols-2">
          {seasonal.map((item) => (
            <article
              key={item.id}
              className="card-elevated overflow-hidden"
            >
              {item.image ? (
                <img src={item.image} alt={item.name} className="h-48 w-full object-cover" />
              ) : (
                <div className="h-48 w-full bg-gradient-to-br from-lux-gold/25 via-[#1a201d] to-onyx flex items-center justify-center">
                  <span className="text-xs uppercase tracking-[0.4em] text-pearl/40">
                    Seasonal
                  </span>
                </div>
              )}
              <div className="p-6 space-y-4">
                <h3 className="text-xl font-semibold text-pearl">{item.name}</h3>
                <p className="text-sm text-pearl/70 leading-7">{item.description}</p>
                <div className="flex items-center justify-between text-xs uppercase tracking-[0.25em] text-lux-gold/80">
                  <span>Special price: {item.dynamic_price ?? "--"}</span>
                  <span className="text-pearl/50">
                    {item.seasonal_start} – {item.seasonal_end}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="alert alert-info">No active seasonal offers.</div>
      )}
    </section>
  );
}
