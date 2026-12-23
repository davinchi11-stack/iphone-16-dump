import { img } from "./assets";

export type ColourId = "ultramarine" | "teal" | "pink" | "white" | "black";

export interface Colour {
  id: ColourId;
  name: string;
  /** product image: back + front, transparent background */
  image: string;
  swatch: string;
  cameraCloseup: string;
  /** soft stage tint used behind the product */
  tint: string;
}

const colour = (id: ColourId, name: string, tint: string): Colour => ({
  id,
  name,
  tint,
  image: img(`colours/${id}-select.webp`),
  swatch: img(`colours/${id}-swatch.webp`),
  cameraCloseup: img(`features/${id}-camera-closeup.webp`),
});

// Official iPhone 16 finishes (apple.com/iphone-16/specs)
export const COLOURS: Colour[] = [
  colour("ultramarine", "Ultramarine", "#e8ebfc"),
  colour("teal", "Teal", "#e1efee"),
  colour("pink", "Pink", "#f8e6f0"),
  colour("white", "White", "#f2f2f4"),
  colour("black", "Black", "#e4e4e7"),
];

/** Capacities announced with iPhone 16 (Apple Newsroom, 9 Sep 2024). */
export const STORAGE = ["128GB", "256GB", "512GB"] as const;
export type Storage = (typeof STORAGE)[number];

export const PRODUCT = {
  name: "iPhone 16",
  // Configurable: set VITE_BUY_URL to point at a carrier / retailer of your choice.
  buyUrl:
    (import.meta.env.VITE_BUY_URL as string | undefined) ??
    "https://www.apple.com/shop/buy-iphone/iphone-16",
  // U.S. launch price – Apple Newsroom, 9 Sep 2024. Current pricing varies by retailer & region.
  startingPrice: "$799",
  priceNote:
    "U.S. starting price at launch (128GB), per Apple Newsroom. Current pricing and availability vary by retailer and region.",
} as const;

// Verified against apple.com/iphone-16/specs
export const SPECS = {
  display: [
    { value: "6.1″", label: "Super Retina XDR display" },
    { value: "2000", unit: "nits", label: "Peak brightness, outdoors" },
    { value: "460", unit: "ppi", label: "2556 × 1179 pixel resolution" },
    { value: "2,000,000:1", label: "Typical contrast ratio" },
  ],
  chip: [
    { value: "A18", label: "chip" },
    { value: "6‑core", label: "CPU — 2 performance, 4 efficiency" },
    { value: "5‑core", label: "GPU" },
    { value: "16‑core", label: "Neural Engine" },
  ],
  battery: "Up to 22 hours video playback",
} as const;
