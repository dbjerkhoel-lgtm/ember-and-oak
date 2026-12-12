/* eslint-disable @next/next/no-html-link-for-pages, @next/next/no-img-element, @next/next/no-location-assign-relative-destination, @typescript-eslint/no-unused-vars */
"use client";

import { FormEvent, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Check,
  Clock,
  Flame,
  MapPin,
  Menu as MenuIcon,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import {
  CartLine,
  CateringRequest,
  DemoState,
  formatMoney,
  MenuItem,
  Order,
  OrderStatus,
  orderTransitions,
  packages,
  QuoteLine,
  quoteLinesForRequest,
  cateringQuoteTaxRate,
  defaultTruckAnnouncement,
  demoDate,
  sampleCateringDate,
  sampleCateringPricing,
  upcomingStops,
  quoteAmount,
  useDemo,
  useDemoClock,
} from "./demo-context";
import {
  V2Bookings,
  V2Customers,
  V2Menu,
  V2Schedule,
  V2Today,
} from "./v2-admin";
import { LightingIntro, markLightingSessionVisited } from "./lighting-intro";
import { EmberAtmosphere, HeatShimmer } from "./ember-atmosphere";

const nav = [
  { href: "/menu", label: "Menu", key: "menu" },
  { href: "/catering", label: "Catering", key: "catering" },
  { href: "/events", label: "Events", key: "events" },
  { href: "/find-us", label: "Find the Truck", key: "find-us" },
  { href: "/our-story", label: "Our Story", key: "our-story" },
  { href: "/contact", label: "Contact", key: "contact" },
];
const readable = (iso: string) =>
  new Date(iso).toLocaleString("en-US", {
    timeZone: "America/Los_Angeles",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
const dateText = (d: string) =>
  new Date(`${d}T12:00:00`).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}`;

function scheduleAnnouncement(state: DemoState, clock: Date) {
  if (state.cms.announcement !== defaultTruckAnnouncement) return state.cms.announcement;
  const next = upcomingStops(state.stops, clock)[0];
  if (!next) return "";
  if (
    next.id === "stop-river" && next.date === demoDate(0, clock) &&
    next.name === "Riverlight Market" && next.start === "17:00" && next.end === "21:00"
  ) return defaultTruckAnnouncement;
  return `${dateText(next.date)} · ${next.name} · ${next.start}–${next.end}`;
}

export default function SiteApp() {
  const path = usePathname();
  const { sessionReady, toast } = useDemo();
  const [cateringGuideSlot, setCateringGuideSlot] = useState<HTMLDivElement | null>(null);
  useLayoutEffect(() => {
    if (sessionReady && path !== "/") markLightingSessionVisited();
  }, [path, sessionReady]);
  let page: React.ReactNode;
  if (path === "/menu") page = <MenuPage />;
  else if (path === "/order") page = <OrderPage />;
  else if (path === "/catering")
    page = <CateringPage guideSlotRef={setCateringGuideSlot} />;
  else if (path === "/events") page = <EventsPage />;
  else if (path === "/find-us") page = <FindPage />;
  else if (path === "/our-story") page = <StoryPage />;
  else if (path === "/contact") page = <ContactPage />;
  else if (path === "/track-order") page = <TrackOrderPage />;
  else if (path === "/track-booking") page = <TrackBookingPage />;
  else if (path === "/admin") page = <AdminPage />;
  else page = <HomePage />;
  return (
    <>
      <HitsBar />
      {page}
      {sessionReady && <GuidedJourneys cateringSlot={cateringGuideSlot} />}
      {toast && (
        <output className="toast" aria-live="polite">
          <Check size={18} />
          {toast}
        </output>
      )}
    </>
  );
}

function HitsBar() {
  const { sessionReady } = useDemo();
  return (
    <div className="hits-bar">
      <span>A HANDS IN THE SMOKE DEMONSTRATION</span>
      <nav>
        <button className="hits-tour-button" disabled={!sessionReady} onClick={() => tourEmit("choose")}>
          START GUIDED TOUR
        </button>
        <a href="https://handsinthesmoke.com/showroom">
          RETURN TO HITS SHOWROOM
        </a>
        <a href="https://handsinthesmoke.com/websites#project-inquiry">
          CONTACT THE BUILDER
        </a>
      </nav>
    </div>
  );
}

function Brand() {
  return (
    <a className="brand" href="/" aria-label="EMBER & OAK home">
      <span className="brand-mark">
        <Flame size={20} />
      </span>
      <span>
        <b>
          EMBER <i>&</i> OAK
        </b>
        <small>FIRE. FLAVOR. GATHER.</small>
      </span>
    </a>
  );
}

function PublicShell({
  children,
  active = "",
}: {
  children: React.ReactNode;
  active?: string;
}) {
  const { sessionReady, state } = useDemo();
  const clock = useDemoClock();
  const [open, setOpen] = useState(false);
  const announcement = scheduleAnnouncement(state, clock);
  return (
    <div className="public-site" data-session-ready={sessionReady}>
      <header className="site-header">
        <Brand />
        <button
          className="menu-toggle"
          aria-label="Toggle navigation"
          aria-expanded={open}
          aria-controls="public-navigation"
          disabled={!sessionReady}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <MenuIcon />}
        </button>
        <nav
          id="public-navigation"
          className={open ? "public-nav open" : "public-nav"}
        >
          {nav
            .filter((n) => state.cms.navVisibility[n.key] !== false)
            .map((n) => (
              <a
                className={active === n.href ? "active" : ""}
                href={n.href}
                key={n.href}
                onClick={() => setOpen(false)}
              >
                {n.label}
              </a>
            ))}
          <a className="nav-order" href="/order" onClick={() => setOpen(false)}>
            <ShoppingBag size={15} />
            Order{state.cart.length > 0 && <span>{state.cart.length}</span>}
          </a>
        </nav>
      </header>
      {announcement && (
        <a className="announcement" href="/find-us">
          {announcement}
          <ArrowRight size={15} />
        </a>
      )}
      <div className="public-content" inert={!sessionReady}>{children}</div>
      <Footer />
    </div>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div>
        <Brand />
        <p>
          Fire-driven street food and gathering-sized hospitality from a
          fictional mobile kitchen.
        </p>
        <small>
          EMBER & OAK is an interactive portfolio demonstration. No real orders,
          bookings, payments, emails or messages are processed.
        </small>
      </div>
      <div>
        <b>EXPLORE</b>
        <a href="/menu">Menu</a>
        <a href="/catering">Catering</a>
        <a href="/events">Events</a>
        <a href="/find-us">Truck schedule</a>
      </div>
      <div>
        <b>DEMO TOOLS</b>
        <a href="/track-order">Track an order</a>
        <a href="/track-booking">Track a booking</a>
        <a href="/admin">Owner Command Center</a>
      </div>
    </footer>
  );
}

function HomePage() {
  const { sessionReady, state } = useDemo();
  const clock = useDemoClock();
  const featured = state.menu
      .filter((x) => x.featured && x.available && x.status === "Published")
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .slice(0, 3),
    next = upcomingStops(state.stops, clock)[0];
  const heroImage =
    state.cms.heroImage === "/hero-truck.png"
      ? "/hero-truck-light.webp"
      : state.cms.heroImage;
  return (
    <PublicShell active="/">
      {sessionReady && <LightingIntro
        image="/hero-truck-light.webp"
        announcement={scheduleAnnouncement(state, clock)}
        grate="/grate-light.webp"
      />}
      <main>
        <section
          className="hero ember-hero"
          style={{
            backgroundImage: `url(${heroImage})`,
          }}
        >
          <EmberAtmosphere density="low" />
          <div className="hero-copy">
            <p className="eyebrow">PREMIUM MOBILE KITCHEN · ALDER BAY</p>
            <h1>{state.cms.heroTitle}</h1>
            <p>{state.cms.heroBody}</p>
            <div className="hero-actions">
              <a className="button primary" href="/menu">
                ORDER FOOD <ArrowRight />
              </a>
              <a className="button copper" href="/catering">
                BOOK CATERING
              </a>
              <a className="text-link" href="/find-us">
                <MapPin />
                FIND THE TRUCK
              </a>
            </div>
          </div>
        </section>
        <section className="quick-journeys ember-journeys">
          <div>
            <p className="eyebrow">TRY THE CONNECTED DEMO</p>
            <h2>See both sides of the business.</h2>
          </div>
          <button
            data-tour="start-food"
            onClick={() => tourEmit("start", "food")}
          >
            <span className="journey-card-copy">
              <strong>Food order</strong>
              <span>
                Customize a dish, place a pickup order, then open the kitchen’s
                ticket.
              </span>
              <small>START FOOD ORDER JOURNEY</small>
            </span>
          </button>
          <button
            data-tour="start-catering"
            onClick={() => tourEmit("start", "catering")}
          >
            <span className="journey-card-copy">
              <strong>Catering</strong>
              <span>
                Build an event, then see the request become a quote in the
                command center.
              </span>
              <small>START CATERING JOURNEY</small>
            </span>
          </button>
        </section>
        <section className="section featured">
          <header className="section-head">
            <div>
              <p className="eyebrow ember">FROM THE FIRE</p>
              <h2>Built for the first bite.</h2>
            </div>
            <a className="text-link dark" href="/menu">
              EXPLORE THE FULL MENU <ArrowRight />
            </a>
          </header>
          <div className="food-grid ember-food-grid">
            {featured.map((item, i) => (
              <a
                className={i === 0 ? "food-card large" : "food-card"}
                key={item.id}
                href={`/menu?item=${item.id}`}
                aria-label={`Customize ${item.name}`}
              >
                <div className="featured-photo">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                      style={{ objectPosition: item.imagePosition }}
                    />
                  ) : (
                    <div className="food-texture" />
                  )}
                  <EmberAtmosphere density={i === 0 ? "full" : "low"} />
                </div>
                <div>
                  <small>{item.category}</small>
                  <h3>{item.name}</h3>
                  <p>{item.description}</p>
                  <span>{formatMoney(item.price)}</span>
                  <em>
                    Customize dish <ArrowRight />
                  </em>
                </div>
              </a>
            ))}
          </div>
        </section>
        <section className="grate-feature" aria-labelledby="grate-title">
          <HeatShimmer
            className="grate-photo"
            src="/grate-light.webp"
            alt="Oak embers and flames under the iron cooking grate"
            focus="upper-center"
          />
          <EmberAtmosphere />
          <div className="grate-copy">
            <h2 id="grate-title">
              Cooked over
              <br />
              <em>live fire.</em>
            </h2>
            <a className="button cream" href="/menu">
              EXPLORE THE MENU
            </a>
          </div>
        </section>
        <section className="fire-story">
          <div className="story-image">
            <img
              src="/catering-spread-light.webp"
              alt="A fictional outdoor EMBER & OAK catering spread"
            />
          </div>
          <div>
            <p className="eyebrow gold">GATHER AROUND</p>
            <h2>A full table, made over flame.</h2>
            <p>
              From relaxed backyard milestones to carefully timed celebrations,
              our fictional catering builder turns guest count, service style
              and menu choices into a clear starting estimate.
            </p>
            <a className="button cream" href="/catering">
              BUILD YOUR EVENT
            </a>
          </div>
        </section>
        {next && (
          <section className="next-stop">
            <div>
              <p className="eyebrow">NEXT STOP</p>
              <h2>{next.event}</h2>
              <p>
                <MapPin />
                {next.name} · {next.address}
              </p>
            </div>
            <div>
              <b>{dateText(next.date)}</b>
              <span>
                {next.start}–{next.end}
              </span>
              <small>{next.availability} for ordering</small>
            </div>
            <a className="button primary" href={`/order?location=${next.id}`}>
              ORDER FOR PICKUP
            </a>
          </section>
        )}
        <section className="brand-story">
          <p className="eyebrow ember">
            THE OAK IS PATIENCE. THE EMBER IS ENERGY.
          </p>
          <h2>Food with a sense of place—even when the kitchen moves.</h2>
          <p>{state.cms.story}</p>
          <a className="text-link dark" href="/our-story">
            READ OUR STORY <ArrowRight />
          </a>
        </section>
      </main>
    </PublicShell>
  );
}

function PageHero({
  eyebrow,
  title,
  copy,
  image,
  grill = false,
}: {
  eyebrow: string;
  title: string;
  copy: string;
  image?: string;
  grill?: boolean;
}) {
  return (
    <section
      className={`page-hero${image ? " with-image" : ""}${grill ? " grill-banner" : ""}`}
      style={
        image && !grill
          ? {
              backgroundImage: `linear-gradient(90deg,rgba(16,14,12,.92),rgba(16,14,12,.35)),url(${image})`,
            }
          : undefined
      }
    >
      {grill && image && (
        <>
          <HeatShimmer
            className="grate-photo"
            src={image}
            alt=""
            focus="upper-center"
          />
          <EmberAtmosphere density="low" />
        </>
      )}
      <p className="eyebrow gold">{eyebrow}</p>
      <h1>{title}</h1>
      <p>{copy}</p>
    </section>
  );
}

function MenuPage() {
  const { state } = useDemo();
  const params = useSearchParams();
  const categories = [
    "All",
    "Fire-Grilled Favorites",
    "Sandwiches & Handhelds",
    "Sides",
    "Drinks",
    "Seasonal Specials",
  ];
  const [category, setCategory] = useState("All");
  const [selected, setSelected] = useState<MenuItem | null>(() => {
    const id = params.get("item");
    return id
      ? (state.menu.find((x) => x.id === id && x.status === "Published") ??
          null)
      : null;
  });
  const items = state.menu
    .filter(
      (x) =>
        x.status === "Published" &&
        (category === "All" || x.category === category),
    )
    .sort((a, b) => a.displayOrder - b.displayOrder);
  return (
    <PublicShell active="/menu">
      <main>
        <PageHero
          eyebrow="THE MENU"
          title="Fire-forward. Road-ready."
          copy="Small-batch street food built around smoke, char and bright seasonal contrast."
          image="/grate-light.webp"
          grill
        />
        <section className="menu-section">
          <div className="filters" role="tablist" aria-label="Menu categories">
            {categories.map((c) => (
              <button
                role="tab"
                aria-selected={category === c}
                className={category === c ? "active" : ""}
                onClick={() => setCategory(c)}
                key={c}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="menu-grid">
            {items.map((item, i) => (
              <article
                className={`menu-card ${!item.available ? "unavailable" : ""}`}
                key={item.id}
                data-tour={i === 0 ? "menu-item" : undefined}
              >
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{ objectPosition: item.imagePosition }}
                  />
                ) : (
                  <div className={`dish-art dish-${i % 4}`}>
                    <Flame />
                  </div>
                )}
                <div>
                  <small>{item.category}</small>
                  <h2>{item.name}</h2>
                  <p>{item.description}</p>
                  <footer>
                    <b>{formatMoney(item.price)}</b>
                    <button
                      disabled={!item.available}
                      onClick={() => {
                        setSelected(item);
                        tourEmit("menu-open", { itemId: item.id });
                      }}
                    >
                      {item.available ? (
                        <>
                          CUSTOMIZE <Plus size={16} />
                        </>
                      ) : (
                        "SOLD OUT"
                      )}
                    </button>
                  </footer>
                </div>
              </article>
            ))}
          </div>
        </section>
        {selected && (
          <ItemDialog item={selected} close={() => setSelected(null)} />
        )}
      </main>
    </PublicShell>
  );
}

function ItemDialog({ item, close }: { item: MenuItem; close: () => void }) {
  const { addCart } = useDemo();
  const [qty, setQty] = useState(1);
  const [options, setOptions] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      (item.options ?? []).map((o) => [o.name, o.values[0]?.label ?? ""]),
    ),
  );
  const [addons, setAddons] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const optionLines = (item.options ?? []).map((o) => {
    const v = o.values.find((v) => v.label === options[o.name])!;
    return { label: o.name, value: v.label, price: v.price };
  });
  const addonLines = (item.addons ?? []).filter((a) =>
    addons.includes(a.label),
  );
  const each =
    item.price +
    optionLines.reduce((s, x) => s + x.price, 0) +
    addonLines.reduce((s, x) => s + x.price, 0);
  const submit = () => {
    addCart({
      menuItemId: item.id,
      name: item.name,
      quantity: qty,
      unitPrice: item.price,
      options: optionLines,
      addons: addonLines,
      notes,
    });
    tourEmit("cart-add");
    close();
  };
  return (
    <div
      className="dialog-backdrop"
      onMouseDown={(e) => e.currentTarget === e.target && close()}
    >
      <div
        className="dialog item-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={`Customize ${item.name}`}
        data-tour="customizer"
      >
        <button className="dialog-close" onClick={close} aria-label="Close">
          <X />
        </button>
        {item.image && (
          <img
            className="dialog-image"
            src={item.image}
            alt=""
            style={{ objectPosition: item.imagePosition }}
          />
        )}
        <p className="eyebrow ember">BUILD YOUR DISH</p>
        <h2>{item.name}</h2>
        <p>{item.description}</p>
        {item.options?.map((o) => (
          <fieldset key={o.name}>
            <legend>
              {o.name}
              {o.required && <small>REQUIRED</small>}
            </legend>
            {o.values.map((v) => (
              <label className="option" key={v.label}>
                <input
                  type="radio"
                  name={o.name}
                  checked={options[o.name] === v.label}
                  onChange={() => setOptions({ ...options, [o.name]: v.label })}
                />
                <span>{v.label}</span>
                <b>{v.price ? `+${formatMoney(v.price)}` : "Included"}</b>
              </label>
            ))}
          </fieldset>
        ))}
        {!!item.addons?.length && (
          <fieldset>
            <legend>Add-ons</legend>
            {item.addons.map((a) => (
              <label className="option" key={a.label}>
                <input
                  type="checkbox"
                  checked={addons.includes(a.label)}
                  onChange={() =>
                    setAddons(
                      addons.includes(a.label)
                        ? addons.filter((x) => x !== a.label)
                        : [...addons, a.label],
                    )
                  }
                />
                <span>{a.label}</span>
                <b>+{formatMoney(a.price)}</b>
              </label>
            ))}
          </fieldset>
        )}
        <label className="field">
          Special instructions
          <textarea
            rows={2}
            maxLength={140}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Allergies or preparation notes for this fictional order"
          />
        </label>
        <div className="add-row">
          <div className="quantity">
            <button
              onClick={() => setQty(Math.max(1, qty - 1))}
              aria-label="Decrease quantity"
            >
              <Minus />
            </button>
            <b>{qty}</b>
            <button
              disabled={qty >= item.maxQuantity}
              onClick={() => setQty(Math.min(item.maxQuantity, qty + 1))}
              aria-label="Increase quantity"
            >
              <Plus />
            </button>
          </div>
          <button
            className="button primary"
            data-tour="add-cart"
            onClick={submit}
          >
            ADD · {formatMoney(each * qty)}
          </button>
        </div>
        <small>Maximum {item.maxQuantity} per order</small>
      </div>
    </div>
  );
}

function OrderPage() {
  const { state, cartSubtotal, cartTotal, updateCart, removeCart, placeOrder } =
    useDemo();
  const params = useSearchParams();
  const orderStops = upcomingStops(state.stops, useDemoClock()).filter(
    (stop) => stop.ordering && !stop.paused && stop.availability !== "Sold Out",
  );
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    locationId: params.get("location") || "",
    pickupWindow: "",
    notes: "",
  });
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const ordered = state.orders.find((order) => order.id === done);
  const selectedStop = orderStops.find((stop) => stop.id === (form.locationId || orderStops[0]?.id));
  const openWindows = (selectedStop?.pickupWindows || []).filter(
    (w) =>
      state.orders.filter(
        (o) =>
          o.locationId === selectedStop?.id &&
          (o.pickupDate ?? selectedStop?.date) === selectedStop?.date &&
          o.pickupWindow === w.label &&
          o.status !== "Cancelled",
      ).length < w.capacity,
  );
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const result = placeOrder({ ...form, locationId: selectedStop?.id || "" });
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setDone(result.id!);
    tourEmit("order-submitted", { recordId: result.id! });
  };
  if (done)
    return (
      <PublicShell>
        <main className="order-page">
          <section className="success-card">
            <span>
              <Check />
            </span>
            <p className="eyebrow ember">FICTIONAL ORDER CONFIRMED</p>
            <h1>Your fire is lit.</h1>
            <p>
              Order <b>{done}</b> is now visible in the Owner Command Center.
              Nothing was charged or sent.
            </p>
            {ordered && <OrderRecordDetails order={ordered} stops={state.stops} />}
            <div className="success-actions">
              <a className="button primary" href={`/track-order?ref=${done}`}>
                TRACK ORDER
              </a>
              <a
                className="button dark"
                data-tour="open-admin-order"
                onClick={() => tourEmit("admin-open")}
                href={`/admin?workspace=Orders&record=${done}`}
              >
                OPEN OWNER COMMAND CENTER
              </a>
            </div>
          </section>
        </main>
      </PublicShell>
    );
  return (
    <PublicShell>
      <main className="order-page">
        <PageHero
          eyebrow="PICKUP ORDER"
          title="Dinner, timed to the fire."
          copy="Build your cart, choose a fictional truck stop and reserve a pickup window. Checkout is simulated—no card details requested."
        />
        <div className="order-layout">
          <section>
            <div className="step-label">01 · YOUR CART</div>
            {!state.cart.length ? (
              <div className="empty-state">
                <ShoppingBag />
                <h2>Your cart is waiting.</h2>
                <p>Choose a fire-driven favorite and customize it your way.</p>
                <a
                  className="button primary"
                  data-tour="order-menu"
                  href="/menu"
                >
                  BROWSE THE MENU
                </a>
              </div>
            ) : (
              <div className="cart-list">
                {state.cart.map((line) => (
                  <article key={line.id}>
                    <div>
                      <h3>{line.name}</h3>
                      {orderModifiers(line) && <p>{orderModifiers(line)}</p>}
                      {line.notes && <small>“{line.notes}”</small>}
                    </div>
                    <div className="cart-actions">
                      <input
                        aria-label={`Quantity for ${line.name}`}
                        type="number"
                        min="1"
                        max="20"
                        value={line.quantity}
                        onChange={(e) =>
                          updateCart(line.id, {
                            quantity: Math.max(1, Number(e.target.value)),
                          })
                        }
                      />
                      <b>
                        {formatMoney(
                          (line.unitPrice +
                            line.options.reduce((s, o) => s + o.price, 0) +
                            line.addons.reduce((s, a) => s + a.price, 0)) *
                            line.quantity,
                        )}
                      </b>
                      <button onClick={() => removeCart(line.id)}>
                        Remove
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
          <aside className="checkout-card" data-tour="checkout">
            <div className="step-label">02 · PICKUP</div>
            <form onSubmit={submit}>
              <label className="field">
                Pickup location
                <select
                  value={selectedStop?.id || ""}
                  onChange={(e) =>
                    setForm({ ...form, locationId: e.target.value, pickupWindow: "" })
                  }
                  required
                >
                  <option value="">Choose a stop</option>
                  {orderStops.map((s) => (
                      <option value={s.id} key={s.id}>
                        {s.name} · {dateText(s.date)}
                      </option>
                    ))}
                </select>
              </label>
              {!orderStops.length && (
                <p className="form-error">
                  No upcoming stops are currently accepting pickup orders.
                </p>
              )}
              <label className="field">
                Pickup window
                <select
                  value={form.pickupWindow}
                  onChange={(e) =>
                    setForm({ ...form, pickupWindow: e.target.value })
                  }
                  required
                >
                  <option value="">Choose a window</option>
                  {openWindows.map((x) => (
                    <option key={x.label} value={x.label}>
                      {x.label} · maximum {x.capacity} orders
                    </option>
                  ))}
                </select>
              </label>
              {selectedStop?.ordering && !openWindows.length && (
                <p className="form-error">
                  All pickup windows are full. Please choose another stop.
                </p>
              )}
              <div className="field-pair">
                <label className="field">
                  Name
                  <input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </label>
                <label className="field">
                  Phone
                  <input
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    required
                  />
                </label>
              </div>
              <label className="field">
                Email
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </label>
              <label className="field">
                Order note
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </label>
              <div className="totals">
                <p>
                  <span>Subtotal</span>
                  <b>{formatMoney(cartSubtotal)}</b>
                </p>
                <p>
                  <span>Estimated tax</span>
                  <b>{formatMoney(cartTotal - cartSubtotal)}</b>
                </p>
                <p className="grand">
                  <span>Total</span>
                  <b>{formatMoney(cartTotal)}</b>
                </p>
              </div>
              <p className="demo-notice">
                <Sparkles />
                SIMULATED CHECKOUT · No payment information is collected.
              </p>
              {error && <p className="form-error">{error}</p>}
              <button
                className="button primary full"
                data-tour="place-order"
                disabled={!state.cart.length}
              >
                PLACE FICTIONAL ORDER
              </button>
            </form>
          </aside>
        </div>
      </main>
    </PublicShell>
  );
}

function CateringPage({
  guideSlotRef,
}: {
  guideSlotRef: (node: HTMLDivElement | null) => void;
}) {
  const { state, submitCatering } = useDemo();
  const clock = useDemoClock();
  const [step, setStep] = useState(1);
  const [done, setDone] = useState("");
  const requested = state.catering.find((request) => request.id === done);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    eventType: "Wedding",
    date: sampleCateringDate(clock),
    time: "17:00",
    guests: 80,
    packageId: "feast",
    options: ["Compostable serviceware"],
    location: "",
    notes: "",
  });
  const [editedFields, setEditedFields] = useState<Set<keyof typeof form>>(
    new Set(),
  );
  const updateForm = <K extends keyof typeof form>(
    key: K,
    value: (typeof form)[K],
  ) => {
    setForm((current) => ({ ...current, [key]: value }));
    setEditedFields((current) => new Set(current).add(key));
  };
  const pack = packages.find((x) => x.id === form.packageId)!;
  const dateAvailability = state.availability.find((x) => x.date === form.date);
  const estimateLines = quoteLinesForRequest({
    packageName: pack.name,
    packageRate: pack.rate,
    guests: form.guests,
    options: form.options,
  });
  const estimate = quoteAmount({ lines: estimateLines, taxRate: cateringQuoteTaxRate });
  const valid =
    step === 1
      ? !!form.eventType
      : step === 2
        ? !!form.date && !!form.time
        : step === 3
          ? form.guests >= 15
          : step === 4
            ? !!form.packageId
            : step === 5
              ? true
              : step === 6
                ? !!form.location &&
                  !!form.name &&
                  form.email.includes("@") &&
                  !!form.phone
                : true;
  const next = () => {
    if (step === 7) {
      const id = submitCatering({
        ...form,
        packageName: pack.name,
        packageRate: pack.rate,
        estimate,
        status: "New",
      } as Omit<CateringRequest, "id" | "customerId" | "createdAt" | "status">);
      setDone(id);
      tourEmit("catering-submitted", { recordId: id });
      return;
    }
    setStep(step + 1);
    if (step === 6) tourEmit("catering-review");
  };
  const sample = () => {
    const details = {
      name: "Avery Jordan",
      email: "avery@example.test",
      phone: "(555) 014-0228",
      eventType: "Wedding",
      date: sampleCateringDate(),
      time: "17:00",
      guests: sampleCateringPricing.guests,
      packageId: sampleCateringPricing.packageId,
      options: [...sampleCateringPricing.options],
      location: "Cedar & Stone Hall — fictional venue",
      notes:
        "Outdoor cocktail hour before dinner. Venue access begins at 2 PM.",
    };
    setForm((current) => ({
      name: editedFields.has("name") ? current.name : details.name,
      email: editedFields.has("email") ? current.email : details.email,
      phone: editedFields.has("phone") ? current.phone : details.phone,
      eventType: editedFields.has("eventType")
        ? current.eventType
        : details.eventType,
      date: editedFields.has("date") ? current.date : details.date,
      time: editedFields.has("time") ? current.time : details.time,
      guests: editedFields.has("guests") ? current.guests : details.guests,
      packageId: editedFields.has("packageId")
        ? current.packageId
        : details.packageId,
      options: editedFields.has("options") ? current.options : details.options,
      location: editedFields.has("location")
        ? current.location
        : details.location,
      notes: editedFields.has("notes") ? current.notes : details.notes,
    }));
    tourEmit("catering-sample");
  };
  const sampleAction = (
    <aside className="sample-fill">
      <div>
        <b>Explore with a ready-made event</b>
        <p>Use fictional event details to explore the demo faster.</p>
        {!!editedFields.size && (
          <small>Your entries stay in place; only untouched fields fill.</small>
        )}
      </div>
      <button
        className="button primary"
        data-tour="catering-sample"
        onClick={sample}
      >
        <Sparkles />
        FILL WITH SAMPLE DETAILS
      </button>
    </aside>
  );
  if (done)
    return (
      <PublicShell active="/catering">
        <main className="order-page">
          <section className="success-card">
            <span>
              <Check />
            </span>
            <p className="eyebrow ember">REQUEST RECEIVED</p>
            <h1>Let’s gather around.</h1>
            <p>
              Request <b>{done}</b> is now in the Owner Command Center. The
              estimate is illustrative, not a confirmed quote.
            </p>
            {requested && <CateringRecordDetails record={requested} />}
            <div className="success-actions">
              <a className="button primary" href={`/track-booking?ref=${done}`}>
                TRACK REQUEST
              </a>
              <a
                className="button dark"
                data-tour="open-admin-catering"
                onClick={() => tourEmit("catering-admin")}
                href={`/admin?workspace=Catering%20Requests&record=${done}`}
              >
                OPEN OWNER COMMAND CENTER
              </a>
            </div>
          </section>
        </main>
      </PublicShell>
    );
  return (
    <PublicShell active="/catering">
      <main>
        <PageHero
          eyebrow="CATERING & PRIVATE EVENTS"
          title="Bring the fire to your table."
          copy="Build a fictional catering request in minutes. You’ll see an indicative estimate before anything reaches the owner workflow."
          image="/catering-spread-light.webp"
        />
        <section className="builder-wrap">
          <div className="builder-progress">
            <span>STEP {step} OF 7</span>
            <progress value={step} max="7" />
          </div>
          <div className="builder-card" data-tour="catering-builder">
            <div className="catering-guide-slot" ref={guideSlotRef} />
            {step === 1 && (
              <>
                <Step
                  n="01"
                  title="What are we gathering for?"
                  copy="Choose the shape of your fictional event."
                />
                {sampleAction}
                <div className="choice-grid">
                  {[
                    "Weddings",
                    "Birthdays",
                    "Corporate Events",
                    "Graduation Parties",
                    "Private Gatherings",
                  ].map((x) => (
                    <button
                      className={form.eventType === x ? "selected" : ""}
                      onClick={() => updateForm("eventType", x)}
                      key={x}
                    >
                      {x}
                      <ArrowRight />
                    </button>
                  ))}
                </div>
              </>
            )}
            {step === 2 && (
              <>
                <Step
                  n="02"
                  title="When should we light the fire?"
                  copy="Choose an event date and service time."
                />
                {sampleAction}
                <div className="field-pair">
                  <label className="field">
                    Event date
                    <input
                      type="date"
                      value={form.date}
                      onChange={(e) => updateForm("date", e.target.value)}
                    />
                  </label>
                  <label className="field">
                    Service time
                    <input
                      type="time"
                      value={form.time}
                      onChange={(e) => updateForm("time", e.target.value)}
                    />
                  </label>
                </div>
                <p
                  className={
                    dateAvailability?.blocked ? "form-error" : "inline-note"
                  }
                >
                  {dateAvailability?.blocked
                    ? `This is a preferred date only. ${dateAvailability.reason}; the owner can still review alternatives after you submit.`
                    : dateAvailability
                      ? `${dateAvailability.capacity} catering event(s) can be considered on this date. Your request is not confirmed until the owner approves it.`
                      : "This is a preferred date, not a confirmed reservation. The owner will review capacity and conflicts."}
                </p>
              </>
            )}
            {step === 3 && (
              <>
                <Step
                  n="03"
                  title="How many seats at the table?"
                  copy="Guest count helps shape staffing, service and food volume."
                />
                {sampleAction}
                <label className="guest-count">
                  <input
                    type="range"
                    min="15"
                    max="250"
                    step="1"
                    aria-label="Guest count"
                    value={form.guests}
                    onChange={(e) =>
                      updateForm("guests", Number(e.target.value))
                    }
                  />
                  <b>{form.guests}</b>
                  <span>guests</span>
                </label>
              </>
            )}
            {step === 4 && (
              <>
                <Step
                  n="04"
                  title="Choose your service style."
                  copy="Every package is a flexible starting point."
                />
                {sampleAction}
                <div className="package-grid">
                  {packages.map((p) => (
                    <button
                      className={form.packageId === p.id ? "selected" : ""}
                      onClick={() => updateForm("packageId", p.id)}
                      key={p.id}
                    >
                      <small>FROM {formatMoney(p.rate)} / GUEST</small>
                      <h3>{p.name}</h3>
                      <p>{p.description}</p>
                    </button>
                  ))}
                </div>
              </>
            )}
            {step === 5 && (
              <>
                <Step
                  n="05"
                  title="Add the finishing touches."
                  copy="Select optional food and service support."
                />
                {sampleAction}
                <div className="check-grid">
                  {[
                    "Live-fire station",
                    "Compostable serviceware",
                    "Dessert bites",
                    "Service team",
                  ].map((x) => (
                    <label key={x}>
                      <input
                        type="checkbox"
                        checked={form.options.includes(x)}
                        onChange={() =>
                          updateForm(
                            "options",
                            form.options.includes(x)
                              ? form.options.filter((o) => o !== x)
                              : [...form.options, x],
                          )
                        }
                      />
                      <span>{x}</span>
                    </label>
                  ))}
                </div>
              </>
            )}
            {step === 6 && (
              <>
                <Step
                  n="06"
                  title="Where—and who should we plan with?"
                  copy="Sample details stay in this browser session."
                />
                {sampleAction}
                <label className="field">
                  Event location
                  <input
                    value={form.location}
                    onChange={(e) => updateForm("location", e.target.value)}
                    placeholder="Fictional venue or neighborhood"
                  />
                </label>
                <div className="field-pair">
                  <label className="field">
                    Name
                    <input
                      value={form.name}
                      onChange={(e) => updateForm("name", e.target.value)}
                    />
                  </label>
                  <label className="field">
                    Phone
                    <input
                      value={form.phone}
                      onChange={(e) => updateForm("phone", e.target.value)}
                    />
                  </label>
                </div>
                <label className="field">
                  Email
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => updateForm("email", e.target.value)}
                  />
                </label>
                <label className="field">
                  Event notes
                  <textarea
                    rows={3}
                    value={form.notes}
                    onChange={(e) => updateForm("notes", e.target.value)}
                  />
                </label>
              </>
            )}
            {step === 7 && (
              <>
                <Step
                  n="07"
                  title="Review your gathering."
                  copy="This is an indicative estimate; the owner creates the confirmed itemized quote."
                />
                <CateringRecordDetails record={{ ...form, packageName: pack.name, estimate }} />
                <p className="demo-notice">
                  <Sparkles />
                  No real messages, deposits or reservations are created.
                </p>
              </>
            )}
            <div className="builder-nav">
              {step > 1 && (
                <button
                  className="button ghost"
                  onClick={() => {
                    setStep(step - 1);
                    if (step === 7) tourEmit("catering-edit");
                  }}
                >
                  BACK
                </button>
              )}
              <button
                className="button primary"
                data-tour="catering-next"
                disabled={!valid}
                onClick={() => (step === 7 ? next() : next())}
              >
                {step === 7 ? "SUBMIT FICTIONAL REQUEST" : "CONTINUE"}
                <ArrowRight />
              </button>
            </div>
          </div>
          <aside className="estimate-aside">
            <p className="eyebrow ember">INDICATIVE ESTIMATE</p>
            <b>{formatMoney(estimate)}</b>
            <span>Fictional estimate, subject to final event scope</span>
            <ul>
              {estimateLines.map((line) => (
                <li key={line.id}>
                  {line.label} · {formatMoney(line.qty * line.unit)}
                </li>
              ))}
              <li>Tax · {formatMoney(estimate - quoteAmount({ lines: estimateLines, taxRate: 0 }))}</li>
            </ul>
          </aside>
        </section>
      </main>
    </PublicShell>
  );
}

function Step({ n, title, copy }: { n: string; title: string; copy: string }) {
  return (
    <header className="step-title">
      <span>{n}</span>
      <div>
        <h2>{title}</h2>
        <p>{copy}</p>
      </div>
    </header>
  );
}
function Review({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <small>{label}</small>
      <b>{value}</b>
    </div>
  );
}

function orderModifiers(line: Pick<CartLine, "options" | "addons">) {
  return [
    ...line.options.map((option) => option.value),
    ...line.addons.map((addon) => addon.label),
  ].join(" · ");
}

function OrderRecordDetails({ order, stops }: { order: Order; stops: DemoState["stops"] }) {
  const stop = stops.find((entry) => entry.id === order.locationId);
  const pickupDate = order.pickupDate || stop?.date;
  return (
    <div className="record-summary">
      <div className="review-grid">
        <Review label="Pickup location" value={order.pickupLocation || stop?.name || "Unavailable"} />
        <Review label="Pickup date" value={pickupDate ? dateText(pickupDate) : "Unavailable"} />
        <Review label="Pickup window" value={order.pickupWindow} />
        <Review label="Name" value={order.customerName} />
        <Review label="Email" value={order.email} />
        <Review label="Phone" value={order.phone} />
        {order.notes && <Review label="Order note" value={order.notes} />}
      </div>
      <div className="ticket-lines">
        {order.lines.map((line) => {
          const adjustments = [...line.options, ...line.addons];
          const unit = adjustments.reduce((price, addition) => price + addition.price, line.unitPrice);
          return (
            <div key={line.id}>
              <b>{line.quantity}× {line.name}</b>
              {orderModifiers(line) && <span>{orderModifiers(line)}</span>}
              {line.notes && <small>NOTE · {line.notes}</small>}
              <strong>{formatMoney(unit * line.quantity)}</strong>
            </div>
          );
        })}
      </div>
      <div className="totals">
        <p><span>Subtotal</span><b>{formatMoney(order.subtotal)}</b></p>
        <p><span>Tax</span><b>{formatMoney(order.tax)}</b></p>
        <p className="grand"><span>Total</span><b>{formatMoney(order.total)}</b></p>
      </div>
    </div>
  );
}

type CateringDetails = Pick<CateringRequest,
  "eventType" | "date" | "time" | "guests" | "packageName" | "options" |
  "location" | "name" | "email" | "phone" | "notes" | "estimate"
>;

function CateringRecordDetails({ record }: { record: CateringDetails }) {
  return (
    <div className="review-grid record-summary">
      <Review label="Event" value={record.eventType} />
      <Review label="When" value={`${dateText(record.date)} · ${record.time}`} />
      <Review label="Guests" value={String(record.guests)} />
      <Review label="Package" value={record.packageName} />
      <Review label="Options" value={record.options.join(", ") || "None"} />
      <Review label="Location" value={record.location} />
      <Review label="Contact name" value={record.name} />
      <Review label="Email" value={record.email} />
      <Review label="Phone" value={record.phone} />
      <Review label="Indicative estimate" value={formatMoney(record.estimate)} />
      <Review label="Notes" value={record.notes || "No additional notes."} />
    </div>
  );
}

function EventsPage() {
  const { state } = useDemo();
  const stops = upcomingStops(state.stops, useDemoClock());
  return (
    <PublicShell active="/events">
      <main>
        <PageHero
          eyebrow="POP-UPS & GATHERINGS"
          title="Meet us where the lights come on."
          copy="Public pop-ups and private celebrations share a calendar—but never the same truck at the same time."
          image="/pop-up-market.png"
        />
        <section className="section events-grid">
          <header className="section-head">
            <div>
              <p className="eyebrow ember">UPCOMING PUBLIC EVENTS</p>
              <h2>The next sparks.</h2>
            </div>
          </header>
          {!stops.length && <p>There are no upcoming public truck stops.</p>}
          {stops.map((stop) => (
              <article key={stop.id}>
                <time>
                  <b>
                    {new Date(`${stop.date}T12:00:00`).toLocaleDateString(
                      "en-US",
                      { day: "2-digit" },
                    )}
                  </b>
                  {new Date(`${stop.date}T12:00:00`).toLocaleDateString(
                    "en-US",
                    { month: "short" },
                  )}
                </time>
                <div>
                  <small>{stop.availability}</small>
                  <h3>{stop.event}</h3>
                  <p>
                    {stop.name} · {stop.address}
                  </p>
                  <span>
                    {stop.start}–{stop.end}
                  </span>
                </div>
                <div>
                  <a href="/menu">VIEW MENU</a>
                  {stop.ordering && (
                    <a
                      className="button primary"
                      href={`/order?location=${stop.id}`}
                    >
                      ORDER PICKUP
                    </a>
                  )}
                </div>
              </article>
            ))}
        </section>
        <section className="private-event-cta">
          <div>
            <p className="eyebrow gold">MAKE IT YOURS</p>
            <h2>Private gathering. Open-fire energy.</h2>
            <p>
              Weddings, birthdays, graduation parties and team events—planned
              with clear pricing and a connected owner workflow.
            </p>
          </div>
          <a className="button cream" href="/catering">
            BUILD A CATERING REQUEST
          </a>
        </section>
      </main>
    </PublicShell>
  );
}

function FindPage() {
  const { state } = useDemo();
  const [selected, setSelected] = useState("");
  const stops = upcomingStops(state.stops, useDemoClock());
  const stop = stops.find((entry) => entry.id === selected) || stops[0];
  return (
    <PublicShell active="/find-us">
      <main>
        <PageHero
          eyebrow="FIND THE TRUCK"
          title="Follow the fire, not a fake live dot."
          copy="This is a published fictional schedule—no invented real-time tracking or real business affiliations."
        />
        <section className="finder">
          <div className="finder-map">
            <img
              src="/pop-up-market.png"
              alt="EMBER & OAK at a fictional riverside pop-up"
            />
            <span className="map-pin">
              <Flame />
            </span>
            <small>FICTIONAL SCHEDULE VIEW</small>
          </div>
          <div className="stop-list">
            {stops.map((s) => (
                <button
                  className={stop?.id === s.id ? "active" : ""}
                  onClick={() => setSelected(s.id)}
                  key={s.id}
                >
                  <time>{dateText(s.date)}</time>
                  <b>{s.event}</b>
                  <span>
                    {s.name} · {s.start}–{s.end}
                  </span>
                  <small>{s.availability}</small>
                </button>
              ))}
            {!stops.length && <p>No upcoming public stops are scheduled.</p>}
          </div>
          {stop && (
            <aside className="stop-detail">
              <p className="eyebrow ember">SELECTED STOP</p>
              <h2>{stop.name}</h2>
              <p>
                <MapPin />
                {stop.address}
              </p>
              <p>
                <Clock />
                {dateText(stop.date)} · {stop.start}–{stop.end}
              </p>
              <b>{stop.availability}</b>
              <a
                className="button primary"
                href={stop.ordering ? `/order?location=${stop.id}` : "/menu"}
              >
                {stop.ordering ? "ORDER FOR THIS STOP" : "VIEW MENU"}
              </a>
            </aside>
          )}
        </section>
      </main>
    </PublicShell>
  );
}

function StoryPage() {
  const { state } = useDemo();
  return (
    <PublicShell active="/our-story">
      <main>
        <PageHero
          eyebrow="OUR STORY"
          title="A kitchen built to move. A table built to stay awhile."
          copy="EMBER & OAK is fictional. Its point of view, systems and hospitality were designed as if the business were real."
          image="/hero-truck.png"
        />
        <section className="story-page">
          <div>
            <p className="eyebrow ember">FIRE. FLAVOR. GATHER.</p>
            <h2>Technique without theater.</h2>
            <p>{state.cms.story}</p>
            <p>
              We imagine a compact team that starts with well-sourced
              ingredients, lets smoke and flame do honest work, and keeps the
              rest bright. The truck brings that rhythm to markets. Catering
              stretches it into a full gathering.
            </p>
          </div>
          <blockquote>
            “Make the food memorable. Make the process feel easy.”
            <small>— EMBER & OAK fictional operating principle</small>
          </blockquote>
          <div className="values">
            <article>
              <b>01</b>
              <h3>Live fire, thoughtfully used</h3>
              <p>Char and smoke are ingredients—not decoration.</p>
            </article>
            <article>
              <b>02</b>
              <h3>Season leads the menu</h3>
              <p>
                A focused roster makes room for produce, texture and contrast.
              </p>
            </article>
            <article>
              <b>03</b>
              <h3>Hospitality travels</h3>
              <p>
                The same care should reach a curbside pickup or a full event.
              </p>
            </article>
          </div>
        </section>
      </main>
    </PublicShell>
  );
}

function ContactPage() {
  const [sent, setSent] = useState(false);
  return (
    <PublicShell active="/contact">
      <main>
        <PageHero
          eyebrow="SAY HELLO"
          title="Food questions here. Website questions there."
          copy="EMBER & OAK contact is fictional. Hands in the Smoke contact is for real project inquiries."
        />
        <section className="contact-grid">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
          >
            <h2>Contact the fictional food team</h2>
            <p>
              No email is sent. This safely demonstrates a customer inquiry
              flow.
            </p>
            <label className="field">
              Name
              <input required />
            </label>
            <label className="field">
              Email
              <input type="email" required />
            </label>
            <label className="field">
              What can we help with?
              <select>
                <option>Menu question</option>
                <option>Truck stop question</option>
                <option>Existing fictional order</option>
                <option>Catering question</option>
              </select>
            </label>
            <label className="field">
              Message
              <textarea rows={5} required />
            </label>
            {sent ? (
              <p className="inline-success">
                <Check />
                Demo inquiry captured in this screen only.
              </p>
            ) : (
              <button className="button primary">SEND FICTIONAL MESSAGE</button>
            )}
          </form>
          <aside>
            <p className="eyebrow ember">BUILD SOMETHING LIKE THIS</p>
            <h2>Hands in the Smoke</h2>
            <p>
              For a real website, operations platform or connected customer
              experience, contact the builder—not this fictional food business.
            </p>
            <a
              className="button dark"
              href="https://handsinthesmoke.com/websites#project-inquiry"
            >
              CONTACT THE BUILDER
            </a>
            <a
              className="text-link dark"
              href="https://handsinthesmoke.com/showroom"
            >
              RETURN TO THE SHOWROOM <ArrowRight />
            </a>
          </aside>
        </section>
      </main>
    </PublicShell>
  );
}

function TrackOrderPage() {
  const { state } = useDemo();
  const params = useSearchParams();
  const [ref, setRef] = useState(params.get("ref") || "");
  const [search, setSearch] = useState(ref);
  const order = state.orders.find(
    (x) => x.id.toLowerCase() === search.trim().toLowerCase(),
  );
  const statuses: OrderStatus[] = [
    "Order Received",
    "Confirmed",
    "Preparing",
    "Ready for Pickup",
    "Completed",
  ];
  return (
    <PublicShell>
      <main className="tracker-page">
        <PageHero
          eyebrow="ORDER TRACKING"
          title="From ticket to pickup."
          copy="Tracking reflects only the status saved in this visitor’s session. Admin actions update this view."
        />
        <form
          className="tracker-search"
          onSubmit={(e) => {
            e.preventDefault();
            setSearch(ref);
          }}
        >
          <label>
            Order reference
            <input
              value={ref}
              onChange={(e) => setRef(e.target.value)}
              placeholder="Try EO-1048"
            />
          </label>
          <button className="button primary">TRACK ORDER</button>
        </form>
        {order ? (
          <section className="tracker-card">
            <header>
              <div>
                <small>ORDER</small>
                <h2>{order.id}</h2>
              </div>
              <span>{order.status}</span>
            </header>
            <div className="status-track">
              {statuses.map((s, i) => {
                const current = statuses.indexOf(order.status);
                return (
                  <div
                    className={
                      i <= current && order.status !== "Cancelled" ? "done" : ""
                    }
                    key={s}
                  >
                    <i>{i < current ? <Check /> : i + 1}</i>
                    <b>{s}</b>
                  </div>
                );
              })}
            </div>
            {order.status === "Cancelled" && (
              <p className="cancelled">This fictional order was cancelled.</p>
            )}
            <div className="tracker-details">
              <Review label="Pickup window" value={order.pickupWindow} />
              <Review
                label="Location"
                value={
                  order.pickupLocation ||
                  state.stops.find((x) => x.id === order.locationId)?.name ||
                  "Truck stop"
                }
              />
              <Review
                label="Items"
                value={`${order.lines.reduce((s, l) => s + l.quantity, 0)} · ${formatMoney(order.total)}`}
              />
              <Review
                label="Last update"
                value={readable(
                  order.statusHistory.at(-1)?.at || order.createdAt,
                )}
              />
            </div>
            <h3>STATUS HISTORY</h3>
            {order.statusHistory.toReversed().map((h, i) => (
              <p className="history-line" key={`${h.status}-${i}`}>
                <b>{h.status}</b>
                <span>
                  {readable(h.at)} · {h.actor}
                </span>
              </p>
            ))}
          </section>
        ) : (
          search && (
            <div className="empty-state">
              <h2>No session-local order found.</h2>
              <p>
                Try <b>EO-1048</b> or complete a new fictional order in this
                browser tab.
              </p>
            </div>
          )
        )}
      </main>
    </PublicShell>
  );
}

function TrackBookingPage() {
  const { state } = useDemo();
  const params = useSearchParams();
  const [ref, setRef] = useState(params.get("ref") || "");
  const [search, setSearch] = useState(ref);
  const request = state.catering.find(
    (x) => x.id.toLowerCase() === search.trim().toLowerCase(),
  );
  const booking = state.bookings.find(
    (x) =>
      x.requestId === request?.id ||
      x.id.toLowerCase() === search.trim().toLowerCase(),
  );
  const quote = state.quotes.find((x) => x.requestId === request?.id);
  return (
    <PublicShell>
      <main className="tracker-page">
        <PageHero
          eyebrow="CATERING TRACKING"
          title="One request. A clear next step."
          copy="Follow the session-local request, quote and booking chain without fabricated progress."
        />
        <form
          className="tracker-search"
          onSubmit={(e) => {
            e.preventDefault();
            setSearch(ref);
          }}
        >
          <label>
            Request or booking reference
            <input
              value={ref}
              onChange={(e) => setRef(e.target.value)}
              placeholder="Try CAT-208"
            />
          </label>
          <button className="button primary">TRACK REQUEST</button>
        </form>
        {request ? (
          <section className="tracker-card">
            <header>
              <div>
                <small>REQUEST</small>
                <h2>{request.id}</h2>
              </div>
              <span>{request.status}</span>
            </header>
            <div className="booking-chain">
              <div className="done">
                <Check />
                <b>Request received</b>
                <small>{readable(request.createdAt)}</small>
              </div>
              <div className={quote ? "done" : ""}>
                {quote ? <Check /> : "2"}
                <b>Itemized quote</b>
                <small>
                  {quote
                    ? `${quote.status} · Version ${quote.version}`
                    : "Owner review is next"}
                </small>
              </div>
              <div className={booking ? "done" : ""}>
                {booking ? <Check /> : "3"}
                <b>Event booking</b>
                <small>
                  {booking ? `${booking.status} · ${booking.id}` : "Not booked"}
                </small>
              </div>
            </div>
            <div className="tracker-details">
              <Review
                label="Event"
                value={`${request.eventType} · ${request.guests} guests`}
              />
              <Review
                label="Date"
                value={`${dateText(request.date)} · ${request.time}`}
              />
              <Review label="Package" value={request.packageName} />
              <Review
                label="Estimate"
                value={`${formatMoney(request.estimate)} · indicative`}
              />
            </div>
            {booking && (
              <a
                className="button dark"
                href={`/admin?workspace=Event%20Bookings&record=${booking.id}`}
              >
                VIEW IN OWNER DEMO
              </a>
            )}
          </section>
        ) : (
          search && (
            <div className="empty-state">
              <h2>No session-local request found.</h2>
              <p>
                Try <b>CAT-208</b> or complete a new catering request.
              </p>
            </div>
          )
        )}
      </main>
    </PublicShell>
  );
}

const groups = [
  { name: "RUN TODAY", items: ["Today", "Orders", "Kitchen Board"] },
  {
    name: "CATERING & EVENTS",
    items: ["Catering Requests", "Quotes", "Event Bookings", "Truck Schedule"],
  },
  { name: "BUSINESS", items: ["Menu & Products", "Customers", "Finances"] },
  {
    name: "MANAGE",
    items: [
      "Team & Access",
      "Website Content",
      "Photos & Media",
      "Activity & Audit",
      "Settings",
    ],
  },
];
const areaMap: Record<string, string> = {
  Today: "All",
  Orders: "Orders",
  "Kitchen Board": "Kitchen",
  "Catering Requests": "Catering",
  Quotes: "Quotes",
  "Event Bookings": "Bookings",
  "Truck Schedule": "Schedule",
  "Menu & Products": "Menu",
  Customers: "Customers",
  Finances: "Finances",
  "Team & Access": "All",
  "Website Content": "Menu",
  "Photos & Media": "Menu",
  "Activity & Audit": "All",
  Settings: "All",
};

function AdminPage() {
  const { sessionReady, state, actor, allowed, mutate } = useDemo();
  const params = useSearchParams();
  const initial = params.get("workspace") || "Today";
  const [workspace, setWorkspace] = useState(initial);
  const [mobile, setMobile] = useState(false);
  const [record, setRecord] = useState(params.get("record") || "");
  const select = (next: string, id = "") => {
    const changedWorkspace = next !== workspace;
    setWorkspace(next);
    setRecord(id);
    setMobile(false);
    history.replaceState(
      {},
      "",
      `/admin?workspace=${encodeURIComponent(next)}${id ? `&record=${encodeURIComponent(id)}` : ""}`,
    );
    if (changedWorkspace) {
      requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "instant" }));
    }
  };
  const visible = groups
    .map((g) => ({
      ...g,
      items: g.items.filter(
        (i) => allowed(areaMap[i] || i, "View") || actor.role === "Owner",
      ),
    }))
    .filter((g) => g.items.length);
  const permitted =
    actor.role === "Owner" || allowed(areaMap[workspace] || workspace, "View");
  return (
    <div className="admin-app" data-session-ready={sessionReady}>
      <header className="admin-top">
        <Brand />
        <button disabled={!sessionReady} onClick={() => setMobile(!mobile)}>
          <MenuIcon />
          WORKSPACES
        </button>
        <div>
          <span>PREVIEWING AS</span>
          <select
            disabled={!sessionReady}
            value={state.actingMemberId}
            onChange={(e) =>
              mutate(
                (s) => {
                  s.actingMemberId = e.target.value;
                },
                `Now previewing as ${state.team.find((x) => x.id === e.target.value)?.name}.`,
              )
            }
          >
            {state.team
              .filter((x) => x.status === "Active")
              .map((x) => (
                <option value={x.id} key={x.id}>
                  {x.name} · {x.role}
                </option>
              ))}
          </select>
          <a href="/">VIEW WEBSITE</a>
        </div>
      </header>
      <div className="admin-shell" inert={!sessionReady}>
        <aside className={mobile ? "admin-side open" : "admin-side"}>
          <div className="owner-card">
            <span>
              {actor.name
                .split(" ")
                .map((x) => x[0])
                .join("")}
            </span>
            <div>
              <b>{actor.name}</b>
              <small>{actor.role} · Demo access</small>
            </div>
          </div>
          {visible.map((g) => (
            <nav key={g.name}>
              <small>{g.name}</small>
              {g.items.map((i) => (
                <button
                  data-tour={
                    i === "Orders"
                      ? "admin-orders"
                      : i === "Catering Requests"
                        ? "admin-catering"
                        : undefined
                  }
                  className={workspace === i ? "active" : ""}
                  onClick={() => select(i)}
                  key={i}
                >
                  {i}
                  <span>{countFor(i, state)}</span>
                </button>
              ))}
            </nav>
          ))}
        </aside>
        <main className="admin-main" aria-busy={!sessionReady}>
          {!sessionReady ? (
            <WorkspaceHeader title={workspace} intro="" />
          ) : permitted ? (
            <AdminWorkspace name={workspace} record={record} select={select} />
          ) : (
            <AccessDenied actor={actor.name} />
          )}
        </main>
      </div>
    </div>
  );
}

function AccessDenied({ actor }: { actor: string }) {
  return (
    <section className="empty-state">
      <Flame />
      <h1>Action unavailable.</h1>
      <p>
        {actor} does not have permission to open this workspace. Switch back to
        the Owner or edit the role permissions first.
      </p>
    </section>
  );
}

function countFor(name: string, s: DemoState) {
  if (name === "Orders")
    return (
      s.orders.filter(
        (x) =>
          !(["Completed", "Cancelled"] as OrderStatus[]).includes(x.status),
      ).length || ""
    );
  if (name === "Catering Requests")
    return (
      s.catering.filter((x) => x.status === "New" || x.status === "Reviewing")
        .length || ""
    );
  if (name === "Quotes") return s.quotes.length || "";
  if (name === "Event Bookings") return s.bookings.length || "";
  return "";
}

function WorkspaceHeader({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="workspace-head">
      <div>
        <p className="eyebrow ember">OWNER COMMAND CENTER</p>
        <h1>{title}</h1>
        <p>{intro}</p>
      </div>
      {children}
    </header>
  );
}
function AdminWorkspace({
  name,
  record,
  select,
}: {
  name: string;
  record: string;
  select: (w: string, id?: string) => void;
}) {
  if (name === "Today") return <V2Today select={select} />;
  if (name === "Orders") return <Orders record={record} select={select} />;
  if (name === "Kitchen Board") return <Kitchen />;
  if (name === "Catering Requests")
    return <CateringAdmin record={record} select={select} />;
  if (name === "Quotes") return <Quotes record={record} select={select} />;
  if (name === "Event Bookings") return <V2Bookings key={record} record={record} />;
  if (name === "Truck Schedule") return <V2Schedule key={record} record={record} />;
  if (name === "Menu & Products") return <V2Menu key={record} record={record} />;
  if (name === "Customers")
    return <V2Customers record={record} select={select} />;
  if (name === "Finances") return <Finances />;
  if (name === "Team & Access") return <TeamAccess />;
  if (name === "Website Content") return <WebsiteContent />;
  if (name === "Photos & Media") return <Media />;
  if (name === "Activity & Audit") return <Audit />;
  return <Settings />;
}

function Today({ select }: { select: (w: string, id?: string) => void }) {
  const { state } = useDemo();
  const active = state.orders.filter(
    (x) => !(["Completed", "Cancelled"] as OrderStatus[]).includes(x.status),
  );
  const outstanding = state.bookings.reduce((s, b) => s + b.balance, 0);
  return (
    <>
      <WorkspaceHeader
        title="Today"
        intro="What needs attention now, without the clutter."
      />
      <div className="metric-grid">
        <button onClick={() => select("Kitchen Board")}>
          <small>ACTIVE ORDERS</small>
          <b>{active.length}</b>
          <span>
            {state.orders.filter((x) => x.status === "Ready for Pickup").length}{" "}
            ready for pickup
          </span>
          <ArrowRight />
        </button>
        <button onClick={() => select("Catering Requests")}>
          <small>NEW CATERING</small>
          <b>
            {
              state.catering.filter(
                (x) => x.status === "New" || x.status === "Reviewing",
              ).length
            }
          </b>
          <span>Requests awaiting quote work</span>
          <ArrowRight />
        </button>
        <button onClick={() => select("Event Bookings")}>
          <small>UPCOMING EVENTS</small>
          <b>{state.bookings.filter((x) => x.status !== "Cancelled").length}</b>
          <span>{formatMoney(outstanding)} outstanding</span>
          <ArrowRight />
        </button>
        <button onClick={() => select("Truck Schedule")}>
          <small>NEXT TRUCK STOP</small>
          <b>{state.stops.find((x) => x.published)?.start}</b>
          <span>{state.stops.find((x) => x.published)?.name}</span>
          <ArrowRight />
        </button>
      </div>
      <div className="admin-two">
        <section className="panel">
          <header>
            <h2>Kitchen pulse</h2>
            <button onClick={() => select("Kitchen Board")}>Open board</button>
          </header>
          {active.slice(0, 4).map((o) => (
            <button
              className="attention-row"
              onClick={() => select("Orders", o.id)}
              key={o.id}
            >
              <span
                className={`status ${o.status.toLowerCase().replaceAll(" ", "-")}`}
              >
                {o.status}
              </span>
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
        </section>
        <section className="panel">
          <header>
            <h2>Coming up</h2>
            <button onClick={() => select("Event Bookings")}>
              Open calendar
            </button>
          </header>
          {state.bookings.map((b) => (
            <button
              className="attention-row"
              onClick={() => select("Event Bookings", b.id)}
              key={b.id}
            >
              <span className="date-chip">
                {new Date(`${b.date}T12:00:00`).getDate()}
              </span>
              <b>
                {b.eventType} · {b.guests} guests
              </b>
              <small>
                {dateText(b.date)} · {b.time} · {b.status}
              </small>
              <ArrowRight />
            </button>
          ))}
        </section>
      </div>
    </>
  );
}

function Orders({
  record,
  select,
}: {
  record: string;
  select: (w: string, id?: string) => void;
}) {
  const { state, advanceOrder } = useDemo();
  const [filter, setFilter] = useState("Active");
  const items = state.orders.filter(
    (o) =>
      filter === "All" ||
      (filter === "Active"
        ? !(["Completed", "Cancelled"] as OrderStatus[]).includes(o.status)
        : o.status === filter),
  );
  const chosen = state.orders.find((x) => x.id === record);
  return (
    <>
      <WorkspaceHeader
        title="Orders"
        intro="Pickup orders retain item, modifier and price snapshots from the moment they were placed."
      >
        <div className="segmented">
          <button
            className={filter === "Active" ? "active" : ""}
            onClick={() => setFilter("Active")}
          >
            Active
          </button>
          <button
            className={filter === "All" ? "active" : ""}
            onClick={() => setFilter("All")}
          >
            All
          </button>
        </div>
      </WorkspaceHeader>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Order</th>
              <th>Customer</th>
              <th>Pickup</th>
              <th>Status</th>
              <th>Total</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {items.map((o) => (
              <tr className={record === o.id ? "selected-row" : ""} key={o.id}>
                <td>
                  <b>{o.id}</b>
                  <small>{readable(o.createdAt)}</small>
                </td>
                <td>{o.customerName}</td>
                <td>{o.pickupWindow}</td>
                <td>
                  <span className="status">{o.status}</span>
                </td>
                <td>{formatMoney(o.total)}</td>
                <td>
                  <button
                    data-tour={
                      record === o.id ? "tour-order-record" : undefined
                    }
                    onClick={() => select("Orders", o.id)}
                  >
                    Open
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {chosen && (
        <RecordDrawer
          title={`${chosen.id} · ${chosen.status}`}
          close={() => select("Orders")}
        >
          <OrderRecordDetails order={chosen} stops={state.stops} />
          <h3>NEXT VALID ACTIONS</h3>
          <div className="actions">
            {orderTransitions(chosen.status).map((next) => (
              <button
                data-tour="tour-status-action"
                className="button primary"
                onClick={() => {
                  const result = advanceOrder(chosen.id, next);
                  if (result.ok) tourEmit("order-status", { recordId: chosen.id });
                }}
                key={next}
              >
                {next}
              </button>
            ))}
          </div>
          <h3>STATUS HISTORY</h3>
          {chosen.statusHistory.toReversed().map((h, i) => (
            <p className="history-line" key={i}>
              <b>{h.status}</b>
              <span>
                {readable(h.at)} · {h.actor}
              </span>
            </p>
          ))}
        </RecordDrawer>
      )}
    </>
  );
}

function Kitchen() {
  const { state, advanceOrder } = useDemo();
  const clock = useDemoClock();
  const stages: OrderStatus[] = [
    "Order Received",
    "Confirmed",
    "Preparing",
    "Ready for Pickup",
    "Completed",
  ];
  return (
    <div className="kitchen-layout">
      <WorkspaceHeader
        title="Kitchen Board"
        intro="A touch-friendly production view with only valid next moves."
      />
      <div className="mobile-stage-note">
        Swipe is never required; columns stack on narrow screens.
      </div>
      <div className="kitchen-board">
        {stages.map((stage) => (
          <section key={stage}>
            <header>
              <h2>{stage}</h2>
              <span>
                {state.orders.filter((x) => x.status === stage).length}
              </span>
            </header>
            {state.orders
              .filter((x) => x.status === stage)
              .map((o) => (
                <article className="ticket" key={o.id}>
                  <div className="ticket-head">
                    <b>{o.id}</b>
                    <time>{o.pickupWindow}</time>
                  </div>
                  {o.lines.map((l) => (
                    <p key={l.id}>
                      <strong>
                        {l.quantity}× {l.name}
                      </strong>
                      <span>
                        {orderModifiers(l)}
                      </span>
                      {l.notes && <em>{l.notes}</em>}
                    </p>
                  ))}
                  <small>
                    Elapsed{" "}
                    {Math.max(
                      1,
                      Math.round(
                        (clock.getTime() - new Date(o.createdAt).getTime()) / 60000,
                      ),
                    )}{" "}
                    min
                  </small>
                  {orderTransitions(o.status)[0] && (
                    <button
                      onClick={() => {
                        const result = advanceOrder(o.id, orderTransitions(o.status)[0]);
                        if (result.ok) tourEmit("order-status", { recordId: o.id });
                      }}
                    >
                      MOVE TO {orderTransitions(o.status)[0].toUpperCase()}
                    </button>
                  )}
                </article>
              ))}
          </section>
        ))}
      </div>
    </div>
  );
}

function CateringAdmin({
  record,
  select,
}: {
  record: string;
  select: (w: string, id?: string) => void;
}) {
  const { state, mutate, saveQuote } = useDemo();
  const chosen = state.catering.find((x) => x.id === record);
  return (
    <>
      <WorkspaceHeader
        title="Catering Requests"
        intro="Customer details flow directly into quoting—no re-entry required."
      />
      <div className="record-cards">
        {state.catering.map((r) => (
          <button
            className={record === r.id ? "selected" : ""}
            onClick={() => {
              select("Catering Requests", r.id);
              tourEmit("catering-record");
            }}
            key={r.id}
            data-tour={record === r.id ? "tour-catering-record" : undefined}
          >
            <span className="status">{r.status}</span>
            <h2>
              {r.id} · {r.eventType}
            </h2>
            <p>
              {r.name} · {r.guests} guests
            </p>
            <small>
              {dateText(r.date)} · {r.time} · {r.location}
            </small>
            <b>{formatMoney(r.estimate)} indicative</b>
          </button>
        ))}
      </div>
      {chosen && (
        <RecordDrawer
          title={`${chosen.id} · ${chosen.eventType}`}
          close={() => select("Catering Requests")}
        >
          <CateringRecordDetails record={chosen} />
          <div className="actions">
            <button
              className="button ghost"
              onClick={() =>
                mutate((s) => {
                  const r = s.catering.find((x) => x.id === chosen.id)!;
                  const before = r.status;
                  r.status = "Reviewing";
                  s.audit.unshift({
                    id: uid("AUD"),
                    at: new Date().toISOString(),
                    actor: "Dana Vale",
                    workspace: "Catering Requests",
                    action: "Started request review",
                    record: r.id,
                    before,
                    after: r.status,
                  });
                }, "Request moved to reviewing.")
              }
            >
              MARK REVIEWING
            </button>
            <button
              className="button primary"
              data-tour="create-quote"
              onClick={() => {
                const q = saveQuote(chosen.id);
                tourEmit("quote-created");
                select("Quotes", q);
              }}
            >
              {state.quotes.some((x) => x.requestId === chosen.id)
                ? "OPEN QUOTE"
                : "CREATE ITEMIZED QUOTE"}
            </button>
          </div>
        </RecordDrawer>
      )}
    </>
  );
}

function Quotes({
  record,
  select,
}: {
  record: string;
  select: (w: string, id?: string) => void;
}) {
  const { state, mutate, reviseQuote, approveQuote, convertBooking, saveQuote, allowed } =
    useDemo();
  const chosen = state.quotes.find((x) => x.id === record);
  const availableRequests = state.catering.filter(
    (request) => !state.quotes.some((quote) => quote.requestId === request.id),
  );
  const [requestId, setRequestId] = useState("");
  const [draftLines, setDraftLines] = useState<QuoteLine[]>([]);
  const [notice, setNotice] = useState("");
  const request = availableRequests.find((item) => item.id === requestId);
  const validDraft = !!request && draftLines.length > 0 && draftLines.every(
    (line) => line.label.trim() && Number.isFinite(line.qty) && line.qty > 0 && Number.isFinite(line.unit) && line.unit >= 0,
  );
  const openNew = () => {
    setRequestId("");
    setDraftLines([]);
    setNotice("");
    select("Quotes", "new");
  };
  const send = (id: string) =>
    mutate((s) => {
      const q = s.quotes.find((x) => x.id === id)!;
      const before = q.status;
      q.status = "Sent";
      s.audit.unshift({
        id: uid("AUD"),
        at: new Date().toISOString(),
        actor: "Dana Vale",
        workspace: "Quotes",
        action: "Simulated quote send",
        record: q.id,
        before,
        after: "Sent",
      });
    }, "Quote marked sent. No real message was delivered.");
  return (
    <>
      <WorkspaceHeader
        title="Quotes"
        intro="Draft, revise and lock the exact version a fictional customer approves."
      >
        {allowed("Quotes", "Create") && (
          <button className="button primary" onClick={openNew}>
            <Plus /> NEW CATERING QUOTE
          </button>
        )}
      </WorkspaceHeader>
      <div className="record-cards compact">
        {state.quotes.length ? (
          state.quotes.map((q) => {
            const r = state.catering.find((x) => x.id === q.requestId);
            return (
              <button
                className={chosen?.id === q.id ? "selected" : ""}
                onClick={() => select("Quotes", q.id)}
                key={q.id}
              >
                <span className="status">{q.status}</span>
                <h2>
                  {q.id} · v{q.version}
                </h2>
                <p>
                  {r?.name} · {r?.eventType}
                </p>
                <b>{formatMoney(quoteAmount(q))}</b>
              </button>
            );
          })
        ) : (
          <div className="empty-state">
            <h2>No quotes yet.</h2>
            <p>Open a catering request and create its first itemized quote.</p>
            <button
              className="button primary"
              onClick={() => select("Catering Requests")}
            >
              OPEN REQUESTS
            </button>
          </div>
        )}
      </div>
      {record === "new" && allowed("Quotes", "Create") && (
        <RecordDrawer title="New Catering Quote" close={() => select("Quotes")}>
          {availableRequests.length ? (
            <form
              className="quote-composer"
              onSubmit={(event) => {
                event.preventDefault();
                if (!validDraft || !request) return;
                const id = saveQuote(request.id, draftLines);
                if (id) select("Quotes", id);
              }}
            >
              <p className="footnote">Choose a catering request, review its itemized pricing, and save a draft. Nothing is sent or charged.</p>
              <label className="field">
                Catering request
                <select
                  value={requestId}
                  required
                  onChange={(event) => {
                    const selected = availableRequests.find((item) => item.id === event.target.value);
                    setRequestId(event.target.value);
                    setDraftLines(selected ? quoteLinesForRequest(selected) : []);
                  }}
                >
                  <option value="">Choose a request</option>
                  {availableRequests.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.id} · {item.name} · {item.eventType}
                    </option>
                  ))}
                </select>
              </label>
              {request && (
                <>
                  <p className="note-box">
                    {request.guests} guests · {request.packageName}<br />
                    {dateText(request.date)} · {request.time} · {request.location}
                  </p>
                  <h3>ITEMIZED QUOTE</h3>
                  <div className="quote-draft-lines">
                    {draftLines.map((line, index) => (
                      <section key={line.id} className="quote-draft-line">
                        <label className="field">
                          Item description
                          <input aria-label={`Item description ${index + 1}`} required value={line.label} onChange={(event) => setDraftLines((current) => current.map((item, i) => i === index ? { ...item, label: event.target.value } : item))} />
                        </label>
                        <div className="field-pair">
                          <label className="field">
                            Quantity
                            <input aria-label={`Quantity ${index + 1}`} type="number" min="1" step="1" required value={line.qty} onChange={(event) => setDraftLines((current) => current.map((item, i) => i === index ? { ...item, qty: Number(event.target.value) } : item))} />
                          </label>
                          <label className="field">
                            Price each
                            <input aria-label={`Price each ${index + 1}`} type="number" min="0" step="0.01" required value={line.unit} onChange={(event) => setDraftLines((current) => current.map((item, i) => i === index ? { ...item, unit: Number(event.target.value) } : item))} />
                          </label>
                        </div>
                        <footer>
                          <b>{formatMoney(line.qty * line.unit)}</b>
                          <button type="button" className="button ghost" aria-label={`Remove quote line ${index + 1}`} onClick={() => setDraftLines((current) => current.filter((_, i) => i !== index))}>REMOVE</button>
                        </footer>
                      </section>
                    ))}
                  </div>
                  <button type="button" className="button ghost" onClick={() => setDraftLines((current) => [...current, { id: uid("line"), label: "", qty: 1, unit: 0, type: "service" }])}>
                    <Plus /> ADD LINE ITEM
                  </button>
                  <div className="drawer-total">
                    <span>Quote total</span>
                    <b>{formatMoney(quoteAmount({ lines: draftLines, taxRate: cateringQuoteTaxRate }))}</b>
                  </div>
                </>
              )}
              <div className="actions">
                <button type="button" className="button ghost" onClick={() => select("Quotes")}>CANCEL</button>
                <button type="submit" className="button primary" disabled={!validDraft}>SAVE DRAFT QUOTE</button>
              </div>
              <p className="footnote">Quotes are not revenue. Save first, then simulate sending when you are ready.</p>
            </form>
          ) : (
            <div className="empty-state">
              <h2>Every request already has a quote.</h2>
              <p>Open an existing quote to revise it, or review the catering requests for the next event.</p>
              <button className="button primary" onClick={() => select("Catering Requests")}>VIEW CATERING REQUESTS</button>
            </div>
          )}
        </RecordDrawer>
      )}
      {chosen && (
        <RecordDrawer
          title={`${chosen.id} · Version ${chosen.version}`}
          close={() => select("Quotes")}
        >
          <span className="status">{chosen.status}</span>
          <div className="quote-lines">
            {chosen.lines.map((l) => (
              <div key={l.id}>
                <span>
                  {l.label}
                  <small>
                    {l.qty} × {formatMoney(l.unit)}
                  </small>
                </span>
                <b>{formatMoney(l.qty * l.unit)}</b>
              </div>
            ))}
            <div>
              <span>
                Configured tax{" "}
                <small>{(chosen.taxRate * 100).toFixed(2)}%</small>
              </span>
              <b>
                {formatMoney(
                  quoteAmount(chosen) -
                    chosen.lines.reduce((s, l) => s + l.qty * l.unit, 0),
                )}
              </b>
            </div>
            <div className="quote-total">
              <span>Estimated total</span>
              <b>{formatMoney(quoteAmount(chosen))}</b>
            </div>
          </div>
          {chosen.approvedSnapshot && (
            <p className="locked-note">
              <Check />
              Approved version {chosen.approvedSnapshot.version} is immutable ·{" "}
              {formatMoney(chosen.approvedSnapshot.total)}
            </p>
          )}
          <div className="actions">
            <button
              className="button ghost"
              disabled={!!chosen.approvedSnapshot}
              onClick={() => reviseQuote(chosen.id)}
            >
              REVISE + ADD SERVICE LINE
            </button>
            <button
              className="button ghost"
              disabled={chosen.status === "Approved"}
              onClick={() => send(chosen.id)}
            >
              SIMULATE SEND
            </button>
            <button
              className="button primary"
              disabled={chosen.status !== "Sent"}
              onClick={() => approveQuote(chosen.id)}
            >
              SIMULATE CUSTOMER APPROVAL
            </button>
            <button
              className="button dark"
              disabled={!chosen.approvedSnapshot}
              onClick={() => {
                const r = convertBooking(chosen.id);
                setNotice(r.message);
                if (r.ok) select("Event Bookings", r.bookingId);
              }}
            >
              CONVERT TO BOOKING
            </button>
          </div>
          {notice && <p className="form-error">{notice}</p>}
          <p className="footnote">
            Quotes and approvals are not revenue. Only ledger transactions count
            toward collected totals.
          </p>
        </RecordDrawer>
      )}
    </>
  );
}

function Bookings() {
  const { state, mutate } = useDemo();
  const [notice, setNotice] = useState("");
  const addDeposit = (id: string) => {
    const b = state.bookings.find((x) => x.id === id)!;
    if (b.deposit > 0) {
      setNotice("A deposit is already recorded for this booking.");
      return;
    }
    const amount = Math.round(b.total * 0.25 * 100) / 100;
    mutate((s) => {
      const target = s.bookings.find((x) => x.id === id)!;
      target.deposit = amount;
      target.balance = target.total - amount;
      s.transactions.unshift({
        id: `TX-${900 + s.transactions.length}`,
        date: new Date().toISOString().slice(0, 10),
        channel: "Catering",
        type: "Deposit",
        recordId: id,
        amount,
        note: "25% fictional booking deposit",
      });
      s.audit.unshift({
        id: uid("AUD"),
        at: new Date().toISOString(),
        actor: "Dana Vale",
        workspace: "Event Bookings",
        action: "Recorded simulated deposit",
        record: id,
        after: formatMoney(amount),
      });
    }, "Simulated deposit added once to the ledger.");
  };
  return (
    <>
      <WorkspaceHeader
        title="Event Bookings"
        intro="Private events, resources, staff and balances in one schedule-aware workspace."
      />
      <div className="calendar-strip">
        {[...Array(14)].map((_, i) => {
          const d = new Date("2026-10-09T12:00:00");
          d.setDate(d.getDate() + i);
          const key = d.toISOString().slice(0, 10),
            events = state.bookings.filter((b) => b.date === key);
          return (
            <div className={events.length ? "has-event" : ""} key={key}>
              <small>
                {d.toLocaleDateString("en-US", { weekday: "narrow" })}
              </small>
              <b>{d.getDate()}</b>
              {events.map((e) => (
                <span key={e.id}>{e.eventType}</span>
              ))}
            </div>
          );
        })}
      </div>
      {notice && <p className="inline-note">{notice}</p>}
      <div className="booking-grid">
        {state.bookings.map((b) => (
          <article key={b.id}>
            <header>
              <span className="status">{b.status}</span>
              <b>{b.id}</b>
            </header>
            <h2>
              {b.eventType} · {b.guests}
            </h2>
            <p>
              {dateText(b.date)} · {b.time}
            </p>
            <p>
              <MapPin />
              {b.location}
            </p>
            <dl>
              <dt>Resource</dt>
              <dd>{b.resource}</dd>
              <dt>Assigned staff</dt>
              <dd>
                {b.staffIds
                  .map((id) => state.team.find((x) => x.id === id)?.name)
                  .join(", ")}
              </dd>
              <dt>Deposit</dt>
              <dd>{formatMoney(b.deposit)}</dd>
              <dt>Remaining</dt>
              <dd>{formatMoney(b.balance)}</dd>
            </dl>
            <div className="timeline-mini">
              {b.timeline.map((x) => (
                <span key={x}>{x}</span>
              ))}
            </div>
            <button
              className="button primary"
              disabled={b.deposit > 0}
              onClick={() => addDeposit(b.id)}
            >
              {b.deposit ? "DEPOSIT RECORDED" : "RECORD 25% DEPOSIT"}
            </button>
          </article>
        ))}
      </div>
    </>
  );
}

function ScheduleAdmin() {
  const { state, mutate } = useDemo();
  const [editing, setEditing] = useState("");
  return (
    <>
      <WorkspaceHeader
        title="Truck Schedule"
        intro="Public stops and private holds share one source of truth."
      />
      <div className="schedule-list">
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
              <span className="status">
                {s.published ? "Published" : "Private"}
              </span>
              <h2>{s.event}</h2>
              <p>
                {s.name} · {s.address}
              </p>
              <small>
                {s.start}–{s.end} · {s.availability}
              </small>
            </div>
            <div className="actions">
              <button onClick={() => setEditing(editing === s.id ? "" : s.id)}>
                {editing === s.id ? "Close" : "Edit"}
              </button>
              <button
                onClick={() =>
                  mutate(
                    (st) => {
                      const x = st.stops.find((x) => x.id === s.id)!;
                      const before = x.published;
                      x.published = !x.published;
                      st.audit.unshift({
                        id: uid("AUD"),
                        at: new Date().toISOString(),
                        actor: "Dana Vale",
                        workspace: "Truck Schedule",
                        action: x.published
                          ? "Published truck stop"
                          : "Hid truck stop",
                        record: x.id,
                        before: String(before),
                        after: String(x.published),
                      });
                    },
                    s.published
                      ? "Stop hidden from public schedule."
                      : "Stop published to the public schedule.",
                  )
                }
              >
                {s.published ? "Hide" : "Publish"}
              </button>
            </div>
            {editing === s.id && (
              <div className="inline-editor">
                <label>
                  Availability
                  <select
                    value={s.availability}
                    onChange={(e) =>
                      mutate((st) => {
                        st.stops.find((x) => x.id === s.id)!.availability = e
                          .target.value as typeof s.availability;
                      }, "Availability updated.")
                    }
                  >
                    <option>Open</option>
                    <option>Limited</option>
                    <option>Sold Out</option>
                  </select>
                </label>
                <label>
                  Ordering{" "}
                  <input
                    type="checkbox"
                    checked={s.ordering}
                    onChange={(e) =>
                      mutate((st) => {
                        st.stops.find((x) => x.id === s.id)!.ordering =
                          e.target.checked;
                      }, "Ordering availability updated.")
                    }
                  />
                </label>
              </div>
            )}
          </article>
        ))}
      </div>
    </>
  );
}

function MenuAdmin() {
  const { state, mutate, allowed } = useDemo();
  const [edit, setEdit] = useState("");
  return (
    <>
      <WorkspaceHeader
        title="Menu & Products"
        intro="Availability, pricing and public visibility update the customer menu immediately."
      />
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>Category</th>
              <th>Price</th>
              <th>Availability</th>
              <th>Featured</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {state.menu.map((item) => (
              <tr key={item.id}>
                <td>
                  <b>{item.name}</b>
                  <small>{item.description.slice(0, 70)}…</small>
                </td>
                <td>{item.category}</td>
                <td>{formatMoney(item.price)}</td>
                <td>
                  <button
                    className="status"
                    disabled={!allowed("Menu", "Edit")}
                    onClick={() =>
                      mutate((s) => {
                        const x = s.menu.find((x) => x.id === item.id)!;
                        const before = x.available;
                        x.available = !x.available;
                        s.audit.unshift({
                          id: uid("AUD"),
                          at: new Date().toISOString(),
                          actor: "Dana Vale",
                          workspace: "Menu & Products",
                          action: x.available
                            ? "Restored menu availability"
                            : "Marked menu item unavailable",
                          record: x.id,
                          before: String(before),
                          after: String(x.available),
                        });
                      }, "Menu availability updated.")
                    }
                  >
                    {item.available ? "Available" : "Unavailable"}
                  </button>
                </td>
                <td>{item.featured ? "Yes" : "—"}</td>
                <td>
                  <button onClick={() => setEdit(item.id)}>Edit</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {edit && <MenuEditor id={edit} close={() => setEdit("")} />}
    </>
  );
}

function MenuEditor({ id, close }: { id: string; close: () => void }) {
  const { state, mutate } = useDemo();
  const item = state.menu.find((x) => x.id === id)!;
  const [draft, setDraft] = useState({ ...item });
  const save = () => {
    mutate((s) => {
      const index = s.menu.findIndex((x) => x.id === id);
      const before = formatMoney(s.menu[index].price);
      s.menu[index] = draft;
      s.audit.unshift({
        id: uid("AUD"),
        at: new Date().toISOString(),
        actor: "Dana Vale",
        workspace: "Menu & Products",
        action: "Updated menu item",
        record: id,
        before,
        after: formatMoney(draft.price),
      });
    }, "Menu item saved and reflected on the public site.");
    close();
  };
  return (
    <RecordDrawer title={`Edit · ${item.name}`} close={close}>
      <label className="field">
        Name
        <input
          value={draft.name}
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
        />
      </label>
      <label className="field">
        Description
        <textarea
          rows={4}
          value={draft.description}
          onChange={(e) => setDraft({ ...draft, description: e.target.value })}
        />
      </label>
      <div className="field-pair">
        <label className="field">
          Price
          <input
            type="number"
            step=".25"
            min="0"
            value={draft.price}
            onChange={(e) =>
              setDraft({ ...draft, price: Number(e.target.value) })
            }
          />
        </label>
        <label className="field">
          Category
          <select
            value={draft.category}
            onChange={(e) =>
              setDraft({
                ...draft,
                category: e.target.value as typeof draft.category,
              })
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
      </div>
      <label className="check-row">
        <input
          type="checkbox"
          checked={draft.available}
          onChange={(e) => setDraft({ ...draft, available: e.target.checked })}
        />
        Available for ordering
      </label>
      <label className="check-row">
        <input
          type="checkbox"
          checked={draft.featured}
          onChange={(e) => setDraft({ ...draft, featured: e.target.checked })}
        />
        Featured on homepage
      </label>
      <button className="button primary" onClick={save}>
        SAVE ITEM
      </button>
    </RecordDrawer>
  );
}

function Customers() {
  const { state } = useDemo();
  return (
    <>
      <WorkspaceHeader
        title="Customers"
        intro="Session-local fictional profiles connect orders, requests and bookings."
      />
      <div className="record-cards">
        {state.customers.map((c) => (
          <article key={c.id}>
            <small>{c.source}</small>
            <h2>{c.name}</h2>
            <p>
              {c.email}
              <br />
              {c.phone}
            </p>
            <dl>
              <dt>Food orders</dt>
              <dd>
                {state.orders.filter((x) => x.customerId === c.id).length}
              </dd>
              <dt>Catering requests</dt>
              <dd>
                {state.catering.filter((x) => x.customerId === c.id).length}
              </dd>
            </dl>
          </article>
        ))}
      </div>
    </>
  );
}

function Finances() {
  const { state } = useDemo();
  const [channel, setChannel] = useState("All");
  const items = state.transactions.filter(
    (x) => channel === "All" || x.channel === channel,
  );
  const collected = items.reduce((s, x) => s + x.amount, 0);
  const food = state.transactions
      .filter((x) => x.channel === "Food truck")
      .reduce((s, x) => s + x.amount, 0),
    cat = state.transactions
      .filter((x) => x.channel === "Catering")
      .reduce((s, x) => s + x.amount, 0),
    outstanding = state.bookings.reduce((s, x) => s + x.balance, 0);
  return (
    <>
      <WorkspaceHeader
        title="Finances"
        intro="Collected money, refunds and outstanding balances—without counting quotes twice."
      >
        <select value={channel} onChange={(e) => setChannel(e.target.value)}>
          <option>All</option>
          <option>Food truck</option>
          <option>Catering</option>
        </select>
      </WorkspaceHeader>
      <div className="finance-metrics">
        <article>
          <small>NET COLLECTED</small>
          <b>{formatMoney(collected)}</b>
          <span>Payments + deposits − refunds</span>
        </article>
        <article>
          <small>FOOD TRUCK</small>
          <b>{formatMoney(food)}</b>
          <span>Collected food-order payments</span>
        </article>
        <article>
          <small>CATERING</small>
          <b>{formatMoney(cat)}</b>
          <span>Collected deposits and payments</span>
        </article>
        <article>
          <small>OUTSTANDING</small>
          <b>{formatMoney(outstanding)}</b>
          <span>Booked, not yet collected</span>
        </article>
      </div>
      <div className="table-wrap finance-ledger">
        <table aria-label="Transaction ledger" role="table">
          <thead role="rowgroup">
            <tr role="row">
              <th role="columnheader">Date</th>
              <th role="columnheader">Type</th>
              <th role="columnheader">Channel</th>
              <th role="columnheader">Record</th>
              <th role="columnheader">Note</th>
              <th role="columnheader">Amount</th>
            </tr>
          </thead>
          <tbody role="rowgroup">
            {items.map((t) => (
              <tr key={t.id} role="row">
                <td role="cell">{t.date}</td>
                <td role="cell">{t.type}</td>
                <td role="cell">{t.channel}</td>
                <td role="cell" className="ledger-record">{t.recordId}</td>
                <td role="cell" className="ledger-note">{t.note}</td>
                <td role="cell" className={t.amount < 0 ? "ledger-amount negative" : "ledger-amount"}>
                  {formatMoney(t.amount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="footnote">
        Draft or sent quotes, approved proposals and unpaid balances are
        excluded from collected revenue. Deposits appear once, as ledger
        transactions.
      </p>
    </>
  );
}

function TeamAccess() {
  const { state, mutate, actor } = useDemo();
  const [edit, setEdit] = useState("");
  return (
    <>
      <WorkspaceHeader
        title="Team & Access"
        intro="Preview the experience as each role. Permissions are enforced on buttons and mutations, not only hidden navigation."
      />
      <div className="team-grid">
        {state.team.map((m) => (
          <article key={m.id}>
            <span>
              {m.name
                .split(" ")
                .map((x) => x[0])
                .join("")}
            </span>
            <div>
              <h2>{m.name}</h2>
              <p>
                {m.role} · {m.status}
              </p>
              <small>
                {m.role === "Owner"
                  ? "All workspaces + owner safeguards"
                  : `${Object.keys(m.permissions).length} workspace permissions`}
              </small>
            </div>
            <button disabled={m.role === "Owner"} onClick={() => setEdit(m.id)}>
              EDIT ACCESS
            </button>
            <button
              onClick={() =>
                mutate((s) => {
                  s.actingMemberId = m.id;
                }, `Previewing as ${m.name}.`)
              }
            >
              PREVIEW
            </button>
          </article>
        ))}
      </div>
      <div className="safeguard">
        <Flame />
        <div>
          <b>Owner safeguard</b>
          <p>
            The final Owner cannot be demoted, revoked or stripped of Reset Demo
            and permission-management access.
          </p>
        </div>
      </div>
      {edit && <PermissionEditor id={edit} close={() => setEdit("")} />}
      <p className="footnote">
        Current preview: {actor.name} · {actor.role}.
      </p>
    </>
  );
}

function PermissionEditor({ id, close }: { id: string; close: () => void }) {
  const { state, mutate } = useDemo();
  const member = state.team.find((x) => x.id === id)!;
  const areas = [
    "Orders",
    "Kitchen",
    "Catering",
    "Quotes",
    "Bookings",
    "Schedule",
    "Menu",
    "Customers",
    "Finances",
  ];
  const [draft, setDraft] = useState(member.permissions);
  const toggle = (area: string) =>
    setDraft((prev) => ({
      ...prev,
      [area]: prev[area]?.length ? [] : ["View", "Edit"],
    }));
  const save = () => {
    mutate((s) => {
      const m = s.team.find((x) => x.id === id)!;
      const before = JSON.stringify(m.permissions);
      m.permissions = draft;
      s.audit.unshift({
        id: uid("AUD"),
        at: new Date().toISOString(),
        actor: "Dana Vale",
        workspace: "Team & Access",
        action: "Updated role permissions",
        record: m.name,
        before,
        after: JSON.stringify(draft),
      });
    }, "Permissions saved and enforced immediately.");
    close();
  };
  return (
    <RecordDrawer title={`Access · ${member.name}`} close={close}>
      <p>
        {member.role}. Toggle workspace access; enabled workspaces include View
        and Edit for this demonstration.
      </p>
      <div className="permission-grid">
        {areas.map((a) => (
          <label key={a}>
            <input
              type="checkbox"
              checked={!!draft[a]?.length}
              onChange={() => toggle(a)}
            />
            <span>{a}</span>
            <small>{draft[a]?.join(", ") || "No access"}</small>
          </label>
        ))}
      </div>
      <button className="button primary" onClick={save}>
        SAVE PERMISSIONS
      </button>
    </RecordDrawer>
  );
}

function WebsiteContent() {
  const { state, mutate } = useDemo();
  const [draft, setDraft] = useState({
    ...state.cms,
    navVisibility: { ...state.cms.navVisibility },
  });
  const save = (publish: boolean) =>
    mutate(
      (s) => {
        const before = String(s.cms.published);
        s.cms = { ...draft, published: publish || draft.published };
        s.audit.unshift({
          id: uid("AUD"),
          at: new Date().toISOString(),
          actor: "Dana Vale",
          workspace: "Website Content",
          action: publish ? "Published website edits" : "Saved website draft",
          record: "Homepage",
          before,
          after: String(s.cms.published),
        });
      },
      publish
        ? "Website content published to this session."
        : "Website draft saved.",
    );
  return (
    <>
      <WorkspaceHeader
        title="Website Content"
        intro="Plain-language editing for the public story, announcement, navigation and search preview."
      />
      <div className="cms-grid">
        <div
          className="cms-preview"
          style={{
            backgroundImage: `linear-gradient(90deg,rgba(18,15,12,.9),rgba(18,15,12,.2)),url(${draft.heroImage})`,
          }}
        >
          <small>LIVE PREVIEW</small>
          <h2>{draft.heroTitle}</h2>
          <p>{draft.heroBody}</p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save(false);
          }}
        >
          <label className="field">
            Homepage headline
            <input
              value={draft.heroTitle}
              onChange={(e) =>
                setDraft({ ...draft, heroTitle: e.target.value })
              }
            />
          </label>
          <label className="field">
            Homepage introduction
            <textarea
              rows={3}
              value={draft.heroBody}
              onChange={(e) => setDraft({ ...draft, heroBody: e.target.value })}
            />
          </label>
          <label className="field">
            Announcement bar
            <input
              value={draft.announcement}
              onChange={(e) =>
                setDraft({ ...draft, announcement: e.target.value })
              }
            />
          </label>
          <label className="field">
            Brand story
            <textarea
              rows={4}
              value={draft.story}
              onChange={(e) => setDraft({ ...draft, story: e.target.value })}
            />
          </label>
          <div className="field-pair">
            <label className="field">
              Search title
              <input
                value={draft.seoTitle}
                onChange={(e) =>
                  setDraft({ ...draft, seoTitle: e.target.value })
                }
              />
            </label>
            <label className="field">
              Search description
              <input
                value={draft.seoDescription}
                onChange={(e) =>
                  setDraft({ ...draft, seoDescription: e.target.value })
                }
              />
            </label>
          </div>
          <fieldset className="nav-toggles">
            <legend>Navigation visibility</legend>
            {Object.entries(draft.navVisibility).map(([k, v]) => (
              <label key={k}>
                <input
                  type="checkbox"
                  checked={v}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      navVisibility: {
                        ...draft.navVisibility,
                        [k]: e.target.checked,
                      },
                    })
                  }
                />
                {k.replace("-", " ")}
              </label>
            ))}
          </fieldset>
          <div className="actions">
            <button className="button ghost">SAVE DRAFT</button>
            <button
              type="button"
              className="button dark"
              onClick={() => location.assign("/")}
            >
              PREVIEW WEBSITE
            </button>
            <button
              type="button"
              className="button primary"
              onClick={() => save(true)}
            >
              PUBLISH CHANGES
            </button>
          </div>
        </form>
      </div>
    </>
  );
}

function Media() {
  const { state, mutate } = useDemo();
  const [status, setStatus] = useState("");
  const upload = async (files: FileList | null, replaceId?: string) => {
    if (!files?.length) return;
    const f = files[0];
    if (!f.type.startsWith("image/")) {
      setStatus("Choose a JPG, PNG or WebP image.");
      return;
    }
    if (f.size > 8_000_000) {
      setStatus("Choose an image under 8 MB for this demo.");
      return;
    }
    const data = await new Promise<string>((resolve) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result));
      r.readAsDataURL(f);
    });
    mutate(
      (s) => {
        if (replaceId) {
          const item = s.media.find((x) => x.id === replaceId)!;
          item.name = f.name;
          item.data = data;
          item.status = "Published";
        } else {
          s.media.unshift({
            id: uid("media"),
            name: f.name,
            data,
            alt: "Session-local uploaded image",
            status: "Published",
          });
        }
        s.audit.unshift({
          id: uid("AUD"),
          at: new Date().toISOString(),
          actor: "Dana Vale",
          workspace: "Photos & Media",
          action: replaceId
            ? "Replaced and optimized demo image"
            : "Uploaded and optimized demo image",
          record: replaceId || f.name,
          after: "Published",
        });
      },
      replaceId
        ? "Photo replaced and optimized in this browser session."
        : "Photo optimized for this browser session.",
    );
    setStatus(
      replaceId
        ? "Replacement complete. Original media record kept its link."
        : "Upload complete. Original stays in this session only.",
    );
  };
  return (
    <>
      <WorkspaceHeader
        title="Photos & Media"
        intro="Mobile-friendly image intake with file checks, descriptive text and public visibility."
      >
        <label className="button primary upload-button">
          <Upload />
          UPLOAD PHOTO
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            capture="environment"
            onChange={(e) => upload(e.target.files)}
          />
        </label>
      </WorkspaceHeader>
      {status && <p className="inline-note">{status}</p>}
      <div className="media-grid">
        {state.media.map((m) => (
          <figure key={m.id}>
            <img src={m.data} alt={m.alt} />
            <figcaption>
              <b>{m.name}</b>
              <span className="status">{m.status}</span>
              <input
                aria-label={`Alt text for ${m.name}`}
                value={m.alt}
                onChange={(e) =>
                  mutate((s) => {
                    s.media.find((x) => x.id === m.id)!.alt = e.target.value;
                  })
                }
              />
              <div>
                <button
                  onClick={() =>
                    mutate((s) => {
                      const x = s.media.find((x) => x.id === m.id)!;
                      x.status =
                        x.status === "Published" ? "Hidden" : "Published";
                      s.audit.unshift({
                        id: uid("AUD"),
                        at: new Date().toISOString(),
                        actor: "Dana Vale",
                        workspace: "Photos & Media",
                        action:
                          x.status === "Published"
                            ? "Published media"
                            : "Hid media",
                        record: x.id,
                        after: x.status,
                      });
                    }, "Media visibility updated.")
                  }
                >
                  {m.status === "Published" ? "HIDE" : "PUBLISH"}
                </button>
                <label className="media-action">
                  REPLACE
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => upload(e.target.files, m.id)}
                  />
                </label>
                <button
                  onClick={() =>
                    mutate((s) => {
                      const x = s.media.find((x) => x.id === m.id)!;
                      x.status = "Archived";
                      s.audit.unshift({
                        id: uid("AUD"),
                        at: new Date().toISOString(),
                        actor: "Dana Vale",
                        workspace: "Photos & Media",
                        action: "Archived media",
                        record: x.id,
                        after: "Archived",
                      });
                    }, "Media archived in this session.")
                  }
                >
                  ARCHIVE
                </button>
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
    </>
  );
}

function Audit() {
  const { state } = useDemo();
  return (
    <>
      <WorkspaceHeader
        title="Activity & Audit"
        intro="Successful operational, content, financial and access actions in readable language."
      />
      <div className="audit-list">
        {state.audit.map((a, i) => (
          <article key={`${a.id}-${i}`}>
            <i>{String(i + 1).padStart(2, "0")}</i>
            <div>
              <b>{a.action}</b>
              <p>
                {readable(a.at)} · {a.actor} · {a.workspace}
              </p>
              <a href={`#${a.record}`}>{a.record}</a>
              {(a.before || a.after) && (
                <small>
                  {a.before || "—"} → {a.after || "—"}
                </small>
              )}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

function Settings() {
  const { reset, actor } = useDemo();
  const [confirming, setConfirming] = useState(false);
  return (
    <>
      <WorkspaceHeader
        title="Settings"
        intro="The boundaries and controls for this safe portfolio demonstration."
      />
      <div className="settings-grid">
        <article>
          <p className="eyebrow ember">DEMO SAFETY</p>
          <h2>Nothing leaves this session.</h2>
          <ul>
            <li>No real authentication, customer data or staff accounts</li>
            <li>No real cards, charges, refunds, email or SMS</li>
            <li>
              Tracking references resolve only against this session’s records
            </li>
            <li>Public locations, events and affiliations are fictional</li>
            <li>Uploads are stored only in this browser tab’s session state</li>
          </ul>
        </article>
        <article className="danger-zone">
          <p className="eyebrow">RESET DEMO</p>
          <h2>Restore the original story.</h2>
          <p>
            Removes session-created orders, requests, quotes, bookings, uploads,
            status changes, content edits, permission edits and ledger entries.
          </p>
          {confirming ? (
            <div className="actions">
              <button onClick={() => setConfirming(false)}>CANCEL</button>
              <button
                className="button primary"
                onClick={() => {
                  reset();
                  setConfirming(false);
                }}
              >
                YES, RESET EVERYTHING
              </button>
            </div>
          ) : (
            <button
              className="button primary"
              disabled={actor.role !== "Owner"}
              onClick={() => setConfirming(true)}
            >
              RESET DEMO
            </button>
          )}
        </article>
      </div>
    </>
  );
}

function RecordDrawer({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: React.ReactNode;
}) {
  const drawerRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const dismiss = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if ((document.activeElement as HTMLElement | null)?.closest(".tour")) return;
      const dialogs = Array.from(document.querySelectorAll<HTMLElement>('[role="dialog"][aria-modal="true"]'));
      const drawer = drawerRef.current;
      if (!drawer || dialogs.at(-1) !== drawer) return;
      event.preventDefault();
      close();
    };
    window.addEventListener("keydown", dismiss);
    return () => window.removeEventListener("keydown", dismiss);
  }, [close]);
  return (
    <div
      className="drawer-backdrop"
      onMouseDown={(e) => e.currentTarget === e.target && close()}
    >
      <aside ref={drawerRef} className="record-drawer" role="dialog" aria-modal="true" aria-label={title}>
        <header>
          <h2>{title}</h2>
          <button onClick={close} aria-label="Close">
            <X />
          </button>
        </header>
        {children}
      </aside>
    </div>
  );
}

