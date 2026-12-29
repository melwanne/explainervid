export function isPublishedVideo(name, size) {
  return size > 0 && name.endsWith('.mp4') && !/\.(silent|pending)\.mp4$/.test(name);
}

export function orderVideos(projects, includeWorkspace = false) {
  return projects.filter(p => {
    if (!p) return false;
    if (includeWorkspace) return true;
    if (p.example) return false;
    if (p.studioProject || p.activeJobId) return true;
    // A fresh checkout includes this reference, but CLI exports have no metadata either.
    return p.id !== 'letter246-manga' && p.mp4s.length > 0;
  }).sort((a, b) => (b.mp4s[0]?.mtime ?? 0) - (a.mp4s[0]?.mtime ?? 0)
    || b.updatedAt - a.updatedAt || a.id.localeCompare(b.id));
}