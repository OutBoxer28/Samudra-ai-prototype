"use client"

import { create } from "zustand"
import { nanoid } from "nanoid"

type Role = "user" | "assistant"

export type Message = {
  id: string
  role: Role
  content: string
}

type IdleViz = { type: "idle" }
type LoadingViz = { type: "loading" }
type MapViz = {
  type: "map"
  center: [number, number]
  zoom: number
  floats: Array<{ id: string; path: [number, number][] }>
}
type ChartViz = {
  type: "chart"
  data: any[]
  layout: Record<string, any>
  meta?: { title?: string }
}

export type Visualization = IdleViz | LoadingViz | MapViz | ChartViz

type ChatState = {
  messages: Message[]
  visualization: Visualization
  addMessage: (m: Omit<Message, "id">) => string
  updateAssistantMessage: (id: string, content: string) => void
  setVisualizationLoading: () => void
  setVisualizationData: (v: Visualization) => void
  reset: () => void
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [],
  visualization: { type: "idle" },
  addMessage: (m) => {
    const id = nanoid()
    set((state) => ({ messages: [...state.messages, { ...m, id }] }))
    return id
  },
  updateAssistantMessage: (id, content) => {
    set((state) => ({
      messages: state.messages.map((m) => (m.id === id ? { ...m, content } : m)),
    }))
  },
  setVisualizationLoading: () => set({ visualization: { type: "loading" } }),
  setVisualizationData: (v) => set({ visualization: v }),
  reset: () => set({ messages: [], visualization: { type: "idle" } }),
}))
