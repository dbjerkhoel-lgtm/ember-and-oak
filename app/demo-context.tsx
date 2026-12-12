"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import {
  cateringEstimate,
  cateringQuoteTaxRate,
  demoDate,
  demoWeekday,
  foodPayment,
  foodRefund,
  quoteAmount,
  quoteLinesForRequest,
  sampleCateringDate,
  upcomingStops,
} from "./demo-rules";

export {
  cateringEstimate,
  cateringQuoteTaxRate,
  demoDate,
  quoteAmount,
  quoteLinesForRequest,
  sampleCateringDate,
  upcomingStops,
} from "./demo-rules";

export type MenuCategory =
  | "Fire-Grilled Favorites"
  | "Sandwiches & Handhelds"
  | "Sides"
  | "Drinks"
  | "Seasonal Specials";
export type PublishStatus = "Published" | "Hidden" | "Archived";
export type MenuItem = {
  id: string;
  name: string;
  category: MenuCategory;
  description: string;
  price: number;
  image?: string;
  imagePosition?: string;
  available: boolean;
  featured: boolean;
  status: PublishStatus;
  displayOrder: number;
  maxQuantity: number;
  options?: {
    id?: string;
    name: string;
    values: { label: string; price: number }[];
    required?: boolean;
  }[];
  addons?: { label: string; price: number }[];
};
export type CartLine = {
  id: string;
  menuItemId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  options: { label: string; value: string; price: number }[];
  addons: { label: string; price: number }[];
  notes: string;
};
export const defaultTruckAnnouncement = "Tonight · Riverlight Market · 5–9 PM";
export type OrderStatus =
  | "Order Received"
  | "Confirmed"
  | "Preparing"
  | "Ready for Pickup"
  | "Completed"
  | "Cancelled";
export type Order = {
  id: string;
  customerId: string;
  customerName: string;
  email: string;
  phone: string;
  locationId: string;
  pickupWindow: string;
  pickupDate?: string;
  pickupLocation?: string;
  createdAt: string;
  status: OrderStatus;
  lines: CartLine[];
  subtotal: number;
  tax: number;
  total: number;
  notes: string;
  statusHistory: { status: OrderStatus; at: string; actor: string }[];
};
export type CateringStatus =
  "New" | "Reviewing" | "Quoted" | "Approved" | "Booked" | "Not Proceeding";
export type CateringRequest = {
  id: string;
  customerId: string;
  name: string;
  email: string;
  phone: string;
  eventType: string;
  date: string;
  time: string;
  guests: number;
  packageId: string;
  packageName: string;
  packageRate: number;
  options: string[];
  location: string;
  notes: string;
  estimate: number;
  status: CateringStatus;
  createdAt: string;
};
export type QuoteLine = {
  id: string;
  label: string;
  qty: number;
  unit: number;
  type: "food" | "service" | "fee";
};
export type Quote = {
  id: string;
  requestId: string;
  version: number;
  status: "Draft" | "Sent" | "Approved" | "Revised";
  lines: QuoteLine[];
  taxRate: number;
  createdAt: string;
  approvedSnapshot?: {
    version: number;
    lines: QuoteLine[];
    taxRate: number;
    total: number;
    approvedAt: string;
  };
};
export type BookingStatus =
  | "Requested"
  | "Tentative"
  | "Confirmed"
  | "In Progress"
  | "Completed"
  | "Cancelled";
export type Booking = {
  id: string;
  requestId: string;
  quoteId: string;
  customerId?: string;
  eventType: string;
  date: string;
  time: string;
  endTime: string;
  guests: number;
  location: string;
  packageId?: string;
  serviceOptions: string[];
  notes: string;
  status: BookingStatus;
  archived: boolean;
  staffIds: string[];
  timeline: string[];
  total: number;
  deposit: number;
  balance: number;
  resource: "Truck" | "Catering Crew";
};
export type PickupWindow = { label: string; capacity: number };
export type TruckStop = {
  id: string;
  name: string;
  event: string;
  description: string;
  date: string;
  start: string;
  end: string;
  address: string;
  availability: "Open" | "Limited" | "Sold Out";
  ordering: boolean;
  published: boolean;
  status: "Published" | "Hidden" | "Cancelled" | "Archived";
  menuIds: string[];
  pickupWindows: PickupWindow[];
  capacity: number;
  cutoffMinutes: number;
  paused: boolean;
};
export type Transaction = {
  id: string;
  date: string;
  channel: "Food truck" | "Catering";
  type: "Payment" | "Deposit" | "Final payment" | "Refund";
  recordId: string;
  amount: number;
  note: string;
};
export type TeamMember = {
  id: string;
  name: string;
  role:
    | "Owner"
    | "Manager"
    | "Kitchen Staff"
    | "Catering Coordinator"
    | "Event Staff";
  status: "Active" | "Pending" | "Revoked";
  permissions: Record<string, string[]>;
};
export type AuditEntry = {
  id: string;
  at: string;
  actor: string;
  workspace: string;
  action: string;
  record: string;
  before?: string;
  after?: string;
};
export type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  source: string;
  notes: { id: string; text: string; at: string; actor: string }[];
  activity: { at: string; label: string; record: string }[];
};
export type DemoState = {
  schemaVersion: 4;
  seedClock?: string;
  menu: MenuItem[];
  cart: CartLine[];
  orders: Order[];
  catering: CateringRequest[];
  quotes: Quote[];
  bookings: Booking[];
  stops: TruckStop[];
  availability: {
    id: string;
    date: string;
    reason: string;
    blocked: boolean;
    capacity: number;
  }[];
  transactions: Transaction[];
  team: TeamMember[];
  customers: Customer[];
  audit: AuditEntry[];
  cms: {
    heroTitle: string;
    heroBody: string;
    story: string;
    announcement: string;
    published: boolean;
    navVisibility: Record<string, boolean>;
    seoTitle: string;
    seoDescription: string;
    heroImage: string;
  };
  media: {
    id: string;
    name: string;
    data: string;
    alt: string;
    status: "Published" | "Hidden" | "Archived";
  }[];
  actingMemberId: string;
};

const now = () => new Date().toISOString();
const clone = <T,>(value: T): T => structuredClone(value);
const money = (n: number) => Math.round(n * 100) / 100;

export const packages = [
  {
    id: "gather",
    name: "Gather Around",
    description:
      "Two fire-grilled mains, two seasonal sides, house sauces and serviceware.",
    rate: 28,
  },
  {
    id: "feast",
    name: "Ember Feast",
    description:
      "Three mains, three sides, composed salads, dessert bites and staffed buffet service.",
    rate: 42,
  },
  {
    id: "truck",
    name: "The Rolling Hearth",
    description:
      "Private truck service with a focused menu, service team and two-hour window.",
    rate: 36,
  },
];

