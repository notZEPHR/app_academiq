"use client";

import React, {useEffect, useRef, useState} from "react";
import {z} from "zod";
import {Controller, useForm} from "react-hook-form";
import {AnimatePresence, MotionDiv} from "@/app/(root)/_components/lazy-motion";
import {Button} from "@/components/ui/button";
import {CheckCircle2} from "lucide-react";
import {cn} from "@/lib/utils";

import {Field, FieldError, FieldGroup, FieldLabel, FieldSet,} from "@/components/ui/field";
import {uploadResultSchema} from "@/lib/formSchemas";
import CustomLoader from "@/components/custom-loader";
import {zodResolver} from "@hookform/resolvers/zod";
import {Input} from "@/components/ui/input";
import DownloadTemplateButton from "@/app/(root)/results/_components/download-template-button";
import {Progress} from "@/components/ui/progress";

export type ResultsFormData = z.infer<typeof uploadResultSchema>;

interface ResultsFormDataProps {
    className?: string;
    onCompleteChange?: (isComplete: boolean) => void;
}

const defaultValues: ResultsFormData = {
    exam: "",
    results: null,
};

export default function UploadResultForm({
                                             className,
                                             onCompleteChange,
                                         }: ResultsFormDataProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isComplete, setIsComplete] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [isUploading, setIsUploading] = useState(false);
    const [uploaded, setUploaded] = useState(false);
    const uploadIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const form = useForm<ResultsFormData>({
        resolver: zodResolver(uploadResultSchema),
        defaultValues,
    });

    async function onSubmit() {
        setIsSubmitting(true);
        try {
            // simulate api call - replace with real fetch/mutation later
            await new Promise((res) => setTimeout(res, 900));
            setIsComplete(true);
            onCompleteChange?.(true);
        } finally {
            setIsSubmitting(false);
        }
    }

    useEffect(() => {
        // Cleanup interval on unmount
        return () => {
            if (uploadIntervalRef.current) {
                clearInterval(uploadIntervalRef.current);
            }
        };
    }, []);

    function resetAll() {
        setIsComplete(false);
        onCompleteChange?.(false);
        form.reset(defaultValues);
        setUploadProgress(0);
        setIsUploading(false);
        if (uploadIntervalRef.current) {
            clearInterval(uploadIntervalRef.current);
            uploadIntervalRef.current = null;
        }
    }

    async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];

        // Clear any existing interval
        if (uploadIntervalRef.current) {
            clearInterval(uploadIntervalRef.current);
            uploadIntervalRef.current = null;
        }

        if (file) {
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
                        // setUploadProgress(0);
                        return 100;
                    }
                    return prev + 2;
                });
            }, 100);

            // Update form field value
            form.setValue("results", file as File);
        } else {
            setUploadProgress(0);
            setIsUploading(false);
        }
    }

    return (
        <div className={cn("contents", className)}>
            {!isComplete ? (
                <AnimatePresence mode="wait">
                    <MotionDiv
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        transition={{duration: 0.18}}
                    >
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                            <FieldGroup>
                                <FieldSet>
                                    <div className="grid gap-4 sm:grid-cols-1">
                                        <div className="space-y-2">
                                            <Controller
                                                control={form.control}
                                                name="exam"
                                                render={({field, fieldState}) => (
                                                    <Field data-invalid={fieldState.invalid}>
                                                        <FieldLabel>Exam Type</FieldLabel>
                                                        <Input
                                                            {...field}
                                                            id="exam"
                                                            type="text"
                                                            placeholder="e.g. Midterm"
                                                            aria-invalid={fieldState.invalid}
                                                            aria-describedby={
                                                                fieldState.invalid ? "exam-error" : undefined
                                                            }
                                                        />
                                                        {fieldState.invalid && (
                                                            <FieldError
                                                                id="class-error"
                                                                errors={[fieldState.error]}
                                                            />
                                                        )}
                                                    </Field>
                                                )}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Controller
                                                control={form.control}
                                                name="results"
                                                render={({field, fieldState}) => (
                                                    <Field data-invalid={fieldState.invalid}>
                                                        <div className="flex justify-between">
                                                            <FieldLabel>Exam Type</FieldLabel>
                                                            <DownloadTemplateButton/>
                                                        </div>
                                                        <Input
                                                            id="results"
                                                            type="file"
                                                            placeholder="e.g. Midterm"
                                                            aria-invalid={fieldState.invalid}
                                                            disabled={isUploading}
                                                            aria-describedby={
                                                                fieldState.invalid ? "results-error" : undefined
                                                            }
                                                            onChange={async (e) => {
                                                                await handleFileChange(e);
                                                                field.onChange(e.target.files?.[0] ?? null);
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
                                                        {fieldState.invalid && (
                                                            <FieldError
                                                                id="class-error"
                                                                errors={[fieldState.error]}
                                                            />
                                                        )}
                                                    </Field>
                                                )}
                                            />
                                        </div>
                                    </div>

                                    <div className="flex justify-end">
                                        <Button
                                            type="submit"
                                            className="cursor-pointer"
                                            disabled={isSubmitting || isUploading}
                                        >
                                            {isSubmitting ? (
                                                <>
                                                    <CustomLoader/>
                                                    &nbsp;Uploading...
                                                </>
                                            ) : (
                                                "Upload Results"
                                            )}
                                        </Button>
                                    </div>
                                </FieldSet>
                            </FieldGroup>
                        </form>
                    </MotionDiv>
                </AnimatePresence>
            ) : (
                <MotionDiv
                    initial={{opacity: 0, scale: 0.9}}
                    animate={{opacity: 1, scale: 1}}
                    transition={{duration: 0.5}}
                    className="text-center py-10"
                >
                    <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4">
                        <CheckCircle2 className="h-8 w-8 text-primary"/>
                    </div>
                    <h2 className="text-2xl font-bold mb-2">Results Uploaded!</h2>
                    <p className="text-muted-foreground mb-6">
                        Results have been uploaded successfully.
                    </p>
                    <Button className="cursor-pointer" onClick={resetAll}>
                        Start Over
                    </Button>
                </MotionDiv>
            )}
        </div>
    );
}
