"use client"

import { useState, useCallback } from "react"
import { Upload, X, FileText, Image } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

interface FileUploadProps {
  accept?: "pdf" | "image" | "all"
  multiple?: boolean
  subdir?: string
  onUpload: (urls: string[]) => void
  onError?: (message: string) => void
  className?: string
}

const ACCEPT_MAP = {
  pdf: "application/pdf",
  image: "image/jpeg,image/png,image/webp,image/gif",
  all: "application/pdf,image/jpeg,image/png,image/webp,image/gif",
}

export function FileUpload({
  accept = "all",
  multiple = false,
  subdir = "uploads",
  onUpload,
  onError,
  className,
}: FileUploadProps) {
  const [dragging, setDragging] = useState(false)
  const [progress, setProgress] = useState(0)
  const [uploading, setUploading] = useState(false)
  const [previews, setPreviews] = useState<{ file: File; url: string }[]>([])

  const handleFiles = useCallback(
    async (files: FileList | null) => {
      if (!files?.length) return
      const fileList = Array.from(files)
      setUploading(true)
      setProgress(0)
      const urls: string[] = []
      let completed = 0
      for (const file of fileList) {
        try {
          const formData = new FormData()
          formData.append("file", file)
          formData.append("subdir", subdir)
          const fileType = accept === "pdf" ? "pdf" : accept === "image" ? "image" : file.type.startsWith("image/") ? "image" : "pdf"
          formData.append("type", fileType)
          const res = await fetch("/api/upload", { method: "POST", body: formData })
          const data = await res.json()
          if (data.url) {
            urls.push(data.url)
            if (file.type.startsWith("image/")) {
              setPreviews((p) => [...p, { file, url: data.url }])
            }
          } else {
            onError?.(data.error ?? "Upload failed")
          }
        } catch {
          onError?.("Upload failed")
        }
        completed++
        setProgress(Math.round((completed / fileList.length) * 100))
      }
      setUploading(false)
      if (urls.length > 0) onUpload(urls)
    },
    [accept, subdir, onUpload, onError]
  )

  return (
    <div className={cn("space-y-2", className)}>
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          handleFiles(e.dataTransfer.files)
        }}
        className={cn(
          "border-2 border-dashed rounded-lg p-8 text-center transition-colors",
          dragging ? "border-primary bg-primary/5" : "border-muted-foreground/25",
          uploading && "opacity-70 pointer-events-none"
        )}
      >
        <input
          type="file"
          accept={ACCEPT_MAP[accept]}
          multiple={multiple}
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
          id="file-upload-input"
        />
        <label htmlFor="file-upload-input" className="cursor-pointer block">
          {accept === "pdf" ? (
            <FileText className="size-12 mx-auto text-muted-foreground mb-2" />
          ) : accept === "image" ? (
            <Image className="size-12 mx-auto text-muted-foreground mb-2" />
          ) : (
            <Upload className="size-12 mx-auto text-muted-foreground mb-2" />
          )}
          <p className="text-sm font-medium">
            {dragging ? "Drop files here" : "Drag and drop or click to upload"}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {accept === "pdf" && "PDF up to 10MB"}
            {accept === "image" && "Images up to 5MB"}
            {accept === "all" && "PDF or images"}
          </p>
        </label>
        {uploading && (
          <div className="mt-4 max-w-xs mx-auto">
            <Progress value={progress} className="h-2" />
            <p className="text-xs text-muted-foreground mt-1">{progress}%</p>
          </div>
        )}
      </div>
      {previews.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {previews.map((p, i) => (
            <div key={i} className="relative group">
              <img
                src={p.url}
                alt=""
                className="w-20 h-20 object-cover rounded border"
              />
              <Button
                type="button"
                variant="destructive"
                size="icon"
                className="absolute -top-2 -right-2 size-6 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() =>
                  setPreviews((prev) => prev.filter((_, j) => j !== i))
                }
              >
                <X className="size-3" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