const samplePackage = packages.find((entry) => entry.id === "feast")!;
export const sampleCateringPricing = {
  guests: 86,
  packageId: samplePackage.id,
  packageName: samplePackage.name,
  packageRate: samplePackage.rate,
  options: ["Live-fire station", "Compostable serviceware", "Service team"],
};

export const initialState: DemoState = {
  schemaVersion: 4,
  menu: [
    {
      id: "brisket",
      name: "Ember-Glazed Brisket",
      category: "Sandwiches & Handhelds",
      description:
        "Oak-smoked brisket, ember glaze, charred scallion slaw, pickled red onion, toasted potato roll.",
      price: 17,
      image: "/brisket-sandwich.webp",
      imagePosition: "50% 50%",
      available: true,
      featured: true,
      status: "Published",
      displayOrder: 1,
      maxQuantity: 8,
      options: [
        {
          id: "heat",
          name: "Heat",
          required: true,
          values: [
            { label: "Warm glow", price: 0 },
            { label: "Hot ember", price: 0 },
            { label: "Full flame", price: 0 },
          ],
        },
        {
          id: "portion",
          name: "Portion",
          values: [
            { label: "Classic", price: 0 },
            { label: "Pitmaster double", price: 6 },
          ],
        },
      ],
      addons: [
        { label: "Smoked cheddar", price: 2 },
        { label: "Extra brisket", price: 5 },
        { label: "Gluten-conscious bun", price: 2 },
      ],
    },
    {
      id: "chicken-bowl",
      name: "Fire-Roasted Chicken Bowl",
      category: "Fire-Grilled Favorites",
      description:
        "Flame-grilled chicken thigh, herbed farro, charred corn, blistered peppers and smoked-pepper crema.",
      price: 16,
      image: "/fire-chicken-bowl.webp",
      imagePosition: "50% 50%",
      available: true,
      featured: true,
      status: "Published",
      displayOrder: 2,
      maxQuantity: 8,
      options: [
        {
          id: "base",
          name: "Base",
          required: true,
          values: [
            { label: "Herbed farro", price: 0 },
            { label: "Greens", price: 0 },
            { label: "Half + half", price: 1 },
          ],
        },
      ],
      addons: [
        { label: "Avocado", price: 3 },
        { label: "Extra chicken", price: 5 },
      ],
    },
    {
      id: "oak-burger",
      name: "Oakfire Double",
      category: "Sandwiches & Handhelds",
      description:
        "Two smashed beef patties, aged cheddar, ember onions, oak sauce and bread-and-butter pickles.",
      price: 16.5,
      image: "/oakfire-double.webp",
      imagePosition: "50% 50%",
      available: true,
      featured: true,
      status: "Published",
      displayOrder: 3,
      maxQuantity: 8,
      options: [
        {
          id: "cook",
          name: "Cook",
          required: true,
          values: [
            { label: "Classic", price: 0 },
            { label: "No pink", price: 0 },
          ],
        },
      ],
      addons: [
        { label: "Add bacon", price: 3 },
        { label: "Extra patty", price: 4 },
      ],
    },
    {
      id: "mushroom",
      name: "Coal-Roasted Mushroom Melt",
      category: "Sandwiches & Handhelds",
      description:
        "Lion's mane and oyster mushrooms, smoked provolone, pepper relish and oak aioli.",
      price: 15,
      image: "/mushroom-melt.webp",
      imagePosition: "50% 50%",
      available: true,
      featured: false,
      status: "Published",
      displayOrder: 4,
      maxQuantity: 8,
      addons: [{ label: "Extra mushrooms", price: 4 }],
    },
    {
      id: "ribs",
      name: "Copper Lacquer Ribs",
      category: "Fire-Grilled Favorites",
      description:
        "Sticky pork ribs, toasted spice, burnt citrus and cider pickles.",
      price: 19,
      image: "/copper-ribs.webp",
      imagePosition: "50% 50%",
      available: true,
      featured: false,
      status: "Published",
      displayOrder: 5,
      maxQuantity: 4,
      options: [
        {
          id: "portion",
          name: "Portion",
          required: true,
          values: [
            { label: "Half rack", price: 0 },
            { label: "Full rack", price: 12 },
          ],
        },
      ],
    },
    {
      id: "corn",
      name: "Coal-Kissed Corn",
      category: "Sides",
      description: "Charred sweet corn, lime butter, chile crunch and cotija.",
      price: 7,
      image: "/coal-corn.webp",
      imagePosition: "50% 50%",
      available: true,
      featured: false,
      status: "Published",
      displayOrder: 6,
      maxQuantity: 12,
    },
    {
      id: "potatoes",
      name: "Ember Potatoes",
      category: "Sides",
      description:
        "Crisp smashed potatoes, smoked salt, rosemary and garlic crema.",
      price: 7,
      image: "/ember-potatoes.webp",
      imagePosition: "50% 50%",
      available: true,
      featured: false,
      status: "Published",
      displayOrder: 7,
      maxQuantity: 12,
    },
    {
      id: "tea",
      name: "Burnt Citrus Tea",
      category: "Drinks",
      description:
        "Black tea, charred orange, lemon and raw sugar. Served cold.",
      price: 5,
      image: "/burnt-citrus-tea.webp",
      imagePosition: "50% 50%",
      available: true,
      featured: false,
      status: "Published",
      displayOrder: 8,
      maxQuantity: 12,
    },
    {
      id: "sparkler",
      name: "Copper Sparkler",
      category: "Drinks",
      description: "Ginger, blood orange, rosemary and sparkling water.",
      price: 6,
      image: "/copper-sparkler.webp",
      imagePosition: "50% 50%",
      available: true,
      featured: false,
      status: "Published",
      displayOrder: 9,
      maxQuantity: 12,
    },
    {
      id: "peach",
      name: "Fire-Roasted Peach Shortcake",
      category: "Seasonal Specials",
      description:
        "Warm peaches, cornmeal biscuit, vanilla cream and smoked honey.",
      price: 9,
      image: "/peach-shortcake.webp",
      imagePosition: "50% 50%",
      available: true,
      featured: false,
      status: "Published",
      displayOrder: 10,
      maxQuantity: 8,
    },
  ],
  cart: [],
  orders: [
    {
      id: "EO-1048",
      customerId: "cus-mara",
      customerName: "Mara Chen",
      email: "mara@example.test",
      phone: "(555) 014-0182",
      locationId: "stop-river",
      pickupWindow: "6:20–6:35 PM",
      createdAt: "2026-10-09T17:42:00.000Z",
      status: "Preparing",
      lines: [
        {
          id: "line-1",
          menuItemId: "brisket",
          name: "Ember-Glazed Brisket",
          quantity: 2,
          unitPrice: 17,
          options: [{ label: "Heat", value: "Hot ember", price: 0 }],
          addons: [{ label: "Smoked cheddar", price: 2 }],
          notes: "One without onions",
        },
      ],
      subtotal: 38,
      tax: 3.14,
      total: 41.14,
      notes: "One without onions",
      statusHistory: [
        {
          status: "Order Received",
          at: "2026-10-09T17:42:00.000Z",
          actor: "Mara Chen",
        },
        {
          status: "Confirmed",
          at: "2026-10-09T17:46:00.000Z",
          actor: "Dana Vale",
        },
        {
          status: "Preparing",
          at: "2026-10-09T18:03:00.000Z",
          actor: "Luis Moreno",
        },
      ],
    },
    {
      id: "EO-1047",
      customerId: "cus-dev",
      customerName: "Dev Brooks",
      email: "dev@example.test",
      phone: "(555) 014-0177",
      locationId: "stop-river",
      pickupWindow: "6:05–6:20 PM",
      createdAt: "2026-10-09T17:31:00.000Z",
      status: "Ready for Pickup",
      lines: [
        {
          id: "line-2",
          menuItemId: "chicken-bowl",
          name: "Fire-Roasted Chicken Bowl",
          quantity: 1,
          unitPrice: 16,
          options: [{ label: "Base", value: "Half + half", price: 1 }],
          addons: [],
          notes: "",
        },
      ],
      subtotal: 17,
      tax: 1.4,
      total: 18.4,
      notes: "",
      statusHistory: [
        {
          status: "Order Received",
          at: "2026-10-09T17:31:00.000Z",
          actor: "Dev Brooks",
        },
        {
          status: "Confirmed",
          at: "2026-10-09T17:36:00.000Z",
          actor: "Dana Vale",
        },
        {
          status: "Preparing",
          at: "2026-10-09T17:49:00.000Z",
          actor: "Luis Moreno",
        },
        {
          status: "Ready for Pickup",
          at: "2026-10-09T18:00:00.000Z",
          actor: "Luis Moreno",
        },
      ],
    },
  ],
  catering: [
    {
      id: "CAT-208",
      customerId: "cus-avery",
      name: "Avery Jordan",
      email: "avery@example.test",
      phone: "(555) 014-0228",
      eventType: "Wedding",
      date: "2026-11-14",
      time: "17:00",
      ...sampleCateringPricing,
      options: [...sampleCateringPricing.options],
      location: "Cedar & Stone Hall — fictional venue",
      notes: "Outdoor cocktail hour before dinner.",
      estimate: cateringEstimate(sampleCateringPricing),
      status: "Reviewing",
      createdAt: "2026-10-08T20:14:00.000Z",
    },
  ],
  quotes: [],
  bookings: [
    {
      id: "BOOK-312",
      requestId: "CAT-190",
      quoteId: "QUOTE-171",
      customerId: "cus-northline",
      eventType: "Corporate Event",
      date: "2026-10-18",
      time: "12:00",
      endTime: "14:00",
      guests: 120,
      location: "Northline Studio — fictional venue",
      packageId: "truck",
      serviceOptions: ["Live-fire station"],
      notes: "Service entrance opens at 10:30.",
      status: "Confirmed",
      archived: false,
      staffIds: ["tm-dana", "tm-ines", "tm-luis"],
      timeline: [
        "09:00 Load truck",
        "10:30 Arrive + set",
        "12:00 Service",
        "14:00 Breakdown",
      ],
      total: 5680,
      deposit: 1420,
      balance: 4260,
      resource: "Truck",
    },
    {
      id: "BOOK-309",
      requestId: "CAT-187",
      quoteId: "QUOTE-168",
      customerId: "cus-jules",
      eventType: "Birthday",
      date: "2026-10-24",
      time: "17:30",
      endTime: "20:00",
      guests: 54,
      location: "Private residence — fictional",
      packageId: "gather",
      serviceOptions: ["Service team"],
      notes: "Tentative backyard service.",
      status: "Tentative",
      archived: false,
      staffIds: ["tm-ines", "tm-sage"],
      timeline: ["15:30 Prep", "16:30 Arrive", "17:30 Service"],
      total: 2484,
      deposit: 0,
      balance: 2484,
      resource: "Catering Crew",
    },
  ],
  stops: [
    {
      id: "stop-river",
      name: "Riverlight Market",
      event: "Thursday Fire Table",
      description: "Dinner service beside the fictional river walk.",
      date: "2026-10-09",
      start: "17:00",
      end: "21:00",
      address: "18 Lantern Row, Alder Bay · fictional",
      availability: "Open",
      ordering: true,
      published: true,
      status: "Published",
      menuIds: [],
      pickupWindows: [
        { label: "5:20–5:35 PM", capacity: 8 },
        { label: "5:35–5:50 PM", capacity: 8 },
        { label: "6:05–6:20 PM", capacity: 8 },
        { label: "6:20–6:35 PM", capacity: 8 },
      ],
      capacity: 32,
      cutoffMinutes: 20,
      paused: false,
    },
    {
      id: "stop-foundry",
      name: "Foundry Courtyard",
      event: "Friday Night Pop-Up",
      description: "A fictional courtyard pop-up with counter pickup.",
      date: "2026-10-10",
      start: "16:30",
      end: "20:30",
      address: "440 Copper Way, Alder Bay · fictional",
      availability: "Open",
      ordering: true,
      published: true,
      status: "Published",
      menuIds: [],
      pickupWindows: [
        { label: "5:00–5:15 PM", capacity: 10 },
        { label: "5:15–5:30 PM", capacity: 10 },
        { label: "5:30–5:45 PM", capacity: 10 },
      ],
      capacity: 30,
      cutoffMinutes: 25,
      paused: false,
    },
    {
      id: "stop-oak",
      name: "Oakline Commons",
      event: "Harvest Table",
      description: "Limited seasonal lunch menu.",
      date: "2026-10-12",
      start: "11:30",
      end: "15:00",
      address: "75 Grove Walk, Alder Bay · fictional",
      availability: "Limited",
      ordering: true,
      published: true,
      status: "Published",
      menuIds: ["brisket", "chicken-bowl", "mushroom", "corn", "tea"],
      pickupWindows: [
        { label: "12:00–12:15 PM", capacity: 5 },
        { label: "12:15–12:30 PM", capacity: 5 },
      ],
      capacity: 10,
      cutoffMinutes: 30,
      paused: false,
    },
    {
      id: "stop-studio",
      name: "Private Catering",
      event: "Northline Studio Event",
      description: "Private confirmed booking; not shown publicly.",
      date: "2026-10-18",
      start: "11:00",
      end: "15:00",
      address: "Private booking · fictional",
      availability: "Sold Out",
      ordering: false,
      published: false,
      status: "Hidden",
      menuIds: [],
      pickupWindows: [],
      capacity: 0,
      cutoffMinutes: 0,
      paused: true,
    },
  ],
  availability: [
    {
      id: "avail-1",
      date: "2026-11-08",
      reason: "Private team day",
      blocked: true,
      capacity: 0,
    },
    {
      id: "avail-2",
      date: "2026-11-14",
      reason: "One more catering crew available",
      blocked: false,
      capacity: 2,
    },
  ],
  transactions: [
    {
      id: "TX-880",
      date: "2026-10-09",
      channel: "Food truck",
      type: "Payment",
      recordId: "EO-1047",
      amount: 18.4,
      note: "Simulated pickup payment",
    },
    {
      id: "TX-879",
      date: "2026-10-09",
      channel: "Food truck",
      type: "Payment",
      recordId: "EO-1046",
      amount: 42.87,
      note: "Simulated pickup payment",
    },
    {
      id: "TX-861",
      date: "2026-10-02",
      channel: "Catering",
      type: "Deposit",
      recordId: "BOOK-312",
      amount: 1420,
      note: "25% fictional booking deposit",
    },
    {
      id: "TX-852",
      date: "2026-09-28",
      channel: "Food truck",
      type: "Refund",
      recordId: "EO-0998",
      amount: -16.5,
      note: "Cancelled before preparation",
    },
  ],
  team: [
    {
      id: "tm-dana",
      name: "Dana Vale",
      role: "Owner",
      status: "Active",
      permissions: {
        All: ["View", "Create", "Edit", "Publish", "Manage", "Refund"],
      },
    },
    {
      id: "tm-micah",
      name: "Micah Stone",
      role: "Manager",
      status: "Active",
      permissions: {
        Orders: ["View", "Edit", "Refund"],
        Kitchen: ["View", "Edit"],
        Catering: ["View", "Create", "Edit"],
        Bookings: ["View", "Edit"],
        Menu: ["View", "Edit", "Publish"],
        Finances: ["View"],
        Customers: ["View", "Edit"],
        Schedule: ["View", "Edit"],
      },
    },
    {
      id: "tm-luis",
      name: "Luis Moreno",
      role: "Kitchen Staff",
      status: "Active",
      permissions: {
        Orders: ["View"],
        Kitchen: ["View", "Edit"],
        Menu: ["View"],
      },
    },
    {
      id: "tm-ines",
      name: "Ines Park",
      role: "Catering Coordinator",
      status: "Active",
      permissions: {
        Catering: ["View", "Create", "Edit"],
        Quotes: ["View", "Create", "Edit"],
        Bookings: ["View", "Create", "Edit"],
        Customers: ["View"],
      },
    },
    {
      id: "tm-sage",
      name: "Sage Ellison",
      role: "Event Staff",
      status: "Active",
      permissions: { Bookings: ["View"], Schedule: ["View"] },
    },
  ],
  customers: [
    {
      id: "cus-mara",
      name: "Mara Chen",
      email: "mara@example.test",
      phone: "(555) 014-0182",
      source: "Food order",
      notes: [],
      activity: [
        {
          at: "2026-10-09T17:42:00.000Z",
          label: "Placed food order",
          record: "EO-1048",
        },
      ],
    },
    {
      id: "cus-dev",
      name: "Dev Brooks",
      email: "dev@example.test",
      phone: "(555) 014-0177",
      source: "Food order",
      notes: [],
      activity: [
        {
          at: "2026-10-09T17:31:00.000Z",
          label: "Placed food order",
          record: "EO-1047",
        },
      ],
    },
    {
      id: "cus-avery",
      name: "Avery Jordan",
      email: "avery@example.test",
      phone: "(555) 014-0228",
      source: "Catering request",
      notes: [
        {
          id: "note-1",
          text: "Prefers an outdoor cocktail hour before dinner.",
          at: "2026-10-08T20:18:00.000Z",
          actor: "Dana Vale",
        },
      ],
      activity: [
        {
          at: "2026-10-08T20:14:00.000Z",
          label: "Submitted catering request",
          record: "CAT-208",
        },
      ],
    },
    {
      id: "cus-northline",
      name: "Northline Studio",
      email: "events@northline.example.test",
      phone: "(555) 014-0300",
      source: "Catering booking",
      notes: [],
      activity: [
        {
          at: "2026-09-20T16:00:00.000Z",
          label: "Confirmed event booking",
          record: "BOOK-312",
        },
      ],
    },
    {
      id: "cus-jules",
      name: "Jules Rowan",
      email: "jules@example.test",
      phone: "(555) 014-0301",
      source: "Catering booking",
      notes: [],
      activity: [
        {
          at: "2026-09-22T16:00:00.000Z",
          label: "Tentative event booking",
          record: "BOOK-309",
        },
      ],
    },
  ],
  audit: [
    {
      id: "AUD-4",
      at: "2026-10-09T18:03:00.000Z",
      actor: "Luis Moreno",
      workspace: "Kitchen Board",
      action: "Moved order to Preparing",
      record: "EO-1048",
      before: "Confirmed",
      after: "Preparing",
    },
    {
      id: "AUD-3",
      at: "2026-10-09T18:00:00.000Z",
      actor: "Luis Moreno",
      workspace: "Kitchen Board",
      action: "Marked order Ready for Pickup",
      record: "EO-1047",
      before: "Preparing",
      after: "Ready for Pickup",
    },
    {
      id: "AUD-2",
      at: "2026-10-09T17:46:00.000Z",
      actor: "Dana Vale",
      workspace: "Orders",
      action: "Confirmed food order",
      record: "EO-1048",
      before: "Order Received",
      after: "Confirmed",
    },
    {
      id: "AUD-1",
      at: "2026-10-08T20:14:00.000Z",
      actor: "Demo visitor",
      workspace: "Catering Requests",
      action: "Submitted catering request",
      record: "CAT-208",
      after: "New",
    },
  ],
  cms: {
    heroTitle: "Where live fire meets the open road.",
    heroBody:
      "Elevated street food, thoughtful catering and warm gatherings—built around flame, smoke and the best of the season.",
    story:
      "We cook the way people gather: around a flame, with time for the good parts. EMBER & OAK is a fictional mobile kitchen inspired by wood-fired technique and generous hospitality.",
    announcement: defaultTruckAnnouncement,
    published: true,
    navVisibility: {
      menu: true,
      catering: true,
      events: true,
      "find-us": true,
      "our-story": true,
      contact: true,
    },
    seoTitle: "EMBER & OAK · Fire-Driven Street Food & Catering",
    seoDescription:
      "Fictional premium food truck, catering and events demonstration by Hands in the Smoke.",
    heroImage: "/hero-truck.png",
  },
  media: [
    {
      id: "media-hero",
      name: "Food truck at dusk",
      data: "/hero-truck.png",
      alt: "EMBER & OAK fictional food truck serving guests at dusk",
      status: "Published",
    },
    {
      id: "media-catering",
      name: "Outdoor catering spread",
      data: "/catering-spread.png",
      alt: "Fire-grilled catering spread at a fictional gathering",
      status: "Published",
    },
  ],
  actingMemberId: "tm-dana",
};

