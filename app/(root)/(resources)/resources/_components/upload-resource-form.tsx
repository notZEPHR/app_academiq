"use client"

import React, {useEffect, useMemo, useRef, useState} from 'react'
import {uploadResourceSchema} from "@/lib/formSchemas";
import {z} from "zod";
import {Controller, useForm, useWatch} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {AnimatePresence, MotionDiv} from "@/app/(root)/_components/lazy-motion";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet} from "@/components/ui/field";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {resourceTypes} from "@/constants/utils";
import {Input} from "@/components/ui/input";
import {Button} from "@/components/ui/button";
import CustomLoader from "@/components/custom-loader";
import {CheckCircle2} from "lucide-react";
import {Progress} from "@/components/ui/progress";
import {cn} from "@/lib/utils";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import {toast} from "sonner";
import {uploadResource} from "@/lib/actions/user-actions";
import {useNetwork} from "@/components/providers/network-provider";
import {useOrganization} from "@/components/providers/organization-provider";

type FormSchema = z.infer<typeof uploadResourceSchema>

interface ResourceFormProps {
    className?: string;
    onCompleteChange?: (isComplete: boolean) => void;
}

const UploadResourceForm = ({className, onCompleteChange}: ResourceFormProps) => {
    const [isComplete, setIsComplete] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [isUploading, setIsUploading] = useState(false);
    const [uploaded, setUploaded] = useState(false);
    const {isOnline} = useNetwork();
    const {activeOrganization} = useOrganization()
    const uploadIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const defaultValues: FormSchema = {
        name: "",
        type: "",
        resource: null,
    };

    // Setup form with the current step schema
    const {control, handleSubmit, reset, setError, clearErrors} = useForm<FormSchema>({
        resolver: zodResolver(uploadResourceSchema),
        defaultValues,
    });

    const queryClient = useQueryClient();
    const orgId = activeOrganization?.id

    const {mutate, isPending} = useMutation({
        mutationKey: ["uploadResource", orgId],
        mutationFn: uploadResource,
        onSuccess: () => {
            setIsComplete(true);
            onCompleteChange?.(true);
            toast.success("Resource uploaded successfully");
            queryClient.invalidateQueries({queryKey: ["all-resources", orgId]});
        },
        onError: (error) => {
            console.error("Error uploading resource:", error);
            toast.error("Failed to upload resource");
        }
    })

    const FILE_ACCEPT_MAP = {
        PDF: "application/pdf",
        Image: "image/*",
        Word: [
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ].join(","),
        Excel: [
            "application/vnd.ms-excel",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        ].join(","),
    } as const;

    const IMAGE_EXTENSIONS = [
        "jpg", "jpeg", "png", "webp", "gif", "svg", "heic", "heif", "avif"
    ]

    const isImage = (file: File) => {
        if (file.type.startsWith("image/")) return true

        const ext = file.name.split(".").pop()?.toLowerCase()
        return !!ext && IMAGE_EXTENSIONS.includes(ext)
    }

    const selectedType = useWatch({control, name: "type"});

    useEffect(() => {
        clearErrors("resource")
    }, [clearErrors]);

    const fileAccept = useMemo(() => {
        if (!selectedType) return undefined;

        if (selectedType === "pdf") return FILE_ACCEPT_MAP.PDF;
        if (selectedType === "image") return FILE_ACCEPT_MAP.Image;
        if (selectedType === "docs") return FILE_ACCEPT_MAP.Word;
        if (selectedType === "excel") return FILE_ACCEPT_MAP.Excel;

        return undefined;
    }, [selectedType, FILE_ACCEPT_MAP]);

    // Form Submission
    const onSubmit = (data: FormSchema) => {
        mutate(data);
    };

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];

        if (!file) return;

        if (selectedType === "PDF" && file.type !== "application/pdf") {
            setError("resource", {
                type: "manual",
                message: "Only PDF files are allowed",
            });
            event.target.value = "";
            return;
        }
        if (selectedType === "Image" && !isImage(file)) {
            setError("resource", {
                type: "manual",
                message: "Only Image files are allowed",
            });
            event.target.value = "";
            return;
        }
        if (selectedType === "Other" && (file.type.startsWith("image/") || file.type === ("application/pdf"))) {
            setError("resource", {
                type: "manual",
                message: "Images and PDFs are not allowed",
            });
            event.target.value = "";
            return;
        }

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
            // form.setValue("resource", file as File);
        } else {
            setUploadProgress(0);
            setIsUploading(false);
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

    // Reset all steps and form data
    const resetAll = () => {
        setIsComplete(false);
        onCompleteChange?.(false);

        reset(defaultValues);

        setUploadProgress(0);
        setIsUploading(false);
        setUploaded(false);

        if (uploadIntervalRef.current) {
            clearInterval(uploadIntervalRef.current);
            uploadIntervalRef.current = null;
        }
    }

    return (
        <div className={cn("contents", className)}>
            {!isComplete ? (
                <>
                    {/* Form */}
                    <AnimatePresence mode="wait">
                        <MotionDiv
                            animate="visible"
                            exit="exit"
                            transition={{duration: 0.3}}
                        >
                            <form
                                onSubmit={handleSubmit(onSubmit)}
                                className="space-y-4"
                            >
                                <FieldGroup>
                                    <FieldSet>
                                        <div className="space-y-2">
                                            <Controller
                                                name="name"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <Field data-invalid={fieldState.invalid}>
                                                        <FieldLabel>Resource Name</FieldLabel>
                                                        <Input
                                                            {...field}
                                                            id="name"
                                                            placeholder="Enter resource name"
                                                            disabled={isPending || isUploading}
                                                            aria-invalid={fieldState.invalid}
                                                            aria-describedby={
                                                                fieldState.invalid ? "name-error" : undefined
                                                            }
                                                        />
                                                        {fieldState.invalid && (
                                                            <FieldError
                                                                id="name-error"
                                                                errors={[fieldState.error]}
                                                                className="form-error"
                                                            />
                                                        )}
                                                    </Field>
                                                )}/>
                                        </div>

                                        <div className="space-y-2">
                                            <Controller
                                                name="type"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <Field data-invalid={fieldState.invalid}>
                                                        <FieldLabel>Resource Type</FieldLabel>
                                                        <Select
                                                            name={field.name}
                                                            value={field.value ?? undefined}
                                                            disabled={isPending || isUploading}
                                                            onValueChange={(value) => {
                                                                field.onChange(value);
                                                            }}
                                                        >
                                                            <SelectTrigger
                                                                id="type-trigger"
                                                                aria-invalid={fieldState.invalid}
                                                            >
                                                                <SelectValue placeholder="Select type"/>
                                                                <SelectContent>
                                                                    {resourceTypes.map((r) => (
                                                                        <SelectItem key={r.value}
                                                                                    value={r.value}>{r.label}</SelectItem>
                                                                    ))}
                                                                </SelectContent>
                                                            </SelectTrigger>
                                                        </Select>
                                                        {fieldState.invalid && (
                                                            <FieldError
                                                                id="type-error"
                                                                errors={[fieldState.error]}
                                                                className="form-error"
                                                            />
                                                        )}
                                                    </Field>
                                                )}/>
                                        </div>

                                        <div className="space-y-2">
                                            <Controller
                                                name="resource"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <Field data-invalid={fieldState.invalid}>
                                                        <FieldLabel>Upload File</FieldLabel>
                                                        <Input
                                                            id="resource"
                                                            type="file"
                                                            accept={fileAccept}
                                                            placeholder="Upload the file"
                                                            aria-invalid={fieldState.invalid}
                                                            disabled={isUploading || !selectedType}
                                                            aria-describedby={
                                                                fieldState.invalid ? "resource-error" : undefined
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
                                                                <Progress value={uploadProgress}
                                                                          className="h-2"/>
                                                            </div>
                                                        )}
                                                        {fieldState.invalid && (
                                                            <FieldError
                                                                id="resource-error"
                                                                errors={[fieldState.error]}
                                                                className="form-error"
                                                            />
                                                        )}
                                                    </Field>
                                                )}/>
                                        </div>
                                    </FieldSet>
                                </FieldGroup>

                                <div className="flex flex-col items-end gap-3 pt-4">
                                    <Button
                                        className="cursor-pointer"
                                        type="submit"
                                        disabled={isPending || isUploading || !isOnline}
                                    >
                                        {isPending ? (
                                            <>
                                                <CustomLoader/>&nbsp;Uploading...
                                            </>
                                        ) : (
                                            "Upload Resource"
                                        )}
                                    </Button>
                                    {!isOnline && (
                                        <p className="text-xs text-yellow-600 font-medium">
                                            You must be online to perform this action
                                        </p>
                                    )}
                                </div>
                            </form>
                        </MotionDiv>
                    </AnimatePresence>
                </>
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
                    <h2 className="text-2xl font-bold mb-2">Resource Uploaded!</h2>
                    <p className="text-muted-foreground mb-6">
                        The Resource has been successfully uploaded.
                    </p>
                    <Button
                        className="cursor-pointer"
                        onClick={resetAll}
                    >
                        Upload Another
                    </Button>
                </MotionDiv>
            )}
        </div>
    )
}
export default UploadResourceForm
