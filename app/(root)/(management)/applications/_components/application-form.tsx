"use client";

import React, {useEffect, useRef, useState} from "react";
import {z} from "zod";
import {Control, Controller, useForm, UseFormSetValue, useWatch,} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {toast} from "sonner";
import {ArrowLeft, ArrowRight, CheckCircle2, Loader2, Search, UserCheck, X,} from "lucide-react";

import {AnimatePresence, MotionDiv} from "@/app/(root)/_components/lazy-motion";
import {capitalizeFirstLetter, cn, revertPhoneNumber} from "@/lib/utils";
import {Button} from "@/components/ui/button";
import {Progress} from "@/components/ui/progress";
import {Input} from "@/components/ui/input";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue,} from "@/components/ui/select";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet,} from "@/components/ui/field";
import FileUploader from "@/app/(root)/_components/file-uploader";
import CustomLoader from "@/components/custom-loader";
import {addApplicationSchema} from "@/lib/formSchemas";
import {addApplication} from "@/lib/actions/user-actions";
import {getDepartmentClasses, getGuardianByNida} from "@/lib/actions/db-queries";
import {useNetwork} from "@/components/providers/network-provider";
import {Guardian} from "@/types/utils";
import {useOrganization} from "@/components/providers/organization-provider";


type FormSchema = z.infer<typeof addApplicationSchema>;

const guardianFields = (i: 0 | 1) =>
    [
        `guardians.${i}.existing`,
        `guardians.${i}.guardianId`,
        `guardians.${i}.nida`,
        `guardians.${i}.name`,
        `guardians.${i}.email`,
        `guardians.${i}.gender`,
        `guardians.${i}.phone`,
        `guardians.${i}.relationship`,
        `guardians.${i}.address`,
        `guardians.${i}.region`,
        `guardians.${i}.zipCode`,
    ] as const;

const STEPS = [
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
        description: "Primary guardian — required.",
        fields: guardianFields(0),
    },
    {
        id: "guardian2",
        title: "Guardian 2",
        description: "Secondary guardian — required.",
        fields: guardianFields(1),
    },
    {
        id: "school",
        title: "School",
        description: "Department and class placement.",
        fields: ["applicationNumber", "departmentId", "classId"],
    },
];

const STEP_VARIANTS = {
    hidden: {opacity: 0, x: 50},
    visible: {opacity: 1, x: 0},
    exit: {opacity: 0, x: -50},
};

const GUARDIAN_DEFAULT = {
    existing: false as const,
    guardianId: "",
    name: "",
    phone: "",
    email: "",
    nida: "",
    relationship: undefined,
    address: "",
    gender: undefined,
    region: "",
    zipCode: "",
};


const formatNida = (value: string) => {
    const d = value.replace(/\D/g, "");
    return [
        d.slice(0, 4),
        d.slice(4, 6),
        d.slice(6, 8),
        d.slice(8, 13),
        d.slice(13, 18),
        d.slice(18, 20),
    ]
        .filter(Boolean)
        .join("-");
};

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
    labelWidth: string;
    id: string;
    error?: { message?: string };
}

function FormInput({label, labelWidth, id, error, ...inputProps}: FormInputProps) {
    return (
        <Field data-invalid={!!error} className="input-group w-full">
            <FieldLabel htmlFor={id} className={`form-label ${labelWidth} font-normal`}>
                {label}
            </FieldLabel>
            <Input
                id={id}
                className="form-input"
                placeholder=" "
                aria-invalid={!!error}
                {...inputProps}
            />
            {error && (
                <FieldError id={`${id}-error`} errors={[error]} className="form-error"/>
            )}
        </Field>
    );
}

interface FormSelectProps {
    label: string;
    labelWidth: string;
    id: string;
    error?: { message?: string };
    value: string;
    onValueChange: (value: string) => void;
    disabled?: boolean;
    placeholder?: string;
    children: React.ReactNode;
}