const seedEpoch = "2026-10-09";
const seedActivityAnchor = Date.parse("2026-10-09T18:20:00.000Z");
const dayMs = 86_400_000;

function seedDate(date: string, clock: Date) {
  const offset = (Date.parse(date) - Date.parse(seedEpoch)) / dayMs;
  return demoDate(offset, clock);
}

function seedTime(time: string, clock: Date) {
  return new Date(clock.getTime() + Date.parse(time) - seedActivityAnchor).toISOString();
}

function makeDemoState(clock: Date) {
  const state = clone(initialState);
  state.seedClock = clock.toISOString();
  for (const stop of state.stops) {
    stop.date = seedDate(stop.date, clock);
    if (stop.id === "stop-river") stop.event = `${demoWeekday(stop.date)} Fire Table`;
    if (stop.id === "stop-foundry") stop.event = `${demoWeekday(stop.date)} Night Pop-Up`;
  }
  for (const order of state.orders) {
    order.createdAt = seedTime(order.createdAt, clock);
    order.statusHistory.forEach((entry) => { entry.at = seedTime(entry.at, clock); });
    const stop = state.stops.find((entry) => entry.id === order.locationId);
    order.pickupDate = stop?.date;
    order.pickupLocation = stop?.name;
  }
  for (const request of state.catering) {
    request.date = sampleCateringDate(clock);
    request.createdAt = seedTime(request.createdAt, clock);
    request.estimate = cateringEstimate(request);
  }
  state.bookings.forEach((entry) => { entry.date = seedDate(entry.date, clock); });
  state.availability.forEach((entry) => { entry.date = seedDate(entry.date, clock); });
  state.transactions.forEach((entry) => { entry.date = seedDate(entry.date, clock); });
  state.audit.forEach((entry) => { entry.at = seedTime(entry.at, clock); });
  for (const customer of state.customers) {
    customer.notes.forEach((entry) => { entry.at = seedTime(entry.at, clock); });
    customer.activity.forEach((entry) => { entry.at = seedTime(entry.at, clock); });
  }
  return state;
}

