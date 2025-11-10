import { FormEvent, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import dayjs from "dayjs";
import { api } from "../api/client";

type MenuItem = {
  id: number;
  name: string;
  category: number | string;
  description?: string;
  base_price: string;
  dynamic_price_enabled: boolean;
  dynamic_price?: string;
  seasonal_start?: string;
  seasonal_end?: string;
  is_available: boolean;
  dietary_tags: { id: number; name: string }[];
};

type Category = {
  id: number;
  name: string;
};

type DietaryTag = {
  id: number;
  name: string;
};

export default function MenuManager() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    name: "",
    category: "",
    description: "",
    base_price: "0",
    dynamic_price_enabled: false,
    dynamic_price: "",
    seasonal_start: "",
    seasonal_end: "",
    dietary_tags: [] as number[],
  });

  const { data: items = [] } = useQuery<MenuItem[]>({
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

  const createMutation = useMutation({
    mutationFn: async () => {
      const payload: Record<string, unknown> = {
        name: form.name,
        category: Number(form.category),
        description: form.description,
        base_price: form.base_price,
        dynamic_price_enabled: form.dynamic_price_enabled,
        dietary_tags: form.dietary_tags,
      };

      if (form.dynamic_price_enabled) {
        payload.dynamic_price = form.dynamic_price || undefined;
        payload.seasonal_start = form.seasonal_start || undefined;
        payload.seasonal_end = form.seasonal_end || undefined;
      }

      await api.post("/menu-items/", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "menu"] });
      setForm({
        name: "",
        category: "",
        description: "",
        base_price: "0",
        dynamic_price_enabled: false,
        dynamic_price: "",
        seasonal_start: "",
        seasonal_end: "",
        dietary_tags: [],
      });
    },
  });

  const toggleAvailability = useMutation({
    mutationFn: async ({ id, is_available }: { id: number; is_available: boolean }) => {
      await api.patch(`/menu-items/${id}/`, { is_available });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "menu"] }),
  });

  const seasonalItems = useMemo(
    () =>
      items.filter(
        (item) =>
          item.dynamic_price_enabled && item.seasonal_start && dayjs(item.seasonal_end).isAfter(dayjs(), "day")
      ),
    [items]
  );

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    createMutation.mutate();
  };

  const handleTagToggle = (id: number) => {
    setForm((prev) => {
      const exists = prev.dietary_tags.includes(id);
      return {
        ...prev,
        dietary_tags: exists ? prev.dietary_tags.filter((tag) => tag !== id) : [...prev.dietary_tags, id],
      };
    });
  };

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-xl font-semibold">Menu manager</h2>
        <p className="text-sm text-[#8f8b7c]">
          Create, update, and monitor customer-facing menu items.
        </p>
      </header>

      <section className="rounded-2xl border border-[#1c1c1c] bg-[#151515] p-6">
        <h3 className="text-lg font-medium">Add menu item</h3>
        <form className="mt-4 grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-[#7e7e7e]" htmlFor="item-name">
              Name
            </label>
            <input
              id="item-name"
              className="w-full rounded-xl border border-[#2a2a2a] bg-[#0f0f0f] px-4 py-2 text-sm focus:border-[#24402e] focus:outline-none"
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-[#7e7e7e]" htmlFor="item-category">
              Category
            </label>
            <select
              id="item-category"
              className="w-full rounded-xl border border-[#2a2a2a] bg-[#0f0f0f] px-4 py-2 text-sm focus:border-[#24402e] focus:outline-none"
              value={form.category}
              onChange={(event) => setForm((prev) => ({ ...prev, category: event.target.value }))}
              required
            >
              <option value="">Select…</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-[#7e7e7e]" htmlFor="item-price">
              Base price
            </label>
            <input
              id="item-price"
              type="number"
              step="0.01"
              min={0}
              className="w-full rounded-xl border border-[#2a2a2a] bg-[#0f0f0f] px-4 py-2 text-sm focus:border-[#24402e] focus:outline-none"
              value={form.base_price}
              onChange={(event) => setForm((prev) => ({ ...prev, base_price: event.target.value }))}
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-[#7e7e7e]" htmlFor="dynamic-enabled">
              Dynamic pricing
            </label>
            <div className="flex items-center gap-3">
              <input
                id="dynamic-enabled"
                type="checkbox"
                checked={form.dynamic_price_enabled}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, dynamic_price_enabled: event.target.checked }))
                }
              />
              <span className="text-xs text-[#bdb7a6]">Enable seasonal price window</span>
            </div>
          </div>

          {form.dynamic_price_enabled && (
            <>
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-[#7e7e7e]" htmlFor="dynamic-price">
                  Seasonal price
                </label>
                <input
                  id="dynamic-price"
                  type="number"
                  step="0.01"
                  min={0}
                  className="w-full rounded-xl border border-[#2a2a2a] bg-[#0f0f0f] px-4 py-2 text-sm focus:border-[#24402e] focus:outline-none"
                  value={form.dynamic_price}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, dynamic_price: event.target.value }))
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-[#7e7e7e]" htmlFor="start-date">
                  Seasonal start
                </label>
                <input
                  id="start-date"
                  type="date"
                  className="w-full rounded-xl border border-[#2a2a2a] bg-[#0f0f0f] px-4 py-2 text-sm focus:border-[#24402e] focus:outline-none"
                  value={form.seasonal_start}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, seasonal_start: event.target.value }))
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-[#7e7e7e]" htmlFor="end-date">
                  Seasonal end
                </label>
                <input
                  id="end-date"
                  type="date"
                  className="w-full rounded-xl border border-[#2a2a2a] bg-[#0f0f0f] px-4 py-2 text-sm focus:border-[#24402e] focus:outline-none"
                  value={form.seasonal_end}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, seasonal_end: event.target.value }))
                  }
                  required
                />
              </div>
            </>
          )}

          <div className="md:col-span-2 space-y-2">
            <label className="text-xs uppercase tracking-widest text-[#7e7e7e]" htmlFor="item-description">
              Description
            </label>
            <textarea
              id="item-description"
              className="w-full rounded-xl border border-[#2a2a2a] bg-[#0f0f0f] px-4 py-2 text-sm focus:border-[#24402e] focus:outline-none"
              rows={3}
              value={form.description}
              onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
            />
          </div>

          <div className="md:col-span-2 space-y-2">
            <span className="text-xs uppercase tracking-widest text-[#7e7e7e]">Dietary tags</span>
            <div className="flex flex-wrap gap-3">
              {tags.map((tag) => {
                const checked = form.dietary_tags.includes(tag.id);
                return (
                  <label key={tag.id} className="flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => handleTagToggle(tag.id)}
                    />
                    <span>{tag.name}</span>
                  </label>
                );
              })}
              {!tags.length && <span className="text-xs text-[#6f6f6f]">No tags defined yet.</span>}
            </div>
          </div>

          <button
            type="submit"
            className="md:col-span-2 rounded-full bg-[#24402e] px-6 py-2 text-sm font-semibold uppercase tracking-widest text-white transition hover:bg-[#1b2f22]"
            disabled={createMutation.isPending}
          >
            {createMutation.isPending ? "Saving…" : "Publish item"}
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-[#1c1c1c] bg-[#151515]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#1c1c1c] text-xs uppercase tracking-widest text-[#808080]">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Base</th>
              <th className="px-4 py-3">Dynamic window</th>
              <th className="px-4 py-3">Availability</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="border-b border-[#1b1b1b] last:border-none">
                <td className="px-4 py-3 text-[#f6f0e4]">
                  <div className="font-medium">{item.name}</div>
                  <div className="text-xs text-[#7a7a7a]">
                    {item.dietary_tags.map((tag) => tag.name).join(", ") || "No tags"}
                  </div>
                </td>
                <td className="px-4 py-3 text-[#c9c0a5]">{item.category}</td>
                <td className="px-4 py-3">{item.base_price}</td>
                <td className="px-4 py-3 text-[#a0a0a0]">
                  {item.dynamic_price_enabled && item.seasonal_start && item.seasonal_end ? (
                    <span>
                      {item.dynamic_price ?? "—"} • {dayjs(item.seasonal_start).format("MMM D")} →
                      {" "}
                      {dayjs(item.seasonal_end).format("MMM D")}
                    </span>
                  ) : (
                    "—"
                  )}
                </td>
                <td className="px-4 py-3">
                  <label className="inline-flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={item.is_available}
                      onChange={(event) =>
                        toggleAvailability.mutate({
                          id: item.id,
                          is_available: event.target.checked,
                        })
                      }
                    />
                    {item.is_available ? "Visible" : "Hidden"}
                  </label>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="rounded-2xl border border-[#1c1c1c] bg-[#151515] p-6">
        <h3 className="text-lg font-medium">Active seasonal campaigns</h3>
        {seasonalItems.length ? (
          <ul className="mt-4 space-y-2 text-sm text-[#bdb7a6]">
            {seasonalItems.map((item) => (
              <li key={item.id}>
                {item.name} • {dayjs(item.seasonal_start).format("MMM D")} → {dayjs(item.seasonal_end).format("MMM D")}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-[#707070]">No live seasonal items.</p>
        )}
      </section>
    </div>
  );
}
