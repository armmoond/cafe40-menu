import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import isBetween from "dayjs/plugin/isBetween";
import { api } from "../api/client";
import { useMemo, useState } from "react";

dayjs.extend(isBetween);

type DietaryTag = { id: number; name: string };

type MenuItem = {
  id: number;
  name: string;
  description?: string;
  category: string | number;
  base_price: string;
  current_price: string;
  dynamic_price_enabled: boolean;
  dynamic_price?: string;
  seasonal_start?: string;
  seasonal_end?: string;
  image?: string;
  dietary_tags: DietaryTag[];
  is_available: boolean;
};

interface Props {
  baseUrl: string;
}

export default function MenuGrid({ baseUrl }: Props) {
  const [categoryFilter, setCategoryFilter] = useState<string>("");
  const [tagFilter, setTagFilter] = useState<string>("");
  const [notes, setNotes] = useState<Record<number, boolean>>({});

  const { data, isLoading, isError, error } = useQuery<MenuItem[]>({
    queryKey: ["menu-items", baseUrl],
    queryFn: async () => {
      const { data } = await api.get<MenuItem[]>("/menu-items/");
      return data;
    },
  });

  const categories = useMemo(() => {
    return Array.from(new Set((data ?? []).map((item) => item.category)));
  }, [data]);

  const tags = useMemo(() => {
    const map = new Map<number, string>();
    (data ?? []).forEach((item) =>
      (item.dietary_tags ?? []).forEach((tag) => map.set(tag.id, tag.name))
    );
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [data]);

  const filteredItems = useMemo(() => {
    return (data ?? []).filter((item) => {
      const categoryMatch = !categoryFilter || `${item.category}` === categoryFilter;
      const tagMatch =
        !tagFilter ||
        (item.dietary_tags ?? []).some((tag) => `${tag.id}` === tagFilter);
      return categoryMatch && tagMatch;
    });
  }, [data, categoryFilter, tagFilter]);

  if (isLoading) {
    return (
      <section id="menu" className="py-16">
        <div className="text-center text-pearl/60">در حال بارگذاری منو...</div>
      </section>
    );
  }

  if (isError) {
    return (
      <section id="menu" className="py-16">
        <div className="alert alert-warning">{(error as Error).message}</div>
      </section>
    );
  }

  return (
    <section id="menu" className="py-16 space-y-12">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <div>
          <span className="uppercase tracking-[0.45em] text-xs text-lux-gold/80">
            Digital Collection
          </span>
          <h2 className="mt-3 text-3xl md:text-4xl font-light text-pearl">منو‌ی کافه ۴۰</h2>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <select
            className="form-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="">All categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <select
            className="form-select"
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value)}
          >
            <option value="">All dietary tags</option>
            {tags.map((tag) => (
              <option key={tag.id} value={tag.id}>
                {tag.name}
              </option>
            ))}
          </select>
        </div>
      </div>
        <div className="divider-lux" />

      {!filteredItems.length ? (
        <div className="alert alert-info">آیتمی با فیلترهای انتخابی یافت نشد.</div>
      ) : (
        <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
          {filteredItems.map((item) => {
            const isSeasonal =
              item.dynamic_price_enabled &&
              item.seasonal_start &&
              item.seasonal_end &&
              dayjs().isBetween(item.seasonal_start, item.seasonal_end, "day", "[]");

            const displayPrice = isSeasonal && item.dynamic_price
              ? `${item.dynamic_price} Toman`
              : `${item.current_price} Toman`;

            return (
              <article
                key={item.id}
                className="card-elevated overflow-hidden flex flex-col"
              >
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-48 w-full object-cover object-center"
                  />
                ) : (
                  <div className="h-48 w-full bg-gradient-to-br from-rolex-green/40 via-[#1a201d] to-onyx flex items-center justify-center">
                    <span className="text-xs uppercase tracking-[0.4em] text-pearl/40">
                      Cafe 40
                    </span>
                  </div>
                )}
                <div className="p-6 flex flex-col gap-4 flex-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-semibold text-pearl">{item.name}</h3>
                      <span className="text-xs uppercase tracking-widest text-pearl/40">
                        {item.category}
                      </span>
                    </div>
                    <span
                      className={`text-[11px] px-3 py-1 rounded-full border ${
                        item.is_available
                          ? "border-rolex-green text-lux-gold bg-rolex-green/20"
                          : "border-white/20 text-pearl/40 bg-transparent"
                      }`}
                    >
                      {item.is_available ? "Available" : "Unavailable"}
                    </span>
                  </div>
                  <p className="text-sm text-pearl/70 leading-7 flex-1">
                    {item.description}
                  </p>
                  <div className="flex justify-between items-center pt-2">
                    <span className="text-xl font-semibold text-lux-gold">{displayPrice}</span>
                    {isSeasonal && (
                      <span className="text-xs uppercase tracking-[0.3em] text-lux-gold-light">
                        Seasonal
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {(item.dietary_tags ?? []).map((tag) => (
                      <span key={tag.id} className="badge-tag">
                        {tag.name}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
