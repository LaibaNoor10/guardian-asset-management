export const money = (
  value,
  currency = "USD",
  locale = "en-US",
  maximumFractionDigits = 2,
) => {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits,
  }).format(Number(value) || 0);
};