function reconcileFoodLedger(state: DemoState) {
  for (const order of state.orders) {
    const hasPayment = state.transactions.some((entry) =>
      entry.channel === "Food truck" && entry.type === "Payment" && entry.recordId === order.id,
    );
    if (!hasPayment) state.transactions.push(foodPayment(order));
    if (order.status !== "Cancelled") continue;
    const cancelledAt = order.statusHistory.findLast((entry) => entry.status === "Cancelled")?.at;
    const refund = foodRefund(order, state.transactions, new Date(cancelledAt ?? order.createdAt));
    if (refund) state.transactions.push(refund);
  }
  state.transactions.sort((first, second) => second.date.localeCompare(first.date));
}

function restoreDemoState(saved: DemoState | undefined, clock = new Date()) {
  const fresh = makeDemoState(clock);
  if (!saved) {
    reconcileFoodLedger(fresh);
    return fresh;
  }
  // Preserve visitor-created records and dates edited in the owner workspace. Only untouched
  // values on known fixtures can follow the demo clock into a later session day.
  const lastClock = saved.seedClock ? new Date(saved.seedClock) : null;
  const previous = lastClock ? makeDemoState(lastClock) : initialState;
  const refresh = !lastClock || demoDate(0, lastClock) !== demoDate(0, clock);
  for (const order of saved.orders) {
    const stop = saved.stops.find((entry) => entry.id === order.locationId);
    const prior = previous.orders.find((entry) => entry.id === order.id);
    const next = fresh.orders.find((entry) => entry.id === order.id);
    const untouched = prior && next && order.createdAt === prior.createdAt && order.status === prior.status &&
      JSON.stringify(order.statusHistory) === JSON.stringify(prior.statusHistory);
    if (refresh && untouched) {
      const pickupWasUntouched = !order.pickupDate || order.pickupDate === prior.pickupDate;
      order.createdAt = next.createdAt;
      order.statusHistory = next.statusHistory;
      if (pickupWasUntouched) order.pickupDate = next.pickupDate;
      for (const entry of saved.transactions.filter((transaction) => transaction.id === foodPayment(order).id)) {
        entry.date = demoDate(0, new Date(order.createdAt));
      }
    }
    order.pickupDate ??= stop?.date;
    order.pickupLocation ??= stop?.name;
  }
  if (refresh) {
    const rollDates = <T extends { id: string; date: string },>(records: T[], oldRecords: T[], newRecords: T[]) => {
      for (const record of records) {
        const prior = oldRecords.find((entry) => entry.id === record.id);
        const next = newRecords.find((entry) => entry.id === record.id);
        if (prior && next && record.date === prior.date) record.date = next.date;
      }
    };
    for (const stop of saved.stops) {
      const prior = previous.stops.find((entry) => entry.id === stop.id);
      const next = fresh.stops.find((entry) => entry.id === stop.id);
      if (prior && next && stop.date === prior.date && stop.event === prior.event) stop.event = next.event;
    }
    rollDates(saved.stops, previous.stops, fresh.stops);
    rollDates(saved.bookings, previous.bookings, fresh.bookings);
    rollDates(saved.availability, previous.availability, fresh.availability);
    rollDates(saved.transactions, previous.transactions, fresh.transactions);
    for (const request of saved.catering) {
      const prior = previous.catering.find((entry) => entry.id === request.id);
      const next = fresh.catering.find((entry) => entry.id === request.id);
      const alreadyQuoted = saved.quotes.some((entry) => entry.requestId === request.id);
      if (!prior || !next || request.createdAt !== prior.createdAt || alreadyQuoted) continue;
      if (request.date === prior.date) request.date = next.date;
      if (request.estimate === prior.estimate) request.estimate = cateringEstimate(request);
      request.createdAt = next.createdAt;
    }
    for (const entry of saved.audit) {
      const prior = previous.audit.find((record) => record.id === entry.id);
      const next = fresh.audit.find((record) => record.id === entry.id);
      if (prior && next && entry.at === prior.at) entry.at = next.at;
    }
    for (const customer of saved.customers) {
      const prior = previous.customers.find((entry) => entry.id === customer.id);
      const next = fresh.customers.find((entry) => entry.id === customer.id);
      if (!prior || !next) continue;
      for (const [index, activity] of prior.activity.entries()) {
        const match = customer.activity.find((entry) =>
          entry.at === activity.at && entry.record === activity.record && entry.label === activity.label,
        );
        if (match) match.at = next.activity[index].at;
      }
      for (const note of customer.notes) {
        const oldNote = prior.notes.find((entry) => entry.id === note.id);
        const newNote = next.notes.find((entry) => entry.id === note.id);
        if (oldNote && newNote && note.at === oldNote.at) note.at = newNote.at;
      }
    }
    saved.seedClock = fresh.seedClock;
  }
  // Update the old fictional fixture in saved sessions before a quote is created.
  const sample = saved.catering.find((request) => request.id === "CAT-208");
  if (
    sample?.customerId === "cus-avery" &&
    sample.guests === 86 &&
    sample.packageId === "feast" &&
    sample.packageName === "Ember Feast" &&
    sample.packageRate === 42 &&
    (sample.estimate === 4178 || sample.estimate === 4087) &&
    sample.options.length === 2 &&
    sample.options.includes("Live-fire station") &&
    sample.options.includes("Compostable serviceware") &&
    !saved.quotes.some((quote) => quote.requestId === sample.id) &&
    !saved.bookings.some((booking) => booking.requestId === sample.id)
  ) {
    sample.options = [...sampleCateringPricing.options];
    sample.estimate = cateringEstimate(sample);
  }
  reconcileFoodLedger(saved);
  return saved;
}

