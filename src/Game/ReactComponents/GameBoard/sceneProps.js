// SceneElements redraws only when one of these changed (board layers, 2026-12-10); 'lockedSites' by its names
export const getIsSameSceneProps = (a, b) => {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  return [...keys].every(key => key == "lockedSites"
    ? (a.lockedSites || []).join("|") == (b.lockedSites || []).join("|")
    : a[key] === b[key]);
};
