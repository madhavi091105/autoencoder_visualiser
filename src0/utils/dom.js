// className aur html se ek panel banao aur parent mein laga do
export function createPanel(className, html, parent) {
  const el = document.createElement("div");
  el.className = className;
  el.innerHTML = html;
  if (parent) parent.appendChild(el);
  return el;
}
