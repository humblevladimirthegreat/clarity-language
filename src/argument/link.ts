/**
 * An exchange as the part of a link after `#` (docs/meta/argument-map.md#link): its text, compressed. A browser never sends that
 * part to the site. Browser-safe: no Node APIs.
 */
import { readExchange, writeExchange, type Exchange } from "./exchange.js";

/** What the part after `#` starts with when it holds an exchange, so that no heading's id is taken for one. */
const KEY = "exchange=";

/** The longest whole address that is given as a link: a chat message holds this many letters (Discord's limit). */
export const LINK_LIMIT = 2000;

/** The most letters a link may unpack to: a short damaged or hostile one must not fill the reader's memory. */
const MOST_TEXT = 1_000_000;

/** The part after `#` that holds the exchange. */
export async function writeLink(exchange: Exchange): Promise<string> {
  const packed = new Blob([writeExchange(exchange)]).stream().pipeThrough(new CompressionStream("deflate-raw"));
  const bytes = new Uint8Array(await new Response(packed).arrayBuffer());
  const text = btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""));
  return KEY + text.replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

/** The exchange that the part after `#` holds, or undefined when it holds none. Throws on a damaged one. */
export async function readLink(hash: string): Promise<Exchange | undefined> {
  const held = hash.replace(/^#/, "");
  if (!held.startsWith(KEY)) return undefined;
  return readExchange(await unpack(held.slice(KEY.length)));
}

async function unpack(held: string): Promise<string> {
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let size = 0;
  try {
    const bytes = Uint8Array.from(atob(held.replaceAll("-", "+").replaceAll("_", "/")), (letter) => letter.charCodeAt(0));
    const reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader();
    for (let read = await reader.read(); !read.done; read = await reader.read()) {
      size += read.value.length;
      if (size > MOST_TEXT) {
        await reader.cancel();
        break;
      }
      chunks.push(read.value);
    }
  } catch (cause) {
    throw new Error("the link is cut short or changed, so its exchange can't be read", { cause });
  }
  if (size > MOST_TEXT) throw new Error("the link holds more text than an exchange has");
  return new Blob(chunks).text();
}
