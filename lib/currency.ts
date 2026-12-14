const DEFAULT_CURRENCY_FORMATTER = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

export const formatCurrency = (cents: number, currency = "USD") => {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
    }).format(cents / 100)
  } catch {
    return DEFAULT_CURRENCY_FORMATTER.format(cents / 100)
  }
}
