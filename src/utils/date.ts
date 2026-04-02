export function formatIsoDate(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function formatHumanDate(date = new Date(), timeZone = "Asia/Shanghai"): string {
  return new Intl.DateTimeFormat("zh-CN", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}
