import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { Minus, Plus, X } from "lucide-react";
import { cx } from "@/english/lib/cx";
import { externalLinkProps } from "@/english/lib/externalLink";
import { videoUrl } from "@/persian-home/content";
import { Face } from "./Face";
import { inPersian } from "./format";
import {
  countries,
  countryName,
  fields,
  guestName,
  guestRole,
  livesIn,
  type Country,
  type Guest,
} from "./guests";
import {
  clamp,
  clusterGuests,
  clusterLabel,
  detailLevel,
  faceRows,
  faceSize,
  isOnMap,
  livingIn,
  PHONE_WIDTH,
  placeClusters,
  restOfWorld,
  RING,
  shapes,
  viewOf,
  viewOfCountry,
  type Area,
  type Cluster,
} from "./mapLayout";
import { useMapView } from "./useMapView";

interface GuestMapProps {
  /** Everyone who matches the other filters, in any country. */
  people: readonly Guest[];
  country: string;
  year: string;
  onCountryChange: (country: string) => void;
}

interface Hovered {
  guest: Guest;
  face: DOMRect;
}

const popupWidth = (count: number, available: number) =>
  Math.min(clamp(count <= 4 ? count : Math.ceil(Math.sqrt(count * 1.6)), 2, 5) * 108 + 42, available - 24);

