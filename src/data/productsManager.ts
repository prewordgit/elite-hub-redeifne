import { Product, MOCK_PRODUCTS } from "./mockData";

export interface ProductVariant {
  id: string;
  product_id?: string;
  size?: string;
  color?: string;
  stock_quantity: number;
  stock?: number;
  sku: string;
  price_override?: number;
}

export interface ManagedProduct extends Product {
  sku: string;
  stock: number; // total stock calculated from variants
  discountPrice?: number;
  description: string;
  status: "Active" | "Inactive";
  createdAt: string;
  variants: ProductVariant[];
  sizes: string[];
  colors: string[];
}

const STORAGE_KEY = "elitehub_products_list";

// --- PRODUCTION READY API SERVICES (Simulating Supabase Backend) ---

export async function getProducts(): Promise<ManagedProduct[]> {
  if (typeof window === "undefined") return [];
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      const parsed = JSON.parse(stored) as ManagedProduct[];
      if (parsed && parsed.length > 0) {
        return parsed.map((p) => ({
          ...p,
          sizes: p.sizes || [],
          colors: p.colors || [],
          variants: (p.variants || []).map((v) => ({
            ...v,
            stock_quantity: v.stock_quantity ?? (v as any).stock ?? 0,
          })),
          // Recalculate total stock from variants strictly
          stock: (p.variants || []).reduce(
            (sum, v) => sum + (v.stock_quantity ?? (v as any).stock ?? 0),
            0,
          ),
        }));
      }
    } catch (e) {
      console.error("Error parsing stored products", e);
    }
  }

  // Auto-seed the products catalog from MOCK_PRODUCTS to keep Vercel and new sessions synchronized
  const seededProducts: ManagedProduct[] = MOCK_PRODUCTS.map((p) => {
    let varCount = 1;
    const variants: ProductVariant[] = [];
    const pSizes = p.sizes && p.sizes.length > 0 ? p.sizes : ["M", "L", "XL"];
    const pColors = p.colors && p.colors.length > 0 ? p.colors : ["Black"];

    for (const size of pSizes) {
      for (const color of pColors) {
        variants.push({
          id: `${p.id}-var-${varCount++}`,
          product_id: p.id,
          size,
          color,
          stock_quantity: p.inStock ? 15 : 0,
          sku: `${p.id.toUpperCase()}-${size}-${color.toUpperCase().replace(/\s+/g, "")}`,
        });
      }
    }

    const totalStock = variants.reduce((sum, v) => sum + v.stock_quantity, 0);

    return {
      id: p.id,
      name: p.name,
      price: p.price,
      category: p.category,
      images: p.images,
      sizes: pSizes,
      colors: pColors,
      inStock: totalStock > 0,
      isNew: p.isNew,
      isBestSeller: p.isBestSeller,
      sku: p.sku || `SKU-${p.id.toUpperCase()}`,
      status: p.status || "Active",
      createdAt: p.createdAt || new Date().toISOString(),
      description:
        p.description ||
        `${p.name} - high quality premium collection from Elite Hub.`,
      variants,
      stock: totalStock,
    };
  });

  localStorage.setItem(STORAGE_KEY, JSON.stringify(seededProducts));
  return seededProducts;
}

export async function getProduct(id: string): Promise<ManagedProduct | null> {
  const products = await getProducts();
  return products.find((p) => p.id === id) || null;
}

export async function createProduct(
  product: ManagedProduct,
): Promise<ManagedProduct> {
  const products = await getProducts();

  // Validation: duplicate SKU
  if (products.some((p) => p.sku === product.sku)) {
    throw new Error("Product SKU must be unique.");
  }

  // Ensure unique variant SKUs within the new product and across DB
  const allVariants = products.flatMap((p) => p.variants);
  for (const v of product.variants) {
    if (allVariants.some((existingV) => existingV.sku === v.sku)) {
      throw new Error(`Variant SKU ${v.sku} already exists.`);
    }
    if (v.stock_quantity < 0) {
      throw new Error("Stock cannot be negative.");
    }
    if (!v.size || !v.color) {
      throw new Error("Variant must have a valid size and color.");
    }
  }

  const totalStock = product.variants.reduce(
    (sum, v) => sum + v.stock_quantity,
    0,
  );
  const newProduct = { ...product, stock: totalStock };

  products.unshift(newProduct);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  return newProduct;
}

export async function updateProduct(
  id: string,
  updates: Partial<ManagedProduct>,
): Promise<ManagedProduct> {
  const products = await getProducts();
  const index = products.findIndex((p) => p.id === id);
  if (index === -1) throw new Error("Product not found");

  const existingProduct = products[index];

  if (updates.sku && updates.sku !== existingProduct.sku) {
    if (products.some((p) => p.sku === updates.sku)) {
      throw new Error("Product SKU must be unique.");
    }
  }

  if (updates.variants) {
    const allOtherVariants = products
      .filter((p) => p.id !== id)
      .flatMap((p) => p.variants);
    for (const v of updates.variants) {
      if (allOtherVariants.some((existingV) => existingV.sku === v.sku)) {
        throw new Error(`Variant SKU ${v.sku} already exists.`);
      }
      if (v.stock_quantity < 0) {
        throw new Error("Stock cannot be negative.");
      }
      if (!v.size || !v.color) {
        throw new Error("Variant must have a valid size and color.");
      }
    }
    updates.stock = updates.variants.reduce(
      (sum, v) => sum + v.stock_quantity,
      0,
    );
  }

  const updatedProduct = { ...existingProduct, ...updates };
  products[index] = updatedProduct;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));

  return updatedProduct;
}

