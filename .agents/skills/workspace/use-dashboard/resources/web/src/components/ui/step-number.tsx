export function StepNumber({ number }: { number: number }) {
  return (
    <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-info font-semibold text-[11px] text-info">
      {number}
    </span>
  );
}