export function GuestMap({ people, country, year, onCountryChange }: GuestMapProps) {
  const box = useRef<HTMLDivElement>(null);
  const { size, view, dragging, flyTo, onPointerDown, endedDrag } = useMapView(box);
  const [openCountry, setOpenCountry] = useState("");
  const [hovered, setHovered] = useState<Hovered | null>(null);
  const [pointedAt, setPointedAt] = useState("");
  const openedWithKeyboard = useRef(false);

  const phone = (size?.width ?? 0) <= PHONE_WIDTH;
  const level = detailLevel(view.zoom, phone);
  const clusters = useMemo(() => clusterGuests(people, level, phone), [people, level, phone]);
  const placed = size ? placeClusters(clusters, view, size, faceSize(level, phone)) : [];
  const residents = useMemo(() => livingIn(people, country), [people, country]);
  const open = country !== "" && openCountry === country && residents.length > 0;

  const visit = (code: string) => {
    if (!size || !isOnMap(code as Country)) return;
    const count = livingIn(people, code).length;
    const width = popupWidth(count, size.width);
    const shift = phone
      ? ([0, -110] as const)
      : ([Math.min((width + 16) / 2, size.width / 2 - 90), 0] as const);
    setHovered(null);
    setOpenCountry("");
    flyTo(viewOfCountry(code as Country, size, shift), () => setOpenCountry(code));
  };

  const goTo = (area: Area) => {
    if (size) flyTo(viewOf(area, size));
  };

  // The country can change here, in the filters or in the address.
  const ready = size !== null;
  const lastCountry = useRef("");
  useEffect(() => {
    if (!ready || lastCountry.current === country) return;
    lastCountry.current = country;
    if (country) visit(country);
    else goTo("world");
  });

  const close = () => {
    setOpenCountry("");
    setHovered(null);
    box.current?.querySelector<HTMLElement>(`[data-cluster="${country}"] button`)?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  const onClick = (event: MouseEvent) => {
    if (endedDrag()) return;
    const target = event.target as HTMLElement;
    if (target.closest("[data-map-control]")) return;

    openedWithKeyboard.current = event.detail === 0;
    const key = target.closest<HTMLElement>("[data-cluster]")?.dataset.cluster;
    const cluster = clusters.find((item) => item.key === key);
    if (cluster?.opens) {
      setHovered(null);
      goTo(cluster.opens);
      return;
    }
    const code = cluster?.key ?? target.dataset.country ?? "";
    if (code && code === country) {
      if (!open) visit(code);
    } else if (!code || people.some((guest) => guest.country === code)) {
      onCountryChange(code);
    }
  };

  const showWhole = (area: Area) => {
    if (country) {
      lastCountry.current = "";
      setOpenCountry("");
      onCountryChange("");
    }
    goTo(area);
  };

  const onPointerOver = (event: React.PointerEvent) => {
    if (event.pointerType !== "mouse" || dragging) return;
    const target = event.target as HTMLElement;
    const face = target.closest<HTMLElement>("[data-guest]");
    const guest = face && people.find(({ id }) => id === face.dataset.guest);
    setHovered(guest ? { guest, face: (face.querySelector(".fa-face") ?? face).getBoundingClientRect() } : null);
    setPointedAt(
      target.closest<HTMLElement>("[data-cluster]")?.dataset.cluster ?? target.dataset.country ?? "",
    );
  };

  return (
    <div
      ref={box}
      className={cx("fa-map ti-surface--inverse", dragging && "is-dragging", open && "is-open")}
      role="group"
      aria-label="نقشه‌ی مهمون‌ها"
      onPointerDown={onPointerDown}
      onPointerOver={onPointerOver}
      onPointerLeave={() => {
        setHovered(null);
        setPointedAt("");
      }}
      onClick={onClick}
      onDragStart={(event) => event.preventDefault()}
    >
      {size ? (
        <>
          <svg aria-hidden="true">
            <g
              transform={`translate(${size.width / 2 - (view.x * view.zoom) / 100} ${size.height / 2 - (view.y * view.zoom) / 100}) scale(${view.zoom / 100})`}
            >
              <Land active={country} pointedAt={pointedAt} />
            </g>
            {placed.map(({ key, anchor, x, y }) =>
              anchor ? <line key={key} x1={anchor[0]} y1={anchor[1]} x2={x} y2={y} /> : null,
            )}
          </svg>

          {placed.map((item) => (
            <div
              key={item.key}
              className={cx(
                "fa-map__cluster",
                item.countries.includes(country as Country) && "is-active",
                country !== "" && !item.countries.includes(country as Country) && "is-dimmed",
              )}
              data-cluster={item.key}
              style={{
                width: item.width,
                height: item.height,
                transform: `translate(${item.x - item.width / 2}px, ${item.y - item.height / 2}px)`,
              }}
            >
              <ClusterFaces
                cluster={clusters.find(({ key }) => key === item.key)}
                width={item.width}
                face={faceSize(level, phone)}
              />
              <button type="button">
                {item.name} <b>{inPersian(item.guestCount)}</b>
              </button>
            </div>
          ))}
        </>
      ) : null}

      <div className="fa-map__places" data-map-control>
        <button type="button" onClick={() => showWhole("world")}>
          کل دنیا
        </button>
        <button type="button" onClick={() => showWhole("europe")}>
          اروپا
        </button>
      </div>
      <div className="fa-map__zoom" data-map-control>
        <button type="button" aria-label="بزرگ‌تر" onClick={() => flyTo({ ...view, zoom: view.zoom * 1.7 })}>
          <Plus aria-hidden="true" />
        </button>
        <button type="button" aria-label="کوچک‌تر" onClick={() => flyTo({ ...view, zoom: view.zoom / 1.7 })}>
          <Minus aria-hidden="true" />
        </button>
      </div>

      {open && size ? (
        <Popup
          key={country}
          residents={residents}
          year={year}
          width={popupWidth(residents.length, size.width)}
          mapHeight={size.height}
          beside={placed.find(({ countries: codes }) => codes.includes(country as Country))}
          focusFirst={openedWithKeyboard.current}
          onClose={close}
          onHover={setHovered}
        />
      ) : null}
      {hovered && !dragging && box.current ? (
        <Tooltip hovered={hovered} year={year} map={box.current.getBoundingClientRect()} />
      ) : null}
    </div>
  );
}

const Land = memo(function Land({ active, pointedAt }: { active: string; pointedAt: string }) {
  return (
    <>
      <path d={restOfWorld} />
      {Object.entries(shapes).map(([code, { path }]) => (
        <path
          key={code}
          className={cx("has-guests", (code === active || code === pointedAt) && "is-active")}
          d={path}
          data-country={code}
        />
      ))}
    </>
  );
});

interface ClusterFacesProps {
  cluster: Cluster;
  width: number;
  face: number;
}

const ClusterFaces = memo(function ClusterFaces({ cluster, width, face }: ClusterFacesProps) {
  const step = face + RING;
  const items = [...cluster.faces, ...(cluster.hidden ? [null] : [])];
  let first = 0;
  const spots = faceRows(items.length).flatMap((count, row) => {
    const start = first;
    first += count;
    return items.slice(start, first).map((guest, column) => ({
      guest,
      left: width / 2 + (column - count / 2) * step + RING / 2,
      top: RING + row * (step - 2),
    }));
  });

  return (
    <>
      {spots.map(({ guest, left, top }) => (
        <span
          key={guest?.id ?? "more"}
          className="fa-map__ring"
          style={{ left: left - RING, top: top - RING, width: face + 2 * RING, height: face + 2 * RING }}
        />
      ))}
      {spots.map(({ guest, left, top }) => (
        <span key={guest?.id ?? "more"} className="fa-map__spot" style={{ left, top }} data-guest={guest?.id}>
          {guest ? (
            <Face guest={guest} size={face} />
          ) : (
            <span className="fa-face fa-map__more" style={{ width: face, height: face }}>
              +{inPersian(cluster.hidden)}
            </span>
          )}
        </span>
      ))}
    </>
  );
});

interface PopupProps {
  residents: readonly Guest[];
  year: string;
  width: number;
  mapHeight: number;
  beside?: { x: number; y: number; width: number };
  focusFirst: boolean;
  onClose: () => void;
  onHover: (hovered: Hovered | null) => void;
}

/** Everyone in the chosen country. On phones it sits along the bottom of the map. */
function Popup({ residents, year, width, mapHeight, beside, focusFirst, onClose, onHover }: PopupProps) {
  const panel = useRef<HTMLDivElement>(null);
  const title = clusterLabel(residents);

  useLayoutEffect(() => {
    const element = panel.current;
    if (!element || !beside) return;
    const height = element.offsetHeight;
    const top = clamp(beside.y - height / 2, 14, Math.max(14, mapHeight - height - 14));
    element.style.setProperty("--x", `${beside.x - beside.width / 2 - element.offsetWidth - 16}px`);
    element.style.setProperty("--y", `${top}px`);
    element.style.setProperty("--tip", `${clamp(beside.y - top, 24, height - 24)}px`);
  });

  useEffect(() => {
    if (!focusFirst) return;
    const target = panel.current?.querySelector<HTMLElement>("ul a") ?? panel.current?.querySelector("button");
    target?.focus({ preventScroll: true });
  }, [focusFirst]);

  return (
    <div
      ref={panel}
      className="fa-map__popup ti-theme ti-theme--fa"
      role="dialog"
      aria-label={title}
      data-map-control
      style={{ width, maxHeight: mapHeight - 28 }}
      onScrollCapture={() => onHover(null)}
      onBlur={() => onHover(null)}
      onFocus={(event) => {
        const link = event.target.closest<HTMLElement>("a[data-guest]");
        const guest = residents.find(({ id }) => id === link?.dataset.guest);
        if (guest && link.matches(":focus-visible")) {
          onHover({ guest, face: link.querySelector(".fa-face").getBoundingClientRect() });
        }
      }}
    >
      <div className="fa-map__popup-head">
        <h2>{title}</h2>
        <button type="button" aria-label="بستن" onClick={onClose}>
          <X aria-hidden="true" />
        </button>
      </div>
      <ul>
        {residents.map((guest) => {
          const live = livesIn(guest, year).find(({ youtubeId }) => youtubeId);
          const role = guestRole(guest);
          const details = (
            <>
              <Face guest={guest} size={68} />
              <b dir="auto">{guestName(guest)}</b>
              {role ? <small dir="auto">{role}</small> : null}
            </>
          );
          return (
            <li key={guest.id}>
              {live ? (
                <a data-guest={guest.id} href={videoUrl(live.youtubeId)} {...externalLinkProps(videoUrl(live.youtubeId))}>
                  {details}
                </a>
              ) : (
                <div data-guest={guest.id}>{details}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Tooltip({ hovered, year, map }: { hovered: Hovered; year: string; map: DOMRect }) {
  const card = useRef<HTMLDivElement>(null);
  const { guest, face } = hovered;
  const role = guestRole(guest);
  const liveYears = [...new Set(livesIn(guest, year).map((live) => inPersian(live.year)))].join(" و ");

  useLayoutEffect(() => {
    const { offsetWidth: width, offsetHeight: height } = card.current;
    const x = clamp(face.left + face.width / 2 - map.left - width / 2, 8, map.width - width - 8);
    const above = face.top - map.top - height - 10;
    const y = above > 6 ? above : face.bottom - map.top + 10;
    card.current.style.transform = `translate(${x}px, ${y}px)`;
  });

  return (
    <div ref={card} className="fa-map__tooltip ti-theme ti-theme--fa" aria-hidden="true">
      <Face guest={guest} size={60} />
      <div>
        <b dir="auto">{guestName(guest)}</b>
        {role ? <span dir="auto">{role}</span> : null}
        {guest.company ? <span dir="auto">{guest.company}</span> : null}
        <span>
          {[countryName(guest), guest.role && guest.field && fields[guest.field], liveYears]
            .filter(Boolean)
            .join("، ")}
        </span>
      </div>
    </div>
  );
}
