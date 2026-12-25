import { photoUrl } from "./format";
import { guestName, type Guest } from "./guests";

interface FaceProps {
  guest: Guest;
  size: number;
  /** Wait until the photo is near the screen. */
  lazy?: boolean;
}

/** A round photo, or the first letter of the name when there is none. */
export function Face({ guest, size, lazy = false }: FaceProps) {
  const box = { width: size, height: size, fontSize: size * 0.42 };

  return guest.photo ? (
    <img
      className="fa-face"
      style={box}
      src={photoUrl(guest.id)}
      alt=""
      width={size}
      height={size}
      loading={lazy ? "lazy" : "eager"}
      draggable={false}
    />
  ) : (
    <span className="fa-face" style={box} aria-hidden="true">
      {[...guestName(guest)][0]}
    </span>
  );
}
