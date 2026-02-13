"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Copy, Send } from "lucide-react"
import { QUICK_ACTIONS } from "@/lib/chat-service"
import Link from "next/link"

interface Message {
  id: string
  message: string
  response: string | null
  createdAt: string
}

interface ChatInterfaceProps {
  messages: Message[]
  onSend: (message: string) => Promise<void>
  loading?: boolean
}

export function ChatInterface({ messages, onSend, loading }: ChatInterfaceProps) {
  const [input, setInput] = useState("")
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const text = input.trim()
    if (!text) return
    setInput("")
    await onSend(text)
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  return (
    <div className="flex flex-col h-full min-h-[300px]">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Hi! How can I help you today?</p>
            <div className="flex flex-wrap gap-2">
              {QUICK_ACTIONS.map((a) => (
                <Button key={a.path} variant="outline" size="sm" asChild>
                  <Link href={a.path}>{a.label}</Link>
                </Button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m) => (
          <div key={m.id} className="space-y-2">
            <div className="flex justify-end">
              <div className="max-w-[85%] rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground">
                {m.message}
              </div>
            </div>
            {m.response && (
              <div className="flex justify-start">
                <div className="max-w-[85%] rounded-lg bg-muted px-3 py-2 text-sm">
                  <p className="whitespace-pre-wrap">{m.response}</p>
                  <button
                    type="button"
                    className="mt-1 text-xs text-muted-foreground hover:text-foreground flex items-center gap-1"
                    onClick={() => copyToClipboard(m.response!)}
                  >
                    <Copy className="size-3" />
                    Copy
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="rounded-lg bg-muted px-3 py-2 text-sm">
              <span className="animate-pulse">Typing...</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSubmit} className="p-4 border-t flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask something..."
          className="flex-1"
          disabled={loading}
        />
        <Button type="submit" size="icon" disabled={!input.trim() || loading}>
          <Send className="size-4" />
        </Button>
      </form>
    </div>
  )
}
