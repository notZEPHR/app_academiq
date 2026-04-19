"use client";

import React, {useRef, useState} from "react";
import {AnimatePresence, MotionDiv} from "@/app/(root)/_components/lazy-motion";
import {z} from "zod";
import {Controller, useForm, useWatch} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {capitalizeFirstLetter, cn} from "@/lib/utils";
import {Button} from "@/components/ui/button";
import {Progress} from "@/components/ui/progress";
import {ArrowLeft, ArrowRight, CheckCircle2} from "lucide-react";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet,} from "@/components/ui/field";
import {addApplicationSchema} from "@/lib/formSchemas";
import CustomLoader from "@/components/custom-loader";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {toast} from "sonner";
import {Input} from "@/components/ui/input";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import FileUploader from "@/app/(root)/_components/file-uploader";
import {addApplication} from "@/lib/actions/user-actions";
import {getDepartmentClasses} from "@/lib/actions/db-queries";
import {useNetwork} from "@/components/providers/network-provider";

// Combine all schemas in each step for the final form data
type FormSchema = z.infer<typeof addApplicationSchema>;

// Define the steps
const steps = [
    {
        id: "personal",
        title: "Personal",
        description: "Student's personal information.",
        fields: ["name", "gender", "dateOfBirth", "image"],
    },
    {
        id: "address",
        title: "Address",
        description: "Where does the student live?",
        fields: ["address", "region", "zipCode"],
    },
    {
        id: "guardian1",
        title: "Guardian 1",
        description: "Primary Guardian",
        fields: [
            "guardians.0.name",
            "guardians.0.email",
            "guardians.0.gender",
            "guardians.0.phone",
            "guardians.0.nida",
            "guardians.0.relationship",
            "guardians.0.address",
            "guardians.0.region",
            "guardians.0.zipCode",
        ],
    },
    {
        id: "guardian2",
        title: "Guardian 2",
        description: "Secondary Guardian",
        fields: [
            "guardians.1.name",
            "guardians.1.email",
            "guardians.1.gender",
            "guardians.1.phone",
            "guardians.1.nida",
            "guardians.1.relationship",
            "guardians.1.address",
            "guardians.1.region",
            "guardians.1.zipCode",
        ],
    },
    {
        id: "school",
        title: "School",
        description: "Enter additional school information.",
        fields: ["applicationNumber", "departmentId", "classId"],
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
        digits.slice(0, 4),
        digits.slice(4, 6),
        digits.slice(6, 8),
        digits.slice(8, 13),
        digits.slice(13, 18),
        digits.slice(18, 20),
    ].filter(Boolean);
    return parts.join("-");
};

