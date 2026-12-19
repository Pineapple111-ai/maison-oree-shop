import "server-only";
import { createCatalog, type CatalogData } from "../core/catalog";
import { brandAliases, brands } from "@/data/mock/brands";
import { categories } from "@/data/mock/categories";
import { mockProducts } from "@/data/mock/products";
import { collectionProducts, collections, popularKeywords } from "@/data/mock/content";

export const mockCatalogData: CatalogData = {
  brands,
  brandAliases,
  categories,
  products: mockProducts.products,
  productCategories: mockProducts.productCategories,
  images: mockProducts.images,
  options: mockProducts.options,
  variants: mockProducts.variants,
  measurements: Object.fromEntries(mockProducts.measurements),
  collections,
  collectionProducts,
  popularKeywords,
};

export const mockCatalogRepository = createCatalog(mockCatalogData);
