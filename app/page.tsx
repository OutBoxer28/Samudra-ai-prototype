import dynamic from "next/dynamic"
import Header from "@/components/header"
import ChatPanel from "@/components/chat-panel"
import { Suspense } from "react"
import { Skeleton } from "@/components/ui/skeleton"

// Lazy-load heavy VisualizationPanel (Leaflet/Plotly) to optimize TTI
const VisualizationPanel = dynamic(() => import("@/components/visualization-panel"), {
  ssr: false,
  // Simple skeleton fallback while the panel JS loads
  loading: () => (
    <div className="w-full h-[360px] md:h-[calc(100vh-142px)]">
      <div className="p-4">
        <div className="space-y-4">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-[240px] w-full rounded-lg" />
        </div>
      </div>
    </div>
  ),
})

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        <div className="mx-auto w-full max-w-7xl px-4 md:px-6 lg:px-8 py-4 md:py-6">
          {/* Two-column responsive layout: chat left (40%), viz right (60%) on desktop, stacked on mobile */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 md:gap-6">
            <section aria-label="Chat panel" className="md:col-span-2">
              <ChatPanel />
            </section>

            <section aria-label="Visualization panel" className="md:col-span-3">
              <Suspense
                fallback={
                  <div className="space-y-4">
                    <Skeleton className="h-6 w-40" />
                    <Skeleton className="h-[360px] w-full rounded-lg" />
                  </div>
                }
              >
                <VisualizationPanel />
              </Suspense>
            </section>
          </div>
        </div>
      </main>
    </div>
  )
}
