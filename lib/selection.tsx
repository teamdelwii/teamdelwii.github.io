'use client'
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import type { CategoryId, PackageId } from '@/config/site'

/**
 * Visitor choices that travel through the site: the business category picked
 * on the Gonda map and the package picked in pricing. Both pre-fill the
 * enquiry form. Selecting a package is NOT an agreement or a payment.
 */
type Selection = {
  category: CategoryId | null
  setCategory: (c: CategoryId | null) => void
  pkg: PackageId | null
  setPkg: (p: PackageId | null) => void
  enquiryOpen: boolean
  openEnquiry: () => void
  closeEnquiry: () => void
}

const Ctx = createContext<Selection | null>(null)

export function SelectionProvider({ children }: { children: ReactNode }) {
  const [category, setCategory] = useState<CategoryId | null>(null)
  const [pkg, setPkg] = useState<PackageId | null>(null)
  const [enquiryOpen, setOpen] = useState(false)
  const openEnquiry = useCallback(() => setOpen(true), [])
  const closeEnquiry = useCallback(() => setOpen(false), [])
  const value = useMemo(
    () => ({ category, setCategory, pkg, setPkg, enquiryOpen, openEnquiry, closeEnquiry }),
    [category, pkg, enquiryOpen, openEnquiry, closeEnquiry],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useSelection() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useSelection outside SelectionProvider')
  return v
}
