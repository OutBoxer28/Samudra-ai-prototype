// Placeholder API that simulates fetching data for chat responses and visualizations.
// In production, replace with calls to your backend/AI + data services.

type RunQueryResult =
  | {
      assistantText: string
      visualization: {
        type: "map"
        center: [number, number]
        zoom: number
        floats: Array<{ id: string; path: [number, number][] }>
      }
    }
  | {
      assistantText: string
      visualization: { type: "chart"; data: any[]; layout: Record<string, any>; meta?: { title?: string } }
    }
  | {
      assistantText: string
      visualization: { type: "idle" }
    }

function sleep(ms: number) {
  return new Promise((res) => setTimeout(res, ms))
}

export async function runQuery(query: string): Promise<RunQueryResult> {
  // Simulate latency
  await sleep(600 + Math.random() * 600)

  const q = query.toLowerCase()

  // Very simple routing to either map or chart based on keywords
  const wantsMap = /(map|trajectory|trajectories|path|paths|track|tracks|route|routes|float)/.test(q)
  const wantsChart = /(profile|plot|temperature|salinity|section|time series|timeseries|vs\.? depth|depth)/.test(q)

  if (wantsMap && !wantsChart) {
    const floats = [
      {
        id: "5901234",
        path: [
          [-20.0, 55.0],
          [-20.3, 55.4],
          [-20.6, 55.9],
          [-21.0, 56.3],
          [-21.2, 56.9],
        ],
      },
      {
        id: "4905678",
        path: [
          [-10.0, 150.0],
          [-10.1, 150.5],
          [-10.4, 151.2],
          [-10.8, 151.7],
          [-11.2, 152.1],
        ],
      },
    ] as Array<{ id: string; path: [number, number][] }>

    const assistantText = [
      "Here are recent ARGO float trajectories in the requested region.",
      "",
      "The markers indicate the most recent positions. Use the map controls to zoom and explore individual float paths.",
    ].join("\n")

    return {
      assistantText,
      visualization: {
        type: "map",
        center: [-16, 103], // mid-point between example paths
        zoom: 3,
        floats,
      },
    }
  }

  // Default to a profile chart if the query mentions profile-like data
  if (wantsChart) {
    const depth = Array.from({ length: 40 }, (_, i) => i * 50) // 0..1950 m
    const temperature = depth.map((d) => 20 - d * 0.008 + Math.random() * 0.1)
    const salinity = depth.map((d) => 35 - Math.min(d, 1500) * 0.001 + Math.random() * 0.02)

    const assistantText = [
      "Plotted profiles versus depth.",
      "",
      "• Temperature decreases with depth, roughly following a thermocline near 200–800 m.",
      "• Salinity shows a slight freshening with depth in this example profile.",
      "",
      "SQL used (example):",
      "```sql",
      "SELECT depth, temperature, salinity",
      "FROM argo_profiles",
      "WHERE region = 'equatorial' AND date BETWEEN '2023-01-01' AND '2023-12-31'",
      "ORDER BY depth ASC;",
      "```",
    ].join("\n")

    return {
      assistantText,
      visualization: {
        type: "chart",
        data: [
          {
            x: temperature,
            y: depth,
            name: "Temperature (°C)",
            mode: "lines",
            line: { color: "rgb(31, 119, 180)" },
            xaxis: "x1",
            yaxis: "y1",
          },
          {
            x: salinity,
            y: depth,
            name: "Salinity (PSU)",
            mode: "lines",
            line: { color: "rgb(255, 127, 14)" },
            xaxis: "x2",
            yaxis: "y1",
          },
        ],
        layout: {
          title: "Temperature and Salinity Profiles vs. Depth",
          xaxis: { title: "Temperature (°C)", side: "top" },
          xaxis2: { title: "Salinity (PSU)", overlaying: "x", side: "bottom", anchor: "y" },
          yaxis: { title: "Depth (m)", autorange: "reversed" },
          legend: { orientation: "h" },
        },
        meta: { title: "Temperature and Salinity Profiles" },
      },
    }
  }

  const assistantText = [
    "I can map ARGO float trajectories or plot scientific profiles (temperature/salinity vs. depth).",
    "Try: “Map ARGO float trajectories in the Indian Ocean” or “Plot temperature profile vs. depth for 2023-05-10”.",
  ].join("\n")

  return { assistantText, visualization: { type: "idle" } }
}