type DemoContextValue = {
  state: DemoState;
  sessionReady: boolean;
  initialClock: number;
  mutate: (fn: (draft: DemoState) => void, message?: string) => void;
  reset: () => void;
  toast: string;
  clearToast: () => void;
  allowed: (area: string, action?: string) => boolean;
  actor: TeamMember;
  cartSubtotal: number;
  cartTotal: number;
  addCart: (line: Omit<CartLine, "id">) => void;
  updateCart: (id: string, patch: Partial<CartLine>) => void;
  removeCart: (id: string) => void;
  placeOrder: (input: {
    name: string;
    email: string;
    phone: string;
    locationId: string;
    pickupWindow: string;
    notes: string;
  }) => { ok: boolean; message: string; id?: string };
  advanceOrder: (
    id: string,
    next: OrderStatus,
  ) => { ok: boolean; message: string };
  submitCatering: (
    input: Omit<CateringRequest, "id" | "customerId" | "createdAt" | "status">,
  ) => string;
  saveQuote: (requestId: string, lines?: QuoteLine[]) => string;
  reviseQuote: (id: string) => void;
  approveQuote: (id: string) => void;
  convertBooking: (id: string) => {
    ok: boolean;
    message: string;
    bookingId?: string;
  };
};
const Ctx = createContext<DemoContextValue | null>(null);
const key = "ember-oak-demo-state-v4";

