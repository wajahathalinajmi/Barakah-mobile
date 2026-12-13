/** Content contracts only. No timing calculation or user-state persistence. */
export type ItemKey = `seen-me-item-${string}`;
export type CollectionId = 'morning' | 'evening';
export type ReviewStatus = 'draft' | 'approved';
export type VariantReview = 'unresolved' | 'reviewed-none' | 'reviewed-groups';
/** Approved metadata is additionally checked for non-empty/valid values at runtime. */
export type Review = Readonly<
  | { review: 'draft'; reviewNote: string; reviewerName?: never; reviewDate?: never }
  | { review: 'approved'; reviewNote: string; reviewerName: string; reviewDate: string }
>;
export type Item = Review & Readonly<{
  itemKey: ItemKey; collections: readonly CollectionId[];
  legacyAliases: Readonly<Partial<Record<CollectionId, string>>>;
  sourceRecordOrder: number; sourceReference?: string; sourceDigest: string;
  variantGroup: string | null; contentVersion: string;
}>;
export type Collection = Review & Readonly<{
  collectionId: CollectionId; itemKeys: readonly ItemKey[];
  contentVersion: string; variantReview: VariantReview;
}>;
export type Manifest = Review & Readonly<{
  manifestSchemaVersion: 1; contentVersion: string; variantReview: VariantReview;
  variantGroups: readonly Readonly<{ id: string; itemKeys: readonly ItemKey[] }>[];
  collections: readonly Collection[]; items: readonly Item[];
}>;
