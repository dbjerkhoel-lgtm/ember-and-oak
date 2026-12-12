"use client";
/* eslint-disable @next/next/no-img-element */

import { useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Copy,
  Plus,
  Search,
  Upload,
  X,
} from "lucide-react";
import {
  Booking,
  BookingStatus,
  demoDate,
  formatMoney,
  MenuCategory,
  MenuItem,
  packages,
  TruckStop,
  useDemo,
} from "./demo-context";

type Select = (workspace: string, id?: string) => void;
const now = () => new Date().toISOString();
const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}`;
const day = (value: string) =>
  new Date(`${value}T12:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    weekday: "short",
  });
const Header = ({
  title,
  copy,
  action,
}: {
  title: string;
  copy: string;
  action?: React.ReactNode;
}) => (
  <header className="workspace-head">
    <div>
      <p className="eyebrow ember">OWNER COMMAND CENTER</p>
      <h1>{title}</h1>
      <p>{copy}</p>
    </div>
    {action}
  </header>
);
const Empty = ({ title, copy }: { title: string; copy: string }) => (
  <div className="empty-state">
    <h2>{title}</h2>
    <p>{copy}</p>
  </div>
);

export function V2Today({ select }: { select: Select }) {
  const { state, allowed } = useDemo();
  const newRequests = state.catering.filter((x) =>
    ["New", "Reviewing"].includes(x.status),
  );
  const awaiting = state.quotes.filter((x) =>
    ["Draft", "Sent", "Revised"].includes(x.status),
  );
  const outstanding = state.bookings
    .filter((x) => x.status !== "Cancelled")
    .reduce((s, x) => s + x.balance, 0);
  const next = state.stops.find((x) => x.date === demoDate() && x.published && x.status === "Published");
  const quick = [
    allowed("Menu", "Create") && ["New Menu Item", "Menu & Products", "new"],
    allowed("Schedule", "Create") && [
      "Add Truck Stop",
      "Truck Schedule",
      "new",
    ],
    allowed("Bookings", "Create") && [
      "Create Event Booking",
      "Event Bookings",
      "new",
    ],
    ["View Orders", "Orders", undefined],
    allowed("Quotes", "Create") && [
      "New Catering Quote",
      "Quotes",
      "new",
    ],
  ].filter(Boolean) as string[][];
  const cards = [
    {
      label: "ORDERS NEEDING ATTENTION",
      value: state.orders.filter((x) => x.status === "Order Received").length,
      detail: "Awaiting confirmation",
      go: "Orders",
    },
    {
      label: "BEING PREPARED",
      value: state.orders.filter((x) => x.status === "Preparing").length,
      detail: "Kitchen is working",
      go: "Kitchen Board",
    },
    {
      label: "READY FOR PICKUP",
      value: state.orders.filter((x) => x.status === "Ready for Pickup").length,
      detail: "Ready for customers",
      go: "Kitchen Board",
    },
    {
      label: "NEW CATERING",
      value: newRequests.length,
      detail: "Needs owner review",
      go: "Catering Requests",
    },
    {
      label: "QUOTES AWAITING APPROVAL",
      value: awaiting.length,
      detail: "Draft, sent or revised",
      go: "Quotes",
    },
    {
      label: "UPCOMING EVENTS",
      value: state.bookings.filter(
        (x) => !["Cancelled", "Completed"].includes(x.status) && !x.archived,
      ).length,
      detail: "Tentative and confirmed",
      go: "Event Bookings",
    },
    {
      label: "TODAY'S TRUCK",
      value: next?.start || "—",
      detail: next?.name || "No published stop",
      go: "Truck Schedule",
    },
    {
      label: "OUTSTANDING BALANCES",
      value: formatMoney(outstanding),
      detail: "Confirmed and tentative events",
      go: "Finances",
    },
  ];
  const conflicts = state.bookings.filter(
    (b, i, a) =>
      b.status !== "Cancelled" &&
      a.some(
        (x, j) =>
          j < i &&
          x.status !== "Cancelled" &&
          x.date === b.date &&
          x.time === b.time &&
          x.resource === b.resource,
      ),
  );
  return (
    <>
      <Header
        title="Today"
        copy="The work that needs you now, with direct paths to the next action."
      />
      <section className="v2-quick">
        <h2>QUICK ACTIONS</h2>
        {quick.map(([label, w, id]) => (
          <button key={label} onClick={() => select(w, id)}>
            <Plus />
            {label}
          </button>
        ))}
      </section>
      <div className="metric-grid v2-metrics">
        {cards.map((c) => (
          <button key={c.label} onClick={() => select(c.go)}>
            <small>{c.label}</small>
            <b>{c.value}</b>
            <span>{c.detail}</span>
            <ArrowRight />
          </button>
        ))}
      </div>
      <section className="panel v2-attention">
        <header>
          <div>
            <p className="eyebrow ember">NEEDS YOUR ATTENTION</p>
            <h2>Resolve these first</h2>
          </div>
        </header>
        {conflicts.map((b) => (
          <button
            className="attention-row urgent"
            key={b.id}
            onClick={() => select("Event Bookings", b.id)}
          >
            <span className="status">Conflict</span>
            <b>
              {b.id} · {b.eventType}
            </b>
            <small>
              {day(b.date)} at {b.time} shares {b.resource.toLowerCase()}{" "}
              capacity
            </small>
            <ArrowRight />
          </button>
        ))}
        {state.orders
          .filter((x) => x.status === "Order Received")
          .map((o) => (
            <button
              className="attention-row"
              key={o.id}
              onClick={() => select("Orders", o.id)}
            >
              <span className="status">Confirm</span>
              <b>
                {o.id} · {o.customerName}
              </b>
              <small>
                {o.pickupWindow} · {o.lines.reduce((s, l) => s + l.quantity, 0)}{" "}
                item(s)
              </small>
              <ArrowRight />
            </button>
          ))}
        {newRequests.map((r) => (
          <button
            className="attention-row"
            key={r.id}
            onClick={() => select("Catering Requests", r.id)}
          >
            <span className="status">Review</span>
            <b>
              {r.id} · {r.eventType}
            </b>
            <small>
              {day(r.date)} · {r.guests} guests · Create a quote next
            </small>
            <ArrowRight />
          </button>
        ))}
        {!conflicts.length &&
          !state.orders.some((x) => x.status === "Order Received") &&
          !newRequests.length && (
            <Empty
              title="You're caught up."
              copy="New orders, inquiries and scheduling conflicts will appear here."
            />
          )}
      </section>
    </>
  );
}

