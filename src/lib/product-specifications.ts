export const productSpecificationFields = [
  ["arabicName", "Arabic name"],
  ["species", "Species"],
  ["packingMedium", "Packing medium"],
  ["cut", "Cut"],
  ["netWeight", "Net weight"],
  ["drainedWeight", "Drained weight"],
  ["cansPerCase", "Cans per case"],
  ["origin", "Origin"],
] as const;

export type ProductSpecificationKey = (typeof productSpecificationFields)[number][0];
export type ProductSpecifications = Record<ProductSpecificationKey, string | null>;
export type ProductSpecificationForm = Record<ProductSpecificationKey, string>;

export function productSpecificationForm(values: Partial<ProductSpecifications> = {}): ProductSpecificationForm {
  return Object.fromEntries(productSpecificationFields.map(([key]) => [key, values[key] ?? ""])) as ProductSpecificationForm;
}

export function productSpecificationData(values: ProductSpecificationForm): ProductSpecifications {
  return Object.fromEntries(productSpecificationFields.map(([key]) => [key, values[key].trim() || null])) as ProductSpecifications;
}
