"use client";

import React, {useEffect, useRef, useState} from "react";
import {z} from "zod";
import {Controller, useForm, useWatch} from "react-hook-form";
import {AnimatePresence, MotionDiv} from "@/app/(root)/_components/lazy-motion";
import {Button} from "@/components/ui/button";
import {CheckCircle2, Info} from "lucide-react";
import {capitalizeFirstLetter, cn} from "@/lib/utils";

import {Field, FieldError, FieldGroup, FieldLabel, FieldSet,} from "@/components/ui/field";
import {uploadResultSchema} from "@/lib/formSchemas";
import CustomLoader from "@/components/custom-loader";
import {zodResolver} from "@hookform/resolvers/zod";
import {Input} from "@/components/ui/input";
import DownloadTemplateButton from "./download-template-button";
import {Progress} from "@/components/ui/progress";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {addResult} from "@/lib/actions/user-actions";
import {toast} from "sonner";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {getAllClasses} from "@/lib/actions/db-queries";
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger} from "@/components/ui/tooltip";
import {useNetwork} from "@/components/providers/network-provider";
import {useOrganization} from "@/components/providers/organization-provider";

export type ResultsFormData = z.infer<typeof uploadResultSchema>;

interface ResultsFormDataProps {
    className?: string;
    onCompleteChange?: (isComplete: boolean) => void;
}

const defaultValues: ResultsFormData = {
    name: "",
    classId: "",
    results: null,
};

export default function UploadResultForm({
                                             className,
                                             onCompleteChange,
                                         }: ResultsFormDataProps) {
    const {activeOrganization} = useOrganization();
    const {isOnline} = useNetwork();
    const [isComplete, setIsComplete] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [isUploading, setIsUploading] = useState(false);
    const [uploaded, setUploaded] = useState(false);
    const uploadIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const {control, handleSubmit, reset, setValue} = useForm<ResultsFormData>({
        resolver: zodResolver(uploadResultSchema),
        defaultValues,
    });

    const queryClient = useQueryClient()
    const orgId = activeOrganization?.id

    const {data: allClasses, isLoading: loadingClasses} = useQuery({
        queryKey: ['all-classes', orgId],
        queryFn: getAllClasses,
        enabled: !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000,
    })

    const classes = allClasses ?? []
    const selectedClass = useWatch({control, name: "classId"});
    const examName = useWatch({control, name: "name"});

    const {mutate, isPending} = useMutation({
        mutationFn: addResult,
        mutationKey: ["add-result"],
        onSuccess: () => {
            toast.success("Result uploaded successfully!");
            setIsComplete(true);
            onCompleteChange?.(true);
            queryClient.invalidateQueries({queryKey: ["class-results"]});
        },
        onError: (error) => {
            console.error("Error uploading result:", error);
            toast.error("Failed to upload result. Please try again.");
        },
    })
    const onSubmit = (data: ResultsFormData) => {
        mutate(data)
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
        reset(defaultValues);
        setUploadProgress(0);
        setIsUploading(false);
        setUploaded(false)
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
            setValue("results", file as File);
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
                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                            <FieldGroup>
                                <FieldSet>
                                    <div className="grid gap-4 sm:grid-cols-1">
                                        <div className="space-y-2">
                                            <Controller
                                                control={control}
                                                name="name"
                                                render={({field, fieldState}) => (
                                                    <Field data-invalid={fieldState.invalid}>
                                                        <FieldLabel>Exam Type</FieldLabel>
                                                        <Input
                                                            {...field}
                                                            id="name"
                                                            type="text"
                                                            disabled={isUploading || isPending}
                                                            placeholder="e.g. Midterm"
                                                            aria-invalid={fieldState.invalid}
                                                            aria-describedby={
                                                                fieldState.invalid ? "name-error" : undefined
                                                            }
                                                        />
                                                        {fieldState.invalid && (
                                                            <FieldError
                                                                id="name-error"
                                                                errors={[fieldState.error]}
                                                            />
                                                        )}
                                                    </Field>
                                                )}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Controller
                                                control={control}
                                                name="classId"
                                                render={({field, fieldState}) => (
                                                    <Field data-invalid={fieldState.invalid}>
                                                        <FieldLabel>Class</FieldLabel>
                                                        <Select
                                                            name={field.name}
                                                            value={field.value ?? ""}
                                                            onValueChange={(val) => {
                                                                field.onChange(val);
                                                            }}
                                                            disabled={isUploading || isPending}
                                                        >
                                                            <SelectTrigger id="class-trigger" className="w-full">
                                                                <SelectValue placeholder="Select class"/>
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                {loadingClasses ? (
                                                                    <SelectItem value="loading">
                                                                        Loading...
                                                                    </SelectItem>
                                                                ) : (
                                                                    classes.map((cls) => (
                                                                        <SelectItem key={cls.id} value={cls.id}>
                                                                            {capitalizeFirstLetter(cls.name)}
                                                                        </SelectItem>
                                                                    ))
                                                                )}
                                                            </SelectContent>
                                                        </Select>
                                                        {fieldState.invalid && (
                                                            <FieldError
                                                                id="class-id-error"
                                                                errors={[fieldState.error]}
                                                            />
                                                        )}
                                                    </Field>
                                                )}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Controller
                                                control={control}
                                                name="results"
                                                render={({field, fieldState}) => (
                                                    <Field data-invalid={fieldState.invalid}>
                                                        <div className="flex justify-between">
                                                            <FieldLabel>
                                                                Results
                                                                <TooltipProvider>
                                                                    <Tooltip>
                                                                        <TooltipTrigger asChild>
                                                                            <Info
                                                                                className="h-4 w-4 my-1 stroke-primary cursor-help"/>
                                                                        </TooltipTrigger>
                                                                        <TooltipContent>Please download, fill and upload
                                                                            the template</TooltipContent>
                                                                    </Tooltip>
                                                                </TooltipProvider>
                                                            </FieldLabel>
                                                            <DownloadTemplateButton
                                                                selectedClass={selectedClass}
                                                                examName={examName}
                                                                disabled={isUploading || isPending || !isOnline}
                                                            />
                                                        </div>
                                                        <Input
                                                            id="results"
                                                            type="file"
                                                            accept=".xlsx, .xls, .csv"
                                                            placeholder="e.g. Midterm"
                                                            aria-invalid={fieldState.invalid}
                                                            disabled={isUploading || isPending}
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

                                    <div className="flex flex-col items-end gap-3 pt-4">
                                        <Button
                                            type="submit"
                                            className="cursor-pointer"
                                            disabled={isPending || isUploading || !isOnline}
                                        >
                                            {isPending ? (
                                                <>
                                                    <CustomLoader/>
                                                    &nbsp;Uploading...
                                                </>
                                            ) : (
                                                "Upload Results"
                                            )}
                                        </Button>
                                        {!isOnline && (
                                            <p className="text-xs text-yellow-600 font-medium">
                                                You must be online to perform this action
                                            </p>
                                        )}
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
