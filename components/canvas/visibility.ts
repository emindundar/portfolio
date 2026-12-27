export type VisibilityController = { dispose(): void };

export function createVisibilityController(
  el: Element,
  onChange: (visible: boolean) => void,
): VisibilityController {
  let intersecting = false;
  const emit = () => onChange(intersecting && document.visibilityState === "visible");

  const io = new IntersectionObserver((entries) => {
    const lastEntry = entries[entries.length - 1];
    if (lastEntry) intersecting = lastEntry.isIntersecting;
    emit();
  });
  io.observe(el);

  const onVis = () => emit();
  document.addEventListener("visibilitychange", onVis);

  return {
    dispose() {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    },
  };
}
