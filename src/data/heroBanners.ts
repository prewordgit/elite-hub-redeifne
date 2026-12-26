import defaultHeroImage from "../assets/images/regenerated_image_1779280886569.jpg";

export interface HeroBanner {
  id: string;
  title: string;
  subtitle: string;
  desktopImage: string;
  mobileImage: string;
  buttonText: string;
  buttonLink: string;
  isActive: boolean;
  order: number;
}

export const HERO_BANNERS_STORAGE_KEY = "elitehub_hero_banners";

export const DEFAULT_HERO_BANNERS: HeroBanner[] = [
  {
    id: "hero-default",
    title: "MADE FOR THE EVERYDAY.",
    subtitle: "Dhaka streetwear. Easy fits for every day.",
    desktopImage: defaultHeroImage,
    mobileImage: defaultHeroImage,
    buttonText: "EXPLORE NOW",
    buttonLink: "/search?category=New",
    isActive: true,
    order: 0,
  },
];

export function getHeroBanners(): HeroBanner[] {
  if (typeof window === "undefined") return DEFAULT_HERO_BANNERS;
  try {
    const stored = window.localStorage.getItem(HERO_BANNERS_STORAGE_KEY);
    if (!stored) return DEFAULT_HERO_BANNERS;
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) return DEFAULT_HERO_BANNERS;
    return parsed
      .filter((item): item is HeroBanner =>
        item &&
        typeof item.id === "string" &&
        typeof item.title === "string" &&
        typeof item.subtitle === "string" &&
        typeof item.desktopImage === "string" &&
        typeof item.mobileImage === "string" &&
        typeof item.buttonText === "string" &&
        typeof item.buttonLink === "string" &&
        typeof item.isActive === "boolean" &&
        typeof item.order === "number"
      )
      .sort((a, b) => a.order - b.order);
  } catch {
    return DEFAULT_HERO_BANNERS;
  }
}

export function saveHeroBanners(banners: HeroBanner[]): void {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(HERO_BANNERS_STORAGE_KEY, JSON.stringify(banners));
  }
}
