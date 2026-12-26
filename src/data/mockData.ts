export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  images: string[];
  sizes: string[];
  colors: string[];
  inStock: boolean;
  isNew?: boolean;
  isBestSeller?: boolean;
  sku?: string;
  stock?: number;
  discountPrice?: number;
  description?: string;
  status?: "Active" | "Inactive";
  createdAt?: string;
  variants?: {
    id: string;
    product_id?: string;
    size?: string;
    color?: string;
    stock?: number;
    stock_quantity?: number;
    sku?: string;
    price_override?: number;
  }[];
  // v0 added fields
  originalPrice?: number;
  rating?: number;
  reviews?: number;
  image?: string;
  discount?: number;
  badge?: string;
}

import img1 from "../assets/images/regenerated_image_1779280889306.jpg";
import img2 from "../assets/images/regenerated_image_1779280892539.jpg";
import img3 from "../assets/images/regenerated_image_1779280895912.jpg";
import img4 from "../assets/images/regenerated_image_1779280898739.jpg";

const DEFAULT_CATEGORIES = [
  "T-Shirts",
  "Oversized",
  "Hoodies",
  "Bottoms",
  "Accessories",
];

const getStoredCategories = (): string[] => {
  if (typeof window !== "undefined") {
    const stored = localStorage.getItem("elitehub_categories_list");
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as {
          name: string;
          visible?: boolean;
        }[];
        return parsed.filter((c) => c.visible !== false).map((c) => c.name);
      } catch (e) {
        // ignore
      }
    }
  }
  return DEFAULT_CATEGORIES;
};

export const CATEGORIES: string[] = [...getStoredCategories()];

export const COLORS = ["Black", "White", "Heather Grey", "Olive", "Navy", "Sand", "Orange", "Vintage Blue"];
export const SIZES = ["S", "M", "L", "XL", "One Size"];

export const refreshCategories = () => {
  if (typeof window !== "undefined") {
    const stored = localStorage.getItem("elitehub_categories_list");
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as {
          name: string;
          visible?: boolean;
        }[];
        CATEGORIES.length = 0;
        CATEGORIES.push(
          ...parsed.filter((c) => c.visible !== false).map((c) => c.name),
        );
        return;
      } catch (e) {
        // ignore
      }
    }
  }
  CATEGORIES.length = 0;
  CATEGORIES.push(...DEFAULT_CATEGORIES);
};

const getStoredProductsRaw = (): Product[] => {
  if (typeof window !== "undefined") {
    const stored = localStorage.getItem("elitehub_products_list");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed && parsed.length > 0) {
          return parsed;
        }
      } catch (e) {
        // ignore
      }
    }
  }
  return [];
};

const loadedProducts = getStoredProductsRaw();

export const MOCK_PRODUCTS: Product[] =
  loadedProducts.length > 0
    ? loadedProducts
    : [
        {
          id: "p1",
          name: "Oversized 'Elite Hub' Graphic Tee",
          price: 1299,
          category: "Oversized",
          images: [img1],
          sizes: ["S", "M", "L", "XL"],
          colors: ["Black", "White"],
          inStock: true,
          isNew: true,
        },
        {
          id: "p2",
          name: "Semi Fit Premium Punjabi",
          price: 2499,
          category: "Hoodies",
          images: [img2],
          sizes: ["M", "L", "XL"],
          colors: ["Heather Grey", "Black"],
          inStock: true,
        },
        {
          id: "p3",
          name: "Cargo Parachute Pants",
          price: 1899,
          category: "Bottoms",
          images: [img3],
          sizes: ["S", "M", "L"],
          colors: ["Olive", "Black"],
          inStock: true,
        },
        {
          id: "p4",
          name: "Minimalist Utility Jacket",
          price: 3499,
          category: "Outerwear",
          images: [img4],
          sizes: ["M", "L", "XL"],
          colors: ["Black", "Navy"],
          inStock: true,
          isNew: true,
        },
        {
          id: "p5",
          name: "Classic Logo T-Shirt",
          price: 899,
          category: "T-Shirts",
          images: [
            "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&q=80&w=800",
          ],
          sizes: ["S", "M", "L", "XL"],
          colors: ["White", "Black", "Sand"],
          inStock: true,
        },
        {
          id: "p6",
          name: "Street Runner Cap",
          price: 499,
          category: "Accessories",
          images: [
            "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&q=80&w=800",
          ],
          sizes: ["One Size"],
          colors: ["Black", "Orange"],
          inStock: true,
        },
        {
          id: "p7",
          name: "Distressed Denim Jacket",
          price: 2899,
          category: "Outerwear",
          images: [
            "https://images.unsplash.com/photo-1576871337622-98d48d1cf531?auto=format&fit=crop&q=80&w=800",
          ],
          sizes: ["S", "M", "L"],
          colors: ["Vintage Blue"],
          inStock: false,
        },
        {
          id: "p8",
          name: "Signature Crossbody Bag",
          price: 1099,
          category: "Accessories",
          images: [
            "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&q=80&w=800",
          ],
          sizes: ["One Size"],
          colors: ["Black"],
          inStock: true,
          isNew: true,
        },
      ];

// Provide function to refresh memory products
export const refreshMockProducts = () => {
  const current = getStoredProductsRaw();
  if (current.length > 0) {
    MOCK_PRODUCTS.length = 0;
    MOCK_PRODUCTS.push(...current);
  }
};