function FormSelect({
                        label,
                        labelWidth,
                        id,
                        error,
                        value,
                        onValueChange,
                        disabled,
                        placeholder = " ",
                        children,
                    }: FormSelectProps) {
    return (
        <Field data-invalid={!!error} className="input-group w-full">
            <FieldLabel
                htmlFor={`${id}-trigger`}
                className={`form-label ${labelWidth} font-normal`}
            >
                {label}
            </FieldLabel>
            <Select value={value} onValueChange={onValueChange} disabled={disabled}>
                <SelectTrigger
                    id={`${id}-trigger`}
                    className={value ? "form-input" : ""}
                    aria-invalid={!!error}
                >
                    <SelectValue placeholder={placeholder}/>
                </SelectTrigger>
                <SelectContent>{children}</SelectContent>
            </Select>
            {error && (
                <FieldError id={`${id}-error`} errors={[error]} className="form-error"/>
            )}
        </Field>
    );
}

interface GuardianSearchPanelProps {
    index: 0 | 1;
    control: Control<FormSchema>;
    setValue: UseFormSetValue<FormSchema>;
    isPending: boolean;
    orgId?: string;
}

function GuardianSearchPanel({
                                 index,
                                 control,
                                 setValue,
                                 isPending,
                                 orgId,
                             }: GuardianSearchPanelProps) {
    const [nidaInput, setNidaInput] = useState("");
    const [queryNida, setQueryNida] = useState<string | null>(null);
    const [confirmed, setConfirmed] = useState<Omit<Guardian, "image" | "relationship"> | null>(null);

    // Read current form values so we can restore confirmed state if the user
    // navigated away and came back (AnimatePresence remounts the step).
    const currentGuardian = useWatch({
        control,
        name: `guardians.${index}`,
    });

    useEffect(() => {
        if (
            currentGuardian?.existing &&
            currentGuardian?.guardianId &&
            !confirmed
        ) {
            setConfirmed({
                id: currentGuardian.guardianId,
                name: currentGuardian.name ?? "",
                email: currentGuardian.email ?? "",
                phone: revertPhoneNumber(currentGuardian.phone) ?? "",
                nida: currentGuardian.nida ?? "",
                gender: currentGuardian.gender ?? "male",
                address: currentGuardian.address ?? "",
                region: currentGuardian.region ?? "",
                zipCode: currentGuardian.zipCode ?? "",
            });
        }
        // Only run on mount to restore state
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const {
        data,
        isLoading: isSearching,
        isError: searchFailed,
        error: searchError,
    } = useQuery({
        queryKey: ["guardian-nida", orgId, queryNida],
        queryFn: ({queryKey}) => {
            const guardianNida = queryKey[1];
            if (!queryNida || !guardianNida || typeof guardianNida !== "string") return null;
            return getGuardianByNida(queryNida)
        },
        enabled: !!queryNida && !!orgId,
        retry: false,
        staleTime: 5 * 60 * 1000,
    });

    const found = data?.[0]

    const handleSearch = () => {
        const raw = nidaInput.replace(/\D/g, "");
        if (raw.length !== 20) {
            toast.error("Please enter a valid 20-digit NIDA number.");
            return;
        }
        setConfirmed(null);
        setQueryNida(raw);
    };

    const hydrateForm = (guardian: Omit<Guardian, "image" | "relationship">) => {
        const g = `guardians.${index}` as const;
        setValue(`${g}.guardianId`, guardian.id);
        setValue(`${g}.name`, guardian.name);
        setValue(`${g}.email`, guardian.email);
        setValue(`${g}.phone`, revertPhoneNumber(guardian.phone));
        setValue(`${g}.nida`, guardian.nida);
        setValue(`${g}.gender`, guardian.gender as "male" | "female");
        setValue(`${g}.address`, guardian.address);
        setValue(`${g}.region`, guardian.region);
        setValue(`${g}.zipCode`, guardian.zipCode);
    };

    const handleConfirm = (guardian: Omit<Guardian, "image" | "relationship">) => {
        setConfirmed(guardian);
        hydrateForm(guardian);
    };

    const handleClear = () => {
        setConfirmed(null);
        setQueryNida(null);
        setNidaInput("");
        const g = `guardians.${index}` as const;
        setValue(`${g}.guardianId`, "");
        setValue(`${g}.nida`, "");
    };

    // ── Confirmed state ───────────────────────────────────────────────────────
    if (confirmed) {
        return (
            <div className="space-y-4">
                {/* Confirmed guardian card */}
                <div className="rounded-lg border border-primary/30 bg-primary/5 p-4">
                    <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                            <div
                                className="shrink-0 h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                                <UserCheck className="h-5 w-5 text-primary"/>
                            </div>
                            <div className="min-w-0">
                                <p className="font-medium capitalize truncate">{confirmed.name}</p>
                                <p className="text-sm text-muted-foreground truncate">{confirmed.email}</p>
                                <p className="text-sm text-muted-foreground">{revertPhoneNumber(confirmed.phone)}</p>
                                <p className="text-xs text-muted-foreground font-mono">
                                    {formatNida(confirmed.nida)}
                                </p>
                            </div>
                        </div>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={handleClear}
                            disabled={isPending}
                            className="shrink-0 text-muted-foreground hover:text-destructive"
                            title="Remove and search again"
                        >
                            <X className="h-4 w-4"/>
                        </Button>
                    </div>
                </div>

                {/* Relationship is still required even for an existing guardian */}
                <Controller
                    name={`guardians.${index}.relationship`}
                    control={control}
                    render={({field, fieldState}) => (
                        <FormSelect
                            label="Relationship to student"
                            labelWidth="max-w-[145px]"
                            id={`guardians.${index}.relationship`}
                            error={fieldState.error}
                            value={field.value ?? ""}
                            onValueChange={field.onChange}
                            disabled={isPending}
                        >
                            <SelectItem value="father">Father</SelectItem>
                            <SelectItem value="mother">Mother</SelectItem>
                            <SelectItem value="guardian">Guardian</SelectItem>
                            <SelectItem value="sibling">Sibling</SelectItem>
                        </FormSelect>
                    )}
                />
            </div>
        );
    }

    // ── Search state ─────────────────────────────────────────────────────────
    return (
        <div className="space-y-4">
            {/* NIDA search row */}
            <div className="flex gap-2">
                <Input
                    value={formatNida(nidaInput)}
                    onChange={(e) => {
                        // Allow user to re-search after a previous attempt
                        if (queryNida) setQueryNida(null);
                        setNidaInput(e.target.value.replace(/\D/g, ""));
                    }}
                    placeholder="Enter 20-digit NIDA number"
                    disabled={isPending || isSearching}
                    maxLength={26} // 20 digits + 5 dashes
                    className="flex-1 font-mono"
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            e.preventDefault();
                            handleSearch();
                        }
                    }}
                />
                <Button
                    type="button"
                    variant="outline"
                    onClick={handleSearch}
                    disabled={isPending || isSearching}
                    className="shrink-0 cursor-pointer"
                >
                    {isSearching ? (
                        <Loader2 className="h-4 w-4 animate-spin"/>
                    ) : (
                        <Search className="h-4 w-4"/>
                    )}
                    <span className="ml-2 hidden sm:inline">
            {isSearching ? "Searching…" : "Search"}
          </span>
                </Button>
            </div>

            {/* Error state */}
            {(searchFailed || data?.length === 0) && (
                <p className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                    {(searchError as Error)?.message ??
                        "No guardian found with that NIDA. Double-check the number and try again."}
                </p>
            )}

            {/* Found-but-not-yet-confirmed card */}
            {found && !confirmed && (
                <div className="rounded-lg border bg-card p-4 space-y-3">
                    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Guardian found
                    </p>
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="shrink-0 h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                                <UserCheck className="h-5 w-5 text-muted-foreground"/>
                            </div>
                            <div className="min-w-0">
                                <p className="font-medium capitalize truncate">{found.name}</p>
                                <p className="text-sm text-muted-foreground truncate">{found.email}</p>
                                <p className="text-sm text-muted-foreground">{found.phone}</p>
                            </div>
                        </div>
                        <Button
                            type="button"
                            size="sm"
                            onClick={() => handleConfirm(found)}
                            disabled={isPending}
                            className="shrink-0 cursor-pointer"
                        >
                            Use
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// GuardianFormFields — all fields for a brand-new guardian
// ─────────────────────────────────────────────────────────────────────────────

function GuardianFormFields({
                                index,
                                control,
                                isPending,
                            }: {
    index: 0 | 1;
    control: Control<FormSchema>;
    isPending: boolean;
}) {
    // Helper to build the field path string
    const p = (f: string) => `guardians.${index}.${f}` as any;

    return (
        <FieldSet className="grid gap-4 sm:grid-cols-2">
            <Controller
                name={p("name")}
                control={control}
                render={({field, fieldState}) => (
                    <FormInput
                        label="Name"
                        labelWidth="max-w-[47px]"
                        id={p("name")}
                        error={fieldState.error}
                        disabled={isPending}
                        {...field}
                    />
                )}
            />

            <Controller
                name={p("email")}
                control={control}
                render={({field, fieldState}) => (
                    <FormInput
                        label="Email"
                        labelWidth="max-w-[43px]"
                        id={p("email")}
                        type="email"
                        error={fieldState.error}
                        disabled={isPending}
                        {...field}
                    />
                )}
            />

            <Controller
                name={p("gender")}
                control={control}
                render={({field, fieldState}) => (
                    <FormSelect
                        label="Gender"
                        labelWidth="max-w-[55px]"
                        id={p("gender")}
                        error={fieldState.error}
                        value={field.value ?? ""}
                        onValueChange={field.onChange}
                        disabled={isPending}
                    >
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                    </FormSelect>
                )}
            />

            <Controller
                name={p("nida")}
                control={control}
                render={({field, fieldState}) => (
                    <FormInput
                        label="National ID (NIDA)"
                        labelWidth="max-w-[130px]"
                        id={p("nida")}
                        error={fieldState.error}
                        disabled={isPending}
                        value={formatNida(field.value || "")}
                        onChange={(e) => field.onChange(e.target.value.replace(/\D/g, ""))}
                        maxLength={26}
                    />
                )}
            />

            <Controller
                name={p("phone")}
                control={control}
                render={({field, fieldState}) => (
                    <FormInput
                        label="Phone Number"
                        labelWidth="max-w-[100px]"
                        id={p("phone")}
                        type="tel"
                        error={fieldState.error}
                        disabled={isPending}
                        {...field}
                    />
                )}
            />

            <Controller
                name={p("relationship")}
                control={control}
                render={({field, fieldState}) => (
                    <FormSelect
                        label="Relationship"
                        labelWidth="max-w-[82px]"
                        id={p("relationship")}
                        error={fieldState.error}
                        value={field.value ?? ""}
                        onValueChange={field.onChange}
                        disabled={isPending}
                    >
                        <SelectItem value="father">Father</SelectItem>
                        <SelectItem value="mother">Mother</SelectItem>
                        <SelectItem value="guardian">Guardian</SelectItem>
                        <SelectItem value="sibling">Sibling</SelectItem>
                    </FormSelect>
                )}
            />

            <Controller
                name={p("region")}
                control={control}
                render={({field, fieldState}) => (
                    <FormInput
                        label="Region"
                        labelWidth="max-w-[55px]"
                        id={p("region")}
                        error={fieldState.error}
                        disabled={isPending}
                        {...field}
                    />
                )}
            />

            <Controller
                name={p("address")}
                control={control}
                render={({field, fieldState}) => (
                    <FormInput
                        label="Address"
                        labelWidth="max-w-[60px]"
                        id={p("address")}
                        error={fieldState.error}
                        disabled={isPending}
                        {...field}
                    />
                )}
            />

            <Controller
                name={p("zipCode")}
                control={control}
                render={({field, fieldState}) => (
                    <FormInput
                        label="Zip Code"
                        labelWidth="max-w-[65px]"
                        id={p("zipCode")}
                        error={fieldState.error}
                        disabled={isPending}
                        {...field}
                    />
                )}
            />
        </FieldSet>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// GuardianStep — composes the toggle + either search panel or full form
// ─────────────────────────────────────────────────────────────────────────────

function GuardianStep({
                          index,
                          control,
                          setValue,
                          isPending,
                          orgId
                      }: {
    index: 0 | 1;
    control: Control<FormSchema>;
    setValue: UseFormSetValue<FormSchema>;
    isPending: boolean;
    orgId?: string;
}) {
    const isExisting: boolean =
        useWatch({control, name: `guardians.${index}.existing`}) ?? false;

    const handleToggle = (checked: boolean) => {
        setValue(`guardians.${index}.existing`, checked);
        if (!checked) {
            // Wipe any hydrated guardian data when switching back to manual entry
            setValue(`guardians.${index}.guardianId`, "");
            setValue(`guardians.${index}.nida`, "");
        }
    };

    return (
        <FieldGroup>
            {/* ── Existing / new toggle ─────────────────────────────────────── */}
            <div className="flex items-center gap-3 mb-6 px-3 py-2.5 rounded-lg bg-muted/40">
                <input
                    type="checkbox"
                    id={`guardian-${index}-existing`}
                    checked={isExisting}
                    onChange={(e) => handleToggle(e.target.checked)}
                    disabled={isPending}
                    className="h-4 w-4 rounded border-input accent-primary cursor-pointer"
                />
                <label
                    htmlFor={`guardian-${index}-existing`}
                    className="text-sm cursor-pointer select-none leading-snug"
                >
                    This guardian already has an account in the system
                </label>
            </div>

            {/* ── Panel ────────────────────────────────────────────────────────── */}
            {isExisting ? (
                <GuardianSearchPanel
                    orgId={orgId}
                    index={index}
                    control={control}
                    setValue={setValue}
                    isPending={isPending}
                />
            ) : (
                <GuardianFormFields
                    index={index}
                    control={control}
                    isPending={isPending}
                />
            )}
        </FieldGroup>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// ApplicationForm (main export)
// ─────────────────────────────────────────────────────────────────────────────

export default function ApplicationForm() {
    const {activeOrganization} = useOrganization()
    const {isOnline} = useNetwork();
    const [step, setStep] = useState(0);
    const [isComplete, setIsComplete] = useState(false);
    const [previewUrl, setPreviewUrl] = useState("");
    const fileInputRef = useRef<HTMLInputElement>(null);

    const {reset, handleSubmit, control, trigger, setValue} =
        useForm<FormSchema>({
            resolver: zodResolver(addApplicationSchema),
            defaultValues: {
                name: "",
                gender: undefined,
                dateOfBirth: "",
                address: "",
                region: "",
                zipCode: "",
                guardians: [GUARDIAN_DEFAULT, GUARDIAN_DEFAULT],
                applicationNumber: "",
                departmentId: "",
                classId: "",
                image: null,
            },
        });

    // ── Remote data ─────────────────────────────────────────────────────────
    const orgId = activeOrganization?.id
    const {data: departmentClasses = [], isLoading: loadingDepartments} =
        useQuery({
            queryKey: ["departments", orgId, "classes"],
            queryFn: getDepartmentClasses,
            enabled: !!orgId,
            staleTime: 7 * 24 * 60 * 60 * 1000,
        });

    const selectedDepartmentId = useWatch({control, name: "departmentId"});
    const classes =
        departmentClasses.find((d) => d.id === selectedDepartmentId)?.classes ?? [];

    const queryClient = useQueryClient();

    const {mutate, isPending} = useMutation({
        mutationFn: addApplication,
        mutationKey: ["add-application"],
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: ["applications", orgId]});
            reset();
            setStep(0);
            setPreviewUrl("");
            setIsComplete(true);
            toast.success("Application created!");
        },
        onError: (error: Error) => {
            toast.error(error.message || "Failed to add application");
        },
    });

    // ── Helpers ─────────────────────────────────────────────────────────────
    const progress = ((step + 1) / STEPS.length) * 100;

    const handleImageChange = (
        e: React.ChangeEvent<HTMLInputElement>,
        onChange: (file: File | null) => void
    ) => {
        const file = e.target.files?.[0];
        if (file) {
            if (previewUrl.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
            onChange(file);
            setPreviewUrl(URL.createObjectURL(file));
        } else {
            onChange(null);
            setPreviewUrl("");
        }
    };

    const handleNext = (e: React.FormEvent) => {
        e.preventDefault();
        if (step < STEPS.length - 1) {
            trigger(STEPS[step]?.fields as any).then((valid) => {
                if (valid) setStep((s) => s + 1);
            });
        } else {
            handleSubmit((data) => mutate(data))();
        }
    };

    const resetAll = () => {
        setStep(0);
        setIsComplete(false);
        setPreviewUrl("");
        reset();
    };

    // ── Render ───────────────────────────────────────────────────────────────
    return (
        <div className="w-full max-h-[70vh] overflow-y-auto mx-auto p-6 rounded-lg bg-card/40">
            {!isComplete ? (
                <>
                    {/* Progress bar */}
                    <div className="mb-8">
                        <div className="flex justify-between mb-2">
              <span className="text-sm font-medium">
                Step {step + 1} of {STEPS.length}
              </span>
                            <span className="text-sm">{Math.round(progress)}%</span>
                        </div>
                        <Progress value={progress} className="h-2"/>
                    </div>

                    {/* Step indicators */}
                    <div className="flex justify-between mb-8">
                        {STEPS.map((s, i) => (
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

                    {/* Animated step content */}
                    <AnimatePresence mode="wait">
                        <MotionDiv
                            key={step}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            variants={STEP_VARIANTS}
                            transition={{duration: 0.3}}
                        >
                            <div className="mb-6">
                                <h2 className="text-xl font-bold">{STEPS[step]?.title}</h2>
                                <p className="text-sm text-muted-foreground">
                                    {STEPS[step]?.description}
                                </p>
                            </div>

                            <form onSubmit={handleNext} className="space-y-4">
                                {/* ── Step 0: Personal ───────────────────────────────────── */}
                                {step === 0 && (
                                    <FieldGroup>
                                        <FieldSet className="grid gap-4 sm:grid-cols-2">
                                            <Controller
                                                name="name"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <FormInput
                                                        label="Name"
                                                        labelWidth="max-w-[47px]"
                                                        id="name"
                                                        error={fieldState.error}
                                                        disabled={isPending}
                                                        {...field}
                                                    />
                                                )}
                                            />

                                            <Controller
                                                name="gender"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <FormSelect
                                                        label="Gender"
                                                        labelWidth="max-w-[55px]"
                                                        id="gender"
                                                        error={fieldState.error}
                                                        value={field.value ?? ""}
                                                        onValueChange={field.onChange}
                                                        disabled={isPending}
                                                    >
                                                        <SelectItem value="male">Male</SelectItem>
                                                        <SelectItem value="female">Female</SelectItem>
                                                    </FormSelect>
                                                )}
                                            />

                                            <Controller
                                                name="dateOfBirth"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <FormInput
                                                        label="Date of Birth"
                                                        labelWidth="max-w-[90px]"
                                                        id="dateOfBirth"
                                                        type="date"
                                                        error={fieldState.error}
                                                        disabled={isPending}
                                                        {...field}
                                                    />
                                                )}
                                            />

                                            <Controller
                                                name="image"
                                                control={control}
                                                render={({field, fieldState}) => (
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
                                                            className={field.value ? "form-input" : ""}
                                                            onChange={(e) => handleImageChange(e, field.onChange)}
                                                            disabled={isPending}
                                                            aria-invalid={fieldState.invalid}
                                                        />
                                                        {previewUrl && (
                                                            <FileUploader
                                                                previewUrl={previewUrl}
                                                                onRemove={() => {
                                                                    setValue("image", null);
                                                                    if (fileInputRef.current)
                                                                        fileInputRef.current.value = "";
                                                                    if (previewUrl.startsWith("blob:"))
                                                                        URL.revokeObjectURL(previewUrl);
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
                                                )}
                                            />
                                        </FieldSet>
                                    </FieldGroup>
                                )}

                                {/* ── Step 1: Address ────────────────────────────────────── */}
                                {step === 1 && (
                                    <FieldGroup>
                                        <FieldSet className="grid gap-4 sm:grid-cols-2">
                                            <Controller
                                                name="region"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <FormInput
                                                        label="Region"
                                                        labelWidth="max-w-[55px]"
                                                        id="region"
                                                        error={fieldState.error}
                                                        disabled={isPending}
                                                        {...field}
                                                    />
                                                )}
                                            />
                                            <Controller
                                                name="address"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <FormInput
                                                        label="Address"
                                                        labelWidth="max-w-[60px]"
                                                        id="address"
                                                        error={fieldState.error}
                                                        disabled={isPending}
                                                        {...field}
                                                    />
                                                )}
                                            />
                                            <Controller
                                                name="zipCode"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <FormInput
                                                        label="Zip Code"
                                                        labelWidth="max-w-[65px]"
                                                        id="zipCode"
                                                        error={fieldState.error}
                                                        disabled={isPending}
                                                        {...field}
                                                    />
                                                )}
                                            />
                                        </FieldSet>
                                    </FieldGroup>
                                )}

                                {/* ── Steps 2 & 3: Guardians (shared component) ─────────── */}
                                {(step === 2 || step === 3) && (
                                    <GuardianStep
                                        orgId={orgId}
                                        index={step === 2 ? 0 : 1}
                                        control={control}
                                        setValue={setValue}
                                        isPending={isPending}
                                    />
                                )}

                                {/* ── Step 4: School ─────────────────────────────────────── */}
                                {step === 4 && (
                                    <FieldGroup>
                                        <FieldSet className="grid gap-4 sm:grid-cols-2">
                                            <Controller
                                                name="applicationNumber"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <FormInput
                                                        label="Application Number"
                                                        labelWidth="max-w-[135px]"
                                                        id="applicationNumber"
                                                        error={fieldState.error}
                                                        disabled={isPending}
                                                        {...field}
                                                    />
                                                )}
                                            />

                                            <Controller
                                                name="departmentId"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <FormSelect
                                                        label="Department"
                                                        labelWidth="max-w-[75px]"
                                                        id="departmentId"
                                                        error={fieldState.error}
                                                        value={field.value ?? ""}
                                                        onValueChange={(v) => {
                                                            field.onChange(v);
                                                            setValue("classId", "");
                                                        }}
                                                        disabled={isPending}
                                                    >
                                                        {loadingDepartments ? (
                                                            <SelectItem disabled value="loading">
                                                                Loading…
                                                            </SelectItem>
                                                        ) : departmentClasses.length === 0 ? (
                                                            <SelectItem disabled value="none">
                                                                No departments found
                                                            </SelectItem>
                                                        ) : (
                                                            departmentClasses.map((d) => (
                                                                <SelectItem key={d.id} value={d.id}>
                                                                    {capitalizeFirstLetter(d.name)}
                                                                </SelectItem>
                                                            ))
                                                        )}
                                                    </FormSelect>
                                                )}
                                            />

                                            <Controller
                                                name="classId"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <FormSelect
                                                        label={selectedDepartmentId ? "Class" : ""}
                                                        labelWidth="max-w-[50px]"
                                                        id="classId"
                                                        error={fieldState.error}
                                                        value={field.value ?? ""}
                                                        onValueChange={field.onChange}
                                                        disabled={isPending || !selectedDepartmentId}
                                                        placeholder={
                                                            selectedDepartmentId
                                                                ? " "
                                                                : "Select a department first"
                                                        }
                                                    >
                                                        {classes.length === 0 ? (
                                                            <SelectItem disabled value="none">
                                                                No classes for this department
                                                            </SelectItem>
                                                        ) : (
                                                            classes.map((cls) => (
                                                                <SelectItem key={cls.id} value={cls.id}>
                                                                    {capitalizeFirstLetter(cls.name)}
                                                                </SelectItem>
                                                            ))
                                                        )}
                                                    </FormSelect>
                                                )}
                                            />
                                        </FieldSet>
                                    </FieldGroup>
                                )}

                                {/* ── Navigation ─────────────────────────────────────────── */}
                                <div className="flex justify-between pt-4">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setStep((s) => s - 1)}
                                        disabled={step === 0 || isPending}
                                        className={cn(step === 0 && "invisible")}
                                    >
                                        <ArrowLeft className="mr-2 h-4 w-4"/> Back
                                    </Button>

                                    <Button type="submit" disabled={isPending || !isOnline} className="cursor-pointer">
                                        {step === STEPS.length - 1 ? (
                                            !isOnline ? (
                                                <span className="text-xs text-yellow-600 font-medium">
                          No network
                        </span>
                                            ) : isPending ? (
                                                <>
                                                    <CustomLoader/>
                                                    &nbsp;Submitting…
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
                /* ── Success screen ─────────────────────────────────────────────── */
                <MotionDiv
                    initial={{opacity: 0, scale: 0.9}}
                    animate={{opacity: 1, scale: 1}}
                    transition={{duration: 0.5}}
                    className="text-center py-10"
                >
                    <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4">
                        <CheckCircle2 className="h-8 w-8 text-primary"/>
                    </div>
                    <h2 className="text-2xl font-bold mb-2">Application Submitted!</h2>
                    <p className="text-muted-foreground mb-6">
                        The application has been created successfully.
                    </p>
                    <Button onClick={resetAll} className="cursor-pointer">
                        Add Another
                    </Button>
                </MotionDiv>
            )}
        </div>
    );
}
