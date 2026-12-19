// Optional, limited to a single guide and its Premium destination. No user ID.
export const PREVIEW_TEST = process.env.NEXT_PUBLIC_PMS_PREVIEW_TEST === "1";
const KEY = "mm_guide_preview_v1";
const GUIDE = "/learn/support-partner-during-pms";

// Called only by the analytics controller after opt-in and measurement ID checks.
// The guide page_view is the denominator. Revisit and store events retain the arm.
export function guideVariant(win, path, event) {
  if (path !== GUIDE && path !== "/pro") return;
  if (!["page_view", "store_click", "premium_click"].includes(event)) return;
  try {
    let arm = win.sessionStorage.getItem(KEY);
    if (arm !== "A" && arm !== "B") {
      if (path !== GUIDE || event !== "page_view") return;
      arm = win.crypto.getRandomValues(new Uint8Array(1))[0] < 128 ? "A" : "B";
      win.sessionStorage.setItem(KEY, arm);
    }
    if (path === GUIDE) win.document.documentElement.dataset.mmPreview = arm;
    return arm;
  } catch {
    // A blocked session store leaves the full example visible and unassigned.
    return undefined;
  }
}

export function clearGuideVariant(win) {
  delete win.document.documentElement.dataset.mmPreview;
  try { win.sessionStorage.removeItem(KEY); } catch { /* Storage can be blocked. */ }
}