export default function ApplicationForm() {
    const {isOnline} = useNetwork()
    const [step, setStep] = useState(0);
    const [isComplete, setIsComplete] = useState(false);
    const [previewUrl, setPreviewUrl] = useState<string>("");
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    // Setup form with the current step schema
    const {reset, handleSubmit, control, trigger, setValue} = useForm<FormSchema>({
        resolver: zodResolver(addApplicationSchema),
        defaultValues: {
            name: "",
            gender: undefined,
            dateOfBirth: "",
            address: "",
            region: "",
            zipCode: "",
            guardians: [
                {
                    name: "",
                    phone: "",
                    email: "",
                    nida: "",
                    relationship: undefined,
                    address: "",
                    gender: undefined,
                    region: "",
                    zipCode: ""
                },
                {
                    name: "",
                    phone: "",
                    email: "",
                    nida: "",
                    relationship: undefined,
                    address: "",
                    gender: undefined,
                    region: "",
                    zipCode: ""
                }
            ],
            applicationNumber: "",
            departmentId: "",
            classId: "",
            image: null
        },
    });

    const queryClient = useQueryClient();

    const {data: departmentClasses, isLoading: loadingDepartments} = useQuery({
        queryKey: ['departments', 'classes'],
        queryFn: getDepartmentClasses,
        staleTime: 7 * 24 * 60 * 60 * 1000
    })

    const departments = departmentClasses ?? []
    const selectedDepartment = useWatch({control, name: "departmentId"})

    const selectedDepartmentData = departments?.find((d) => d.id === selectedDepartment)
    const classes = selectedDepartmentData?.classes ?? []

    const {mutate, isPending} = useMutation({
        mutationFn: addApplication,
        mutationKey: ['add-application'],
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: ['applications']});
            setStep(0);
            reset();
            setIsComplete(true);
            toast.success("Application created!")
        },
        onError: (error) => {
            console.error(error)
            toast.error(error.message || "Failed to add application");
        }
    })

    // Calculate progress percentage
    const progress = ((step + 1) / steps.length) * 100;

    type FieldName = keyof FormSchema;

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>, onChange: (file: File | null) => void) => {
        const file = e.target.files?.[0]
        if (file) {
            if (previewUrl.startsWith("blob:")) {
                URL.revokeObjectURL(previewUrl);
            }
            onChange(file);
            setPreviewUrl(URL.createObjectURL(file));
        } else {
            onChange(null)
            setPreviewUrl("")
        }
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
                            <span>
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
                                                                disabled={isPending}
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
                                                                disabled={isPending}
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
                                                                disabled={isPending}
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
                                                                disabled={isPending}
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
                                                                disabled={isPending}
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
                                                                disabled={isPending}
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
                                                                disabled={isPending}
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
                                            {/*NAME*/}
                                            <Controller
                                                name="guardians.0.name"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <div className="flex flex-col gap-2">
                                                        <Field
                                                            data-invalid={fieldState.invalid}
                                                            className="input-group w-full"
                                                        >
                                                            <FieldLabel
                                                                htmlFor="guardians.0.name"
                                                                className="form-label max-w-[47px] font-normal"
                                                            >
                                                                Name
                                                            </FieldLabel>
                                                            <Input
                                                                id="guardians.0.name"
                                                                {...field}
                                                                disabled={isPending}
                                                                className="form-input"
                                                                placeholder=" "
                                                                aria-invalid={fieldState.invalid}
                                                                aria-describedby={
                                                                    fieldState.invalid ? "guardians.0.name-error" : undefined
                                                                }
                                                            />
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="guardians.0.name-error"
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
                                                name="guardians.0.email"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <div className="flex flex-col gap-2">
                                                        <Field
                                                            data-invalid={fieldState.invalid}
                                                            className="input-group w-full"
                                                        >
                                                            <FieldLabel
                                                                htmlFor="guardians.0.email"
                                                                className="form-label max-w-[43px] font-normal"
                                                            >
                                                                Email
                                                            </FieldLabel>
                                                            <Input
                                                                id="guardians.0.email"
                                                                {...field}
                                                                type="email"
                                                                disabled={isPending}
                                                                className="form-input"
                                                                placeholder=" "
                                                                aria-invalid={fieldState.invalid}
                                                                aria-describedby={
                                                                    fieldState.invalid ? "guardians.0.email-error" : undefined
                                                                }
                                                            />
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="guardians.0.email-error"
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
                                                name="guardians.0.gender"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <div className="flex flex-col gap-2">
                                                        <Field
                                                            data-invalid={fieldState.invalid}
                                                            className="input-group w-full"
                                                        >
                                                            <FieldLabel
                                                                htmlFor="guardians.0.gender"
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
                                                                disabled={isPending}
                                                            >
                                                                <SelectTrigger
                                                                    id="guardians.0.gender-trigger"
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
                                                                    id="guardians.0.gender-error"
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
                                                name="guardians.0.nida"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <div className="flex flex-col gap-2">
                                                        <Field
                                                            data-invalid={fieldState.invalid}
                                                            className="input-group w-full"
                                                        >
                                                            <FieldLabel
                                                                htmlFor="guardians.0.nida"
                                                                className="form-label max-w-52 font-normal"
                                                            >
                                                                National Identification Number
                                                            </FieldLabel>
                                                            <Input
                                                                id="guardians.0.nida"
                                                                {...field}
                                                                value={formatNida(field.value || "")}
                                                                onChange={(e) => {
                                                                    const raw = e.target.value.replace(/\D/g, "");
                                                                    field.onChange(raw)
                                                                }}
                                                                disabled={isPending}
                                                                className="form-input"
                                                                placeholder=" "
                                                                aria-invalid={fieldState.invalid}
                                                                aria-describedby={
                                                                    fieldState.invalid ? "guardians.0.nida-error" : undefined
                                                                }
                                                            />
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="guardians.0.nida-error"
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
                                                name="guardians.0.phone"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <div className="flex flex-col gap-2">
                                                        <Field
                                                            data-invalid={fieldState.invalid}
                                                            className="input-group w-full"
                                                        >
                                                            <FieldLabel
                                                                htmlFor="guardians.0.phone"
                                                                className="form-label max-w-[100px] font-normal"
                                                            >
                                                                Phone Number
                                                            </FieldLabel>
                                                            <Input
                                                                id="guardians.0.phone"
                                                                {...field}
                                                                type="tel"
                                                                disabled={isPending}
                                                                className="form-input"
                                                                placeholder=" "
                                                                aria-invalid={fieldState.invalid}
                                                                aria-describedby={
                                                                    fieldState.invalid ? "guardians.0.phone-error" : undefined
                                                                }
                                                            />
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="guardians.0.phone-error"
                                                                    errors={[fieldState.error]}
                                                                    className="form-error"
                                                                />
                                                            )}
                                                        </Field>
                                                    </div>
                                                )}
                                            />

                                            {/*RELATIONSHIP*/}
                                            <Controller
                                                name="guardians.0.relationship"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <div className="flex flex-col gap-2">
                                                        <Field
                                                            data-invalid={fieldState.invalid}
                                                            className="input-group w-full"
                                                        >
                                                            <FieldLabel
                                                                htmlFor="guardians.0.relationship"
                                                                className="form-label max-w-[82px] font-normal"
                                                            >
                                                                Relationship
                                                            </FieldLabel>
                                                            <Select
                                                                name={field.name}
                                                                value={field.value ?? ""}
                                                                onValueChange={(value: "father" | "mother" | "guardian" | "sibling") => {
                                                                    field.onChange(value);
                                                                }}
                                                                disabled={isPending}
                                                            >
                                                                <SelectTrigger
                                                                    id="guardians.0.relationship-trigger"
                                                                    className={`${field.value ? "form-input" : ""}`}
                                                                    aria-invalid={fieldState.invalid}
                                                                >
                                                                    <SelectValue placeholder=""/>
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    <SelectItem value="father">Father</SelectItem>
                                                                    <SelectItem value="mother">Mother</SelectItem>
                                                                    <SelectItem value="guardian">Guardian</SelectItem>
                                                                    <SelectItem value="sibling">Sibling</SelectItem>
                                                                </SelectContent>
                                                            </Select>
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="guardians.0.relationship-error"
                                                                    errors={[fieldState.error]}
                                                                    className="form-error"
                                                                />
                                                            )}
                                                        </Field>
                                                    </div>
                                                )}
                                            />

                                            {/*REGION*/}
                                            <Controller
                                                name="guardians.0.region"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <div className="flex flex-col gap-2">
                                                        <Field
                                                            data-invalid={fieldState.invalid}
                                                            className="input-group w-full"
                                                        >
                                                            <FieldLabel
                                                                htmlFor="guardians.0.region"
                                                                className="form-label max-w-[55px] font-normal"
                                                            >
                                                                Region
                                                            </FieldLabel>
                                                            <Input
                                                                id="guardians.0.region"
                                                                {...field}
                                                                disabled={isPending}
                                                                className="form-input"
                                                                placeholder=" "
                                                                aria-invalid={fieldState.invalid}
                                                                aria-describedby={
                                                                    fieldState.invalid ? "guardians.0.region-error" : undefined
                                                                }
                                                            />
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="guardians.0.region-error"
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
                                                name="guardians.0.address"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <div className="flex flex-col gap-2">
                                                        <Field
                                                            data-invalid={fieldState.invalid}
                                                            className="input-group w-full"
                                                        >
                                                            <FieldLabel
                                                                htmlFor="guardians.0.address"
                                                                className="form-label max-w-[60px] font-normal"
                                                            >
                                                                Address
                                                            </FieldLabel>
                                                            <Input
                                                                id="guardians.0.address"
                                                                {...field}
                                                                disabled={isPending}
                                                                className="form-input"
                                                                placeholder=" "
                                                                aria-invalid={fieldState.invalid}
                                                                aria-describedby={
                                                                    fieldState.invalid ? "guardians.0.address-error" : undefined
                                                                }
                                                            />
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="guardians.0.address-error"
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
                                                name="guardians.0.zipCode"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <div className="flex flex-col gap-2">
                                                        <Field
                                                            data-invalid={fieldState.invalid}
                                                            className="input-group w-full"
                                                        >
                                                            <FieldLabel
                                                                htmlFor="guardians.0.zipCode"
                                                                className="form-label max-w-[65px] font-normal"
                                                            >
                                                                Zip Code
                                                            </FieldLabel>
                                                            <Input
                                                                id="guardians.0.zipCode"
                                                                {...field}
                                                                disabled={isPending}
                                                                className="form-input"
                                                                placeholder=" "
                                                                aria-invalid={fieldState.invalid}
                                                                aria-describedby={
                                                                    fieldState.invalid ? "guardians.0.zipCode-error" : undefined
                                                                }
                                                            />
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="guardians.0.zipCode-error"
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

                                {step === 3 && (
                                    <FieldGroup>
                                        <FieldSet className="grid gap-4 sm:grid-cols-2">
                                            {/*NAME*/}
                                            <Controller
                                                name="guardians.1.name"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <div className="flex flex-col gap-2">
                                                        <Field
                                                            data-invalid={fieldState.invalid}
                                                            className="input-group w-full"
                                                        >
                                                            <FieldLabel
                                                                htmlFor="guardians.1.name"
                                                                className="form-label max-w-[47px] font-normal"
                                                            >
                                                                Name
                                                            </FieldLabel>
                                                            <Input
                                                                id="guardians.1.name"
                                                                {...field}
                                                                disabled={isPending}
                                                                className="form-input"
                                                                placeholder=" "
                                                                aria-invalid={fieldState.invalid}
                                                                aria-describedby={
                                                                    fieldState.invalid ? "guardians.1.name-error" : undefined
                                                                }
                                                            />
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="guardians.1.name-error"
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
                                                name="guardians.1.email"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <div className="flex flex-col gap-2">
                                                        <Field
                                                            data-invalid={fieldState.invalid}
                                                            className="input-group w-full"
                                                        >
                                                            <FieldLabel
                                                                htmlFor="guardians.1.email"
                                                                className="form-label max-w-[43px] font-normal"
                                                            >
                                                                Email
                                                            </FieldLabel>
                                                            <Input
                                                                id="guardians.1.email"
                                                                {...field}
                                                                type="email"
                                                                disabled={isPending}
                                                                className="form-input"
                                                                placeholder=" "
                                                                aria-invalid={fieldState.invalid}
                                                                aria-describedby={
                                                                    fieldState.invalid ? "guardians.1.email-error" : undefined
                                                                }
                                                            />
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="guardians.1.email-error"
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
                                                name="guardians.1.gender"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <div className="flex flex-col gap-2">
                                                        <Field
                                                            data-invalid={fieldState.invalid}
                                                            className="input-group w-full"
                                                        >
                                                            <FieldLabel
                                                                htmlFor="guardians.1.gender"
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
                                                                disabled={isPending}
                                                            >
                                                                <SelectTrigger
                                                                    id="guardians.1.gender-trigger"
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
                                                                    id="guardians.1.gender-error"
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
                                                name="guardians.1.nida"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <div className="flex flex-col gap-2">
                                                        <Field
                                                            data-invalid={fieldState.invalid}
                                                            className="input-group w-full"
                                                        >
                                                            <FieldLabel
                                                                htmlFor="guardians.1.nida"
                                                                className="form-label max-w-52 font-normal"
                                                            >
                                                                National Identification Number
                                                            </FieldLabel>
                                                            <Input
                                                                id="guardians.1.nida"
                                                                {...field}
                                                                value={formatNida(field.value || "")}
                                                                onChange={(e) => {
                                                                    const raw = e.target.value.replace(/\D/g, "");
                                                                    field.onChange(raw)
                                                                }}
                                                                disabled={isPending}
                                                                className="form-input"
                                                                placeholder=" "
                                                                aria-invalid={fieldState.invalid}
                                                                aria-describedby={
                                                                    fieldState.invalid ? "guardians.1.nida-error" : undefined
                                                                }
                                                            />
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="guardians.1.nida-error"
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
                                                name="guardians.1.phone"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <div className="flex flex-col gap-2">
                                                        <Field
                                                            data-invalid={fieldState.invalid}
                                                            className="input-group w-full"
                                                        >
                                                            <FieldLabel
                                                                htmlFor="guardians.1.phone"
                                                                className="form-label max-w-[100px] font-normal"
                                                            >
                                                                Phone Number
                                                            </FieldLabel>
                                                            <Input
                                                                id="guardians.1.phone"
                                                                {...field}
                                                                type="tel"
                                                                disabled={isPending}
                                                                className="form-input"
                                                                placeholder=" "
                                                                aria-invalid={fieldState.invalid}
                                                                aria-describedby={
                                                                    fieldState.invalid ? "guardians.1.phone-error" : undefined
                                                                }
                                                            />
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="guardians.1.phone-error"
                                                                    errors={[fieldState.error]}
                                                                    className="form-error"
                                                                />
                                                            )}
                                                        </Field>
                                                    </div>
                                                )}
                                            />

                                            {/*RELATIONSHIP*/}
                                            <Controller
                                                name="guardians.1.relationship"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <div className="flex flex-col gap-2">
                                                        <Field
                                                            data-invalid={fieldState.invalid}
                                                            className="input-group w-full"
                                                        >
                                                            <FieldLabel
                                                                htmlFor="guardians.1.relationship"
                                                                className="form-label max-w-[82px] font-normal"
                                                            >
                                                                Relationship
                                                            </FieldLabel>
                                                            <Select
                                                                name={field.name}
                                                                value={field.value ?? ""}
                                                                onValueChange={(value: "father" | "mother" | "guardian" | "sibling") => {
                                                                    field.onChange(value);
                                                                }}
                                                                disabled={isPending}
                                                            >
                                                                <SelectTrigger
                                                                    id="guardians.1.relationship-trigger"
                                                                    className={`${field.value ? "form-input" : ""}`}
                                                                    aria-invalid={fieldState.invalid}
                                                                >
                                                                    <SelectValue placeholder=""/>
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    <SelectItem value="father">Father</SelectItem>
                                                                    <SelectItem value="mother">Mother</SelectItem>
                                                                    <SelectItem value="guardian">Guardian</SelectItem>
                                                                    <SelectItem value="sibling">Sibling</SelectItem>
                                                                </SelectContent>
                                                            </Select>
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="guardians.1.relationship-error"
                                                                    errors={[fieldState.error]}
                                                                    className="form-error"
                                                                />
                                                            )}
                                                        </Field>
                                                    </div>
                                                )}
                                            />

                                            {/*REGION*/}
                                            <Controller
                                                name="guardians.1.region"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <div className="flex flex-col gap-2">
                                                        <Field
                                                            data-invalid={fieldState.invalid}
                                                            className="input-group w-full"
                                                        >
                                                            <FieldLabel
                                                                htmlFor="guardians.1.region"
                                                                className="form-label max-w-[55px] font-normal"
                                                            >
                                                                Region
                                                            </FieldLabel>
                                                            <Input
                                                                id="guardians.1.region"
                                                                {...field}
                                                                disabled={isPending}
                                                                className="form-input"
                                                                placeholder=" "
                                                                aria-invalid={fieldState.invalid}
                                                                aria-describedby={
                                                                    fieldState.invalid ? "guardians.1.region-error" : undefined
                                                                }
                                                            />
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="guardians.1.region-error"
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
                                                name="guardians.1.address"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <div className="flex flex-col gap-2">
                                                        <Field
                                                            data-invalid={fieldState.invalid}
                                                            className="input-group w-full"
                                                        >
                                                            <FieldLabel
                                                                htmlFor="guardians.1.address"
                                                                className="form-label max-w-[60px] font-normal"
                                                            >
                                                                Address
                                                            </FieldLabel>
                                                            <Input
                                                                id="guardians.1.address"
                                                                {...field}
                                                                disabled={isPending}
                                                                className="form-input"
                                                                placeholder=" "
                                                                aria-invalid={fieldState.invalid}
                                                                aria-describedby={
                                                                    fieldState.invalid ? "guardians.1.address-error" : undefined
                                                                }
                                                            />
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="guardians.1.address-error"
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
                                                name="guardians.1.zipCode"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <div className="flex flex-col gap-2">
                                                        <Field
                                                            data-invalid={fieldState.invalid}
                                                            className="input-group w-full"
                                                        >
                                                            <FieldLabel
                                                                htmlFor="guardians.1.zipCode"
                                                                className="form-label max-w-[65px] font-normal"
                                                            >
                                                                Zip Code
                                                            </FieldLabel>
                                                            <Input
                                                                id="guardians.1.zipCode"
                                                                {...field}
                                                                disabled={isPending}
                                                                className="form-input"
                                                                placeholder=" "
                                                                aria-invalid={fieldState.invalid}
                                                                aria-describedby={
                                                                    fieldState.invalid ? "guardians.1.zipCode-error" : undefined
                                                                }
                                                            />
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="guardians.1.zipCode-error"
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

                                {step === 4 && (
                                    <FieldGroup>
                                        <FieldSet className="grid gap-4 sm:grid-cols-2">
                                            {/*APPLICATION NUMBER*/}
                                            <Controller
                                                name="applicationNumber"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <div className="flex flex-col gap-2">
                                                        <Field
                                                            data-invalid={fieldState.invalid}
                                                            className="input-group w-full"
                                                        >
                                                            <FieldLabel
                                                                htmlFor="applicationNumber"
                                                                className="form-label max-w-[135px] font-normal"
                                                            >
                                                                Application Number
                                                            </FieldLabel>
                                                            <Input
                                                                id="applicationNumber"
                                                                {...field}
                                                                disabled={isPending}
                                                                className="form-input"
                                                                placeholder=" "
                                                                aria-invalid={fieldState.invalid}
                                                                aria-describedby={
                                                                    fieldState.invalid ? "application-number-error" : undefined
                                                                }
                                                            />
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="application-number-error"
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
                                                                className="form-label max-w-[75px] font-normal"
                                                            >
                                                                Department
                                                            </FieldLabel>
                                                            <Select
                                                                name={field.name}
                                                                value={field.value ?? ""}
                                                                onValueChange={(value) => {
                                                                    field.onChange(value)
                                                                    setValue("classId", "")
                                                                }}
                                                                disabled={isPending}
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
                                                                            No department found
                                                                        </SelectItem>
                                                                    ) : (
                                                                        departments.map((d) => (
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

                                            {/*CLASS*/}
                                            <Controller
                                                name="classId"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <div className="flex flex-col gap-2">
                                                        <Field
                                                            data-invalid={fieldState.invalid}
                                                            className="input-group w-full"
                                                        >
                                                            <FieldLabel
                                                                htmlFor="classId"
                                                                className="form-label max-w-[50px] font-normal"
                                                            >
                                                                {selectedDepartment ? "Class" : ""}
                                                            </FieldLabel>
                                                            <Select
                                                                name={field.name}
                                                                value={field.value ?? undefined}
                                                                disabled={isPending || !selectedDepartment}
                                                                onValueChange={(value) => {
                                                                    field.onChange(value);
                                                                }}
                                                            >
                                                                <SelectTrigger
                                                                    id="classId-trigger`"
                                                                    className={`${field.value ? "form-input" : ""}`}
                                                                    aria-invalid={fieldState.invalid}
                                                                >
                                                                    <SelectValue placeholder={
                                                                        selectedDepartment
                                                                            ? ""
                                                                            : "Select department first"
                                                                    }/>
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    {classes.length === 0 ? (
                                                                        <SelectItem value="none" disabled>No classes
                                                                            found for this department</SelectItem>
                                                                    ) : (
                                                                        classes.map((cls) => (
                                                                            <SelectItem key={cls.id}
                                                                                        value={cls.id}>{capitalizeFirstLetter(cls.name)}</SelectItem>
                                                                        ))
                                                                    )}
                                                                </SelectContent>
                                                            </Select>
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="class-id-error"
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
                                    <Button className="cursor-pointer" type="submit"
                                            disabled={isPending || !isOnline}>
                                        {step === steps.length - 1 ? (
                                            !isOnline ? (
                                                <p className="text-xs text-yellow-600 font-medium">
                                                    Network error
                                                </p>
                                            ) : isPending ? (
                                                <>
                                                    <CustomLoader/>&nbsp;Submitting...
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
                        Application has been created successfully.
                    </p>
                    <Button
                        className="cursor-pointer"
                        onClick={resetAll}
                    >
                        Start Over
                    </Button>
                </MotionDiv>
            )}
        </div>
    );
}
