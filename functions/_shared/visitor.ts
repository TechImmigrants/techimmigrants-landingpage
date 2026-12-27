/** The first four groups of an IPv6 address, written the same way however it was shortened. */
function network(ip: string) {
  const [start, end] = ip.split("::").map((part) => (part ? part.split(":") : []));
  const zeros = end ? Array(Math.max(0, 8 - start.length - end.length)).fill("0") : [];
  return [...start, ...zeros, ...(end ?? [])]
    .slice(0, 4)
    .map((group) => group.toLowerCase().replace(/^0+(?=.)/, ""))
    .join(":");
}

/** The network a request comes from. Home and mobile IPv6 networks are a /64. */
export const visitor = (request: Request) => {
  const ip = request.headers.get("CF-Connecting-IP") ?? "";
  return ip.includes(":") ? network(ip) : ip;
};
