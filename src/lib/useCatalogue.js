import { useMemo, useState } from "react";
import { formGroup, isAvailable, matchesQuery, searchHaystack } from "./medicine";

/** Search + filter + pagination state shared by the homepage preview and the full stock page. */
export function useCatalogue(items = [], pageSize = 10, initialQuery = "") {
  const [query, setQueryRaw] = useState(initialQuery);
  const [category, setCategoryRaw] = useState("all");
  const [status, setStatusRaw] = useState("all"); // all | available | unavailable
  const [form, setFormRaw] = useState("all"); // all | Tablet | Capsule | Syrup | Injection | Other
  const [page, setPage] = useState(1);

  const results = useMemo(() => {
    return items
      .filter((m) => category === "all" || m.category === category)
      .filter((m) => status === "all" || isAvailable(m.status) === (status === "available"))
      .filter((m) => form === "all" || formGroup(m.form) === form)
      .filter((m) => matchesQuery(searchHaystack(m), query))
      .sort((a, b) => a.brand.localeCompare(b.brand));
  }, [items, query, category, status, form]);

  const pageCount = Math.max(1, Math.ceil(results.length / pageSize));
  const current = Math.min(page, pageCount);
  const paged = results.slice((current - 1) * pageSize, current * pageSize);

  // any filter change returns to the first page
  const wrap = (set) => (v) => {
    set(v);
    setPage(1);
  };

  const reset = () => {
    setQueryRaw("");
    setCategoryRaw("all");
    setStatusRaw("all");
    setFormRaw("all");
    setPage(1);
  };

  return {
    query, setQuery: wrap(setQueryRaw),
    category, setCategory: wrap(setCategoryRaw),
    status, setStatus: wrap(setStatusRaw),
    form, setForm: wrap(setFormRaw),
    results, paged, page: current, pageCount, setPage, pageSize, reset,
  };
}
