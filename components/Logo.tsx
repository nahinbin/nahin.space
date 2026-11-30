import Image from "next/image";

// Test logo: /public/logo.png is generated from /public/logo.jpg (cropped to
// the letters, black made transparent, tinted to the text colour #EAE6DF).
// To try another logo, replace logo.png (transparent PNG/SVG works best).
// Decorative here: the surrounding link carries the accessible name.

const WIDTH = 338;
const HEIGHT = 160;

export default function Logo({
  className = "",
  preload = false,
}: {
  className?: string;
  preload?: boolean;
}) {
  return (
    <Image
      src="/logo.png"
      alt=""
      width={WIDTH}
      height={HEIGHT}
      preload={preload}
      className={`w-auto select-none ${className}`}
      draggable={false}
    />
  );
}
