"use client"

import React, {useState} from "react"
import {Button} from "@/components/ui/button";
import {Dialog, DialogContent, DialogHeader, DialogTitle,} from "@/components/ui/dialog";
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";
import {Document, Page, pdfjs} from "react-pdf"
import {ChevronLeft, ChevronRight, Download, Maximize2} from "lucide-react";

// Configure pdf.js worker (required by react-pdf)
pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();

type ResumePreviewProps = {
    resume: string
    width?: number
    height?: number
    page?: number
    className?: string
}

export default function ResumePreview({resume, height = 360, className}: ResumePreviewProps) {
    const [numPages, setNumPages] = useState<number | null>(null)
    const [pageNumber, setPageNumber] = React.useState(1)
    const [error, setError] = useState<string | null>(null)
    const [open, setOpen] = React.useState(false)
    const [scale, setScale] = React.useState(0.8)
    const hasPrev = pageNumber > 1
    const hasNext = numPages ? pageNumber < numPages : false

    const onDownload = async () => {
        try {
            // const res = await fetch(resume, {credentials: "include"})
            // const blob = await res.blob()
            // const url = URL.createObjectURL(blob)
            // const a = document.createElement("a")
            // a.href = url
            // a.download = "resume.pdf"
            // document.body.appendChild(a)
            // a.click()
            // a.remove()
            // URL.revokeObjectURL(url)
        } catch (e) {
            console.error("Failed to download resume", e)
        }
    }

    const onOpen = () => {
        setOpen(true)
        setPageNumber(1)
        setScale(1)
    }

    if (error && resume) {
        setError(null)
    }


    return (
        <div className={className} style={{height}}>
            <Card>
                <CardHeader>
                    <CardTitle>Resume</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-4 p-4">
                    <div className="flex items-center gap-3">
                        <Button onClick={onOpen} className="resume-btn gap-2 cursor-pointer">
                            <Maximize2 className="h-4 w-4"/> View Resume
                        </Button>
                        <Button onClick={onDownload} variant="secondary" className="resume-btn gap-2 cursor-pointer">
                            <Download className="w-4"/> Download Resume
                        </Button>
                    </div>

                    <Dialog open={open} onOpenChange={setOpen}>
                        <DialogContent className="max-w-5xl w-[90vw] max-sm:rounded-lg">
                            <DialogHeader>
                                <DialogTitle>Resume Preview</DialogTitle>
                            </DialogHeader>
                            <div className="flex flex-col gap-3">
                                <div className="flex items-center justify-between gap-1">
                                    <div className="pdf-total-pages text-sm text-muted-foreground">
                                        {numPages ? `Page ${pageNumber} of ${numPages}` : ""}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button size="sm" variant="outline" className="cursor-pointer"
                                                onClick={() => setScale((s) => Math.max(0.6, s - 0.1))}>-
                                        </Button>
                                        <div className="text-sm w-10 text-center">{Math.round(scale * 100)}%</div>
                                        <Button size="sm" variant="outline" className="cursor-pointer"
                                                onClick={() => setScale((s) => Math.min(2, s + 0.1))}>+
                                        </Button>
                                        <div className="w-px h-5 bg-border"/>
                                        <Button size="sm" variant="outline" className="cursor-pointer"
                                                disabled={!hasPrev}
                                                onClick={() => setPageNumber((p) => Math.max(1, p - 1))}>
                                            <span className="max-sm:hidden">Prev</span>
                                            <ChevronLeft className="hidden max-sm:block"/>
                                        </Button>
                                        <Button size="sm" variant="outline" className="cursor-pointer"
                                                disabled={!hasNext}
                                                onClick={() => setPageNumber((p) => (numPages ? Math.min(numPages, p + 1) : p + 1))}>
                                            <span className="max-sm:hidden">Next</span>
                                            <ChevronRight className="hidden max-sm:block"/>
                                        </Button>
                                        <div className="w-px h-5 bg-border"/>
                                        <Button size="sm" onClick={onDownload} className="gap-2 cursor-pointer">
                                            <Download className="h-4 w-4"/> <span
                                            className="max-sm:hidden">Download</span>
                                        </Button>
                                    </div>
                                </div>

                                <div
                                    className="border rounded-md p-2 overflow-auto max-h-[70vh] max-w-[80vw]">
                                    <Document
                                        file={resume}
                                        onLoadSuccess={({numPages}) => setNumPages(numPages)}
                                    >
                                        <Page
                                            pageNumber={pageNumber}
                                            scale={scale}
                                            renderAnnotationLayer={false}
                                            renderTextLayer={false}/>
                                    </Document>
                                </div>
                            </div>
                        </DialogContent>
                    </Dialog>
                </CardContent>
            </Card>
        </div>
    )
}
