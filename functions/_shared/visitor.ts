/** The network a request comes from. Home and mobile IPv6 networks are a /64. */
export const visitor = (request: Request) => {
  const ip = request.headers.get("CF-Connecting-IP") ?? "";
  return ip.includes(":") ? ip.split(":").slice(0, 4).join(":") : ip;
};
