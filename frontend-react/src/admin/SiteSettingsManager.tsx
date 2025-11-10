import { FormEvent, useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";

type SiteSettings = {
  id: number;
  cafe_name: string;
  contact_email?: string;
  support_phone?: string;
  announcement?: string;
  primary_menu_url?: string;
  is_accepting_orders: boolean;
};

const normalizeSettings = (payload: unknown): SiteSettings | null => {
  if (!payload) return null;
  if (Array.isArray(payload)) {
    return (payload as SiteSettings[])[0] ?? null;
  }
  if (typeof payload === "object" && payload !== null && "results" in payload) {
    const results = (payload as { results?: SiteSettings[] }).results;
    return Array.isArray(results) ? results[0] ?? null : null;
  }
  if (typeof payload === "object" && "id" in (payload as Record<string, unknown>)) {
    return payload as SiteSettings;
  }
  return null;
};

export default function SiteSettingsManager() {
  const queryClient = useQueryClient();
  const { data: settings, isFetching } = useQuery<SiteSettings | null>({
    queryKey: ["admin", "settings"],
    queryFn: async () => {
      const { data } = await api.get("/site-settings/");
      return normalizeSettings(data);
    },
  });

  const [form, setForm] = useState({
    cafe_name: "",
    contact_email: "",
    support_phone: "",
    announcement: "",
    primary_menu_url: "",
    is_accepting_orders: true,
  });

  useEffect(() => {
    if (settings) {
      setForm({
        cafe_name: settings.cafe_name ?? "",
        contact_email: settings.contact_email ?? "",
        support_phone: settings.support_phone ?? "",
        announcement: settings.announcement ?? "",
        primary_menu_url: settings.primary_menu_url ?? "",
        is_accepting_orders: settings.is_accepting_orders,
      });
    }
  }, [settings]);

  const createMutation = useMutation({
    mutationFn: async () => {
      await api.post("/site-settings/", form);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "settings"] }),
  });

  const updateMutation = useMutation({
    mutationFn: async () => {
      if (!settings) return;
      await api.patch(`/site-settings/${settings.id}/`, form);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "settings"] }),
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (settings?.id) {
      updateMutation.mutate();
    } else {
      createMutation.mutate();
    }
  };

  const loading = isFetching || createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-xl font-semibold">Brand configuration</h2>
        <p className="text-sm text-[#8f8b7c]">
          Control site-wide messaging, QR target URL, and ordering state.
        </p>
      </header>

      <section className="rounded-2xl border border-[#1c1c1c] bg-[#151515] p-6">
        <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-[#7e7e7e]" htmlFor="settings-name">
              Cafe name
            </label>
            <input
              id="settings-name"
              className="w-full rounded-xl border border-[#2a2a2a] bg-[#0f0f0f] px-4 py-2 text-sm focus:border-[#24402e] focus:outline-none"
              value={form.cafe_name}
              onChange={(event) => setForm((prev) => ({ ...prev, cafe_name: event.target.value }))}
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-[#7e7e7e]" htmlFor="settings-email">
              Contact email
            </label>
            <input
              id="settings-email"
              type="email"
              className="w-full rounded-xl border border-[#2a2a2a] bg-[#0f0f0f] px-4 py-2 text-sm focus:border-[#24402e] focus:outline-none"
              value={form.contact_email}
              onChange={(event) => setForm((prev) => ({ ...prev, contact_email: event.target.value }))}
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-[#7e7e7e]" htmlFor="settings-phone">
              Support phone
            </label>
            <input
              id="settings-phone"
              className="w-full rounded-xl border border-[#2a2a2a] bg-[#0f0f0f] px-4 py-2 text-sm focus:border-[#24402e] focus:outline-none"
              value={form.support_phone}
              onChange={(event) => setForm((prev) => ({ ...prev, support_phone: event.target.value }))}
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-[#7e7e7e]" htmlFor="settings-menu">
              Public menu URL
            </label>
            <input
              id="settings-menu"
              type="url"
              className="w-full rounded-xl border border-[#2a2a2a] bg-[#0f0f0f] px-4 py-2 text-sm focus:border-[#24402e] focus:outline-none"
              value={form.primary_menu_url}
              onChange={(event) => setForm((prev) => ({ ...prev, primary_menu_url: event.target.value }))}
            />
          </div>

          <div className="md:col-span-2 space-y-2">
            <label className="text-xs uppercase tracking-widest text-[#7e7e7e]" htmlFor="settings-announcement">
              Announcement banner
            </label>
            <textarea
              id="settings-announcement"
              className="w-full rounded-xl border border-[#2a2a2a] bg-[#0f0f0f] px-4 py-2 text-sm focus:border-[#24402e] focus:outline-none"
              rows={3}
              value={form.announcement}
              onChange={(event) => setForm((prev) => ({ ...prev, announcement: event.target.value }))}
            />
          </div>

          <div className="space-y-2">
            <span className="text-xs uppercase tracking-widest text-[#7e7e7e]">Order intake</span>
            <label className="flex items-center gap-3 text-xs">
              <input
                type="checkbox"
                checked={form.is_accepting_orders}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, is_accepting_orders: event.target.checked }))
                }
              />
              Accepting new orders
            </label>
          </div>

          <button
            type="submit"
            className="md:col-span-2 rounded-full bg-[#24402e] px-6 py-2 text-sm font-semibold uppercase tracking-widest text-white transition hover:bg-[#1b2f22]"
            disabled={loading}
          >
            {loading ? "Saving…" : settings?.id ? "Update settings" : "Create settings"}
          </button>
        </form>
      </section>
    </div>
  );
}
