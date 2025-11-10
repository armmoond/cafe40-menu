import { FormEvent, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";

type Category = {
  id: number;
  name: string;
  description?: string;
  is_active: boolean;
  display_order: number;
};

export default function CategoryManager() {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [displayOrder, setDisplayOrder] = useState<number>(0);

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["admin", "categories"],
    queryFn: async () => {
      const { data } = await api.get<Category[]>("/categories/");
      return data;
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const payload = { name, description, display_order: displayOrder };
      await api.post("/categories/", payload);
    },
    onSuccess: () => {
      setName("");
      setDescription("");
      setDisplayOrder(0);
      queryClient.invalidateQueries({ queryKey: ["admin", "categories"] });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ id, is_active }: { id: number; is_active: boolean }) => {
      await api.patch(`/categories/${id}/`, { is_active });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "categories"] });
    },
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    createMutation.mutate();
  };

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-xl font-semibold">Categories</h2>
        <p className="text-sm text-[#8f8b7c]">
          Organize menu items into logical groups. Inactive categories remain hidden from customers.
        </p>
      </header>

      <section className="rounded-2xl border border-[#1c1c1c] bg-[#151515] p-6">
        <h3 className="text-lg font-medium">Create a new category</h3>
        <form className="mt-4 grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
          <div className="md:col-span-1 space-y-2">
            <label className="text-xs uppercase tracking-widest text-[#7e7e7e]" htmlFor="category-name">
              Name
            </label>
            <input
              id="category-name"
              className="w-full rounded-xl border border-[#2a2a2a] bg-[#0f0f0f] px-4 py-2 text-sm focus:border-[#24402e] focus:outline-none"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </div>

          <div className="md:col-span-1 space-y-2">
            <label className="text-xs uppercase tracking-widest text-[#7e7e7e]" htmlFor="category-order">
              Display order
            </label>
            <input
              id="category-order"
              type="number"
              min={0}
              className="w-full rounded-xl border border-[#2a2a2a] bg-[#0f0f0f] px-4 py-2 text-sm focus:border-[#24402e] focus:outline-none"
              value={displayOrder}
              onChange={(event) => setDisplayOrder(Number(event.target.value))}
            />
          </div>

          <div className="md:col-span-2 space-y-2">
            <label className="text-xs uppercase tracking-widest text-[#7e7e7e]" htmlFor="category-description">
              Description
            </label>
            <textarea
              id="category-description"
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
            {createMutation.isPending ? "Saving…" : "Save category"}
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-[#1c1c1c] bg-[#151515]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#1c1c1c] text-xs uppercase tracking-widest text-[#808080]">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr key={category.id} className="border-b border-[#1b1b1b] last:border-none">
                <td className="px-4 py-3 text-[#f6f0e4]">{category.name}</td>
                <td className="px-4 py-3 text-[#a0a0a0]">{category.description ?? "—"}</td>
                <td className="px-4 py-3">{category.display_order}</td>
                <td className="px-4 py-3">
                  <label className="inline-flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={category.is_active}
                      onChange={(event) =>
                        toggleMutation.mutate({ id: category.id, is_active: event.target.checked })
                      }
                    />
                    {category.is_active ? "Active" : "Inactive"}
                  </label>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