type TourKind = "food" | "catering";
type TourState = {
  active: boolean;
  kind: TourKind;
  step: number;
  recordId: string;
  itemId: string;
  complete: boolean;
};
const tourKey = "ember-oak-guided-v2";
const tourSteps: {
  food: { title: string; copy: string; selector: string; href?: string }[];
  catering: { title: string; copy: string; selector: string; href?: string }[];
} = {
  food: [
    {
      title: "Select a menu item",
      copy: "Open a real menu item to begin the order.",
      selector: '[data-tour="menu-item"]',
      href: "/menu",
    },
    {
      title: "Customize the dish",
      copy: "Choose options, then add the item to your cart.",
      selector: '[data-tour="add-cart"]',
    },
    {
      title: "Choose pickup",
      copy: "Open the cart and complete the fictional pickup details.",
      selector: '[data-tour="checkout"]',
      href: "/order",
    },
    {
      title: "Place the fictional order",
      copy: "Submit the simulated checkout. No payment data is requested.",
      selector: '[data-tour="place-order"]',
    },
    {
      title: "Open the Owner Command Center",
      copy: "Follow this exact order into the owner workflow.",
      selector: '[data-tour="open-admin-order"]',
    },
    {
      title: "Find the order",
      copy: "Open the highlighted session-created order.",
      selector: '[data-tour="tour-order-record"]',
    },
    {
      title: "Update kitchen status",
      copy: "Use a valid next action and watch tracking update.",
      selector: '[data-tour="tour-status-action"]',
    },
  ],
  catering: [
    {
      title: "Start with sample event details",
      copy: "Use fictional information prepared for the guided journey.",
      selector: '[data-tour="catering-sample"]',
      href: "/catering",
    },
    {
      title: "Build the request",
      copy: "Move through event type, date, guests, package, options and location.",
      selector: '[data-tour="catering-next"]',
    },
    {
      title: "Submit the fictional request",
      copy: "Review the indicative estimate, then submit it.",
      selector: '[data-tour="catering-next"]',
    },
    {
      title: "Open the Owner Command Center",
      copy: "Follow the exact request into Admin.",
      selector: '[data-tour="open-admin-catering"]',
    },
    {
      title: "Open the catering request",
      copy: "Review the customer details that flowed in from the builder.",
      selector: '[data-tour="tour-catering-record"]',
    },
    {
      title: "Create the quote",
      copy: "Turn the request into an itemized owner-side quote.",
      selector: '[data-tour="create-quote"]',
    },
  ],
};
export function tourEmit(
  action: string,
  kindOrDetail?: TourKind | Record<string, string>,
) {
  if (typeof window !== "undefined")
    window.dispatchEvent(
      new CustomEvent("ember-tour", {
        detail: {
          action,
          ...(typeof kindOrDetail === "string"
            ? { kind: kindOrDetail }
            : kindOrDetail),
        },
      }),
    );
}
function persistTourState(next: TourState) {
  try {
    sessionStorage.setItem(tourKey, JSON.stringify(next));
  } catch {}
  return next;
}
function GuidedJourneys({ cateringSlot }: { cateringSlot: HTMLDivElement | null }) {
  const path = usePathname();
  const [chooser, setChooser] = useState(false);
  const [tour, setTour] = useState<TourState>({
    active: false,
    kind: "food",
    step: 0,
    recordId: "",
    itemId: "",
    complete: false,
  });
  const [tourReady, setTourReady] = useState(false);
  const [target, setTarget] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = sessionStorage.getItem(tourKey);
        const params = new URLSearchParams(location.search);
        const rawGuide =
          params.get("guided") || params.get("guide") || params.get("tour");
        const linkedKind: TourKind | null = [
          "food",
          "food-order",
          "order",
        ].includes(rawGuide || "")
          ? "food"
          : ["catering", "catering-events", "events"].includes(rawGuide || "")
            ? "catering"
            : null;
        if (linkedKind) {
          params.delete("guided");
          params.delete("guide");
          params.delete("tour");
          const next: TourState = {
            active: true,
            kind: linkedKind,
            step: 0,
            recordId: "",
            itemId: "",
            complete: false,
          };
          setTour(persistTourState(next));
          const startRoute = linkedKind === "food" ? "/menu" : "/catering";
          if (location.pathname !== startRoute) {
            location.replace(startRoute);
            return;
          }
          const clean = `${location.pathname}${params.size ? `?${params}` : ""}${location.hash}`;
          history.replaceState(null, "", clean);
          return;
        }
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<TourState>;
          const kind = parsed.kind;
          const max =
            kind === "food"
              ? tourSteps.food.length
              : kind === "catering"
                ? tourSteps.catering.length
                : 0;
          if (
            typeof parsed.active === "boolean" &&
            typeof parsed.complete === "boolean" &&
            (kind === "food" || kind === "catering") &&
            Number.isInteger(parsed.step) &&
            Number(parsed.step) >= 0 &&
            Number(parsed.step) < max &&
            typeof parsed.recordId === "string" &&
            (parsed.itemId === undefined || typeof parsed.itemId === "string")
          )
            setTour({ ...(parsed as TourState), itemId: parsed.itemId || "" });
          else sessionStorage.removeItem(tourKey);
        }
      } catch {
      } finally {
        setTourReady(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  useEffect(() => {
    const reset = () =>
      setTour({
        active: false,
        kind: "food",
        step: 0,
        recordId: "",
        itemId: "",
        complete: false,
      });
    window.addEventListener("ember-reset", reset);
    return () => window.removeEventListener("ember-reset", reset);
  }, []);
  useEffect(() => {
    if (!tourReady) return;
    try {
      sessionStorage.setItem(tourKey, JSON.stringify(tour));
    } catch {}
  }, [tour, tourReady]);
  const steps = tourSteps[tour.kind],
    current = steps[tour.step];
  const startTour = (kind: TourKind) => {
    const next = persistTourState({
      active: true,
      kind,
      step: 0,
      recordId: "",
      itemId: "",
      complete: false,
    });
    setChooser(false);
    setTour(next);
    location.assign(kind === "food" ? "/menu" : "/catering");
  };
  const resumeTour = () => {
    let next = { ...tour, active: true, complete: false };
    let route = tour.kind === "food" ? "/menu" : "/catering";
    if (tour.kind === "food") {
      if (tour.step === 1 && tour.itemId)
        route = `/menu?item=${encodeURIComponent(tour.itemId)}`;
      else if (tour.step >= 2 && tour.step <= 3) route = "/order";
      else if (tour.step >= 4 && tour.recordId) {
        next = { ...next, step: 6 };
        route = `/admin?workspace=Orders&record=${encodeURIComponent(tour.recordId)}`;
      }
    } else if (tour.step >= 3 && tour.recordId) {
      next = { ...next, step: 5 };
      route = `/admin?workspace=Catering%20Requests&record=${encodeURIComponent(tour.recordId)}`;
    }
    setChooser(false);
    setTour(persistTourState(next));
    location.assign(route);
  };
  useEffect(() => {
    const on = (e: Event) => {
      const d = (
        e as CustomEvent<{
          action: string;
          kind?: TourKind;
          recordId?: string;
          itemId?: string;
        }>
      ).detail;
      if (d.action === "choose") {
        setChooser(true);
        return;
      }
      if (d.action === "start" && d.kind) {
        startTour(d.kind);
        return;
      }
      setTour((t) => {
        if (!t.active) return t;
        if (t.kind === "food") {
          if (d.action === "menu-open" && t.step === 0)
            return { ...t, step: 1, itemId: d.itemId || "" };
          if (d.action === "cart-add" && t.step <= 1) {
            const next = persistTourState({ ...t, step: 2 });
            location.assign("/order");
            return next;
          }
          if (d.action === "order-submitted")
            return { ...t, step: 4, recordId: d.recordId || "" };
          if (d.action === "admin-open")
            return persistTourState({ ...t, step: 6 });
          if (d.action === "order-status" && d.recordId === t.recordId)
            return { ...t, active: false, complete: true };
        } else {
          if (d.action === "catering-sample") return { ...t, step: 1 };
          if (d.action === "catering-review") return { ...t, step: 2 };
          if (d.action === "catering-edit") return { ...t, step: 1 };
          if (d.action === "catering-submitted")
            return { ...t, step: 3, recordId: d.recordId || "" };
          if (d.action === "catering-admin")
            return persistTourState({ ...t, step: 5 });
          if (d.action === "catering-record") return { ...t, step: 5 };
          if (d.action === "quote-created")
            return { ...t, active: false, complete: true };
        }
        return t;
      });
    };
    window.addEventListener("ember-tour", on);
    return () => window.removeEventListener("ember-tour", on);
  }, []);
  useEffect(() => {
    if (!tour.active) return;
    let el: HTMLElement | null = null;
    const find = () => {
      const next = document.querySelector<HTMLElement>(current.selector);
      if (next !== el) {
        el?.removeAttribute("data-tour-active");
        el = next;
        el?.setAttribute("data-tour-active", "true");
        setTarget(el);
        const inlineIntro = tour.kind === "catering" && tour.step === 0
          ? el?.closest(".builder-card")?.querySelector(".catering-guide-slot")
          : null;
        (inlineIntro || el)?.scrollIntoView({
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth",
          block: inlineIntro ? "start" : "center",
        });
      }
    };
    find();
    const ob = new MutationObserver(find);
    ob.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
    });
    return () => {
      ob.disconnect();
      el?.removeAttribute("data-tour-active");
    };
  }, [tour.active, tour.step, tour.kind, path, current?.selector]);
  if (!tourReady) return null;
  if (chooser)
    return (
      <div
        className="guide-chooser-backdrop"
        onMouseDown={(e) => e.currentTarget === e.target && setChooser(false)}
      >
        <section
          className="guide-chooser"
          role="dialog"
          aria-modal="true"
          aria-labelledby="guide-choice-title"
        >
          <header>
            <div>
              <p className="eyebrow gold">EMBER & OAK GUIDED EXPERIENCES</p>
              <h2 id="guide-choice-title">Choose your walkthrough.</h2>
            </div>
            <button
              className="tour-x"
              aria-label="Close guided tour choices"
              onClick={() => setChooser(false)}
            >
              <X />
            </button>
          </header>
          {(tour.active || tour.step > 0 || tour.recordId) &&
            !tour.complete && (
              <div className="guide-resume">
                <div>
                  <b>
                    {tour.kind === "food" ? "Food Order" : "Catering & Events"}{" "}
                    walkthrough
                  </b>
                  <span>
                    Step {tour.step + 1} of {tourSteps[tour.kind].length}
                  </span>
                </div>
                <button onClick={resumeTour}>RESUME</button>
                <button onClick={() => startTour(tour.kind)}>RESTART</button>
              </div>
            )}
          <div className="guide-options">
            <button onClick={() => startTour("food")}>
              <span>01</span>
              <div>
                <h3>FOOD ORDER WALKTHROUGH</h3>
                <p>
                  Learn how a customer places a pickup order and how the kitchen
                  manages it.
                </p>
                <b>
                  {tour.kind === "food" && (tour.active || tour.step > 0)
                    ? "RESTART WALKTHROUGH"
                    : "START WALKTHROUGH"}
                  <ArrowRight />
                </b>
              </div>
            </button>
            <button onClick={() => startTour("catering")}>
              <span>02</span>
              <div>
                <h3>CATERING & EVENTS WALKTHROUGH</h3>
                <p>
                  Learn how a catering request becomes a quote and event
                  booking.
                </p>
                <b>
                  {tour.kind === "catering" && (tour.active || tour.step > 0)
                    ? "RESTART WALKTHROUGH"
                    : "START WALKTHROUGH"}
                  <ArrowRight />
                </b>
              </div>
            </button>
          </div>
          <footer>
            <button onClick={() => setChooser(false)}>EXPLORE FREELY</button>
            <a href="https://handsinthesmoke.com/websites#project-inquiry">
              DISCUSS YOUR PROJECT
            </a>
            <a href="https://handsinthesmoke.com/showroom">
              RETURN TO SHOWROOM
            </a>
          </footer>
        </section>
      </div>
    );
  if (tour.complete)
    return (
      <aside className="tour tour-complete">
        <button
          className="tour-x"
          onClick={() => setTour({ ...tour, complete: false })}
        >
          <X />
        </button>
        <p className="eyebrow gold">GUIDED JOURNEY COMPLETE</p>
        <h2>You saw the connection.</h2>
        <p>
          The public action became owner work, and the owner action updated the
          same session-local record.
        </p>
        <div>
          <button onClick={() => setTour({ ...tour, complete: false })}>
            EXPLORE FREELY
          </button>
          <a href="https://handsinthesmoke.com/websites#project-inquiry">
            DISCUSS YOUR PROJECT
          </a>
          <a href="https://handsinthesmoke.com/showroom">RETURN TO SHOWROOM</a>
        </div>
      </aside>
    );
  if (!tour.active) return null;
  const inlineSlot =
    path === "/catering" && tour.kind === "catering" && tour.step < 3 ? cateringSlot : null;
  const panel = (
    <aside
      className="tour"
      role="dialog"
      aria-label={`${tour.kind} guided journey`}
    >
      <header>
        <span>
          {tour.kind.toUpperCase()} JOURNEY · {tour.step + 1}/{steps.length}
        </span>
        <button
          className="tour-x"
          onClick={() => setTour({ ...tour, active: false })}
          aria-label="Exit"
        >
          <X />
        </button>
      </header>
      <progress value={tour.step + 1} max={steps.length} />
      <h2>{current.title}</h2>
      <p>{current.copy}</p>
      {!target && (
        <p className="tour-hint">The next control is on another route.</p>
      )}
      {current.href && !target && (
        <a className="button primary" href={current.href}>
          OPEN NEXT SCREEN
        </a>
      )}
      <footer>
        <button
          disabled={tour.step === 0}
          onClick={() => setTour({ ...tour, step: Math.max(0, tour.step - 1) })}
        >
          BACK
        </button>
        <button onClick={() => setTour({ ...tour, active: false })}>
          EXIT TOUR
        </button>
      </footer>
    </aside>
  );
  return inlineSlot ? createPortal(panel, inlineSlot) : panel;
}
