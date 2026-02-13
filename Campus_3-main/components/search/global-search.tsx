"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"
import { Calendar, Users, Megaphone, FileText, Search } from "lucide-react"

const RECENT_KEY = "campus-search-recent"
const MAX_RECENT = 5

function highlightMatch(text: string, query: string) {
  if (!query || !text) return text
  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi")
  return text.replace(regex, "<mark class='bg-primary/30 rounded px-0.5'>$1</mark>")
}

interface SearchResults {
  events: Array<{ id: string; title: string; location?: string; date?: string }>
  clubs: Array<{ id: string; name: string; category?: string }>
  announcements: Array<{ id: string; title: string }>
  papers: Array<{ id: string; subject: string; year?: string; branch?: string }>
}

export function GlobalSearch() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<SearchResults | null>(null)
  const [loading, setLoading] = useState(false)
  const [recent, setRecent] = useState<string[]>([])

  const router = useRouter()

  useEffect(() => {
    const stored = localStorage.getItem(RECENT_KEY)
    if (stored) {
      try {
        setRecent(JSON.parse(stored))
      } catch {}
    }
  }, [])

  const addRecent = useCallback((term: string) => {
    if (!term.trim()) return
    setRecent((prev) => {
      const next = [term.trim(), ...prev.filter((t) => t !== term.trim())].slice(0, MAX_RECENT)
      localStorage.setItem(RECENT_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  useEffect(() => {
    if (!query || query.length < 2) {
      setResults(null)
      return
    }
    const timer = setTimeout(async () => {
      setLoading(true)
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`)
        const data = await res.json()
        setResults(data)
      } catch {
        setResults(null)
      } finally {
        setLoading(false)
      }
    }, 300)
    return () => clearTimeout(timer)
  }, [query])

  const run = (fn: () => void) => {
    addRecent(query)
    setOpen(false)
    setQuery("")
    fn()
  }

  const total =
    (results?.events?.length ?? 0) +
    (results?.clubs?.length ?? 0) +
    (results?.announcements?.length ?? 0) +
    (results?.papers?.length ?? 0)

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="hidden md:flex items-center gap-2 w-48 lg:w-64 h-9 px-3 rounded-md border bg-secondary/50 text-muted-foreground text-sm hover:bg-secondary transition-colors"
      >
        <span className="flex-1 text-left">Search...</span>
        <kbd className="hidden lg:inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium">
          ⌘K
        </kbd>
      </button>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="md:hidden flex items-center justify-center w-10 h-10 rounded-md border bg-secondary/50 text-muted-foreground"
      >
        <span className="sr-only">Search</span>
        <Search className="size-5" />
      </button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput
          placeholder="Search events, clubs, announcements, papers..."
          value={query}
          onValueChange={setQuery}
        />
        <CommandList>
          <CommandEmpty>
            {loading ? "Searching..." : query.length < 2 ? "Type to search..." : "No results found."}
          </CommandEmpty>
          {recent.length > 0 && !query && (
            <CommandGroup heading="Recent searches">
              {recent.map((term) => (
                <CommandItem
                  key={term}
                  onSelect={() => {
                    setQuery(term)
                  }}
                >
                  {term}
                </CommandItem>
              ))}
            </CommandGroup>
          )}
          {results && query.length >= 2 && (
            <>
              {results.events?.length > 0 && (
                <CommandGroup heading="Events">
                  {results.events.map((e) => (
                    <CommandItem
                      key={e.id}
                      onSelect={() =>
                        run(() => router.push("/events"))
                      }
                      asChild
                    >
                      <Link href="/events">
                        <Calendar className="mr-2 size-4" />
                        <span
                          dangerouslySetInnerHTML={{
                            __html: highlightMatch(e.title, query),
                          }}
                        />
                        {e.location && (
                          <span className="ml-2 text-xs text-muted-foreground">
                            {e.location}
                          </span>
                        )}
                      </Link>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
              {results.clubs?.length > 0 && (
                <CommandGroup heading="Clubs">
                  {results.clubs.map((c) => (
                    <CommandItem key={c.id} onSelect={() => run(() => router.push(`/clubs/${c.id}`))} asChild>
                      <Link href={`/clubs/${c.id}`}>
                        <Users className="mr-2 size-4" />
                        <span
                          dangerouslySetInnerHTML={{
                            __html: highlightMatch(c.name, query),
                          }}
                        />
                        {c.category && (
                          <span className="ml-2 text-xs text-muted-foreground">
                            {c.category}
                          </span>
                        )}
                      </Link>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
              {results.announcements?.length > 0 && (
                <CommandGroup heading="Announcements">
                  {results.announcements.map((a) => (
                    <CommandItem key={a.id} onSelect={() => run(() => router.push("/announcements"))} asChild>
                      <Link href="/announcements">
                        <Megaphone className="mr-2 size-4" />
                        <span
                          dangerouslySetInnerHTML={{
                            __html: highlightMatch(a.title, query),
                          }}
                        />
                      </Link>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
              {results.papers?.length > 0 && (
                <CommandGroup heading="Papers">
                  {results.papers.map((p) => (
                    <CommandItem key={p.id} onSelect={() => run(() => router.push("/papers"))} asChild>
                      <Link href="/papers">
                        <FileText className="mr-2 size-4" />
                        <span
                          dangerouslySetInnerHTML={{
                            __html: highlightMatch(p.subject, query),
                          }}
                        />
                        {p.year && (
                          <span className="ml-2 text-xs text-muted-foreground">
                            {p.year} • {p.branch}
                          </span>
                        )}
                      </Link>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
            </>
          )}
        </CommandList>
      </CommandDialog>
    </>
  )
}
