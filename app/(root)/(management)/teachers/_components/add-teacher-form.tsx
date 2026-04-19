"use client";

import React, {useRef, useState} from "react";
import {AnimatePresence, MotionDiv} from "@/app/(root)/_components/lazy-motion";
import {z} from "zod";
import {Controller, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {capitalizeFirstLetter, cn} from "@/lib/utils";
import {Button} from "@/components/ui/button";
import {Progress} from "@/components/ui/progress";
import {ArrowLeft, ArrowRight, CheckCircle2} from "lucide-react";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet} from "@/components/ui/field";
import {addTeacherSchema,} from "@/lib/formSchemas";
import CustomLoader from "@/components/custom-loader";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {toast} from "sonner";
import {addTeacher} from "@/lib/actions/user-actions";
import {getDepartmentSubjects} from "@/lib/actions/db-queries";
import {Input} from "@/components/ui/input";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import FileUploader from "@/app/(root)/_components/file-uploader";
import {useNetwork} from "@/components/providers/network-provider";

type FormSchema = z.infer<typeof addTeacherSchema>;
// Define the steps
const steps = [
    {
        id: "personal",
        title: "Personal",
        description: "Student's personal information.",
        fields: ["name", "email", "gender", "nida", "phone", "dateOfBirth", "image"],
    },
    {
        id: "address",
        title: "Address",
        description: "Where do you live?",
        fields: ["address", "city", "zipCode"],
    },
    {
        id: "school",
        title: "School",
        description: "Enter your school information.",
        fields: ["hireDate", "department", "subject", "resume"],
    },
];

// Animation variants
const variants = {
    hidden: {opacity: 0, x: 50},
    visible: {opacity: 1, x: 0},
    exit: {opacity: 0, x: -50},
};

const formatNida = (nida: string) => {
    const digits = nida.replace(/\D/g, "");
    const parts = [
        digits.slice(0, 8),
        digits.slice(8, 13),
        digits.slice(13, 18),
        digits.slice(18, 20),
    ].filter(Boolean);
    return parts.join("-");
};

