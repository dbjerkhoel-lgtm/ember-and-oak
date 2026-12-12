import type {
  CateringRequest,
  Order,
  Quote,
  QuoteLine,
  Transaction,
  TruckStop,
} from "./demo-context";

const calendar = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Los_Angeles",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const serviceTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "America/Los_Angeles",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function demoDate(offsetDays = 0, clock = new Date()) {
  const parts = calendar.formatToParts(clock);
  const part = (type: string) => Number(parts.find((item) => item.type === type)?.value);
  return new Date(Date.UTC(part("year"), part("month") - 1, part("day") + offsetDays))
    .toISOString()
    .slice(0, 10);
}

export function demoWeekday(date: string) {
  return new Intl.DateTimeFormat("en-US", { weekday: "long", timeZone: "UTC" })
    .format(new Date(`${date}T12:00:00Z`));
}

export const sampleCateringDate = (clock = new Date()) => demoDate(36, clock);

export function upcomingStops(stops: TruckStop[], clock = new Date()) {
  const today = demoDate(0, clock);
  const time = serviceTime.format(clock);
  return stops
    .filter((stop) =>
      stop.published &&
      stop.status === "Published" &&
      (stop.date > today || (stop.date === today && stop.end > time)),
    )
    .sort((first, second) => `${first.date} ${first.start}`.localeCompare(
      `${second.date} ${second.start}`,
    ));
}

type CateringPricing = Pick<
  CateringRequest,
  "packageName" | "packageRate" | "guests" | "options"
>;

export const cateringQuoteTaxRate = 0;

export function quoteLinesForRequest(request: CateringPricing): QuoteLine[] {
  const optionLines: Record<string, Pick<QuoteLine, "id" | "qty" | "unit" | "type">> = {
    "Live-fire station": { id: "live-fire", qty: 1, unit: 475, type: "service" },
    "Compostable serviceware": { id: "serviceware", qty: 1, unit: 0, type: "service" },
    "Dessert bites": { id: "dessert", qty: request.guests, unit: 6, type: "food" },
    "Service team": { id: "crew", qty: 1, unit: 640, type: "service" },
  };
  return [
    {
      id: "food",
      label: `${request.packageName} · ${request.guests} guests`,
      qty: request.guests,
      unit: request.packageRate,
      type: "food",
    },
    ...Array.from(new Set(request.options)).map((label, index): QuoteLine => ({
      ...(optionLines[label] ?? { id: `option-${index + 1}`, qty: 1, unit: 0, type: "service" }),
      label,
    })),
  ];
}

export function quoteAmount(quote: Pick<Quote, "lines" | "taxRate">) {
  const subtotal = quote.lines.reduce((sum, line) => sum + line.qty * line.unit, 0);
  return Math.round(subtotal * (1 + quote.taxRate) * 100) / 100;
}

export function cateringEstimate(request: CateringPricing) {
  return quoteAmount({ lines: quoteLinesForRequest(request), taxRate: cateringQuoteTaxRate });
}

export function foodPayment(order: Order): Transaction {
  return {
    id: `TX-${order.id}-payment`,
    date: demoDate(0, new Date(order.createdAt)),
    channel: "Food truck",
    type: "Payment",
    recordId: order.id,
    amount: order.total,
    note: "Simulated pickup payment",
  };
}

export function foodRefund(order: Order, transactions: Transaction[], clock: Date) {
  const entries = transactions.filter((entry) =>
    entry.channel === "Food truck" && entry.recordId === order.id,
  );
  const amount = Math.round(entries.reduce((sum, entry) => sum + entry.amount, 0) * 100) / 100;
  if (amount <= 0) return undefined;
  const refund: Transaction = {
    id: `TX-${order.id}-refund-${1 + entries.filter((entry) => entry.type === "Refund").length}`,
    date: demoDate(0, clock),
    channel: "Food truck",
    type: "Refund",
    recordId: order.id,
    amount: -amount,
    note: "Simulated pickup refund after cancellation",
  };
  return refund;
}
