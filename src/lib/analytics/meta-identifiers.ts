const MAX_AGE_MS = 90 * 24 * 60 * 60 * 1000;
const CLICK_ID = /^[A-Za-z0-9_-]{1,500}$/;
let pendingClick: { id: string; observedAt: number } | undefined;
const boundedCookies = new Set<string>();
let browserIdAttempted = false;

export function readMetaIdentifier(cookieHeader: string, name: "_fbp" | "_fbc", now = Date.now()) {
  const entries = cookieHeader.split(";").map(part => part.trim()).filter(part => part.startsWith(name + "="));
  if (entries.length !== 1) return undefined;
  const value = entries[0].slice(name.length + 1);
  const match = /^fb\.[0-9]{1,2}\.([0-9]{13})\.([A-Za-z0-9_-]{1,500})$/.exec(value);
  if (!match || (name === "_fbp" && !/^[0-9]{1,40}$/.test(match[2]))) return undefined;
  const createdAt = Number(match[1]);
  return createdAt <= now && now - createdAt < MAX_AGE_MS ? value : undefined;
}

// Keep the landing click only in this document until the matching notice is confirmed.
export function captureMetaLanding() {
  try {
    if (window.location.origin !== "https://lilaiireland.com") return;
    const url = new URL(window.location.href);
    const clicks = url.searchParams.getAll("fbclid");
    if (clicks.length === 1 && CLICK_ID.test(clicks[0])) pendingClick = { id: clicks[0], observedAt: Date.now() };
    const keys = [...url.searchParams.keys()].filter(key => /^fbclid$/i.test(key));
    if (!keys.length) return;
    for (const key of keys) url.searchParams.delete(key);
    // Google and attribution must never receive the raw click ID in the page URL.
    window.history.replaceState(window.history.state, "", url.href);
  } catch { pendingClick = undefined; }
}

export function forgetMetaLanding() { pendingClick = undefined; }

function clearMetaCookie(documentRef: { cookie: string }, name: "_fbp" | "_fbc") {
  if (!documentRef.cookie.split(";").some(part => part.trim().startsWith(name + "="))) return;
  for (const domain of ["", "; Domain=lilaiireland.com", "; Domain=.lilaiireland.com"]) {
    documentRef.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax; Secure${domain}`;
  }
  if (documentRef.cookie.split(";").some(part => part.trim().startsWith(name + "="))) throw new Error("meta_identifier_not_cleared");
}

export function clearMetaIdentifiers(documentRef: { cookie: string }) {
  for (const name of ["_fbp", "_fbc"] as const) clearMetaCookie(documentRef, name);
  boundedCookies.clear();
  browserIdAttempted = false;
}

// Called only after advertising consent and the matching notice have been checked.
export function syncMetaIdentifiers() {
  if (window.location.origin !== "https://lilaiireland.com") return;
  const now = Date.now();
  const write = (name: "_fbp" | "_fbc", value: string, createdAt: number) => {
    document.cookie = `${name}=${value}; Path=/; Expires=${new Date(createdAt + MAX_AGE_MS).toUTCString()}; SameSite=Lax; Secure`;
  };
  // Bound adopted SDK cookies to their original creation time as well.
  for (const name of ["_fbp", "_fbc"] as const) {
    const value = readMetaIdentifier(document.cookie, name, now);
    if (!value) clearMetaCookie(document, name);
    if (value && !boundedCookies.has(name + value)) {
      clearMetaCookie(document, name);
      write(name, value, Number(value.split(".")[2]));
      boundedCookies.add(name + value);
    }
  }
  if (!browserIdAttempted && !readMetaIdentifier(document.cookie, "_fbp", now)) {
    browserIdAttempted = true;
    const random = crypto.getRandomValues(new Uint32Array(2));
    write("_fbp", `fb.1.${now}.${random[0]}${random[1]}`, now);
  }
  const click = pendingClick;
  pendingClick = undefined;
  const current = readMetaIdentifier(document.cookie, "_fbc", now);
  if (click && now - click.observedAt < MAX_AGE_MS && current?.split(".")[3] !== click.id) {
    write("_fbc", `fb.1.${click.observedAt}.${click.id}`, click.observedAt);
  }
}