export default function AddTeacherForm({departmentId}: { departmentId?: string }) {
    const [step, setStep] = useState(0);
    const [isComplete, setIsComplete] = useState(false);
    const [previewUrl, setPreviewUrl] = useState<string>("");
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const resumeInputRef = useRef<HTMLInputElement | null>(null);
    const {isOnline} = useNetwork()

    // Setup form with the current step schema
    const {reset, handleSubmit, control, trigger, setValue} = useForm<FormSchema>({
        resolver: zodResolver(addTeacherSchema),
        defaultValues: {
            name: "",
            email: "",
            gender: undefined,
            nida: "",
            phone: "",
            dateOfBirth: "",
            image: null,
            address: "",
            region: "",
            zipCode: "",
            hireDate: "",
            departmentId: departmentId ? departmentId : "",
            resume: null,
        },
    });

    const queryClient = useQueryClient();

    const {data: departmentSubjects, isLoading: loadingDepartments} = useQuery({
        queryKey: ['departments', 'subjects'],
        queryFn: getDepartmentSubjects,
        staleTime: 7 * 24 * 60 * 60 * 1000
    })

    const departments = departmentSubjects ?? []

    const {mutate, isPending} = useMutation({
        mutationFn: addTeacher,
        mutationKey: ['add-teacher'],
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: ['teachers']});
            queryClient.invalidateQueries({queryKey: ['departments']});
            setStep(0);
            reset();
            setIsComplete(true);
            toast.success("Teacher added!")
        },
        onError: (error: any) => {
            console.error("Error adding teacher:", error);
            // toast.error(error.message || "Failed to add teacher");
        }
    })

    // Calculate progress percentage
    const progress = ((step + 1) / steps.length) * 100;

    type FieldName = keyof FormSchema;
    const MAX_FILE_SIZE = 2 * 1024 * 1024;
    const MAX_RESUME_SIZE = 5 * 1024 * 1024;

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>, onChange: (file: File | null) => void) => {
        const file = e.target.files?.[0]
        if (!file) {
            onChange(null)
            setPreviewUrl("")
            return
        }

        if (file.size > MAX_FILE_SIZE) {
            toast.error("File size exceeds 2MB limit.");
            if (fileInputRef.current) {
                fileInputRef.current.value = ""
            }
            onChange(null)
            setPreviewUrl("")
            return
        }

        if (previewUrl.startsWith("blob:")) {
            URL.revokeObjectURL(previewUrl);
        }

        onChange(file);
        setPreviewUrl(URL.createObjectURL(file));
    }

    const handleResumeChange = (e: React.ChangeEvent<HTMLInputElement>, onChange: (file: File | null) => void) => {
        const file = e.target.files?.[0]
        if (!file) {
            onChange(null)
            return
        }

        if (file.size > MAX_RESUME_SIZE) {
            toast.error("File size exceeds 5MB limit.");
            if (fileInputRef.current) {
                fileInputRef.current.value = ""
            }

            onChange(null)
            return
        }
        onChange(file);
    }

    // Validate only the current step when advancing; full validation on final submit
    const onFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (step < steps.length - 1) {
            trigger(steps[step]?.fields as FieldName[]).then((valid) => {
                if (valid) setStep(step + 1);
            });
        } else {
            handleSubmit((data) => mutate(data))();
        }
    };

    // Handle previous step
    const handlePrevStep = () => {
        if (step > 0) {
            setStep(step - 1);
        }
    };

    // Reset all steps and form data
    const resetAll = () => {
        setStep(0);
        setIsComplete(false);
        setPreviewUrl("")
        reset();
    };

    return (
        <div className="w-full max-h-[70vh] overflow-y-auto mx-auto p-6 rounded-lg bg-card/40">
            {!isComplete ? (
                <>
                    {/* Progress bar */}
                    <div className="mb-8">
                        <div className="flex justify-between mb-2">
                          <span className="text-sm font-medium">
                            Step {step + 1} of {steps.length}
                          </span>
                            <span className="text-sm font-medium">
                                {Math.round(progress)}%
                            </span>
                        </div>
                        <Progress value={progress} className="h-2"/>
                    </div>

                    {/* Step indicators */}
                    <div className="flex justify-between mb-8">
                        {steps.map((s, i) => (
                            <div key={s.id} className="flex flex-col items-center">
                                <div
                                    className={cn(
                                        "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold",
                                        i < step
                                            ? "bg-primary text-primary-foreground"
                                            : i === step
                                                ? "bg-primary text-primary-foreground ring-2 ring-primary/30"
                                                : "bg-secondary text-secondary-foreground"
                                    )}
                                >
                                    {i < step ? <CheckCircle2 className="h-4 w-4"/> : i + 1}
                                </div>
                                <span className="text-xs mt-1 hidden sm:block">{s.title}</span>
                            </div>
                        ))}
                    </div>

                    {/* Form */}
                    <AnimatePresence mode="wait">
                        <MotionDiv
                            key={step}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            variants={variants}
                            transition={{duration: 0.3}}
                            className="max-w-5xl"
                        >
                            <div className="mb-6">
                                <h2 className="text-xl font-bold">{steps[step]?.title}</h2>
                                <p className="text-sm text-muted-foreground">
                                    {steps[step]?.description}
                                </p>
                            </div>

                            <form
                                onSubmit={onFormSubmit}
                                className="space-y-4"
                            >
                                {step === 0 && (
                                    <FieldGroup>
                                        <FieldSet className="grid gap-4 sm:grid-cols-2">
                                            {/*NAME*/}
                                            <Controller
                                                name="name"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <div className="flex flex-col gap-2">
                                                        <Field
                                                            data-invalid={fieldState.invalid}
                                                            className="input-group w-full"
                                                        >
                                                            <FieldLabel
                                                                htmlFor="name"
                                                                className="form-label max-w-[47px] font-normal"
                                                            >
                                                                Name
                                                            </FieldLabel>
                                                            <Input
                                                                id="name"
                                                                {...field}
                                                                className="form-input"
                                                                placeholder=" "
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
                                                    </div>
                                                )}
                                            />

                                            {/*EMAIL*/}
                                            <Controller
                                                name="email"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <div className="flex flex-col gap-2">
                                                        <Field
                                                            data-invalid={fieldState.invalid}
                                                            className="input-group w-full"
                                                        >
                                                            <FieldLabel
                                                                htmlFor="email"
                                                                className="form-label max-w-[55px] font-normal"
                                                            >
                                                                Email
                                                            </FieldLabel>
                                                            <Input
                                                                id="email"
                                                                {...field}
                                                                type="email"
                                                                className="form-input"
                                                                placeholder=" "
                                                                aria-invalid={fieldState.invalid}
                                                                aria-describedby={
                                                                    fieldState.invalid ? "email-error" : undefined
                                                                }
                                                            />
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="email-error"
                                                                    errors={[fieldState.error]}
                                                                    className="form-error"
                                                                />
                                                            )}
                                                        </Field>
                                                    </div>
                                                )}
                                            />

                                            {/*GENDER*/}
                                            <Controller
                                                name="gender"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <div className="flex flex-col gap-2">
                                                        <Field
                                                            data-invalid={fieldState.invalid}
                                                            className="input-group w-full"
                                                        >
                                                            <FieldLabel
                                                                htmlFor="gender"
                                                                className="form-label max-w-[55px] font-normal"
                                                            >
                                                                Gender
                                                            </FieldLabel>
                                                            <Select
                                                                name={field.name}
                                                                value={field.value ?? ""}
                                                                onValueChange={(value: "male" | "female") => {
                                                                    field.onChange(value);
                                                                }}
                                                            >
                                                                <SelectTrigger
                                                                    id="gender-trigger"
                                                                    className={`${field.value ? "form-input" : ""}`}
                                                                    aria-invalid={fieldState.invalid}
                                                                >
                                                                    <SelectValue placeholder=" "/>
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    <SelectItem value="male">Male</SelectItem>
                                                                    <SelectItem value="female">Female</SelectItem>
                                                                </SelectContent>
                                                            </Select>
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="gender-error"
                                                                    errors={[fieldState.error]}
                                                                    className="form-error"
                                                                />
                                                            )}
                                                        </Field>
                                                    </div>
                                                )}
                                            />

                                            {/*NIDA*/}
                                            <Controller
                                                name="nida"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <div className="flex flex-col gap-2">
                                                        <Field
                                                            data-invalid={fieldState.invalid}
                                                            className="input-group w-full"
                                                        >
                                                            <FieldLabel
                                                                htmlFor="nida"
                                                                className="form-label max-w-[210px] font-normal"
                                                            >
                                                                National Identification Number
                                                            </FieldLabel>
                                                            <Input
                                                                id="nida"
                                                                {...field}
                                                                value={formatNida(field.value || "")}
                                                                onChange={(e) => {
                                                                    const raw = e.target.value.replace(/\D/g, "");
                                                                    field.onChange(raw)
                                                                }}
                                                                className="form-input"
                                                                placeholder=" "
                                                                aria-invalid={fieldState.invalid}
                                                                aria-describedby={
                                                                    fieldState.invalid ? "nida-error" : undefined
                                                                }
                                                            />
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="nida-error"
                                                                    errors={[fieldState.error]}
                                                                    className="form-error"
                                                                />
                                                            )}
                                                        </Field>
                                                    </div>
                                                )}
                                            />

                                            {/*PHONE*/}
                                            <Controller
                                                name="phone"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <div className="flex flex-col gap-2">
                                                        <Field
                                                            data-invalid={fieldState.invalid}
                                                            className="input-group w-full"
                                                        >
                                                            <FieldLabel
                                                                htmlFor="phone"
                                                                className="form-label max-w-[100px] font-normal"
                                                            >
                                                                Phone Number
                                                            </FieldLabel>
                                                            <Input
                                                                id="phone"
                                                                {...field}
                                                                type="tel"
                                                                className="form-input"
                                                                maxLength={10}
                                                                placeholder=" "
                                                                aria-invalid={fieldState.invalid}
                                                                aria-describedby={
                                                                    fieldState.invalid ? "phone-error" : undefined
                                                                }
                                                            />
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="phone-error"
                                                                    errors={[fieldState.error]}
                                                                    className="form-error"
                                                                />
                                                            )}
                                                        </Field>
                                                    </div>
                                                )}
                                            />

                                            {/*DATE OF BIRTH*/}
                                            <Controller
                                                name="dateOfBirth"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <div className="flex flex-col gap-2">
                                                        <Field
                                                            data-invalid={fieldState.invalid}
                                                            className="input-group w-full"
                                                        >
                                                            <FieldLabel
                                                                htmlFor="dateOfBirth"
                                                                className="form-label max-w-[90px] font-normal"
                                                            >
                                                                Date Of Birth
                                                            </FieldLabel>
                                                            <Input
                                                                id="dateOfBirth"
                                                                {...field}
                                                                type="date"
                                                                className="form-input"
                                                                placeholder=" "
                                                                aria-invalid={fieldState.invalid}
                                                                aria-describedby={
                                                                    fieldState.invalid ? "dateOfBirth-error" : undefined
                                                                }
                                                            />
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="dateOfBirth-error"
                                                                    errors={[fieldState.error]}
                                                                    className="form-error"
                                                                />
                                                            )}
                                                        </Field>
                                                    </div>
                                                )}
                                            />

                                            {/*IMAGE*/}
                                            <Controller
                                                name="image"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <div className="flex flex-col gap-2">
                                                        <Field
                                                            data-invalid={fieldState.invalid}
                                                            className="input-group w-full"
                                                        >
                                                            <FieldLabel
                                                                htmlFor="image"
                                                                className="form-label max-w-[45px] font-normal"
                                                            >
                                                                Photo
                                                            </FieldLabel>
                                                            <Input
                                                                id="image"
                                                                type="file"
                                                                accept="image/jpeg,image/jpg,image/png,image/svg+xml,image/gif"
                                                                ref={fileInputRef}
                                                                className={`${field.value ? "form-input" : ""}`}
                                                                onChange={(e) =>
                                                                    handleImageChange(e, field.onChange)
                                                                }
                                                                aria-invalid={fieldState.invalid}
                                                                aria-describedby={
                                                                    fieldState.invalid ? "image-error" : undefined
                                                                }
                                                            />
                                                            {previewUrl && (
                                                                <FileUploader
                                                                    previewUrl={previewUrl}
                                                                    onRemove={() => {
                                                                        setValue("image", null)
                                                                        if (fileInputRef.current) {
                                                                            fileInputRef.current.value = ""
                                                                        }
                                                                        if (previewUrl.startsWith("blob:")) {
                                                                            URL.revokeObjectURL(previewUrl);
                                                                        }
                                                                        setPreviewUrl("");
                                                                    }}
                                                                />
                                                            )}
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="image-error"
                                                                    errors={[fieldState.error]}
                                                                    className="form-error"
                                                                />
                                                            )}
                                                        </Field>
                                                    </div>
                                                )}
                                            />
                                        </FieldSet>
                                    </FieldGroup>
                                )}

                                {step === 1 && (
                                    <FieldGroup>
                                        <FieldSet className="grid gap-4 sm:grid-cols-2">
                                            {/*REGION*/}
                                            <Controller
                                                name="region"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <div className="flex flex-col gap-2">
                                                        <Field
                                                            data-invalid={fieldState.invalid}
                                                            className="input-group w-full"
                                                        >
                                                            <FieldLabel
                                                                htmlFor="region"
                                                                className="form-label max-w-[55px] font-normal"
                                                            >
                                                                Region
                                                            </FieldLabel>
                                                            <Input
                                                                id="region"
                                                                {...field}
                                                                className="form-input"
                                                                placeholder=" "
                                                                aria-invalid={fieldState.invalid}
                                                                aria-describedby={
                                                                    fieldState.invalid ? "region-error" : undefined
                                                                }
                                                            />
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="region-error"
                                                                    errors={[fieldState.error]}
                                                                    className="form-error"
                                                                />
                                                            )}
                                                        </Field>
                                                    </div>
                                                )}
                                            />

                                            {/*ADDRESS*/}
                                            <Controller
                                                name="address"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <div className="flex flex-col gap-2">
                                                        <Field
                                                            data-invalid={fieldState.invalid}
                                                            className="input-group w-full"
                                                        >
                                                            <FieldLabel
                                                                htmlFor="address"
                                                                className="form-label max-w-[60px] font-normal"
                                                            >
                                                                Address
                                                            </FieldLabel>
                                                            <Input
                                                                id="address"
                                                                {...field}
                                                                className="form-input"
                                                                placeholder=" "
                                                                aria-invalid={fieldState.invalid}
                                                                aria-describedby={
                                                                    fieldState.invalid ? "address-error" : undefined
                                                                }
                                                            />
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="address-error"
                                                                    errors={[fieldState.error]}
                                                                    className="form-error"
                                                                />
                                                            )}
                                                        </Field>
                                                    </div>
                                                )}
                                            />

                                            {/*ZIPCODE */}
                                            <Controller
                                                name="zipCode"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <div className="flex flex-col gap-2">
                                                        <Field
                                                            data-invalid={fieldState.invalid}
                                                            className="input-group w-full"
                                                        >
                                                            <FieldLabel
                                                                htmlFor="zipCode"
                                                                className="form-label max-w-[65px] font-normal"
                                                            >
                                                                Zip Code
                                                            </FieldLabel>
                                                            <Input
                                                                id="zipCode"
                                                                {...field}
                                                                className="form-input"
                                                                placeholder=" "
                                                                aria-invalid={fieldState.invalid}
                                                                aria-describedby={
                                                                    fieldState.invalid ? "zipCode-error" : undefined
                                                                }
                                                            />
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="zipCode-error"
                                                                    errors={[fieldState.error]}
                                                                    className="form-error"
                                                                />
                                                            )}
                                                        </Field>
                                                    </div>
                                                )}
                                            />
                                        </FieldSet>
                                    </FieldGroup>
                                )}

                                {step === 2 && (
                                    <FieldGroup>
                                        <FieldSet className="grid gap-4 sm:grid-cols-2">
                                            {/*HIRE DATE*/}
                                            <Controller
                                                name="hireDate"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <div className="flex flex-col gap-2">
                                                        <Field
                                                            data-invalid={fieldState.invalid}
                                                            className="input-group w-full"
                                                        >
                                                            <FieldLabel
                                                                htmlFor="hireDate"
                                                                className="form-label max-w-[68px] font-normal"
                                                            >
                                                                Hire Date
                                                            </FieldLabel>
                                                            <Input
                                                                id="hireDate"
                                                                {...field}
                                                                type="date"
                                                                disabled={isPending}
                                                                className="form-input"
                                                                placeholder=" "
                                                                aria-invalid={fieldState.invalid}
                                                                aria-describedby={
                                                                    fieldState.invalid ? "hireDate-error" : undefined
                                                                }
                                                            />
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="hireDate-error"
                                                                    errors={[fieldState.error]}
                                                                    className="form-error"
                                                                />
                                                            )}
                                                        </Field>
                                                    </div>
                                                )}
                                            />

                                            {/*DEPARTMENT*/}
                                            <Controller
                                                name="departmentId"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <div className="flex flex-col gap-2">
                                                        <Field
                                                            data-invalid={fieldState.invalid}
                                                            className="input-group w-full"
                                                        >
                                                            <FieldLabel
                                                                htmlFor="departmentId"
                                                                className="form-label max-w-[83px] font-normal"
                                                            >
                                                                Department
                                                            </FieldLabel>
                                                            <Select
                                                                name={field.name}
                                                                value={field.value ?? ""}
                                                                onValueChange={field.onChange}
                                                                disabled={isPending || !!departmentId}
                                                            >
                                                                <SelectTrigger
                                                                    id="department-id-trigger"
                                                                    className={`${field.value ? "form-input" : ""}`}
                                                                    aria-invalid={fieldState.invalid}
                                                                >
                                                                    <SelectValue placeholder=" "/>
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    {loadingDepartments ? (
                                                                        <SelectItem disabled value="loading">
                                                                            Loading...
                                                                        </SelectItem>
                                                                    ) : departments.length === 0 ? (
                                                                        <SelectItem disabled value="none">
                                                                            No departments found
                                                                        </SelectItem>
                                                                    ) : (
                                                                        departments?.map((d) => (
                                                                            <SelectItem key={`${d.id}-${d.name}`}
                                                                                        value={d.id}>{capitalizeFirstLetter(d.name)}</SelectItem>
                                                                        ))
                                                                    )}
                                                                </SelectContent>
                                                            </Select>
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="department-id-error"
                                                                    errors={[fieldState.error]}
                                                                    className="form-error"
                                                                />
                                                            )}
                                                        </Field>
                                                    </div>
                                                )}
                                            />

                                            {/*RESUME*/}
                                            <Controller
                                                name="resume"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <div className="flex flex-col gap-2">
                                                        <Field
                                                            data-invalid={fieldState.invalid}
                                                            className="input-group w-full"
                                                        >
                                                            <FieldLabel
                                                                htmlFor="resume"
                                                                className="form-label max-w-[60px] font-normal"
                                                            >
                                                                Resume
                                                            </FieldLabel>
                                                            <Input
                                                                id="resume"
                                                                type="file"
                                                                accept="application/pdf"
                                                                ref={resumeInputRef}
                                                                disabled={isPending}
                                                                className={`${field.value ? "form-input" : ""}`}
                                                                onChange={(e) =>
                                                                    handleResumeChange(e, field.onChange)
                                                                }
                                                                aria-invalid={fieldState.invalid}
                                                                aria-describedby={
                                                                    fieldState.invalid ? "dateOfBirth-error" : undefined
                                                                }
                                                            />
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="resume-error"
                                                                    errors={[fieldState.error]}
                                                                    className="form-error"
                                                                />
                                                            )}
                                                        </Field>
                                                    </div>
                                                )}
                                            />
                                        </FieldSet>
                                    </FieldGroup>
                                )}

                                <div className="flex justify-between pt-4">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={handlePrevStep}
                                        disabled={step === 0 || isPending}
                                        className={cn(step === 0 && "invisible")}
                                    >
                                        <ArrowLeft className="mr-2 h-4 w-4"/> Back
                                    </Button>

                                    <div className="flex flex-col items-end gap-3 pt-4">
                                        <Button className="cursor-pointer" type="submit"
                                                disabled={isPending || !isOnline}>
                                            {step === steps.length - 1 ? (
                                                isPending ? (
                                                    <>
                                                        <CustomLoader/>
                                                        &nbsp;Submitting...
                                                    </>
                                                ) : (
                                                    "Submit"
                                                )
                                            ) : (
                                                <>
                                                    Next <ArrowRight className="ml-2 h-4 w-4"/>
                                                </>
                                            )}
                                        </Button>
                                        {!isOnline && (
                                            <p className="text-xs text-yellow-600 font-medium">
                                                You must be online to perform this action
                                            </p>
                                        )}
                                    </div>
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
                    <h2 className="text-2xl font-bold mb-2">Form Submitted!</h2>
                    <p className="text-muted-foreground mb-6">
                        Thank you for completing the form. We&apos;ll be in touch soon.
                    </p>
                    <Button className="cursor-pointer" onClick={resetAll}>Start Over</Button>
                </MotionDiv>
            )}
        </div>
    );
}
