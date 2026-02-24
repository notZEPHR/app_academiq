"use client"

import React, {useState} from "react"
import {Button} from "@/components/ui/button";
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,} from "@/components/ui/dialog";
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";
import {CheckCircle2, Maximize2, Upload} from "lucide-react";
import {Input} from "@/components/ui/input";
import {Progress} from "@/components/ui/progress";
import {toast} from "sonner";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {getTeacherResume} from "@/lib/actions/db-queries";
import {updateTeacherResume} from "@/lib/actions/user-actions";
import CustomLoader from "@/components/custom-loader";
import {capitalizeFirstLetter} from "@/lib/utils";

// Configure pdf.js worker (required by react-pdf)
// pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();

type ResumePreviewProps = {
    id: string
    name?: string
    width?: number
    height?: number
    page?: number
    className?: string
}

export default function ResumePreview({id, name, height = 360, className}: ResumePreviewProps) {
    const [numPages, setNumPages] = useState<number | null>(null)
    const [pageNumber, setPageNumber] = React.useState(1)
    const [error, setError] = useState<string | null>(null)
    const [scale, setScale] = React.useState(1.4)
    const [openPreview, setOpenPreview] = React.useState(false)
    const [openUpload, setOpenUpload] = React.useState(false)
    const [uploadProgress, setUploadProgress] = React.useState(0);
    const [isUploading, setIsUploading] = React.useState(false);
    const [uploaded, setUploaded] = React.useState(false);
    const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
    const uploadIntervalRef = React.useRef<ReturnType<typeof setInterval> | null>(null);
    const hasPrev = pageNumber > 1
    const hasNext = numPages ? pageNumber < numPages : false

    React.useEffect(() => {
        if (error) {
            setError(null)
        }
    }, [error])

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        setSelectedFile(file ?? null)

        if (file) {
            if (uploadIntervalRef.current) {
                clearInterval(uploadIntervalRef.current);
                uploadIntervalRef.current = null;
            }

            setUploaded(false);
            setIsUploading(true);
            setUploadProgress(0);

            // Simulate file upload progress
            uploadIntervalRef.current = setInterval(() => {
                setUploadProgress((prev) => {
                    if (prev >= 100) {
                        if (uploadIntervalRef.current) {
                            clearInterval(uploadIntervalRef.current);
                            uploadIntervalRef.current = null;
                        }
                        setUploaded(true);
                        setIsUploading(false);
                        return 100;
                    }
                    return prev + 2;
                });
            }, 100);

        } else {
            setUploadProgress(0);
            setIsUploading(false);
        }
    }


    const {data: resume, refetch, isLoading: downloadingResume} = useQuery({
        queryKey: ['teacher', id, 'resume'],
        queryFn: () => getTeacherResume(id),
        enabled: false,
        staleTime: Infinity,
    })

    const handleOpenPreview = async () => {
        // setOpenPreview(true)
        await refetch()
        window.open(resume, "_blank")
    }

    const onDownload = async () => {
        if (!resume) return
        // window.open(resume, "_blank")
        const response = await fetch(resume)
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `${name || "resume"}.pdf`
        a.click()
        a.remove()
        window.URL.revokeObjectURL(url)
    }

    const queryClient = useQueryClient()
    const {mutate: updateResume, isPending: updatingResume} = useMutation({
        mutationFn: ({id, resume}: { id: string, resume: File }) => updateTeacherResume({id, resume}),
        mutationKey: ['teacher', id, 'resume'],
        onError: (error) => {
            console.error(error.message)
            toast.error("Failed to update resume")
        },
        onSuccess: () => {
            setUploadProgress(0)
            setOpenUpload(false)
            setIsUploading(false);
            toast.success("Resume updated")
            queryClient.invalidateQueries({
                queryKey: ['teacher', id, 'resume'],
            })
        }
    })
    const onUpdate = (id: string, resume: File) => {
        updateResume({id, resume})
    }

    return (
        <div className={className} style={{height}}>
            <Card>
                <CardHeader>
                    <CardTitle>{capitalizeFirstLetter(name)} &#39;s Resume</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-4 p-4">
                    <div className="flex items-center gap-3">
                        <Button onClick={handleOpenPreview} disabled={updatingResume || downloadingResume}
                                className="resume-btn gap-2 cursor-pointer">
                            <Maximize2 className="h-4 w-4"/> <span className="resume-text">View</span>
                        </Button>
                        {/*<Button onClick={onDownload} disabled={updatingResume || downloadingResume}*/}
                        {/*        variant="secondary"*/}
                        {/*        className="resume-btn gap-2 cursor-pointer">*/}
                        {/*    <Download className="w-4"/> <span className="resume-text">Download</span>*/}
                        {/*</Button>*/}
                        <Button onClick={() => setOpenUpload(true)} disabled={updatingResume || downloadingResume}
                                variant="outline"
                                className="resume-btn gap-2 cursor-pointer">
                            <Upload className="w-4"/> <span className="resume-text">Update</span>
                        </Button>
                    </div>

                    {/*<Dialog open={openPreview} onOpenChange={setOpenPreview}>*/}
                    {/*    <DialogContent className="max-w-5xl w-[90vw] max-sm:rounded-lg">*/}
                    {/*        <DialogHeader>*/}
                    {/*            <DialogTitle>Resume Preview</DialogTitle>*/}
                    {/*            <DialogDescription></DialogDescription>*/}
                    {/*        </DialogHeader>*/}
                    {/*        <div className="flex flex-col gap-3">*/}
                    {/*            <div className="flex items-center justify-between gap-1">*/}
                    {/*                <div className="pdf-total-pages text-sm text-muted-foreground">*/}
                    {/*                    {numPages ? `Page ${pageNumber} of ${numPages}` : ""}*/}
                    {/*                </div>*/}
                    {/*                <div className="flex items-center gap-2">*/}
                    {/*                    <Button size="sm" variant="outline" className="cursor-pointer"*/}
                    {/*                            onClick={() => setScale((s) => Math.max(0.6, s - 0.1))}>-*/}
                    {/*                    </Button>*/}
                    {/*                    <div className="text-sm w-10 text-center">{Math.round(scale * 100)}%</div>*/}
                    {/*                    <Button size="sm" variant="outline" className="cursor-pointer"*/}
                    {/*                            onClick={() => setScale((s) => Math.min(2, s + 0.1))}>+*/}
                    {/*                    </Button>*/}
                    {/*                    <div className="w-px h-5 bg-border"/>*/}
                    {/*                    <Button size="sm" variant="outline" className="cursor-pointer"*/}
                    {/*                            disabled={!hasPrev}*/}
                    {/*                            onClick={() => setPageNumber((p) => Math.max(1, p - 1))}>*/}
                    {/*                        <span className="max-sm:hidden">Prev</span>*/}
                    {/*                        <ChevronLeft className="hidden max-sm:block"/>*/}
                    {/*                    </Button>*/}
                    {/*                    <Button size="sm" variant="outline" className="cursor-pointer"*/}
                    {/*                            disabled={!hasNext}*/}
                    {/*                            onClick={() => setPageNumber((p) => (numPages ? Math.min(numPages, p + 1) : p + 1))}>*/}
                    {/*                        <span className="max-sm:hidden">Next</span>*/}
                    {/*                        <ChevronRight className="hidden max-sm:block"/>*/}
                    {/*                    </Button>*/}
                    {/*                    <div className="w-px h-5 bg-border"/>*/}
                    {/*                    <Button size="sm" onClick={onDownload}*/}
                    {/*                            className="gap-2 cursor-pointer">*/}
                    {/*                        <Download className="h-4 w-4"/> <span*/}
                    {/*                        className="max-sm:hidden">Download</span>*/}
                    {/*                    </Button>*/}
                    {/*                </div>*/}
                    {/*            </div>*/}

                    {/*            <div className="border rounded-md p-2 overflow-auto max-h-[70vh] max-w-[80vw]">*/}
                    {/*                {resume ? (*/}
                    {/*                    <Document*/}
                    {/*                        file={resume}*/}
                    {/*                        onLoadSuccess={({numPages}) => setNumPages(numPages)}*/}
                    {/*                        onLoadError={(error) => {*/}
                    {/*                            console.error(error)*/}
                    {/*                            setError(error.message || "Failed to load resume.")*/}
                    {/*                        }}*/}
                    {/*                    >*/}
                    {/*                        {error ? (*/}
                    {/*                            <div className="text-sm text-destructive">{error}</div>*/}
                    {/*                        ) : (*/}
                    {/*                            <Page*/}
                    {/*                                pageNumber={pageNumber}*/}
                    {/*                                scale={scale}*/}
                    {/*                                renderAnnotationLayer={false}*/}
                    {/*                                renderTextLayer={false}/>*/}
                    {/*                        )}*/}
                    {/*                    </Document>*/}
                    {/*                ) : (*/}
                    {/*                    <div className="flex justify-center items-center">*/}
                    {/*                        <CustomLoader className="border-primary h-6 w-6"/>*/}
                    {/*                    </div>*/}
                    {/*                )}*/}
                    {/*            </div>*/}
                    {/*        </div>*/}
                    {/*    </DialogContent>*/}
                    {/*</Dialog>*/}
                </CardContent>
            </Card>

            <Dialog open={openUpload} onOpenChange={(isOpen) => {
                setOpenUpload(isOpen)
                if (!isOpen) {
                    setSelectedFile(null)
                    setUploadProgress(0)
                    setIsUploading(false)
                    setUploaded(false)
                    if (uploadIntervalRef.current) {
                        clearInterval(uploadIntervalRef.current);
                        uploadIntervalRef.current = null;
                    }
                }
            }}>
                <DialogContent className="max-w-5xl w-[90vw] max-sm:rounded-lg">
                    <DialogHeader>
                        <DialogTitle>Update Resume</DialogTitle>
                        <DialogDescription></DialogDescription>
                    </DialogHeader>
                    <Input
                        type="file"
                        accept=".pdf"
                        onChange={async (e) => {
                            handleFileChange(e)
                        }}
                    />
                    {(isUploading || uploaded) && (
                        <div className="mt-2 space-y-1">
                            <div
                                className="flex justify-between text-xs text-muted-foreground">
                                <span>
                                    {!uploaded ? "Uploading..." : "Uploaded"}
                                </span>
                                <span>
                                    {!uploaded ? `${Math.round(uploadProgress)}%` :
                                        <CheckCircle2
                                            className="h-5 w-5 stroke-emerald-400"/>
                                    }
                                </span>
                            </div>
                            <Progress value={uploadProgress} className="h-2"/>
                        </div>
                    )}

                    <Button
                        disabled={!selectedFile || isUploading || updatingResume}
                        className="cursor-pointer"
                        onClick={() => {
                            if (selectedFile) {
                                onUpdate(id, selectedFile)
                            }
                        }}
                    >
                        {updatingResume ? (
                            <>
                                <CustomLoader className="h-4 w-4"/>
                                <span>Updating...</span>
                            </>
                        ) : (
                            <span>Update</span>
                        )}
                    </Button>
                </DialogContent>
            </Dialog>
        </div>
    )
}