export async function deleteProduct(id: string): Promise<void> {
  const products = await getProducts();
  const filtered = products.filter((p) => p.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
}

export async function bulkDeleteProducts(ids: string[]): Promise<void> {
  const products = await getProducts();
  const filtered = products.filter((p) => !ids.includes(p.id));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
}

export async function updateVariantStock(
  productId: string,
  variantId: string,
  quantityAdjustment: number,
): Promise<void> {
  const products = await getProducts();
  const pIdx = products.findIndex((p) => p.id === productId);
  if (pIdx === -1) throw new Error("Product not found");

  const vIdx = products[pIdx].variants.findIndex((v) => v.id === variantId);
  if (vIdx === -1) throw new Error("Variant not found");

  let newStock =
    products[pIdx].variants[vIdx].stock_quantity + quantityAdjustment;
  if (newStock < 0) newStock = 0;

  products[pIdx].variants[vIdx].stock_quantity = newStock;
  products[pIdx].stock = products[pIdx].variants.reduce(
    (sum, v) => sum + v.stock_quantity,
    0,
  );
  products[pIdx].inStock = products[pIdx].stock > 0;

  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

export function exportProductsCSV(products: ManagedProduct[]): string {
  const headers = [
    "ID",
    "Name",
    "SKU",
    "Price",
    "Discount Price",
    "Total Stock",
    "Category",
    "Status",
    "Created At",
    "Sizes",
    "Colors",
  ];

  const rows = products.map((p) => {
    return [
      p.id,
      `"${p.name.replace(/"/g, '""')}"`,
      p.sku,
      p.price,
      p.discountPrice || "",
      p.stock,
      p.category,
      p.status,
      p.createdAt,
      `"${(p.sizes || []).join(", ")}"`,
      `"${(p.colors || []).join(", ")}"`,
    ].join(",");
  });

  return [headers.join(","), ...rows].join("\n");
}

// --- DB SCHEMA GENERATION ---
// High Quality Supabase relational DB Schema string to output for the developers
export const SUPABASE_PRODUCTS_SCHEMA = `
-- Create Categories Table
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL UNIQUE,
  slug VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  status VARCHAR(20) DEFAULT 'Active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create Products Table
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  description TEXT,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  base_price DECIMAL(10, 2) NOT NULL,
  sale_price DECIMAL(10, 2),
  thumbnail_image TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create Product Images Table
CREATE TABLE product_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create Product Variants Table
CREATE TABLE product_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  sku VARCHAR(100) UNIQUE NOT NULL,
  size VARCHAR(50) NOT NULL,
  color VARCHAR(50) NOT NULL,
  stock_quantity INT NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  variant_price DECIMAL(10, 2),
  status VARCHAR(20) DEFAULT 'Active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create Foreign Keys & Indexes
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_product_variants_product_id ON product_variants(product_id);
CREATE INDEX idx_product_variants_sku ON product_variants(sku);
CREATE INDEX idx_product_images_product_id ON product_images(product_id);

-- Storage Bucket Setup for Images
insert into storage.buckets (id, name, public) values ('product-images', 'product-images', true);
create policy "Public Access" on storage.objects for select using ( bucket_id = 'product-images' );
create policy "Auth Insert" on storage.objects for insert with check ( auth.role() = 'authenticated' AND bucket_id = 'product-images' );

-- Row Level Security (RLS)
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

-- Public Read Access Policies
CREATE POLICY "Enable read access for all users" ON products FOR SELECT USING (status = 'Active');
CREATE POLICY "Enable read access for all users" ON product_variants FOR SELECT USING (status = 'Active');
CREATE POLICY "Enable read access for all users" ON product_images FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users" ON categories FOR SELECT USING (status = 'Active');

-- Authenticated Admin Full Access Policies
CREATE POLICY "Enable full access for admins" ON products USING (auth.role() = 'authenticated');
CREATE POLICY "Enable full access for admins" ON product_variants USING (auth.role() = 'authenticated');
CREATE POLICY "Enable full access for admins" ON product_images USING (auth.role() = 'authenticated');
CREATE POLICY "Enable full access for admins" ON categories USING (auth.role() = 'authenticated');
`;

export const SUPABASE_PRODUCTS_QUERIES = `
-- 1. Fetch products with their images & variants
SELECT 
  p.id, p.name, p.base_price, p.sale_price, p.thumbnail_image, p.status, c.name as category_name,
  (SELECT SUM(stock_quantity) FROM product_variants WHERE product_id = p.id) as total_stock,
  COALESCE(
    (SELECT json_agg(json_build_object('id', pi.id, 'url', pi.image_url, 'sort_order', pi.sort_order)) 
     FROM product_images pi WHERE pi.product_id = p.id), 
    '[]'
  ) as images,
  COALESCE(
    (SELECT json_agg(json_build_object('id', pv.id, 'sku', pv.sku, 'size', pv.size, 'color', pv.color, 'stock', pv.stock_quantity)) 
     FROM product_variants pv WHERE pv.product_id = p.id), 
    '[]'
  ) as variants
FROM products p
LEFT JOIN categories c ON p.category_id = c.id
ORDER BY p.created_at DESC;

-- 2. Update specific variant stock (Inventory Management)
UPDATE product_variants
SET stock_quantity = stock_quantity + $1, updated_at = CURRENT_TIMESTAMP
WHERE id = $2;
`;
