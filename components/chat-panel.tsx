"use client"

import type React from "react"

import { useEffect, useMemo, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import { Send } from "lucide-react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { useChatStore } from "@/lib/store"
import { runQuery } from "@/lib/api"

// Render code blocks with simple <pre><code> approach
function MarkdownContent({ content }: { content: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        code({ inline, className, children, ...rest }: any) {
          const match = /language-(\w+)/.exec(className || "")
          const lang = match?.[1]
          const code = String(children ?? "")
          if (inline) {
            return (
              <code {...rest} className="rounded bg-muted px-1 py-0.5 font-mono text-xs">
                {code}
              </code>
            )
          }
          return (
            <pre {...rest} className="block overflow-x-auto rounded-md bg-muted p-3">
              <code className={lang ? `language-${lang} font-mono text-xs` : "font-mono text-xs"}>{code}</code>
            </pre>
          )
        },
        p: ({ children }) => <p className="leading-relaxed">{children}</p>,
        ul: ({ children }) => <ul className="list-disc pl-5 leading-relaxed">{children}</ul>,
        ol: ({ children }) => <ol className="list-decimal pl-5 leading-relaxed">{children}</ol>,
        strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
        em: ({ children }) => <em className="italic">{children}</em>,
      }}
    >
      {content}
    </ReactMarkdown>
  )
}

export default function ChatPanel() {
  const { messages, addMessage, updateAssistantMessage, setVisualizationLoading, setVisualizationData } = useChatStore()
  const [input, setInput] = useState("")
  const [isSending, setIsSending] = useState(false)
  const areaRef = useRef<HTMLTextAreaElement | null>(null)
  const streamTimer = useRef<number | null>(null)
  const scrollRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    // Auto-scroll to bottom on new messages
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" })
  }, [messages.length])

  function autoResize(el: HTMLTextAreaElement) {
    el.style.height = "0px"
    el.style.height = el.scrollHeight + "px"
  }

  async function handleSubmit() {
    if (!input.trim() || isSending) return
    const userContent = input.trim()
    setInput("")
    setIsSending(true)

    addMessage({ role: "user", content: userContent })
    setVisualizationLoading()

    try {
      const { assistantText, visualization } = await runQuery(userContent)

      // Start streaming simulation
      const assistantId = addMessage({ role: "assistant", content: "" })
      const full = assistantText
      let i = 0
      if (streamTimer.current) window.clearInterval(streamTimer.current)
      streamTimer.current = window.setInterval(() => {
        i += Math.max(1, Math.round(full.length / 80)) // stream in chunks relative to length
        const nextSlice = full.slice(0, i)
        updateAssistantMessage(assistantId, nextSlice)
        if (i >= full.length) {
          if (streamTimer.current) window.clearInterval(streamTimer.current)
          streamTimer.current = null
        }
      }, 25)

      // Set visualization data after a small delay to mimic backend processing overlap
      // This ensures skeleton is observable and UX feels fast yet realistic
      setTimeout(() => {
        setVisualizationData(visualization)
      }, 250)
    } catch (e) {
      const assistantId = addMessage({
        role: "assistant",
        content: "Sorry, I ran into an issue processing your request. Please try again.",
      })
      updateAssistantMessage(assistantId, "Sorry, I ran into an issue processing your request. Please try again.")
      setVisualizationData({ type: "idle" })
    } finally {
      setIsSending(false)
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      void handleSubmit()
    }
  }

  const examplePrompts = useMemo(
    () => [
      "Show salinity near the equator",
      "Plot temperature profile vs. depth for 2023-05-10",
      "Map ARGO float trajectories in the Indian Ocean",
    ],
    [],
  )

  return (
    <div className="flex h-full flex-col rounded-lg border bg-card">
      <div className="px-3 py-2 border-b">
        <h2 className="text-sm font-medium">Chat</h2>
      </div>

      <ScrollArea className="flex-1" ref={scrollRef as any} role="log" aria-live="polite" aria-relevant="additions">
        <div className="p-4 space-y-4">
          {messages.length === 0 && (
            <div className="text-sm text-muted-foreground">
              Ask about ARGO ocean data. Try one of the examples below or type your own query.
            </div>
          )}

          {messages.map((m, idx) => {
            const isUser = m.role === "user"
            return (
              <div key={m.id} className={cn("flex", isUser ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "max-w-[85%] md:max-w-[70%] rounded-md px-3 py-2 text-sm leading-relaxed",
                    isUser ? "bg-accent text-foreground" : "bg-secondary text-foreground",
                  )}
                >
                  {isUser ? <p>{m.content}</p> : <MarkdownContent content={m.content || ""} />}
                </div>
              </div>
            )
          })}
        </div>
      </ScrollArea>

      <div className="border-t p-3">
        <div className="flex items-end gap-2">
          <Textarea
            ref={areaRef}
            value={input}
            onChange={(e) => {
              setInput(e.target.value)
              autoResize(e.currentTarget)
            }}
            onKeyDown={onKeyDown}
            placeholder="Ask about salinity, temperature, or ARGO trajectories..."
            aria-label="Chat input"
            className="min-h-[44px] max-h-40 resize-none"
            rows={1}
          />
          <Button onClick={handleSubmit} aria-label="Send message" disabled={isSending || input.trim().length === 0}>
            <Send className="h-4 w-4 mr-2" />
            Send
          </Button>
        </div>

        <div className="mt-2 text-xs text-muted-foreground">
          <span>Examples: </span>
          <div className="mt-1 flex flex-wrap gap-2">
            {examplePrompts.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setInput(p)}
                className="underline underline-offset-2 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
