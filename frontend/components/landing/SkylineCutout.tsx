import Image, { type StaticImageData } from "next/image";
import academicBlock from "@/public/campus/nie-academic-block.jpg";
import duskBuilding from "@/public/campus/nie-building-dusk.jpg";

type Point = readonly [number, number];
type Photo = { src: StaticImageData; outline: readonly Point[] };

/**
 * Building outlines, in pixels of the original photographs. The files are untouched:
 * the sky and foreground are only masked away in CSS, so colours and proportions
 * are exactly as photographed. Re-trace the outline if a photo is replaced.
 */
export const ACADEMIC_BLOCK: Photo = {
  src: academicBlock, // 750 × 500
  outline: [
    [88, 428], [91, 394], [105, 352], [98, 330], [90, 322], [97, 309], [108, 302], [108, 272],
    [142, 258], [152, 259], [190, 245], [245, 218], [272, 205], [272, 181], [378, 121],
    [501, 163], [501, 160], [573, 134], [611, 150], [616, 217], [661, 232], [674, 229],
    [690, 230], [694, 280], [720, 288], [731, 380], [736, 428],
  ],
};

export const DUSK_BUILDING: Photo = {
  src: duskBuilding, // 1600 × 1066
  outline: [
    [52, 895], [55, 640], [62, 577], [158, 535], [205, 533], [203, 515], [300, 438], [400, 369],
    [500, 302], [600, 238], [665, 201], [700, 188], [740, 182], [800, 180], [860, 186],
    [903, 198], [950, 212], [1000, 240], [1050, 276], [1100, 314], [1150, 346], [1200, 369],
    [1255, 380], [1325, 381], [1356, 408], [1285, 409], [1274, 425], [1272, 505], [1220, 508],
    [1220, 690], [1286, 696], [1292, 835], [1300, 895],
  ],
};

/** The photograph, cropped to its building and clipped to the outline. */
export function SkylineCutout({
  src,
  outline,
  alt,
  sizes,
  preload,
}: Photo & { alt: string; sizes: string; preload?: boolean }) {
  const xs = outline.map(([x]) => x);
  const ys = outline.map(([, y]) => y);
  const left = Math.min(...xs);
  const top = Math.min(...ys);
  const width = Math.max(...xs) - left;
  const height = Math.max(...ys) - top;
  const percent = (value: number, of: number) => `${((value / of) * 100).toFixed(3)}%`;

  return (
    <div className="relative" style={{ aspectRatio: `${width} / ${height}` }}>
      <Image
        src={src}
        alt={alt}
        sizes={sizes}
        quality={90}
        preload={preload}
        loading={preload ? undefined : "eager"}
        className="absolute h-auto max-w-none"
        style={{
          width: percent(src.width, width),
          left: percent(-left, width),
          top: percent(-top, height),
          clipPath: `polygon(${outline
            .map(([x, y]) => `${percent(x, src.width)} ${percent(y, src.height)}`)
            .join(",")})`,
        }}
      />
    </div>
  );
}
