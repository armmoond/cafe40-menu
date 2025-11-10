import { FormEvent, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";

type DietaryTag = {
  id: number;
  name: string;
  description?: string;
  badge_color?: string;
};

export default function TagManager() {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [badge, setBadge] = useState("#24402e");

  const { data: tags = [] } = useQuery<DietaryTag[]>({
    queryKey: ["admin", "tags"],
    queryFn: async () => {
      const { data } = await api.get<DietaryTag[]>("/dietary-tags/");
      return data;
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      await api.post("/dietary-tags/", {
        name,
        description,
        badge_color: badge,
      });
    },
    onSuccess: () => {
      setName("");
      setDescription("");
      setBadge("#24402e");
      queryClient.invalidateQueries({ queryKey: ["admin", "tags"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "menu"] });
    },
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    createMutation.mutate();
  };

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-xl font-semibold">Dietary tags</h2>
        <p className="text-sm text-[#8f8b7c]">
          Describe key dietary attributes (vegan, sugar-free, seasonal) for customer-facing filters.
        </p>
      </header>

      <section className="rounded-2xl border border-[#1c1c1c] bg-[#151515] p-6">
        <h3 className="text-lg font-medium">Create tag</h3>
        <form className="mt-4 grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-[#7e7e7e]" htmlFor="tag-name">
              Name
            </label>
            <input
              id="tag-name"
              className="w-full rounded-xl border border-[#2a2a2a] bg-[#0f0f0f] px-4 py-2 text-sm focus:border-[#24402e] focus:outline-none"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-[#7e7e7e]" htmlFor="tag-color">
              Badge color
            </label>
            <input
              id="tag-color"
              type="color"
              className="h-10 w-full rounded-xl border border-[#2a2a2a] bg-[#0f0f0f]"
              value={badge}
              onChange={(event) => setBadge(event.target.value)}
            />
          </div>

          <div className="md:col-span-2 space-y-2">
            <label className="text-xs uppercase tracking-widest text-[#7e7e7e]" htmlFor="tag-description">
              Description
            </label>
            <textarea
              id="tag-description"
              className="w-full rounded-xl border border-[#2a2a2a] bg-[#0f0f0f] px-4 py-2 text-sm focus:border-[#24402e] focus:outline-none"
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>

          <button
            type="submit"
            className="md:col-span-2 rounded-full bg-[#24402e] px-6 py-2 text-sm font-semibold uppercase tracking-widest text-white transition hover:bg-[#1b2f22]"
            disabled={createMutation.isPending}
          >
            {createMutation.isPending ? "Saving…" : "Save tag"}
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-[#1c1c1c] bg-[#151515]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#1c1c1c] text-xs uppercase tracking-widest text-[#808080]">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Preview</th>
              <th className="px-4 py-3">Description</th>
            </tr>
          </thead>
          <tbody>
            {tags.map((tag) => (
              <tr key={tag.id} className="border-b border-[#1b1b1b] last:border-none">
                <td className="px-4 py-3 text-[#f6f0e4]">{tag.name}</td>
                <td className="px-4 py-3">
                  <span
                    className="rounded-full px-3 py-1 text-xs"
                    style={{ backgroundColor: tag.badge_color ?? "#2d5c3b", color: "#111" }}
                  >
                    {tag.name}
                  </span>
                </td>
                <td className="px-4 py-3 text-[#a0a0a0]">{tag.description ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
