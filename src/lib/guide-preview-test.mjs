// One guide experiment at a time. The older notification trial takes priority
// when enabled. Set NEXT_PUBLIC_PMS_SCENE_TEST=0 to keep only Broken promise.
export const PREVIEW_TEST = process.env.NEXT_PUBLIC_PMS_PREVIEW_TEST === "1";
export const SCENE_TEST = process.env.NEXT_PUBLIC_PMS_SCENE_TEST !== "0";
const GUIDE = "/learn/support-partner-during-pms";
const PREVIEW_KEY = "mm_guide_preview_v1";
const SCENE_KEY = "mm_pms_example_v1";

// Called only by the analytics controller after opt-in and measurement ID checks.
// No visitor ID, chosen situation, note, date or URL is stored with the arm.
export function guideVariant(win, path, event, previewTest) {
  if (path !== GUIDE && path !== "/pro") return;
  if (!["page_view", "store_click", "premium_click", "section_view"].includes(event)) return;
  const key = previewTest ? PREVIEW_KEY : SCENE_KEY;
  const attr = previewTest ? "mmPreview" : "mmPmsExample";
  try {
    let arm = win.sessionStorage.getItem(key);
    if (arm !== "A" && arm !== "B") {
      if (path !== GUIDE || event !== "page_view") return;
      // Consent can arrive after the reader has already opened the third card.
      // Leave that visit unassigned instead of changing the advice under them.
      if (!previewTest && win.document.querySelector('#pms-examples input[value="phone"]:checked')) return;
      arm = win.crypto.getRandomValues(new Uint8Array(1))[0] < 128 ? "A" : "B";
      win.sessionStorage.setItem(key, arm);
    }
    if (path === GUIDE) win.document.documentElement.dataset[attr] = arm;
    return arm;
  } catch {
    // Without session storage keep the server version and send no assignment.
    return undefined;
  }
}

export function clearGuideVariant(win) {
  delete win.document.documentElement.dataset.mmPreview;
  delete win.document.documentElement.dataset.mmPmsExample;
  try {
    win.sessionStorage.removeItem(PREVIEW_KEY);
    win.sessionStorage.removeItem(SCENE_KEY);
  } catch { /* Storage can be blocked. */ }
}
