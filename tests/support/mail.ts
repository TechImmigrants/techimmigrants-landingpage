/** Reads the raw emails that workers/site-helper writes. */

const decode = (base64: string) => Buffer.from(base64, "base64").toString("utf8");

export function readMail(raw: string) {
  const [head] = raw.split("\r\n\r\n", 1);
  const lines = head.replace(/\r\n /g, " ").split("\r\n");
  const headers = Object.fromEntries(lines.map((line) => line.split(/: (.*)/s, 2))) as Record<string, string>;
  const words = [...headers.Subject.matchAll(/=\?UTF-8\?B\?([^?]+)\?=/g)];
  const [text, html] = [...raw.matchAll(/base64\r\n\r\n([\s\S]*?)\r\n--/g)].map(([, body]) => decode(body));
  return { headers, words, subject: words.map(([, word]) => decode(word)).join(""), text, html };
}
