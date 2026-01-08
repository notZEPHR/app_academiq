"use client"

import React, {useEffect, useMemo, useRef, useState} from 'react'
import {uploadResourceSchema} from "@/lib/formSchemas";
import {z} from "zod";
import {Controller, useForm} from "react-hook-form";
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

type formSchema = z.infer<typeof uploadResourceSchema>

type UploadResourceFields = keyof formSchema;

type InputType = "text" | "file";

const inputFields: {
    name: UploadResourceFields,
    label: string,
    type: InputType,
    placeholder: string,
}[] = [
    {name: "name", label: "Resource Name", type: "text", placeholder: "Enter resource name"},
    {name: "type", label: "Resource Type", type: "text", placeholder: "Select type"},
    {name: "resource", label: "Upload File", type: "file", placeholder: "Upload the file"},
];

interface ResourceFormProps {
    className?: string;
    onCompleteChange?: (isComplete: boolean) => void;
}

const UploadResourceForm = ({className, onCompleteChange}: ResourceFormProps) => {
    const [isComplete, setIsComplete] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [isUploading, setIsUploading] = useState(false);
    const [uploaded, setUploaded] = useState(false);
    const uploadIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const defaultValues: formSchema = {
        name: "",
        type: "",
        resource: null,
    };

    // Setup form with the current step schema
    const form = useForm<formSchema>({
        resolver: zodResolver(uploadResourceSchema),
        defaultValues,
    });

    const {isSubmitting} = form.formState;

    const FILE_ACCEPT_MAP = {
        PDF: "application/pdf",
        Image: "image/*",
        Other: [
            "text/csv",
            "application/vnd.ms-excel",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "text/plain",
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

    // eslint-disable-next-line react-hooks/incompatible-library
    const selectedType = form.watch("type");

    useEffect(() => {
        form.clearErrors("resource")
    }, [selectedType, form]);

    const fileAccept = useMemo(() => {
        if (!selectedType) return undefined;

        if (selectedType === "PDF") return FILE_ACCEPT_MAP.PDF;
        if (selectedType === "Image") return FILE_ACCEPT_MAP.Image;
        if (selectedType === "Other") return FILE_ACCEPT_MAP.Other;

        return undefined;
    }, [selectedType]);

    // Form Submission
    const onSubmit = async () => {
        await new Promise(resolve => setTimeout(resolve, 1000));

        setIsComplete(true);
        onCompleteChange?.(true);
    };

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];

        if (!file) return;

        if (selectedType === "PDF" && file.type !== "application/pdf") {
            form.setError("resource", {
                type: "manual",
                message: "Only PDF files are allowed",
            });
            event.target.value = "";
            return;
        }
        if (selectedType === "Image" && !isImage(file)) {
            form.setError("resource", {
                type: "manual",
                message: "Only Image files are allowed",
            });
            event.target.value = "";
            return;
        }
        if (selectedType === "Other" && (file.type.startsWith("image/") || file.type === ("application/pdf"))) {
            form.setError("resource", {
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

        form.reset(defaultValues);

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
                                onSubmit={form.handleSubmit(onSubmit)}
                                className="space-y-4"
                            >
                                <FieldGroup>
                                    <FieldSet>
                                        {inputFields.map((i) => (
                                            <div key={i.name} className="space-y-2">
                                                <Controller
                                                    name={i.name as any}
                                                    control={form.control}
                                                    render={({field, fieldState}) => (
                                                        <Field data-invalid={fieldState.invalid}>
                                                            <FieldLabel>{i.label}</FieldLabel>
                                                            {i.name === "type" ? (
                                                                <Select
                                                                    name={field.name}
                                                                    value={field.value ?? undefined}
                                                                    onValueChange={(value) => {
                                                                        field.onChange(value);
                                                                    }}
                                                                >
                                                                    <SelectTrigger
                                                                        id={`${i.name}-trigger`}
                                                                        aria-invalid={fieldState.invalid}
                                                                    >
                                                                        <SelectValue placeholder={i.placeholder}/>
                                                                        <SelectContent>
                                                                            {resourceTypes.map((rt, index) => (
                                                                                <SelectItem key={index}
                                                                                            value={rt}>{rt}</SelectItem>
                                                                            ))}
                                                                        </SelectContent>
                                                                    </SelectTrigger>
                                                                </Select>
                                                            ) : (
                                                                i.name === "resource" ? (
                                                                    <>
                                                                        <Input
                                                                            id={i.name}
                                                                            type="file"
                                                                            accept={fileAccept}
                                                                            placeholder={i.placeholder}
                                                                            aria-invalid={fieldState.invalid}
                                                                            disabled={isUploading || !selectedType}
                                                                            aria-describedby={
                                                                                fieldState.invalid ? `${i.name}-error` : undefined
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
                                                                    </>
                                                                ) : (
                                                                    <Input
                                                                        {...field}
                                                                        id={i.name}
                                                                        type={i.type}
                                                                        placeholder={i.placeholder}
                                                                        aria-invalid={fieldState.invalid}
                                                                        aria-describedby={
                                                                            fieldState.invalid ? `${i.name}-error` : undefined
                                                                        }
                                                                    />
                                                                )
                                                            )}
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id={`${i.name}-error`}
                                                                    errors={[fieldState.error]}
                                                                    className="form-error"
                                                                />
                                                            )}
                                                        </Field>
                                                    )}/>
                                            </div>
                                        ))}
                                    </FieldSet>
                                </FieldGroup>

                                <div className="flex justify-between pt-4">
                                    <Button className="cursor-pointer" type="submit" disabled={isSubmitting}>
                                        {isSubmitting ? (
                                            <>
                                                <CustomLoader/>&nbsp;Uploading...
                                            </>
                                        ) : (
                                            "Upload Resource"
                                        )}
                                    </Button>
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
