// One placement per build, for sequential comparisons. No visitor assignment.
// Leave unset for Best, set "solo" for the setup guide or "off" for neither.
export function guideStorePlacement(mode = "best") {
  if (mode === "best") return "best-after-table";
  if (mode === "solo") return "solo-after-setup";
  return null;
}

export const GUIDE_STORE_PLACEMENT = guideStorePlacement(process.env.NEXT_PUBLIC_GUIDE_STORE_TEST);