const blankMenu: MenuItem = {
  id: "",
  name: "",
  category: "Fire-Grilled Favorites",
  description: "",
  price: 0,
  image: "",
  imagePosition: "50% 50%",
  available: true,
  featured: false,
  status: "Hidden",
  displayOrder: 99,
  maxQuantity: 8,
  options: [],
  addons: [],
};
async function optimizePhoto(file: File) {
  if (!file.type.startsWith("image/"))
    throw new Error("Choose a photo from your phone or computer.");
  if (file.size > 18_000_000)
    throw new Error("That photo is larger than 18 MB. Choose a smaller image.");
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    await new Promise<void>((ok, bad) => {
      img.onload = () => ok();
      img.onerror = () =>
        bad(
          new Error("This photo format cannot be previewed in this browser."),
        );
      img.src = url;
    });
    const scale = Math.min(1, 1280 / img.width);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/webp", 0.82);
  } finally {
    URL.revokeObjectURL(url);
  }
}
export function V2Menu({ record = "" }: { record?: string }) {
  const { state, mutate, allowed } = useDemo();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [editing, setEditing] = useState<MenuItem | null>(() =>
    record === "new" && allowed("Menu", "Create")
      ? { ...blankMenu, displayOrder: state.menu.length + 1 }
      : null,
  );
  const list = state.menu
    .filter(
      (x) =>
        (category === "All" || x.category === category) &&
        `${x.name} ${x.description}`
          .toLowerCase()
          .includes(search.toLowerCase()),
    )
    .sort((a, b) => a.displayOrder - b.displayOrder);
  const save = (draft: MenuItem) => {
    if (!allowed("Menu", draft.id ? "Edit" : "Create")) return;
    if (!draft.name.trim() || draft.price < 0) {
      return;
    }
    mutate(
      (s) => {
        const clean = {
          ...draft,
          id: draft.id || uid("menu"),
          name: draft.name.trim(),
          description: draft.description.trim(),
          maxQuantity: Math.max(1, draft.maxQuantity),
        };
        const i = s.menu.findIndex((x) => x.id === clean.id);
        const before = i >= 0 ? s.menu[i] : undefined;
        if (i >= 0) s.menu[i] = clean;
        else s.menu.push(clean);
        s.audit.unshift({
          id: uid("AUD"),
          at: now(),
          actor: s.team.find((x) => x.id === s.actingMemberId)?.name || "Owner",
          workspace: "Menu & Products",
          action: i >= 0 ? "Updated menu item" : "Created menu item",
          record: clean.name,
          before: before
            ? `${formatMoney(before.price)} · ${before.status}`
            : undefined,
          after: `${formatMoney(clean.price)} · ${clean.status}`,
        });
      },
      draft.id
        ? "Menu item saved. Existing orders kept their original price snapshots."
        : "Menu item created. Publish it when it is ready.",
    );
    setEditing(null);
  };
  return (
    <>
      <Header
        title="Menu & Products"
        copy="Create dishes, set prices and choices, manage photos, and control what customers can order."
        action={
          allowed("Menu", "Create") ? (
            <button
              className="button primary"
              onClick={() =>
                setEditing({
                  ...blankMenu,
                  displayOrder: state.menu.length + 1,
                })
              }
            >
              <Plus />
              ADD MENU ITEM
            </button>
          ) : undefined
        }
      />
      <div className="v2-filters">
        <label>
          <Search />
          Search
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Name or description"
          />
        </label>
        <label>
          Category
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option>All</option>
            {[
              "Fire-Grilled Favorites",
              "Sandwiches & Handhelds",
              "Sides",
              "Drinks",
              "Seasonal Specials",
            ].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="v2-product-grid">
        {list.map((item) => (
          <article key={item.id}>
            <img
              src={item.image || "/catering-spread.png"}
              alt=""
              style={{ objectPosition: item.imagePosition }}
            />
            <div>
              <small>{item.category}</small>
              <h2>{item.name}</h2>
              <b>{formatMoney(item.price)}</b>
              <p>
                <span className="status">
                  {item.available ? "Available" : "Sold out"}
                </span>{" "}
                <span className="status">{item.status}</span>
              </p>
            </div>
            <button
              className="button ghost"
              disabled={!allowed("Menu", "Edit")}
              onClick={() => setEditing(structuredClone(item))}
            >
              EDIT ITEM
            </button>
          </article>
        ))}
      </div>
      {!list.length && (
        <Empty
          title="No dishes match."
          copy="Clear the search or choose another category."
        />
      )}
      {editing && (
        <MenuEditor
          draft={editing}
          close={() => setEditing(null)}
          save={save}
        />
      )}
    </>
  );
}
function MenuEditor({
  draft: initial,
  close,
  save,
}: {
  draft: MenuItem;
  close: () => void;
  save: (x: MenuItem) => void;
}) {
  const [d, setD] = useState(initial);
  const [photo, setPhoto] = useState("");
  const [groupName, setGroupName] = useState("");
  const [choices, setChoices] = useState("");
  const [required, setRequired] = useState(false);
  const [addon, setAddon] = useState("");
  const [addonPrice, setAddonPrice] = useState(0);
  const file = async (f?: File) => {
    if (!f) return;
    setPhoto("Optimizing photo…");
    try {
      setD({ ...d, image: await optimizePhoto(f) });
      setPhoto("Photo ready. Save the item to keep it in this demo session.");
    } catch (e) {
      setPhoto(e instanceof Error ? e.message : "Photo could not be added.");
    }
  };
  const addGroup = () => {
    const values = choices
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean)
      .map((x) => {
        const [label, price] = x.split("+");
        return { label, price: Number(price || 0) };
      });
    if (!groupName.trim() || !values.length) return;
    setD({
      ...d,
      options: [
        ...(d.options || []),
        { id: uid("opt"), name: groupName.trim(), required, values },
      ],
    });
    setGroupName("");
    setChoices("");
  };
  return (
    <div className="record-drawer v2-editor" role="dialog" aria-modal="true">
      <header>
        <h2>{d.id ? `Edit ${d.name}` : "Add menu item"}</h2>
        <button aria-label="Close" onClick={close}>
          <X />
        </button>
      </header>
      <div className="drawer-scroll">
        <div className="photo-editor">
          {d.image ? (
            <img
              src={d.image}
              alt="Preview"
              style={{ objectPosition: d.imagePosition }}
            />
          ) : (
            <div>No photo yet</div>
          )}
          <label className="button ghost">
            <Upload />
            UPLOAD OR REPLACE
            <input
              hidden
              type="file"
              accept="image/*"
              onChange={(e) => file(e.target.files?.[0])}
            />
          </label>
          {d.image && (
            <button onClick={() => setD({ ...d, image: "" })}>
              REMOVE PHOTO
            </button>
          )}
          <label>
            Crop position
            <select
              value={d.imagePosition}
              onChange={(e) => setD({ ...d, imagePosition: e.target.value })}
            >
              <option value="50% 25%">Higher</option>
              <option value="50% 50%">Centered</option>
              <option value="50% 75%">Lower</option>
            </select>
          </label>
          {photo && <p>{photo}</p>}
        </div>
        <label className="field">
          Product name
          <input
            value={d.name}
            onChange={(e) => setD({ ...d, name: e.target.value })}
          />
        </label>
        <label className="field">
          Description
          <textarea
            rows={3}
            value={d.description}
            onChange={(e) => setD({ ...d, description: e.target.value })}
          />
        </label>
        <div className="field-pair">
          <label className="field">
            Category
            <select
              value={d.category}
              onChange={(e) =>
                setD({ ...d, category: e.target.value as MenuCategory })
              }
            >
              {[
                "Fire-Grilled Favorites",
                "Sandwiches & Handhelds",
                "Sides",
                "Drinks",
                "Seasonal Specials",
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label className="field">
            Price
            <input
              type="number"
              min="0"
              step=".25"
              value={d.price}
              onChange={(e) => setD({ ...d, price: Number(e.target.value) })}
            />
          </label>
          <label className="field">
            Maximum per order
            <input
              type="number"
              min="1"
              value={d.maxQuantity}
              onChange={(e) =>
                setD({ ...d, maxQuantity: Number(e.target.value) })
              }
            />
          </label>
          <label className="field">
            Display order
            <input
              type="number"
              min="1"
              value={d.displayOrder}
              onChange={(e) =>
                setD({ ...d, displayOrder: Number(e.target.value) })
              }
            />
          </label>
        </div>
        <h3>AVAILABLE CHOICES</h3>
        {(d.options || []).map((g, i) => (
          <div className="modifier-row" key={g.id || i}>
            <div>
              <b>
                {g.name}
                {g.required ? " · Required" : ""}
              </b>
              <small>
                {g.values
                  .map(
                    (x) =>
                      `${x.label}${x.price ? ` +${formatMoney(x.price)}` : ""}`,
                  )
                  .join(", ")}
              </small>
            </div>
            <button
              onClick={() =>
                setD({ ...d, options: d.options?.filter((_, n) => n !== i) })
              }
            >
              Remove
            </button>
          </div>
        ))}
        <div className="mini-builder">
          <input
            placeholder="Choice name, e.g. Sauce"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
          />
          <input
            placeholder="Options: Oak aioli, Hot sauce +1"
            value={choices}
            onChange={(e) => setChoices(e.target.value)}
          />
          <label>
            <input
              type="checkbox"
              checked={required}
              onChange={(e) => setRequired(e.target.checked)}
            />
            Customer must choose
          </label>
          <button onClick={addGroup}>ADD CHOICE</button>
        </div>
        <h3>OPTIONAL ADD-ONS</h3>
        {(d.addons || []).map((a, i) => (
          <div className="modifier-row" key={`${a.label}-${i}`}>
            <span>
              {a.label} · {formatMoney(a.price)}
            </span>
            <button
              onClick={() =>
                setD({ ...d, addons: d.addons?.filter((_, n) => n !== i) })
              }
            >
              Remove
            </button>
          </div>
        ))}
        <div className="mini-builder">
          <input
            placeholder="Add-on name"
            value={addon}
            onChange={(e) => setAddon(e.target.value)}
          />
          <input
            type="number"
            min="0"
            step=".25"
            value={addonPrice}
            onChange={(e) => setAddonPrice(Number(e.target.value))}
          />
          <button
            onClick={() => {
              if (addon.trim())
                setD({
                  ...d,
                  addons: [
                    ...(d.addons || []),
                    { label: addon.trim(), price: addonPrice },
                  ],
                });
              setAddon("");
              setAddonPrice(0);
            }}
          >
            ADD ADD-ON
          </button>
        </div>
        <div className="check-stack">
          <label>
            <input
              type="checkbox"
              checked={d.available}
              onChange={(e) => setD({ ...d, available: e.target.checked })}
            />
            Available for ordering
          </label>
          <label>
            <input
              type="checkbox"
              checked={d.featured}
              onChange={(e) => setD({ ...d, featured: e.target.checked })}
            />
            Featured on homepage
          </label>
        </div>
        <label className="field">
          Website status
          <select
            value={d.status}
            onChange={(e) =>
              setD({ ...d, status: e.target.value as MenuItem["status"] })
            }
          >
            <option>Published</option>
            <option>Hidden</option>
            <option>Archived</option>
          </select>
        </label>
        <button
          className="button primary"
          disabled={!d.name.trim()}
          onClick={() => save(d)}
        >
          SAVE MENU ITEM
        </button>
      </div>
    </div>
  );
}

const blankStop: TruckStop = {
  id: "",
  name: "",
  event: "",
  description: "",
  date: demoDate(1),
  start: "17:00",
  end: "21:00",
  address: "Alder Bay · fictional",
  availability: "Open",
  ordering: true,
  published: false,
  status: "Hidden",
  menuIds: [],
  pickupWindows: [{ label: "5:30–5:45 PM", capacity: 8 }],
  capacity: 8,
  cutoffMinutes: 20,
  paused: false,
};
export function V2Schedule({ record = "" }: { record?: string }) {
  const { state, mutate, allowed } = useDemo();
  const [edit, setEdit] = useState<TruckStop | null>(() =>
    record === "new" && allowed("Schedule", "Create")
      ? structuredClone(blankStop)
      : null,
  );
  const save = (d: TruckStop) => {
    if (!allowed("Schedule", d.id ? "Edit" : "Create")) return;
    if (!d.name || !d.event || !d.date || d.end <= d.start) return;
    mutate(
      (s) => {
        const x = {
          ...d,
          id: d.id || uid("stop"),
          published: d.status === "Published",
        };
        const i = s.stops.findIndex((y) => y.id === x.id);
        if (i >= 0) s.stops[i] = x;
        else s.stops.push(x);
        s.audit.unshift({
          id: uid("AUD"),
          at: now(),
          actor: s.team.find((t) => t.id === s.actingMemberId)?.name || "Owner",
          workspace: "Truck Schedule",
          action: i >= 0 ? "Updated truck stop" : "Created truck stop",
          record: x.name,
          after: `${x.status} · ${x.date}`,
        });
      },
      d.id
        ? "Truck stop saved."
        : "Truck stop created. Publish it when the details are ready.",
    );
    setEdit(null);
  };
  const duplicate = (x: TruckStop) =>
    setEdit({
      ...structuredClone(x),
      id: "",
      name: `${x.name} copy`,
      status: "Hidden",
      published: false,
      date: demoDate(2),
    });
  return (
    <>
      <Header
        title="Truck Schedule"
        copy="Plan public stops, private events and pickup capacity from one place."
        action={
          allowed("Schedule", "Create") ? (
            <button
              className="button primary"
              onClick={() => setEdit(structuredClone(blankStop))}
            >
              <Plus />
              ADD TRUCK STOP
            </button>
          ) : undefined
        }
      />
      <div className="schedule-list v2-schedule">
        {state.stops.map((s) => (
          <article key={s.id}>
            <div className="schedule-date">
              <b>{new Date(`${s.date}T12:00:00`).getDate()}</b>
              <span>
                {new Date(`${s.date}T12:00:00`).toLocaleDateString("en-US", {
                  month: "short",
                })}
              </span>
            </div>
            <div>
              <span className="status">{s.status}</span>
              {s.paused && <span className="status">Ordering paused</span>}
              <h2>{s.event}</h2>
              <p>
                {s.name} · {s.address}
              </p>
              <small>
                {s.start}–{s.end} · {s.pickupWindows.length} pickup window(s) ·{" "}
                {s.capacity} order capacity
              </small>
            </div>
            <div className="actions">
              <button
                disabled={!allowed("Schedule", "Edit")}
                onClick={() => setEdit(structuredClone(s))}
              >
                EDIT
              </button>
              <button
                disabled={!allowed("Schedule", "Create")}
                onClick={() => duplicate(s)}
              >
                <Copy />
                DUPLICATE
              </button>
            </div>
          </article>
        ))}
      </div>
      {edit && (
        <StopEditor draft={edit} close={() => setEdit(null)} save={save} />
      )}
    </>
  );
}
function StopEditor({
  draft: initial,
  close,
  save,
}: {
  draft: TruckStop;
  close: () => void;
  save: (x: TruckStop) => void;
}) {
  const [d, setD] = useState(initial);
  const [label, setLabel] = useState("");
  const [cap, setCap] = useState(8);
  return (
    <div className="record-drawer v2-editor">
      <header>
        <h2>{d.id ? "Edit truck stop" : "Add truck stop"}</h2>
        <button onClick={close}>
          <X />
        </button>
      </header>
      <div className="drawer-scroll">
        <label className="field">
          Stop name
          <input
            value={d.name}
            onChange={(e) => setD({ ...d, name: e.target.value })}
          />
        </label>
        <label className="field">
          Event title
          <input
            value={d.event}
            onChange={(e) => setD({ ...d, event: e.target.value })}
          />
        </label>
        <label className="field">
          Description
          <textarea
            value={d.description}
            onChange={(e) => setD({ ...d, description: e.target.value })}
          />
        </label>
        <div className="field-pair">
          <label className="field">
            Date
            <input
              type="date"
              value={d.date}
              onChange={(e) => setD({ ...d, date: e.target.value })}
            />
          </label>
          <label className="field">
            Starts
            <input
              type="time"
              value={d.start}
              onChange={(e) => setD({ ...d, start: e.target.value })}
            />
          </label>
          <label className="field">
            Ends
            <input
              type="time"
              value={d.end}
              onChange={(e) => setD({ ...d, end: e.target.value })}
            />
          </label>
        </div>
        <label className="field">
          Location
          <input
            value={d.address}
            onChange={(e) => setD({ ...d, address: e.target.value })}
          />
        </label>
        <h3>PICKUP CONTROLS</h3>
        <div className="check-stack">
          <label>
            <input
              type="checkbox"
              checked={d.ordering}
              onChange={(e) => setD({ ...d, ordering: e.target.checked })}
            />
            Accept pickup orders
          </label>
          <label>
            <input
              type="checkbox"
              checked={d.paused}
              onChange={(e) => setD({ ...d, paused: e.target.checked })}
            />
            Temporarily pause ordering
          </label>
        </div>
        {d.pickupWindows.map((w, i) => (
          <div className="modifier-row" key={`${w.label}-${i}`}>
            <span>
              {w.label} · maximum {w.capacity} orders
            </span>
            <button
              onClick={() =>
                setD({
                  ...d,
                  pickupWindows: d.pickupWindows.filter((_, n) => n !== i),
                })
              }
            >
              Remove
            </button>
          </div>
        ))}
        <div className="mini-builder">
          <input
            placeholder="Window label"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
          <input
            type="number"
            min="1"
            value={cap}
            onChange={(e) => setCap(Number(e.target.value))}
          />
          <button
            onClick={() => {
              if (label)
                setD({
                  ...d,
                  pickupWindows: [...d.pickupWindows, { label, capacity: cap }],
                  capacity: d.capacity + cap,
                });
              setLabel("");
            }}
          >
            ADD WINDOW
          </button>
        </div>
        <div className="field-pair">
          <label className="field">
            Order cutoff (minutes)
            <input
              type="number"
              min="0"
              value={d.cutoffMinutes}
              onChange={(e) =>
                setD({ ...d, cutoffMinutes: Number(e.target.value) })
              }
            />
          </label>
          <label className="field">
            Availability
            <select
              value={d.availability}
              onChange={(e) =>
                setD({
                  ...d,
                  availability: e.target.value as TruckStop["availability"],
                })
              }
            >
              <option>Open</option>
              <option>Limited</option>
              <option>Sold Out</option>
            </select>
          </label>
        </div>
        <label className="field">
          Website status
          <select
            value={d.status}
            onChange={(e) =>
              setD({
                ...d,
                status: e.target.value as TruckStop["status"],
                published: e.target.value === "Published",
              })
            }
          >
            <option>Published</option>
            <option>Hidden</option>
            <option>Cancelled</option>
            <option>Archived</option>
          </select>
        </label>
        <button
          className="button primary"
          disabled={!d.name || !d.event || d.end <= d.start}
          onClick={() => save(d)}
        >
          SAVE TRUCK STOP
        </button>
      </div>
    </div>
  );
}

const blankBooking: Booking = {
  id: "",
  requestId: "",
  quoteId: "",
  customerId: "",
  eventType: "Private Event",
  date: demoDate(7),
  time: "17:00",
  endTime: "20:00",
  guests: 40,
  location: "Alder Bay · fictional",
  packageId: "gather",
  serviceOptions: [],
  notes: "",
  status: "Tentative",
  archived: false,
  staffIds: [],
  timeline: [],
  total: 0,
  deposit: 0,
  balance: 0,
  resource: "Catering Crew",
};
export function V2Bookings({ record }: { record: string }) {
  const { state, mutate, allowed } = useDemo();
  const [edit, setEdit] = useState<Booking | null>(() =>
    record
      ? structuredClone(
          state.bookings.find((x) => x.id === record) || blankBooking,
        )
      : null,
  );
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [blockDate, setBlockDate] = useState(() => demoDate(1));
  const [blockReason, setBlockReason] = useState("");
  const list = state.bookings.filter(
    (x) =>
      (status === "All" || x.status === status) &&
      `${x.id} ${x.eventType} ${x.location}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const save = (d: Booking) => {
    if (!allowed("Bookings", d.id ? "Edit" : "Create")) return;
    const conflict = state.bookings.find(
      (x) =>
        x.id !== d.id &&
        !x.archived &&
        x.status !== "Cancelled" &&
        x.resource === d.resource &&
        x.date === d.date &&
        d.time < x.endTime &&
        d.endTime > x.time,
    );
    if (conflict) {
      alert(
        `Scheduling conflict with ${conflict.id} (${conflict.time}–${conflict.endTime}).`,
      );
      return;
    }
    mutate(
      (s) => {
        const x = {
          ...d,
          id: d.id || uid("BOOK"),
          timeline: d.timeline.length
            ? d.timeline
            : [`${d.time} · Service begins`, `${d.endTime} · Service ends`],
          balance: Math.max(0, d.total - d.deposit),
        };
        const i = s.bookings.findIndex((y) => y.id === x.id);
        if (i >= 0) s.bookings[i] = x;
        else s.bookings.unshift(x);
        s.audit.unshift({
          id: uid("AUD"),
          at: now(),
          actor: s.team.find((t) => t.id === s.actingMemberId)?.name || "Owner",
          workspace: "Event Bookings",
          action: i >= 0 ? "Updated event booking" : "Created event booking",
          record: x.id,
          after: `${x.status} · ${x.date}`,
        });
      },
      d.id
        ? "Event booking saved."
        : "Event booking created without recording revenue.",
    );
    setEdit(null);
  };
  return (
    <>
      <Header
        title="Event Bookings"
        copy="Create, schedule and manage private events without recording revenue until money is actually received."
        action={
          allowed("Bookings", "Create") ? (
            <button
              className="button primary"
              onClick={() => setEdit(structuredClone(blankBooking))}
            >
              <Plus />
              CREATE EVENT BOOKING
            </button>
          ) : undefined
        }
      />
      <div className="v2-filters">
        <label>
          <Search />
          Search
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Booking, event or location"
          />
        </label>
        <label>
          Status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option>All</option>
            {[
              "Requested",
              "Tentative",
              "Confirmed",
              "In Progress",
              "Completed",
              "Cancelled",
            ].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
      </div>
      <section className="panel availability-panel">
        <header>
          <div>
            <p className="eyebrow ember">CATERING AVAILABILITY</p>
            <h2>Dates and daily capacity</h2>
          </div>
        </header>
        <div className="availability-list">
          {state.availability.map((a) => (
            <div key={a.id}>
              <b>{day(a.date)}</b>
              <span>
                {a.blocked ? "Unavailable" : `${a.capacity} event capacity`} ·{" "}
                {a.reason}
              </span>
              <button
                disabled={!allowed("Bookings", "Edit")}
                onClick={() =>
                  mutate((s) => {
                    s.availability = s.availability.filter(
                      (x) => x.id !== a.id,
                    );
                    s.audit.unshift({
                      id: uid("AUD"),
                      at: now(),
                      actor:
                        s.team.find((x) => x.id === s.actingMemberId)?.name ||
                        "Owner",
                      workspace: "Event Bookings",
                      action: "Removed catering availability rule",
                      record: a.date,
                    });
                  }, "Availability rule removed.")
                }
              >
                REMOVE
              </button>
            </div>
          ))}
        </div>
        {allowed("Bookings", "Edit") && (
          <div className="mini-builder">
            <input
              aria-label="Unavailable date"
              type="date"
              value={blockDate}
              onChange={(e) => setBlockDate(e.target.value)}
            />
            <input
              aria-label="Reason"
              placeholder="Reason, e.g. Team unavailable"
              value={blockReason}
              onChange={(e) => setBlockReason(e.target.value)}
            />
            <button
              onClick={() => {
                if (!blockDate || !blockReason.trim()) return;
                mutate((s) => {
                  s.availability.unshift({
                    id: uid("avail"),
                    date: blockDate,
                    reason: blockReason.trim(),
                    blocked: true,
                    capacity: 0,
                  });
                  s.audit.unshift({
                    id: uid("AUD"),
                    at: now(),
                    actor:
                      s.team.find((x) => x.id === s.actingMemberId)?.name ||
                      "Owner",
                    workspace: "Event Bookings",
                    action: "Blocked catering date",
                    record: blockDate,
                    after: blockReason.trim(),
                  });
                }, "Catering date blocked for new requests.");
                setBlockReason("");
              }}
            >
              BLOCK DATE
            </button>
          </div>
        )}
      </section>
      <div className="booking-grid">
        {list.map((b) => (
          <article key={b.id}>
            <header>
              <span className="status">{b.status}</span>
              <b>{b.id}</b>
            </header>
            <h2>
              {b.eventType} · {b.guests}
            </h2>
            <p>
              <CalendarDays />
              {day(b.date)} · {b.time}–{b.endTime}
            </p>
            <p>{b.location}</p>
            <dl>
              <dt>Customer</dt>
              <dd>
                {state.customers.find((x) => x.id === b.customerId)?.name ||
                  "Not linked"}
              </dd>
              <dt>Resource</dt>
              <dd>{b.resource}</dd>
              <dt>Remaining</dt>
              <dd>{formatMoney(b.balance)}</dd>
            </dl>
            <div className="actions">
              <button
                disabled={!allowed("Bookings", "Edit")}
                onClick={() => setEdit(structuredClone(b))}
              >
                EDIT
              </button>
              <button
                disabled={!allowed("Bookings", "Create")}
                onClick={() =>
                  setEdit({
                    ...structuredClone(b),
                    id: "",
                    quoteId: "",
                    requestId: "",
                    status: "Tentative",
                    deposit: 0,
                    date: demoDate(8),
                  })
                }
              >
                <Copy />
                DUPLICATE
              </button>
            </div>
          </article>
        ))}
      </div>
      {!list.length && (
        <Empty
          title="No events match."
          copy="Change the search or status filter, or create a booking."
        />
      )}
      {edit && (
        <BookingEditor draft={edit} close={() => setEdit(null)} save={save} />
      )}
    </>
  );
}
function BookingEditor({
  draft: initial,
  close,
  save,
}: {
  draft: Booking;
  close: () => void;
  save: (x: Booking) => void;
}) {
  const { state, mutate, allowed } = useDemo();
  const [d, setD] = useState(initial);
  const validStatuses: BookingStatus[] = [
    "Requested",
    "Tentative",
    "Confirmed",
    "In Progress",
    "Completed",
    "Cancelled",
  ];
  const recordDeposit = () => {
    if (!d.id || d.deposit > 0 || d.total <= 0 || !allowed("Finances", "Edit"))
      return;
    const amount = Math.round(d.total * 25) / 100;
    mutate((s) => {
      const booking = s.bookings.find((x) => x.id === d.id);
      if (!booking || booking.deposit > 0) return;
      booking.deposit = amount;
      booking.balance = Math.max(0, booking.total - amount);
      s.transactions.unshift({
        id: uid("TX"),
        date: demoDate(),
        channel: "Catering",
        type: "Deposit",
        recordId: d.id,
        amount,
        note: "25% fictional booking deposit",
      });
      s.audit.unshift({
        id: uid("AUD"),
        at: now(),
        actor: s.team.find((x) => x.id === s.actingMemberId)?.name || "Owner",
        workspace: "Finances",
        action: "Recorded simulated catering deposit",
        record: d.id,
        after: formatMoney(amount),
      });
    }, "Simulated deposit recorded once in the catering ledger.");
    setD({ ...d, deposit: amount, balance: Math.max(0, d.total - amount) });
  };
  return (
    <div className="record-drawer v2-editor">
      <header>
        <h2>{d.id ? `Edit ${d.id}` : "Create event booking"}</h2>
        <button onClick={close}>
          <X />
        </button>
      </header>
      <div className="drawer-scroll">
        <label className="field">
          Customer
          <select
            value={d.customerId}
            onChange={(e) => setD({ ...d, customerId: e.target.value })}
          >
            <option value="">Choose a customer</option>
            {state.customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} · {c.email}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          Event type
          <input
            value={d.eventType}
            onChange={(e) => setD({ ...d, eventType: e.target.value })}
          />
        </label>
        <div className="field-pair">
          <label className="field">
            Date
            <input
              type="date"
              value={d.date}
              onChange={(e) => setD({ ...d, date: e.target.value })}
            />
          </label>
          <label className="field">
            Starts
            <input
              type="time"
              value={d.time}
              onChange={(e) => setD({ ...d, time: e.target.value })}
            />
          </label>
          <label className="field">
            Ends
            <input
              type="time"
              value={d.endTime}
              onChange={(e) => setD({ ...d, endTime: e.target.value })}
            />
          </label>
          <label className="field">
            Guests
            <input
              type="number"
              min="1"
              value={d.guests}
              onChange={(e) => setD({ ...d, guests: Number(e.target.value) })}
            />
          </label>
        </div>
        <label className="field">
          Location
          <input
            value={d.location}
            onChange={(e) => setD({ ...d, location: e.target.value })}
          />
        </label>
        <div className="field-pair">
          <label className="field">
            Catering package
            <select
              value={d.packageId}
              onChange={(e) => setD({ ...d, packageId: e.target.value })}
            >
              {packages.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            Assigned resource
            <select
              value={d.resource}
              onChange={(e) =>
                setD({ ...d, resource: e.target.value as Booking["resource"] })
              }
            >
              <option>Truck</option>
              <option>Catering Crew</option>
            </select>
          </label>
          <label className="field">
            Status
            <select
              value={d.status}
              onChange={(e) =>
                setD({ ...d, status: e.target.value as BookingStatus })
              }
            >
              {validStatuses.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label className="field">
            Quoted total
            <input
              type="number"
              min="0"
              value={d.total}
              onChange={(e) => setD({ ...d, total: Number(e.target.value) })}
            />
          </label>
        </div>
        <fieldset className="permission-grid">
          <legend>Assign staff</legend>
          {state.team
            .filter((x) => x.status === "Active")
            .map((t) => (
              <label key={t.id}>
                <input
                  type="checkbox"
                  checked={d.staffIds.includes(t.id)}
                  onChange={(e) =>
                    setD({
                      ...d,
                      staffIds: e.target.checked
                        ? [...d.staffIds, t.id]
                        : d.staffIds.filter((x) => x !== t.id),
                    })
                  }
                />
                <span>{t.name}</span>
                <small>{t.role}</small>
              </label>
            ))}
        </fieldset>
        <label className="field">
          Internal notes
          <textarea
            rows={3}
            value={d.notes}
            onChange={(e) => setD({ ...d, notes: e.target.value })}
          />
        </label>
        <label className="check-row">
          <input
            type="checkbox"
            checked={d.archived}
            onChange={(e) => setD({ ...d, archived: e.target.checked })}
          />
          {d.archived ? "Archived" : "Active record"}
        </label>
        {d.id && (
          <button
            className="button ghost"
            disabled={
              d.deposit > 0 || d.total <= 0 || !allowed("Finances", "Edit")
            }
            onClick={recordDeposit}
          >
            {d.deposit > 0
              ? `DEPOSIT RECORDED · ${formatMoney(d.deposit)}`
              : "RECORD 25% DEPOSIT"}
          </button>
        )}
        <button
          className="button primary"
          disabled={!d.eventType || !d.date || d.endTime <= d.time}
          onClick={() => save(d)}
        >
          SAVE EVENT BOOKING
        </button>
      </div>
    </div>
  );
}

export function V2Customers({
  record,
  select,
}: {
  record: string;
  select: Select;
}) {
  const { state, mutate, allowed } = useDemo();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(record);
  const [note, setNote] = useState("");
  const list = state.customers.filter((c) =>
    `${c.name} ${c.email} ${c.phone}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  const c = state.customers.find((x) => x.id === selected);
  const addNote = () => {
    if (!c || !note.trim() || !allowed("Customers", "Edit")) return;
    mutate((s) => {
      const x = s.customers.find((x) => x.id === c.id)!;
      x.notes.unshift({
        id: uid("note"),
        text: note.trim(),
        at: now(),
        actor: s.team.find((t) => t.id === s.actingMemberId)?.name || "Owner",
      });
      x.activity.unshift({
        at: now(),
        label: "Added internal note",
        record: c.id,
      });
      s.audit.unshift({
        id: uid("AUD"),
        at: now(),
        actor: s.team.find((t) => t.id === s.actingMemberId)?.name || "Owner",
        workspace: "Customers",
        action: "Added internal customer note",
        record: c.name,
      });
    }, "Internal note added to the customer history.");
    setNote("");
  };
  return (
    <>
      <Header
        title="Customers"
        copy="One practical directory for contact details, food orders, catering work, balances and notes."
      />
      <div className="v2-filters">
        <label>
          <Search />
          Search
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Name, email or phone"
          />
        </label>
      </div>
      <div className="customer-layout">
        <div className="v2-customer-list">
          {list.map((x) => (
            <button
              className={selected === x.id ? "selected" : ""}
              key={x.id}
              onClick={() => setSelected(x.id)}
            >
              <small>{x.source}</small>
              <b>{x.name}</b>
              <span>{x.email}</span>
              <em>
                {state.orders.filter((o) => o.customerId === x.id).length}{" "}
                orders ·{" "}
                {state.catering.filter((r) => r.customerId === x.id).length}{" "}
                requests
              </em>
              <ArrowRight />
            </button>
          ))}
        </div>
        {c && (
          <section className="panel customer-detail">
            <header>
              <div>
                <small>CUSTOMER</small>
                <h2>{c.name}</h2>
                <p>
                  {c.email}
                  <br />
                  {c.phone}
                </p>
              </div>
            </header>
            <div className="linked-records">
              <h3>RELATED WORK</h3>
              {state.orders
                .filter((x) => x.customerId === c.id)
                .map((x) => (
                  <button key={x.id} onClick={() => select("Orders", x.id)}>
                    Food order {x.id}
                    <span>
                      {x.status} · {formatMoney(x.total)}
                    </span>
                  </button>
                ))}
              {state.catering
                .filter((x) => x.customerId === c.id)
                .map((x) => (
                  <button
                    key={x.id}
                    onClick={() => select("Catering Requests", x.id)}
                  >
                    Catering {x.id}
                    <span>
                      {x.status} · {day(x.date)}
                    </span>
                  </button>
                ))}
              {state.bookings
                .filter((x) => x.customerId === c.id)
                .map((x) => (
                  <button
                    key={x.id}
                    onClick={() => select("Event Bookings", x.id)}
                  >
                    Event {x.id}
                    <span>
                      {x.status} · {formatMoney(x.balance)} due
                    </span>
                  </button>
                ))}
            </div>
            <h3>INTERNAL NOTES</h3>
            <div className="mini-builder">
              <textarea
                placeholder="Add a helpful note for the team"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
              <button
                disabled={!allowed("Customers", "Edit")}
                onClick={addNote}
              >
                ADD NOTE
              </button>
            </div>
            {c.notes.map((n) => (
              <p className="note-box" key={n.id}>
                {n.text}
                <small>
                  {n.actor} · {new Date(n.at).toLocaleString()}
                </small>
              </p>
            ))}
            <h3>ACTIVITY</h3>
            {c.activity.map((a, i) => (
              <p className="history-line" key={`${a.at}-${i}`}>
                <b>{a.label}</b>
                <span>
                  {a.record} · {new Date(a.at).toLocaleDateString()}
                </span>
              </p>
            ))}
          </section>
        )}
      </div>
    </>
  );
}
