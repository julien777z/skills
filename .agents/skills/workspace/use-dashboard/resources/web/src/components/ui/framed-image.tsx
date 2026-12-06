export function FramedImage({ src, alt }: { src: string; alt: string }) {
  return <img src={src} alt={alt} className="mx-auto h-auto max-w-full rounded-md border bg-white" />;
}
