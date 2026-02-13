"use client"

import { useState, useEffect } from "react"
import { MessageCircle, Minus, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ChatInterface } from "./chat-interface"
import { cn } from "@/lib/utils"

interface ChatMessage {
  id: string
  message: string
  response: string | null
  createdAt: string
}

export function AIChatWidget() {
  const [open, setOpen] = useState(false)
  const [minimized, setMinimized] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open) {
      fetch("/api/chat", { credentials: "include" })
        .then((res) => res.json())
        .then((data) => setMessages(Array.isArray(data) ? data : []))
        .catch(() => setMessages([]))
    }
  }, [open])

  const handleSend = async (message: string) => {
    setLoading(true)
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ message }),
      })
      const data = await res.json()
      if (data?.id) {
        setMessages((prev) => [...prev, data])
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: String(Date.now()),
          message,
          response: "Sorry, I couldn't process that. Please try again.",
          createdAt: new Date().toISOString(),
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {open && (
        <div
          className={cn(
            "bg-background border rounded-xl shadow-lg overflow-hidden",
            minimized ? "w-64 h-12" : "w-[380px] h-[480px] sm:w-[400px] sm:h-[520px]"
          )}
        >
          {!minimized && (
            <div className="flex items-center justify-between px-4 py-2 border-b">
              <span className="font-medium text-sm">Campus Assistant</span>
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setMinimized(true)}
                >
                  <Minus className="size-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setOpen(false)}
                >
                  <X className="size-4" />
                </Button>
              </div>
            </div>
          )}
          {minimized ? (
            <button
              type="button"
              className="w-full h-full flex items-center justify-center gap-2"
              onClick={() => setMinimized(false)}
            >
              <MessageCircle className="size-5" />
              <span className="text-sm">Chat</span>
            </button>
          ) : (
            <ChatInterface
              messages={messages}
              onSend={handleSend}
              loading={loading}
            />
          )}
        </div>
      )}
      {!open && (
        <Button
          size="icon"
          className="rounded-full size-14 shadow-lg"
          onClick={() => setOpen(true)}
        >
          <MessageCircle className="size-6" />
          <span className="sr-only">Open chat</span>
        </Button>
      )}
    </div>
  )
}
