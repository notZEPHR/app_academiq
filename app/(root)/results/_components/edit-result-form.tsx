"use client";

import React, {useEffect, useState} from "react";
import {AnimatePresence, motion} from "framer-motion";
import {z} from "zod";
import {Controller, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {cn} from "@/lib/utils";
import {Button} from "@/components/ui/button";
import {CheckCircle2} from "lucide-react";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet,} from "@/components/ui/field";
import {editResultSchema} from "@/lib/formSchemas";
import CustomLoader from "@/components/custom-loader";
import {Input} from "@/components/ui/input";
import {Result} from "@/types/utils";
import FileUpload from "@/components/file-upload";

type FormSchema = z.infer<typeof editResultSchema>;

interface EditResultFormProps {
    className?: string;
    initialData?: Result;
    exams?: string[];
    onCompleteChange?: (isComplete: boolean) => void;
}

export default function EditResultForm({
                                           className,
                                           initialData,
                                           exams = [],
                                           onCompleteChange,
                                       }: EditResultFormProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isComplete, setIsComplete] = useState(false);
    const [uploadedFile, setUploadedFile] = useState<File | null>(null);

    const defaultValues: FormSchema = initialData ? {
        id: initialData.id,
        exam: initialData.exam,
        results: null, // File input, will be handled separately
    } : {
        id: "",
        exam: "",
        results: null,
    };

    const form = useForm<FormSchema>({
        resolver: zodResolver(editResultSchema),
        defaultValues,
    });

    useEffect(() => {
        if (initialData) {
            form.reset({
                id: initialData.id,
                exam: initialData.exam,
                results: null,
            });
        }
    }, [initialData, form]);

    const onSubmit = async (data: FormSchema) => {
        console.log("Updated result data:", data);
        setIsSubmitting(true);
        setTimeout(() => {
            setIsComplete(true);
            setIsSubmitting(false);
            onCompleteChange?.(true);
        }, 1000);
    };

    const resetAll = () => {
        setIsComplete(false);
        onCompleteChange?.(false);
        setUploadedFile(null);
        if (initialData) {
            form.reset({
                id: initialData.id,
                exam: initialData.exam,
                results: null,
            });
        }
    };

    return (
        <div className={cn("w-full mx-auto p-6 rounded-lg bg-card/40", className)}>
            {!isComplete ? (
                <>
                    <AnimatePresence mode="wait">
                        <motion.div
                            initial="hidden"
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
                                        <div className="space-y-2">
                                            <Controller
                                                name="exam"
                                                control={form.control}
                                                render={({field, fieldState}) => (
                                                    <Field data-invalid={fieldState.invalid}>
                                                        <FieldLabel>Exam</FieldLabel>
                                                        <Input
                                                            {...field}
                                                            placeholder="Enter exam name"
                                                            aria-invalid={fieldState.invalid}
                                                            aria-describedby={
                                                                fieldState.invalid ? "exam-error" : undefined
                                                            }
                                                        />
                                                        {fieldState.invalid && (
                                                            <FieldError
                                                                id="exam-error"
                                                                errors={[fieldState.error]}
                                                                className="form-error"
                                                            />
                                                        )}
                                                    </Field>
                                                )}
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Controller
                                                name="results"
                                                control={form.control}
                                                render={({field, fieldState}) => (
                                                    <Field data-invalid={fieldState.invalid}>
                                                        <FieldLabel>Results File (Excel)</FieldLabel>
                                                        <FileUpload
                                                            className="w-full h-32 rounded-md border"
                                                            acceptedFileTypes={[
                                                                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                                                                "application/vnd.ms-excel",
                                                                ".xlsx",
                                                                ".xls"
                                                            ]}
                                                            maxFileSize={10 * 1024 * 1024}
                                                            currentFile={uploadedFile}
                                                            previewUrl={undefined}
                                                            onFileRemove={() => {
                                                                setUploadedFile(null);
                                                                field.onChange(null);
                                                            }}
                                                            onUploadSuccess={(file) => {
                                                                setUploadedFile(file);
                                                                field.onChange(file);
                                                            }}
                                                            onUploadError={() => {
                                                                // Error handling is done by FileUpload component
                                                            }}
                                                            validateFile={(file) => {
                                                                const validTypes = [
                                                                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                                                                    "application/vnd.ms-excel"
                                                                ];
                                                                const validExtensions = [".xlsx", ".xls"];
                                                                const fileName = file.name.toLowerCase();
                                                                const hasValidExtension = validExtensions.some(ext => fileName.endsWith(ext));
                                                                const hasValidType = validTypes.includes(file.type);

                                                                if (!hasValidType && !hasValidExtension) {
                                                                    return {
                                                                        code: "invalid_type",
                                                                        message: "Please select an Excel file (.xlsx or .xls)",
                                                                    };
                                                                }
                                                                return null;
                                                            }}
                                                        />
                                                        {fieldState.invalid && (
                                                            <FieldError
                                                                id="results-error"
                                                                errors={[fieldState.error]}
                                                                className="form-error"
                                                            />
                                                        )}
                                                        <p className="text-xs text-muted-foreground mt-1">
                                                            Upload an Excel file containing exam results
                                                        </p>
                                                    </Field>
                                                )}
                                            />
                                        </div>
                                    </FieldSet>
                                </FieldGroup>

                                <div className="flex justify-end gap-3 pt-4">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="cursor-pointer"
                                        onClick={resetAll}
                                        disabled={isSubmitting}
                                    >
                                        Reset
                                    </Button>
                                    <Button className="cursor-pointer" type="submit" disabled={isSubmitting}>
                                        {isSubmitting ? (
                                            <>
                                                <CustomLoader/>&nbsp;Updating...
                                            </>
                                        ) : (
                                            "Update Results"
                                        )}
                                    </Button>
                                </div>
                            </form>
                        </motion.div>
                    </AnimatePresence>
                </>
            ) : (
                <motion.div
                    initial={{opacity: 0, scale: 0.9}}
                    animate={{opacity: 1, scale: 1}}
                    transition={{duration: 0.5}}
                    className="text-center py-10"
                >
                    <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4">
                        <CheckCircle2 className="h-8 w-8 text-primary"/>
                    </div>
                    <h2 className="text-2xl font-bold mb-2">Results Updated!</h2>
                    <p className="text-muted-foreground mb-6">
                        The results have been successfully updated.
                    </p>
                    <Button
                        className="cursor-pointer"
                        onClick={resetAll}
                    >
                        Edit Again
                    </Button>
                </motion.div>
            )}
        </div>
    );
}

