import type { FoodVendor } from "../domain/food";
import { communityPlatformVendors } from "./communityPlatformMenus";
import { currentCanteenVendors } from "./currentCanteenUpdates";

export const initialFastCatalog: FoodVendor[] = [
  ...currentCanteenVendors,
  ...communityPlatformVendors,
];

let cachedFullCatalogPromise: Promise<FoodVendor[]> | null = null;

export function loadFullCatalog(): Promise<FoodVendor[]> {
  if (!cachedFullCatalogPromise) {
    cachedFullCatalogPromise = import("./catalog").then((mod) => mod.foodCatalog);
  }
  return cachedFullCatalogPromise;
}