const subscribeToHydration = () => () => {};
const browserSnapshot = () => true;
const serverSnapshot = () => false;

function loadSessionState(initialClock: number, sessionReady: boolean) {
  if (!sessionReady) return restoreDemoState(undefined, new Date(initialClock));
  try {
    const saved = sessionStorage.getItem(key);
    if (saved) {
      const parsed = JSON.parse(saved) as DemoState;
      if (parsed.schemaVersion === 4) return restoreDemoState(parsed);
    }
  } catch {}
  return restoreDemoState(undefined);
}

export function DemoProvider({
  children,
  initialClock,
}: {
  children: React.ReactNode;
  initialClock: number;
}) {
  const sessionReady = useSyncExternalStore(subscribeToHydration, browserSnapshot, serverSnapshot);
  return (
    <DemoSession key={sessionReady ? "session" : "server"} {...{initialClock, sessionReady}}>
      {children}
    </DemoSession>
  );
}

function DemoSession({
  children,
  initialClock,
  sessionReady,
}: {
  children: React.ReactNode;
  initialClock: number;
  sessionReady: boolean;
}) {
  // Initialize draft editors after loading the same record set they will edit.
  const [state, setState] = useState(() => loadSessionState(initialClock, sessionReady));
  const [toast, setToast] = useState("");
  useEffect(() => {
    if (sessionReady)
      try {
        sessionStorage.setItem(key, JSON.stringify(state));
      } catch {}
  }, [state, sessionReady]);
  const actor =
    state.team.find((x) => x.id === state.actingMemberId) ?? state.team[0];
  const allowed = useCallback(
    (area: string, action = "View") =>
      actor.role === "Owner" ||
      (actor.status === "Active" &&
        (actor.permissions[area]?.includes(action) ||
          actor.permissions.All?.includes(action))),
    [actor],
  );
  const mutate = useCallback(
    (fn: (draft: DemoState) => void, message?: string) => {
      setState((prev) => {
        const next = clone(prev);
        fn(next);
        try {
          sessionStorage.setItem(key, JSON.stringify(next));
        } catch {}
        return next;
      });
      if (message) {
        setToast(message);
        window.setTimeout(() => setToast(""), 3600);
      }
    },
    [],
  );
  const reset = useCallback(() => {
    const next = restoreDemoState(undefined);
    setState(next);
    try {
      sessionStorage.removeItem(key);
      sessionStorage.removeItem("ember-oak-demo-state-v3");
      sessionStorage.removeItem("ember-oak-guided-v1");
      sessionStorage.removeItem("ember-oak-guided-v2");
      sessionStorage.setItem(key, JSON.stringify(next));
      window.dispatchEvent(new Event("ember-reset"));
    } catch {}
    setToast(
      "Demo restored: operations, content, permissions, finances, uploads and guide progress are back to the original story.",
    );
  }, []);
  const audit = (
    s: DemoState,
    workspace: string,
    action: string,
    record: string,
    before?: string,
    after?: string,
    who = actor.name,
  ) =>
    s.audit.unshift({
      id: `AUD-${Date.now()}`,
      at: now(),
      actor: who,
      workspace,
      action,
      record,
      before,
      after,
    });
  const addCart = (line: Omit<CartLine, "id">) => {
    const item = state.menu.find((x) => x.id === line.menuItemId);
    if (!item || !item.available || item.status !== "Published") {
      setToast("That item is not available right now.");
      return;
    }
    const missing = (item.options ?? []).filter(
      (x) =>
        x.required && !line.options.some((y) => y.label === x.name && y.value),
    );
    if (missing.length) {
      setToast(
        `Choose ${missing.map((x) => x.name).join(", ")} before adding this item.`,
      );
      return;
    }
    mutate((s) => {
      s.cart.push({
        ...line,
        quantity: Math.min(line.quantity, item.maxQuantity),
        id: `line-${Date.now()}`,
      });
    }, `${line.name} added to your cart.`);
  };
  const updateCart = (id: string, patch: Partial<CartLine>) =>
    mutate((s) => {
      const line = s.cart.find((x) => x.id === id);
      if (line) {
        const max =
          s.menu.find((x) => x.id === line.menuItemId)?.maxQuantity ?? 12;
        Object.assign(line, {
          ...patch,
          quantity: patch.quantity
            ? Math.min(max, Math.max(1, patch.quantity))
            : line.quantity,
        });
      }
    }, "Cart updated.");
  const removeCart = (id: string) =>
    mutate((s) => {
      s.cart = s.cart.filter((x) => x.id !== id);
    }, "Item removed from cart.");
  const cartSubtotal = useMemo(
    () =>
      money(
        state.cart.reduce(
          (sum, line) =>
            sum +
            (line.unitPrice +
              line.options.reduce((a, b) => a + b.price, 0) +
              line.addons.reduce((a, b) => a + b.price, 0)) *
              line.quantity,
          0,
        ),
      ),
    [state.cart],
  );
  const cartTotal = money(cartSubtotal + cartSubtotal * 0.0825);
  const placeOrder = (input: {
    name: string;
    email: string;
    phone: string;
    locationId: string;
    pickupWindow: string;
    notes: string;
  }) => {
    if (!state.cart.length)
      return { ok: false, message: "Add at least one available item." };
    if (
      state.cart.some((line) => {
        const item = state.menu.find((x) => x.id === line.menuItemId);
        return (
          !item?.available ||
          item.status !== "Published" ||
          line.quantity > item.maxQuantity
        );
      })
    )
      return {
        ok: false,
        message:
          "One item is unavailable or exceeds its quantity limit. Update the cart before ordering.",
      };
    const stop = state.stops.find((x) => x.id === input.locationId);
    if (
      !stop ||
      !stop.ordering ||
      !stop.published ||
      stop.status !== "Published" ||
      !upcomingStops([stop]).length ||
      stop.paused ||
      stop.availability === "Sold Out"
    )
      return {
        ok: false,
        message:
          "Ordering is paused or unavailable at that stop. Choose another published pickup location.",
      };
    const window = stop.pickupWindows.find(
      (x) => x.label === input.pickupWindow,
    );
    const booked = state.orders.filter(
      (x) =>
        x.locationId === stop.id &&
        (x.pickupDate ?? stop.date) === stop.date &&
        x.pickupWindow === input.pickupWindow &&
        x.status !== "Cancelled",
    ).length;
    if (!window || booked >= window.capacity)
      return {
        ok: false,
        message:
          "That pickup window is full or unavailable. Choose another time.",
      };
    if (
      !input.name.trim() ||
      !input.email.includes("@") ||
      !input.phone.trim() ||
      !input.pickupWindow
    )
      return {
        ok: false,
        message: "Complete the required customer and pickup details.",
      };
    const id = `EO-${1050 + state.orders.length}`;
    const prior = state.customers.find(
      (x) => x.email.toLowerCase() === input.email.toLowerCase(),
    );
    const cid = prior?.id ?? `cus-${Date.now()}`;
    const subtotal = cartSubtotal,
      tax = money(subtotal * 0.0825);
    const createdAt = now();
    mutate((s) => {
      let customer = s.customers.find((x) => x.id === cid);
      if (!customer) {
        customer = {
          id: cid,
          name: input.name,
          email: input.email,
          phone: input.phone,
          source: "Food order",
          notes: [],
          activity: [],
        };
        s.customers.push(customer);
      }
      customer.activity.unshift({
        at: createdAt,
        label: "Placed food order",
        record: id,
      });
      const order: Order = {
        id,
        customerId: cid,
        customerName: input.name,
        email: input.email,
        phone: input.phone,
        locationId: input.locationId,
        pickupWindow: input.pickupWindow,
        pickupDate: stop.date,
        pickupLocation: stop.name,
        createdAt,
        status: "Order Received",
        lines: clone(s.cart),
        subtotal,
        tax,
        total: money(subtotal + tax),
        notes: input.notes,
        statusHistory: [
          { status: "Order Received", at: createdAt, actor: input.name },
        ],
      };
      s.orders.unshift(order);
      s.transactions.unshift(foodPayment(order));
      s.cart = [];
      audit(
        s,
        "Orders",
        "Created fictional food order",
        id,
        undefined,
        "Order Received",
        "Demo visitor",
      );
    }, "Fictional order received by the Owner Command Center.");
    return { ok: true, message: "Order received.", id };
  };
  const transitions: Record<OrderStatus, OrderStatus[]> = {
    "Order Received": ["Confirmed", "Cancelled"],
    Confirmed: ["Preparing", "Cancelled"],
    Preparing: ["Ready for Pickup", "Cancelled"],
    "Ready for Pickup": ["Completed"],
    Completed: [],
    Cancelled: [],
  };
  const advanceOrder = (id: string, next: OrderStatus) => {
    const order = state.orders.find((x) => x.id === id);
    if (!order) return { ok: false, message: "Order not found." };
    if (!allowed("Kitchen", "Edit") && !allowed("Orders", "Edit"))
      return {
        ok: false,
        message: "This team member cannot change order status.",
      };
    if (!transitions[order.status].includes(next))
      return {
        ok: false,
        message: `${order.status} cannot move directly to ${next}.`,
      };
    mutate((s) => {
      const target = s.orders.find((x) => x.id === id)!;
      const before = target.status;
      if (!transitions[before].includes(next)) return;
      target.status = next;
      const changedAt = new Date();
      target.statusHistory.push({ status: next, at: changedAt.toISOString(), actor: actor.name });
      if (next === "Cancelled") {
        const refund = foodRefund(target, s.transactions, changedAt);
        if (refund) s.transactions.unshift(refund);
      }
      audit(s, "Kitchen Board", `Moved order to ${next}`, id, before, next);
    }, `Order ${id} moved to ${next}.`);
    return { ok: true, message: "Status updated." };
  };
  const submitCatering = (
    input: Omit<CateringRequest, "id" | "customerId" | "createdAt" | "status">,
  ) => {
    const id = `CAT-${210 + state.catering.length}`,
      prior = state.customers.find(
        (x) => x.email.toLowerCase() === input.email.toLowerCase(),
      ),
      cid = prior?.id ?? `cus-${Date.now()}`;
    mutate((s) => {
      let customer = s.customers.find((x) => x.id === cid);
      if (!customer) {
        customer = {
          id: cid,
          name: input.name,
          email: input.email,
          phone: input.phone,
          source: "Catering request",
          notes: [],
          activity: [],
        };
        s.customers.push(customer);
      }
      customer.activity.unshift({
        at: now(),
        label: "Submitted catering request",
        record: id,
      });
      s.catering.unshift({
        ...input,
        id,
        customerId: cid,
        status: "New",
        createdAt: now(),
      });
      audit(
        s,
        "Catering Requests",
        "Submitted catering request",
        id,
        undefined,
        "New",
        "Demo visitor",
      );
    }, "Preferred date request added for owner review; availability is not confirmed yet.");
    return id;
  };
  const saveQuote = (requestId: string, custom?: QuoteLine[]) => {
    if (!allowed("Quotes", "Create") && !allowed("Catering", "Edit")) {
      setToast("This team member cannot create quotes.");
      return "";
    }
    const request = state.catering.find((x) => x.id === requestId);
    if (!request) return "";
    const existing = state.quotes.find((x) => x.requestId === requestId);
    const id = existing?.id ?? `QUOTE-${175 + state.quotes.length}`;
    const lines = custom ?? quoteLinesForRequest(request);
    mutate(
      (s) => {
        if (existing) {
          const q = s.quotes.find((x) => x.id === id)!;
          q.version += 1;
          q.status = "Revised";
          q.lines = clone(lines);
          audit(
            s,
            "Quotes",
            "Revised catering quote",
            id,
            String(q.version - 1),
            String(q.version),
          );
        } else {
          s.quotes.unshift({
            id,
            requestId,
            version: 1,
            status: "Draft",
            lines: clone(lines),
            taxRate: cateringQuoteTaxRate,
            createdAt: now(),
          });
          const r = s.catering.find((x) => x.id === requestId)!;
          r.status = "Quoted";
          audit(s, "Quotes", "Created itemized quote", id, undefined, "Draft");
        }
      },
      existing ? "Quote revision saved." : "Draft quote created.",
    );
    return id;
  };
  const reviseQuote = (id: string) => {
    if (!allowed("Quotes", "Edit")) {
      setToast("This team member cannot revise quotes.");
      return;
    }
    mutate((s) => {
      const q = s.quotes.find((x) => x.id === id);
      if (!q) return;
      q.version += 1;
      q.status = "Revised";
      q.lines.push({
        id: `fee-${Date.now()}`,
        label: "Event coordination",
        qty: 1,
        unit: 195,
        type: "service",
      });
      audit(
        s,
        "Quotes",
        "Added coordination and revised quote",
        id,
        String(q.version - 1),
        String(q.version),
      );
    }, "Quote revised with an itemized coordination line.");
  };
  const approveQuote = (id: string) => {
    if (!allowed("Quotes", "Edit")) {
      setToast("This team member cannot approve quotes.");
      return;
    }
    mutate((s) => {
      const q = s.quotes.find((x) => x.id === id);
      if (!q || q.status === "Approved") return;
      q.status = "Approved";
      q.approvedSnapshot = {
        version: q.version,
        lines: clone(q.lines),
        taxRate: q.taxRate,
        total: quoteAmount(q),
        approvedAt: now(),
      };
      const r = s.catering.find((x) => x.id === q.requestId);
      if (r) r.status = "Approved";
      audit(
        s,
        "Quotes",
        "Recorded fictional customer approval",
        id,
        undefined,
        `Version ${q.version}`,
      );
    }, "Fictional customer approval recorded. The approved version is now locked.");
  };
  const convertBooking = (id: string) => {
    if (!allowed("Bookings", "Create") && !allowed("Bookings", "Edit"))
      return { ok: false, message: "This team member cannot create bookings." };
    const q = state.quotes.find((x) => x.id === id);
    if (!q?.approvedSnapshot)
      return {
        ok: false,
        message: "Approve the quote before creating a booking.",
      };
    const r = state.catering.find((x) => x.id === q.requestId);
    if (!r) return { ok: false, message: "Connected request is missing." };
    const existing = state.bookings.find(
      (b) => b.quoteId === q.id || b.requestId === r.id,
    );
    if (existing)
      return {
        ok: false,
        message: `This approved quote already created ${existing.id}.`,
        bookingId: existing.id,
      };
    if (
      state.bookings.some(
        (b) =>
          b.status !== "Cancelled" &&
          b.date === r.date &&
          b.time === r.time &&
          b.resource === "Truck",
      )
    )
      return {
        ok: false,
        message:
          "Scheduling conflict: the truck is already assigned at this date and time.",
      };
    const bookingId = `BOOK-${315 + state.bookings.length}`;
    mutate((s) => {
      s.bookings.unshift({
        id: bookingId,
        requestId: r.id,
        quoteId: q.id,
        customerId: r.customerId,
        eventType: r.eventType,
        date: r.date,
        time: r.time,
        endTime: "20:00",
        guests: r.guests,
        location: r.location,
        packageId: r.packageId,
        serviceOptions: clone(r.options),
        notes: r.notes,
        status: "Confirmed",
        archived: false,
        staffIds: ["tm-ines", "tm-luis"],
        timeline: [
          "Two hours before · Load + depart",
          "One hour before · Set live-fire station",
          `${r.time} · Guest service`,
          `After service · Breakdown + close`,
        ],
        total: q.approvedSnapshot!.total,
        deposit: 0,
        balance: q.approvedSnapshot!.total,
        resource: "Truck",
      });
      s.catering.find((x) => x.id === r.id)!.status = "Booked";
      s.customers
        .find((x) => x.id === r.customerId)
        ?.activity.unshift({
          at: now(),
          label: "Confirmed event booking",
          record: bookingId,
        });
      audit(
        s,
        "Event Bookings",
        "Converted approved quote to booking",
        bookingId,
        undefined,
        "Confirmed",
      );
    }, "Approved quote converted to a confirmed booking.");
    return { ok: true, message: "Booking created.", bookingId };
  };
  return (
    <Ctx.Provider
      value={{
        state,
        sessionReady,
        initialClock,
        mutate,
        reset,
        toast,
        clearToast: () => setToast(""),
        allowed,
        actor,
        cartSubtotal,
        cartTotal,
        addCart,
        updateCart,
        removeCart,
        placeOrder,
        advanceOrder,
        submitCatering,
        saveQuote,
        reviseQuote,
        approveQuote,
        convertBooking,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useDemo() {
  const value = useContext(Ctx);
  if (!value) throw new Error("useDemo must be used inside DemoProvider");
  return value;
}
export function useDemoClock() {
  const { sessionReady, initialClock } = useDemo();
  return sessionReady ? new Date() : new Date(initialClock);
}
export const formatMoney = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    n,
  );
export const orderTransitions = (status: OrderStatus) =>
  ({
    "Order Received": ["Confirmed", "Cancelled"],
    Confirmed: ["Preparing", "Cancelled"],
    Preparing: ["Ready for Pickup", "Cancelled"],
    "Ready for Pickup": ["Completed"],
    Completed: [],
    Cancelled: [],
  })[status] as OrderStatus[];
