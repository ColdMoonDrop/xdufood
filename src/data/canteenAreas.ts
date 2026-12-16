import type { Campus } from "../domain/food";

export interface CanteenAreaOption {
  campus: Campus;
  area: string;
  floor: string;
}

export const staticOfficialCanteenAreas: CanteenAreaOption[] = [
  { campus: "south", area: "丁香一层餐厅", floor: "一层" },
  { campus: "south", area: "丁香二层餐厅", floor: "二层" },
  { campus: "south", area: "海棠一层餐厅", floor: "一层" },
  { campus: "south", area: "海棠二层餐厅", floor: "二层" },
  { campus: "south", area: "竹园一层餐厅", floor: "一层" },
  { campus: "south", area: "竹园二层餐厅", floor: "二层" },
  { campus: "south", area: "竹园三层餐厅", floor: "三层" },
  { campus: "north", area: "东区一层餐厅", floor: "一层" },
  { campus: "north", area: "西区一层餐厅", floor: "一层" },
  { campus: "north", area: "西区二层餐厅", floor: "二层" },
  { campus: "north", area: "西军电餐厅", floor: "餐厅" },
];
