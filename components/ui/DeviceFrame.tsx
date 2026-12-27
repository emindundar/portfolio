/** Phone and browser shapes around screenshots. */
export function DeviceFrame({ frame, children }: { frame: "phone" | "browser" | "none"; children: React.ReactNode }) {
  if (frame === "none") {
    return (
      <div data-frame="none" className="flex justify-center">
        {children}
      </div>
    );
  }
  if (frame === "phone") {
    return (
      <div data-frame="phone" className="mx-auto w-full max-w-xs rounded-[2.25rem] bg-[#1d0711] p-2">
        <div className="flex aspect-[9/19.5] items-center justify-center overflow-hidden rounded-[1.75rem] bg-bg">
          {children}
        </div>
      </div>
    );
  }
  return (
    <div data-frame="browser" className="overflow-hidden rounded-2xl bg-[#1d0711]">
      <div className="flex gap-1.5 p-3" aria-hidden="true">
        <span className="size-2.5 rounded-full bg-[#ff6b57]" />
        <span className="size-2.5 rounded-full bg-[#ffc64a]" />
        <span className="size-2.5 rounded-full bg-[#4fb58a]" />
      </div>
      <div className="flex justify-center overflow-hidden">{children}</div>
    </div>
  );
}
