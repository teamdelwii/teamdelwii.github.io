'use client'
import dynamic from 'next/dynamic'
import { useEffect } from 'react'
import { SelectionProvider } from '@/lib/selection'
import { ScrollTrigger, startScroll } from '@/lib/scroll'
import { GrowthGraph } from './GrowthGraph'
import { Nav } from './Nav'
import { Opening } from './sections/Opening'
import { Process } from './sections/Process'
import { Services } from './sections/Services'
import { Approach } from './sections/Approach'
import { Pricing } from './sections/Pricing'
import { FinalCta } from './sections/FinalCta'
import { Finale } from './sections/Finale'
import { EnquiryModal } from './EnquiryModal'

// Heavy WebGL sections load on the client only, in their own chunks.
const MapSection = dynamic(() => import('./sections/MapSection'), { ssr: false, loading: () => <div style={{ height: '700svh' }} /> })
const Transformation = dynamic(() => import('./sections/Transformation'), { ssr: false, loading: () => <div style={{ height: '1300svh' }} /> })

export function Experience() {
  useEffect(() => {
    const stop = startScroll()
    // Re-measure once late chunks / fonts have changed the layout.
    const t1 = setTimeout(() => ScrollTrigger.refresh(), 600)
    const t2 = setTimeout(() => ScrollTrigger.refresh(), 2000)
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
    return () => {
      stop()
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [])

  return (
    <SelectionProvider>
      <GrowthGraph />
      <Nav />
      <main className="relative z-[2]">
        <Opening />
        <MapSection />
        <Process />
        <Transformation />
        <Services />
        <Approach />
        <Pricing />
        <FinalCta />
        <Finale />
      </main>
      <EnquiryModal />
    </SelectionProvider>
  )
}
