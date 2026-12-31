const dateFmt = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const inrFmt = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
});

export const formatDate = (iso) => (iso ? dateFmt.format(new Date(iso)) : "—");
export const formatINR = (n) => inrFmt.format(n);

export const STATUS = {
  in_stock: { label: "In stock", order: 0 },
  low: { label: "Limited stock", order: 1 },
  out_of_stock: { label: "Out of stock", order: 2 },
};
