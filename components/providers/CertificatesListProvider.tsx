"use client"

import React, { createContext, useContext, useMemo, useState } from "react"

type CertificatesListContextValue = {
  certificateIds: string[]
  setCertificateIds: (ids: string[]) => void
}

const CertificatesListContext = createContext<CertificatesListContextValue | null>(null)

export function CertificatesListProvider({ children }: { children: React.ReactNode }) {
  const [certificateIds, setCertificateIds] = useState<string[]>([])

  const value = useMemo(
    () => ({ certificateIds, setCertificateIds }),
    [certificateIds]
  )

  return (
    <CertificatesListContext.Provider value={value}>
      {children}
    </CertificatesListContext.Provider>
  )
}

export function useCertificatesList() {
  const ctx = useContext(CertificatesListContext)
  if (!ctx) {
    throw new Error("useCertificatesList must be used within CertificatesListProvider")
  }
  return ctx
}


