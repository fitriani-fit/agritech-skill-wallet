export const money = (n) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n || 0);

export const num = (n, d = 2) => new Intl.NumberFormat("en-US", { maximumFractionDigits: d }).format(n || 0);

export const dateText = (d) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "-");

export const dateInput = (d) => (d ? new Date(d).toISOString().slice(0, 10) : "");

export const today = () => new Date().toISOString().slice(0, 10);

export const label = (s) => (s || "").replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
