import world from "./world.json" with { type: "json" };
import { inPersian } from "./format.ts";
import { countries, countGuests, countryName, type Country, type Guest } from "./guests.ts";

/** Map units are hundredths of a degree on a Mercator map, counted from its top left corner. */
type Point = readonly [x: number, y: number];

export interface View {
  x: number;
  y: number;
  /** Pixels per degree. */
  zoom: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Cluster {
  key: string;
  name: string;
  countries: readonly Country[];
  center: Point;
  guestCount: number;
  faces: readonly Guest[];
  /** People who don't fit, shown as a number. */
  hidden: number;
  /** Where a cluster of several countries opens. */
  opens?: Area;
}

export interface PlacedCluster extends Cluster {
  width: number;
  height: number;
  x: number;
  y: number;
  /** The country itself, when the cluster had to move away from it. */
  anchor: Point | null;
}

export const PHONE_WIDTH = 700;
export const MAX_ZOOM = 70;
export const RING = 6;
const LABEL_HEIGHT = 24;

export const shapes = world.countries as unknown as Record<Country, { center: Point; path: string }>;
export const restOfWorld = world.rest;

export const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

const mercator = (latitude: number) =>
  (Math.log(Math.tan(Math.PI / 4 + (latitude * Math.PI) / 360)) * 180) / Math.PI;
const mapY = (latitude: number) => (mercator(84) - mercator(latitude)) * 100;

const areas = {
  world: { left: 4700, right: 33600, top: mapY(71), bottom: mapY(-44) },
  europe: { left: 16700, right: 21000, top: mapY(66.5), bottom: mapY(34.4) },
  southeastAsia: { left: 26500, right: 31000, top: mapY(26), bottom: mapY(-2) },
} as const;
export type Area = keyof typeof areas;

export function viewOf(area: Area, { width, height }: Size): View {
  const { left, right, top, bottom } = areas[area];
  return {
    x: (left + right) / 2,
    y: (top + bottom) / 2,
    zoom: Math.min(width / (right - left), height / (bottom - top)) * 100,
  };
}

export const minZoom = (size: Size) => Math.min(viewOf("world", size).zoom, size.width / 360);

export function keepInside(view: View, size: Size): View {
  return {
    x: clamp(view.x, 1500, 35500),
    y: clamp(view.y, mapY(76), mapY(-50)),
    zoom: clamp(view.zoom, minZoom(size), MAX_ZOOM),
  };
}

/** Large countries need less zoom to show who lives there. */
const countryZoom: Partial<Record<Country, number>> = {
  US: 5.4,
  CA: 5.4,
  AU: 6,
  JP: 13,
  TH: 14,
  MY: 14,
  SE: 14,
  FI: 14,
  ES: 15,
  IT: 15,
  FR: 15,
  GB: 15,
  DE: 17,
  HK: 20,
};

/** The country, moved aside by `shift` pixels to make room for its pop-up. */
export function viewOfCountry(country: Country, size: Size, shift: Point): View {
  const { center } = shapes[country];
  const zoom = (countryZoom[country] ?? 21) * (size.width <= PHONE_WIDTH ? 0.7 : 1);
  return {
    x: center[0] - (shift[0] * 100) / zoom,
    y: center[1] - (shift[1] * 100) / zoom,
    zoom,
  };
}

const europe: readonly Country[] = [
  "NL", "DE", "SE", "GB", "FI", "AT", "ES", "DK", "PT", "IT", "FR", "BE", "IE", "EE",
];
const southeastAsia: readonly Country[] = ["TH", "MY", "HK"];

export const isOnMap = (country: Guest["country"]): country is Country =>
  country !== null && country in countries;

const facesFirst = (a: Guest, b: Guest) =>
  Number(b.host ?? false) - Number(a.host ?? false) || Number(b.photo) - Number(a.photo);

/** Everyone in one country. The host and people with a photo come first. */
export const livingIn = (people: readonly Guest[], country: string) =>
  people.filter((guest) => guest.country === country).sort(facesFirst);

/** One from each country in turn, so a shared cluster shows them all. */
function takeTurns(lists: readonly (readonly Guest[])[], count: number) {
  const taken: Guest[] = [];
  for (let turn = 0; taken.length < count && lists.some((list) => turn < list.length); turn++) {
    taken.push(...lists.flatMap((list) => list[turn] ?? []));
  }
  return taken.slice(0, count);
}

/** Changes only at the zoom levels where clusters split or show more faces. */
export function detailLevel(zoom: number, phone: boolean) {
  const steps = phone ? [5, 5.1, 5.6, 11, 14.9, 28.5] : [8.2, 9, 10, 16, 24, 46];
  return steps.filter((step) => zoom >= step).length;
}

export function clusterGuests(people: readonly Guest[], level: number, phone: boolean): Cluster[] {
  const byCountry = new Map<Country, Guest[]>();
  for (const { country } of people) {
    if (isOnMap(country) && !byCountry.has(country)) byCountry.set(country, livingIn(people, country));
  }

  const room = (phone ? [3, 2, 2, 2, 5, 11, 24] : [3, 3, 3, 5, 5, 11, 24])[level];
  const clusters: Cluster[] = [];

  const add = (
    key: string,
    name: string,
    members: readonly Country[],
    center: Point,
    spaces: number,
    opens?: Area,
  ) => {
    const lists = members.map((country) => byCountry.get(country) ?? []);
    const everyone = lists.flat();
    const shown = everyone.length <= spaces ? everyone.length : spaces - 1;
    clusters.push({
      key,
      name,
      countries: members,
      center,
      guestCount: countGuests(everyone),
      faces: takeTurns(lists, shown),
      hidden: everyone.length - shown,
      opens,
    });
    members.forEach((country) => byCountry.delete(country));
  };

  const share = (name: string, group: readonly Country[], center: Point, spaces: number, opens: Area) => {
    const present = group.filter((country) => byCountry.has(country));
    if (present.length > 1) add(opens, name, present, center, spaces, opens);
  };
  if (level < (phone ? 2 : 1)) share("اروپا", europe, [19000, mapY(51)], phone ? 5 : 9, "europe");
  if (level < (phone ? 3 : 2)) {
    share("جنوب شرق آسیا", southeastAsia, [28500, mapY(12)], 3, "southeastAsia");
  }
  for (const country of [...byCountry.keys()]) {
    add(country, countries[country], [country], shapes[country].center, room);
  }
  return clusters.sort((a, b) => b.guestCount - a.guestCount);
}

/** Rows of faces, with every second row one shorter. */
export function faceRows(count: number) {
  const widest = count <= 3 ? count : count <= 5 ? 3 : Math.ceil(Math.sqrt(count * 1.7));
  const rows: number[] = [];
  for (let left = count; left > 0; left -= rows[rows.length - 1]) {
    rows.push(Math.min(left, count > 5 && rows.length % 2 ? widest - 1 : widest));
  }
  return rows;
}

export const faceSize = (level: number, phone: boolean) => (phone ? 24 : level > 0 && level < 4 ? 30 : 36);

/** Puts each cluster on its country, then pushes overlapping ones apart, keeping north above south. */
export function placeClusters(
  clusters: readonly Cluster[],
  view: View,
  size: Size,
  face: number,
): PlacedCluster[] {
  const phone = size.width <= PHONE_WIDTH;
  const scale = view.zoom / 100;
  const step = face + RING;

  const items = clusters.map((cluster) => {
    const rows = faceRows(cluster.faces.length + (cluster.hidden ? 1 : 0));
    const facesHeight = rows.length * (step - 2) - 4 + 2 * RING;
    const height = facesHeight + LABEL_HEIGHT;
    const anchorX = size.width / 2 + (cluster.center[0] - view.x) * scale;
    const anchorY = size.height / 2 + (cluster.center[1] - view.y) * scale;
    const homeY = anchorY + (height - facesHeight) / 2;
    return {
      cluster,
      width: Math.max(rows[0] * step - RING + 2 * RING, cluster.name.length * 8 + 44),
      height,
      anchorX,
      anchorY,
      homeY,
      x: anchorX,
      y: homeY,
      visible: anchorX > 0 && anchorX < size.width && anchorY > 0 && anchorY < size.height,
    };
  });

  const settleAfter = 160;
  for (let round = 0; round < 420; round++) {
    const settling = round >= settleAfter;
    const strength = settling ? 0.7 : 0.35;
    let moved = false;
    if (!settling) {
      for (const item of items) {
        item.x += (item.anchorX - item.x) * 0.06;
        item.y += (item.homeY - item.y) * 0.06;
      }
    }
    items.forEach((a, index) => {
      for (const b of items.slice(index + 1)) {
        const dx = b.x - a.x || 0.1;
        const side = Math.sign(dx);
        const down = Math.sign(b.anchorY - a.anchorY) || 1;
        const overlapX = (a.width + b.width) / 2 + 3 - Math.abs(dx);
        const overlapY = (a.height + b.height) / 2 + 2 - (b.y - a.y) * down;
        if (overlapX <= 0 || overlapY <= 0) continue;
        moved = true;
        // The larger cluster stays closer to its country.
        const total = a.cluster.guestCount + b.cluster.guestCount || 1;
        const shareOfA = b.cluster.guestCount / total;
        if (overlapX < overlapY) {
          a.x -= overlapX * strength * side * shareOfA;
          b.x += overlapX * strength * side * (1 - shareOfA);
        } else {
          a.y -= overlapY * strength * down * shareOfA;
          b.y += overlapY * strength * down * (1 - shareOfA);
        }
      }
    });
    for (const item of items) {
      if (!item.visible) continue;
      item.x = clamp(item.x, item.width / 2 + 6, size.width - item.width / 2 - 6);
      item.y = clamp(item.y, item.height / 2 + 8, size.height - item.height / 2 - (phone ? 60 : 8));
    }
    if (!moved && settling) break;
  }

  return items
    .filter(
      ({ x, y, width, height }) =>
        x + width / 2 > 0 && x - width / 2 < size.width && y + height / 2 > 0 && y - height / 2 < size.height,
    )
    .map(({ cluster, width, height, anchorX, anchorY, x, y }) => ({
      ...cluster,
      width,
      height,
      x,
      y,
      anchor:
        Math.hypot(x - anchorX, y - anchorY) > Math.min(width, height) / 2 + 4
          ? [anchorX, anchorY]
          : null,
    }));
}

/** What the pop-up and its button are called. */
export function clusterLabel(people: readonly Guest[], place = people[0] && countryName(people[0])) {
  const count = countGuests(people);
  const host = count < people.length ? "میزبان" : "";
  const visitors = count ? `${inPersian(count)} مهمون` : "";
  return `${[visitors, host].filter(Boolean).join(" و ")}، ساکن ${place}`;
}
