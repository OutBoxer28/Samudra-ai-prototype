"use client"

import { useMemo } from "react"
import { Skeleton } from "@/components/ui/skeleton"
import { useChatStore } from "@/lib/store"
import dynamic from "next/dynamic"

// Plotly is heavy; dynamic import
const Plot = dynamic(() => import("react-plotly.js"), { ssr: false })

export default function VisualizationPanel() {
  const { visualization } = useChatStore()

  const title = useMemo(() => {
    switch (visualization.type) {
      case "loading":
        return "Preparing visualization..."
      case "map":
        return "ARGO Float Trajectories"
      case "chart":
        return visualization.meta?.title || "Scientific Plot"
      default:
        return "Welcome to Samudra AI"
    }
  }, [visualization])

  return (
    <div className="flex h-full flex-col rounded-lg border bg-card">
      <div className="px-3 py-2 border-b">
        <h2 className="text-sm font-medium">{title}</h2>
      </div>

      <div className="p-4">
        {visualization.type === "idle" && (
          <div className="text-sm text-muted-foreground leading-relaxed">
            Explore ARGO ocean data via conversation. Ask for float trajectories on a map or plot temperature/salinity
            profiles by depth. Results will appear here with interactive maps and charts.
          </div>
        )}

        {visualization.type === "loading" && (
          <div className="space-y-4">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-[360px] md:h-[480px] w-full rounded-lg" />
          </div>
        )}

        {visualization.type === "chart" && (
          <div className="w-full">
            <Plot
              data={visualization.data}
              layout={{
                ...visualization.layout,
                paper_bgcolor: "transparent",
                plot_bgcolor: "transparent",
                font: { color: "var(--color-foreground)" },
                margin: { l: 48, r: 16, t: 32, b: 40 },
                autosize: true,
              }}
              useResizeHandler
              style={{ width: "100%", height: "420px" }}
              config={{ displayModeBar: true, responsive: true }}
            />
          </div>
        )}

        {visualization.type === "map" && (
          <div className="w-full">
            {/* Plotly geo-based map as a fallback to avoid Leaflet module loading issues */}
            <Plot
              data={[
                // Lines for each float path
                ...visualization.floats.map((f, idx) => {
                  const lats = f.path.map(([lat, lon]) => lat)
                  const lons = f.path.map(([lat, lon]) => lon)
                  const colors = ["#1f77b4", "#ff7f0e", "#2ca02c", "#d62728"]
                  return {
                    type: "scattergeo",
                    mode: "lines",
                    lat: lats,
                    lon: lons,
                    line: { width: 2, color: colors[idx % colors.length] },
                    name: `Float ${f.id}`,
                  }
                }),
                // Markers at last positions
                {
                  type: "scattergeo",
                  mode: "markers+text",
                  lat: visualization.floats.map((f) => f.path[f.path.length - 1][0]),
                  lon: visualization.floats.map((f) => f.path[f.path.length - 1][1]),
                  text: visualization.floats.map((f) => f.id),
                  textposition: "top center",
                  marker: { size: 6, color: "var(--color-primary)" },
                  name: "Latest positions",
                  hovertemplate: "Float %{text}<br>%{lat:.2f}, %{lon:.2f}<extra></extra>",
                },
              ]}
              layout={{
                paper_bgcolor: "transparent",
                plot_bgcolor: "transparent",
                font: { color: "var(--color-foreground)" },
                margin: { l: 16, r: 16, t: 24, b: 8 },
                autosize: true,
                geo: {
                  projection: { type: "equirectangular" },
                  showland: true,
                  landcolor: "rgba(200,200,200,0.2)",
                  coastlinecolor: "rgba(150,150,150,0.6)",
                  showcountries: true,
                  countrycolor: "rgba(160,160,160,0.6)",
                  bgcolor: "rgba(0,0,0,0)",
                  center: { lat: visualization.center[0], lon: visualization.center[1] },
                  // Approximate scale from zoom (heuristic)
                  projection_scale: Math.max(0.7, Math.min(6, Math.pow(2, (visualization.zoom ?? 3) - 3))),
                },
                legend: { orientation: "h" },
              }}
              useResizeHandler
              style={{ width: "100%", height: "420px" }}
              config={{ displayModeBar: true, responsive: true }}
            />
          </div>
        )}
      </div>
    </div>
  )
}
