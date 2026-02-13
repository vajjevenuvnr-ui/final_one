/**
 * Export utilities for PDF, Excel, CSV
 * Uses dynamic imports for jsPDF and SheetJS to reduce bundle size
 */

export async function exportToCSV(data: Record<string, unknown>[], filename: string) {
  if (data.length === 0) return
  const headers = Object.keys(data[0]!)
  const rows = data.map((row) =>
    headers.map((h) => {
      const v = row[h]
      const s = String(v ?? "")
      return s.includes(",") || s.includes('"') || s.includes("\n")
        ? `"${s.replace(/"/g, '""')}"`
        : s
    }).join(",")
  )
  const csv = [headers.join(","), ...rows].join("\n")
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
  downloadBlob(blob, `${filename}.csv`)
}

export async function exportToPDF(content: string, title: string, filename: string) {
  try {
    const { jsPDF } = await import("jspdf")
    const doc = new jsPDF()
    doc.setFontSize(16)
    doc.text(title, 14, 20)
    doc.setFontSize(10)
    const lines = doc.splitTextToSize(content, 180)
    doc.text(lines, 14, 30)
    doc.save(`${filename}.pdf`)
  } catch {
    fallbackPrint(content, title)
  }
}

function fallbackPrint(content: string, title: string) {
  const w = window.open("", "_blank")
  if (!w) return
  w.document.write(`
    <!DOCTYPE html>
    <html><head><title>${title}</title></head>
    <body><pre>${content.replace(/</g, "&lt;")}</pre></body></html>
  `)
  w.document.close()
  w.print()
  w.close()
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export async function exportToExcel(
  data: Record<string, unknown>[],
  sheetName: string,
  filename: string
) {
  try {
    const XLSX = await import("xlsx")
    const ws = XLSX.utils.json_to_sheet(data)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, sheetName)
    XLSX.writeFile(wb, `${filename}.xlsx`)
  } catch {
    exportToCSV(data, filename)
  }
}

export function exportTableToImage(tableEl: HTMLElement, filename: string) {
  if (typeof window === "undefined") return
  import("html2canvas").then(({ default: html2canvas }) => {
    html2canvas(tableEl).then((canvas) => {
      const link = document.createElement("a")
      link.download = `${filename}.png`
      link.href = canvas.toDataURL("image/png")
      link.click()
    })
  }).catch(() => {
    window.print()
  })
}
