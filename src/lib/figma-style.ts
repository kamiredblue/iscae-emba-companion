import type { CSSProperties } from "react";

// Translate the utility strings returned by Figma into the project's native CSS.
// This adapter deliberately has no Tailwind runtime or stylesheet dependency.
const cache = new Map<string, CSSProperties>();
const values: Record<string, CSSProperties> = {
  absolute: { position: "absolute" }, relative: { position: "relative" },
  flex: { display: "flex" }, block: { display: "block" }, hidden: { display: "none" },
  "flex-col": { flexDirection: "column" }, "flex-row": { flexDirection: "row" },
  "flex-wrap": { flexWrap: "wrap" }, "flex-1": { flex: "1 1 0%" },
  "items-start": { alignItems: "flex-start" }, "items-center": { alignItems: "center" },
  "items-end": { alignItems: "flex-end" }, "items-stretch": { alignItems: "stretch" },
  "justify-center": { justifyContent: "center" }, "justify-between": { justifyContent: "space-between" },
  "justify-start": { justifyContent: "flex-start" }, "content-stretch": { alignContent: "stretch" },
  "justify-end": { justifyContent: "flex-end" }, "self-end": { alignSelf: "flex-end" }, "self-start": { alignSelf: "flex-start" },
  "shrink-0": { flexShrink: 0 }, "grow": { flexGrow: 1 },
  "overflow-clip": { overflow: "clip" }, "overflow-hidden": { overflow: "hidden" },
  "overflow-auto": { overflow: "auto" }, "bg-white": { backgroundColor: "#fff" },
  "overflow-x-clip": { overflowX: "clip" }, "overflow-x-hidden": { overflowX: "hidden" },
  "overflow-y-auto": { overflowY: "auto" }, "min-h-0": { minHeight: 0 },
  "bg-transparent": { backgroundColor: "transparent" }, "text-white": { color: "#fff" },
  "text-left": { textAlign: "left" }, "text-center": { textAlign: "center" },
  "text-right": { textAlign: "right" }, "not-italic": { fontStyle: "normal" },
  italic: { fontStyle: "italic" }, "font-normal": { fontWeight: 400 },
  "font-medium": { fontWeight: 500 }, "font-semibold": { fontWeight: 600 },
  "font-bold": { fontWeight: 700 }, "font-light": { fontWeight: 300 },
  "whitespace-nowrap": { whiteSpace: "nowrap" }, "whitespace-pre-wrap": { whiteSpace: "pre-wrap" },
  "whitespace-pre": { whiteSpace: "pre" }, "whitespace-normal": { whiteSpace: "normal" },
  "border": { borderWidth: "1px", borderStyle: "solid" },
  "border-solid": { borderStyle: "solid" }, "border-none": { borderStyle: "none" },
  "cursor-pointer": { cursor: "pointer" }, "pointer-events-none": { pointerEvents: "none" },
  "object-contain": { objectFit: "contain" }, "object-cover": { objectFit: "cover" },
  "size-full": { width: "100%", height: "100%" }, "w-full": { width: "100%" },
  "h-full": { height: "100%" }, "min-w-full": { minWidth: "100%" },
  "min-w-px": { minWidth: "1px" }, "min-w-0": { minWidth: 0 },
  "max-w-none": { maxWidth: "none" }, "max-w-full": { maxWidth: "100%" },
  "inset-0": { inset: 0 }, "left-0": { left: 0 }, "top-0": { top: 0 },
  "right-0": { right: 0 }, "bottom-0": { bottom: 0 }, "mb-0": { marginBottom: 0 },
  "leading-none": { lineHeight: 1 }, "underline": { textDecoration: "underline" },
  "break-words": { overflowWrap: "break-word" }, "uppercase": { textTransform: "uppercase" },
};

const properties: Record<string, string> = {
  w: "width", h: "height", "min-w": "minWidth", "min-h": "minHeight",
  "max-w": "maxWidth", "max-h": "maxHeight", gap: "gap", "gap-x": "columnGap",
  "gap-y": "rowGap", p: "padding", pt: "paddingTop", pb: "paddingBottom",
  pl: "paddingLeft", pr: "paddingRight", m: "margin", mt: "marginTop",
  mb: "marginBottom", ml: "marginLeft", mr: "marginRight", top: "top", left: "left",
  right: "right", bottom: "bottom", rounded: "borderRadius", leading: "lineHeight",
  "rounded-tl": "borderTopLeftRadius", "rounded-tr": "borderTopRightRadius",
  "rounded-bl": "borderBottomLeftRadius", "rounded-br": "borderBottomRightRadius",
  tracking: "letterSpacing", opacity: "opacity", flex: "flex", z: "zIndex",
};

export function figmaStyle(classes: string): CSSProperties {
  const found = cache.get(classes);
  if (found) return found;
  const result: Record<string, string | number> = {};
  for (const token of classes.split(/\s+/).filter(Boolean)) {
    if (values[token]) { Object.assign(result, values[token]); continue; }
    if (token.startsWith("font-['")) { result.fontFamily = '"Inter Variable", Inter, Arial, sans-serif'; continue; }
    if (token === "[word-break:break-word]") { result.wordBreak = "break-word"; continue; }
    const match = token.match(/^(.+?)-\[(.+)\]$/);
    if (match) {
      const [, key, raw] = match;
      const value = raw.replaceAll("_", " ");
      if (key === "bg") result.backgroundColor = value;
      else if (key === "text") result[value.startsWith("#") || value.startsWith("rgba") ? "color" : "fontSize"] = value;
      else if (key === "border") {
        if (value.startsWith("#")) result.borderColor = value;
        else { result.borderWidth = value; result.borderStyle = "solid"; }
      } else if (key === "px") { result.paddingLeft = value; result.paddingRight = value; }
      else if (key === "py") { result.paddingTop = value; result.paddingBottom = value; }
      else if (properties[key]) result[properties[key]] = value;
      else throw new Error(`Unsupported Figma style: ${token}`);
      continue;
    }
    throw new Error(`Unsupported Figma style: ${token}`);
  }
  cache.set(classes, result as CSSProperties);
  return result as CSSProperties;
}
