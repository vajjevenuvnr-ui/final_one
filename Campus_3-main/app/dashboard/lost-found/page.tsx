"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { Header } from "@/components/dashboard/header"
import { BackToDashboard } from "@/components/dashboard/back-to-dashboard"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Package, Plus, Pencil, Trash2 } from "lucide-react"
import { FileUpload } from "@/components/upload/file-upload"
import { toast } from "sonner"

interface LostAndFoundItem {
  id: string
  itemName: string
  description: string
  imageUrl: string | null
  dateFound: string
  location: string
  contact: string | null
  status: string
}

export default function LostFoundPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [items, setItems] = useState<LostAndFoundItem[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({
    itemName: "",
    description: "",
    imageUrl: "",
    dateFound: "",
    location: "",
    contact: "",
  })
  const [editingId, setEditingId] = useState<string | null>(null)

  const isAdmin = user?.role?.toLowerCase() === "admin"

  useEffect(() => {
    if (!isAdmin) {
      router.replace("/dashboard")
      return
    }
    fetchItems()
  }, [isAdmin, router])

  const fetchItems = () => {
    fetch("/api/lost-found")
      .then((res) => res.json())
      .then((data) => setItems(Array.isArray(data) ? data : []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const url = editingId ? "/api/lost-found" : "/api/lost-found"
    const method = editingId ? "PUT" : "POST"
    const body = editingId ? { id: editingId, ...form } : form
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body),
    })
    if (res.ok) {
      toast.success(editingId ? "Item updated" : "Item added")
      setOpen(false)
      setEditingId(null)
      setForm({ itemName: "", description: "", imageUrl: "", dateFound: "", location: "", contact: "" })
      fetchItems()
    } else {
      const data = await res.json()
      toast.error(data.error || "Failed")
    }
  }

  const handleMarkClaimed = async (id: string) => {
    const res = await fetch("/api/lost-found", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ id, status: "Claimed" }),
    })
    if (res.ok) {
      toast.success("Marked as claimed")
      fetchItems()
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this item?")) return
    const res = await fetch(`/api/lost-found?id=${id}`, { method: "DELETE", credentials: "include" })
    if (res.ok) {
      toast.success("Item deleted")
      fetchItems()
    }
  }

  if (!isAdmin) return null

  return (
    <ProtectedRoute requireAdmin>
      <Header title="Lost & Found Management" description="Add, edit, and manage lost items" />
      <div className="p-4 lg:p-6 space-y-6">
        <div className="flex items-center justify-between">
          <BackToDashboard />
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="size-4 mr-2" />
                Add Item
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingId ? "Edit Item" : "Add Lost Item"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label>Item Name</Label>
                  <Input
                    value={form.itemName}
                    onChange={(e) => setForm((f) => ({ ...f, itemName: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label>Description</Label>
                  <Textarea
                    value={form.description}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  />
                </div>
                <div>
                  <Label>Image URL (or upload)</Label>
                  <Input
                    value={form.imageUrl}
                    onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))}
                    placeholder="/uploads/..."
                  />
                </div>
                <div>
                  <Label>Date Found</Label>
                  <Input
                    type="date"
                    value={form.dateFound}
                    onChange={(e) => setForm((f) => ({ ...f, dateFound: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label>Location</Label>
                  <Input
                    value={form.location}
                    onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label>Contact (optional)</Label>
                  <Input
                    value={form.contact}
                    onChange={(e) => setForm((f) => ({ ...f, contact: e.target.value }))}
                  />
                </div>
                <Button type="submit">{editingId ? "Update" : "Add"}</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <div className="aspect-square bg-muted" />
                <CardContent className="p-4">
                  <div className="h-5 bg-muted rounded w-3/4" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground rounded-lg border border-dashed">
            <Package className="size-16 mx-auto mb-4 opacity-50" />
            <p>No lost items yet. Add one to get started.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => (
              <Card key={item.id} className="overflow-hidden">
                <div className="aspect-square bg-muted relative">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.itemName} className="object-cover w-full h-full" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package className="size-24 text-muted-foreground/50" />
                    </div>
                  )}
                  <div className="absolute top-2 right-2 flex gap-2">
                    <Button
                      size="icon"
                      variant="secondary"
                      onClick={() => {
                        setForm({
                          itemName: item.itemName,
                          description: item.description,
                          imageUrl: item.imageUrl || "",
                          dateFound: item.dateFound,
                          location: item.location,
                          contact: item.contact || "",
                        })
                        setEditingId(item.id)
                        setOpen(true)
                      }}
                    >
                      <Pencil className="size-4" />
                    </Button>
                    <Button size="icon" variant="destructive" onClick={() => handleDelete(item.id)}>
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>
                <CardContent className="p-4">
                  <h3 className="font-semibold">{item.itemName}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2">{item.description}</p>
                  <p className="text-xs text-muted-foreground mt-2">{item.location} • {item.dateFound}</p>
                  {item.status === "Available" && (
                    <Button variant="outline" size="sm" className="mt-2" onClick={() => handleMarkClaimed(item.id)}>
                      Mark as Claimed
                    </Button>
                  )}
                  {item.status === "Claimed" && (
                    <span className="text-xs text-green-600 mt-2 inline-block">Claimed</span>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </ProtectedRoute>
  )
}
