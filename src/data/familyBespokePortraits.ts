import type { ArchivalDoc } from './familyTreeDocs'

export interface BespokePortraitEntry {
  imageUrl: string
  caption: string
  docId: string
  kindLabel: string
}

export const BESPOKE_PORTRAITS: Record<string, BespokePortraitEntry> = {}

export const BESPOKE_PORTRAIT_DOCS: ArchivalDoc[] = []
