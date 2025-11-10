import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { api } from "../api/client";

interface Props {
  baseUrl: string;
}

type MenuItem = {
  id: number;
  name: string;
  category: string;
  dynamic_price_enabled: boolean;
  seasonal_start?: string;
  seasonal_end?: string;
  is_available: boolean;
};

type Category = {
  id: number;
  name: string;
};

type DietaryTag = {
  id: number;
  name: string;
};

export default function Dashboard({ baseUrl }: Props) {
  const { data: menuItems = [] } = useQuery<MenuItem[]>({
    queryKey: ["admin", "menu"],
    queryFn: async () => {
      const { data } = await api.get<MenuItem[]>("/menu-items/");
      return data;
    },
  });

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["admin", "categories"],
    queryFn: async () => {
      const { data } = await api.get<Category[]>("/categories/");
      return data;
    },
  });

  const { data: tags = [] } = useQuery<DietaryTag[]>({
    queryKey: ["admin", "tags"],
    queryFn: async () => {
      const { data } = await api.get<DietaryTag[]>("/dietary-tags/");
      return data;
    },
  });

  const seasonal = menuItems.filter((item) => {
    if (!(item.dynamic_price_enabled && item.seasonal_start && item.seasonal_end)) {
      return false;
    }
    const start = dayjs(item.seasonal_start);
    return start.isAfter(dayjs(), "day") || start.isSame(dayjs(), "day");
  });

  const availableCount = menuItems.filter((item) => item.is_available).length;

  const cards = [
    { label: "Menu items", value: menuItems.length },
    { label: "Available today", value: availableCount },
    { label: "Categories", value: categories.length },
    { label: "Dietary tags", value: tags.length },
  ];

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-xl font-semibold">Status overview</h2>
        <p className="text-sm text-[#b9b3a7]">
          Connected to <span className="font-mono">{baseUrl}</span>
        </p>
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {cards.map((card) => (
            <article
              key={card.label}
              className="rounded-2xl border border-[#1d1d1d] bg-[#151515] p-6 shadow-inner"
            >
              <p className="text-sm uppercase tracking-widest text-[#6d7c6f]">
                {card.label}
              </p>
              <p className="mt-3 text-3xl font-semibold text-[#f0e2d0]">
                {card.value}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <header className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Upcoming seasonal launches</h3>
          <span className="text-sm text-[#7d7c6f]">{seasonal.length} queued</span>
        </header>
        {seasonal.length ? (
          <div className="rounded-2xl border border-[#1f1f1f] bg-[#141414]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#1f1f1f] text-xs uppercase tracking-widest text-[#8f8f8f]">
                <tr>
                  <th className="px-4 py-3">Item</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Launch</th>
                  <th className="px-4 py-3">Window</th>
                </tr>
              </thead>
              <tbody>
                {seasonal.map((item) => (
                  <tr key={item.id} className="border-b border-[#1a1a1a] last:border-none">
                    <td className="px-4 py-3 text-[#f6f0e4]">{item.name}</td>
                    <td className="px-4 py-3 text-[#c9c0a5]">{item.category}</td>
                    <td className="px-4 py-3">{dayjs(item.seasonal_start).format("MMM D")}</td>
                    <td className="px-4 py-3 text-[#a0a0a0]">
                      {dayjs(item.seasonal_start).format("MMM D")} → {dayjs(item.seasonal_end).format("MMM D")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-2xl border border-[#1f1f1f] bg-[#151515] p-6 text-sm text-[#8e8e8e]">
            No seasonal menu items are scheduled yet.
          </div>
        )}
      </section>
    </div>
  );
}
