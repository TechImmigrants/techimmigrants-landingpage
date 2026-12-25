// Writes an email out in full. The binding's simple form can't show one address in
// the To line and deliver to another, which the notices need (see index.ts).

export interface Mail {
  from: { email: string; name: string };
  to: string;
  replyTo: string;
  subject: string;
  text: string;
  html: string;
}

function base64(text: string) {
  let binary = "";
  for (const byte of new TextEncoder().encode(text)) binary += String.fromCharCode(byte);
  return btoa(binary);
}

/** Header text in any language. One encoded word may take 75 characters, so it is split. */
function encodeWords(text: string) {
  const words = [""];
  for (const char of text.replace(/\s+/g, " ")) {
    const longer = words[words.length - 1] + char;
    if (new TextEncoder().encode(longer).length > 45) words.push(char);
    else words[words.length - 1] = longer;
  }
  return words.map((word) => `=?UTF-8?B?${base64(word)}?=`).join("\r\n ");
}

/** An address from a form must not be able to start a header of its own. */
const oneLine = (address: string) => address.replace(/[\r\n]/g, "");

const part = (type: string, content: string) =>
  [
    `Content-Type: ${type}; charset=utf-8`,
    "Content-Transfer-Encoding: base64",
    "",
    base64(content).replace(/.{76}/g, "$&\r\n"),
  ].join("\r\n");

export function rawEmail({ from, to, replyTo, subject, text, html }: Mail) {
  const id = crypto.randomUUID();
  return [
    `From: ${encodeWords(from.name)} <${from.email}>`,
    `To: ${to}`,
    `Reply-To: ${oneLine(replyTo)}`,
    `Subject: ${encodeWords(subject)}`,
    `Date: ${new Date().toUTCString().replace("GMT", "+0000")}`,
    `Message-ID: <${id}@${from.email.split("@")[1]}>`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary="${id}"`,
    "",
    `--${id}`,
    part("text/plain", text),
    `--${id}`,
    part("text/html", html),
    `--${id}--`,
    "",
  ].join("\r\n");
}
