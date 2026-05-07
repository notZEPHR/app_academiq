"use client";

import {useEffect, useState} from "react";
import {AnimatePresence, MotionDiv} from "@/app/(root)/_components/lazy-motion";
import {z} from "zod";
import {Controller, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {capitalizeFirstLetter, cn, isRole} from "@/lib/utils";
import {Button} from "@/components/ui/button";
import {CheckCircle2} from "lucide-react";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet,} from "@/components/ui/field";
import {addAnnouncementSchema} from "@/lib/formSchemas";
import {Input} from "@/components/ui/input";
import CustomLoader from "@/components/custom-loader";
import {MultiSelector} from "@/app/(root)/_components/multi-selector";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {categories} from "@/constants/utils";
import {Priority, UnreadCounts} from "@/types/utils";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {toast} from "sonner";
import {addAnnouncement} from "@/lib/actions/user-actions";
import {getActiveUserRole} from "@/lib/actions/db-queries";
import {Role} from "@/lib/sidebar-data";
import {useAuthStore} from "@/lib/store/auth-store";
import {useNetwork} from "@/components/providers/network-provider";
import {useOrganization} from "@/components/providers/organization-provider";


type FormSchema = z.infer<typeof addAnnouncementSchema>

const priorities: Priority[] = ["high", "medium", "low"];

const user_roles = [
    {label: "Admins", value: "admin"},
    {label: "Parents", value: "parent"},
    {label: "Teachers", value: "teacher"},
    {label: "Secretaries", value: "secretary"},
    {label: "Accountants", value: "accountant"},
];

interface AnnouncementFormProps {
    className?: string;
    onCompleteChange?: (isComplete: boolean) => void;
}

export default function AddAnnouncementForm({className, onCompleteChange}: AnnouncementFormProps) {
    const [isComplete, setIsComplete] = useState(false);
    const userId = useAuthStore((state) => state.user?.id)
    const {isOnline} = useNetwork();
    const {activeOrganization} = useOrganization()

    const orgId = activeOrganization?.id
    const {data: role} = useQuery({
        queryKey: ["user_role", orgId, userId],
        queryFn: getActiveUserRole,
        staleTime: Infinity,
        enabled: !!userId && !!orgId,
    })
    const userRole: Role = isRole(role) ? role : "user"

    const defaultValues: FormSchema = {
        name: "",
        audienceType: "",
        group: [],
        date: "",
        time: "",
        priority: "",
    };


    // Setup form with the current step schema
    const {control, watch, setValue, handleSubmit, reset} = useForm<FormSchema>({
        resolver: zodResolver(addAnnouncementSchema),
        defaultValues,
    });


    // eslint-disable-next-line react-hooks/incompatible-library
    const selectedAudienceType = watch("audienceType")
    const isAudienceTypeSelected = selectedAudienceType == "roles"

    useEffect(() => {
        if (selectedAudienceType !== "roles") {
            setValue("group", [])
        }
    }, [selectedAudienceType, setValue]);

    const queryClient = useQueryClient();
    const {mutate, isPending} = useMutation({
        mutationFn: addAnnouncement,
        mutationKey: ['add-announcement'],
        onSuccess: (newAnnouncement) => {
            setIsComplete(true);
            onCompleteChange?.(true);
            toast.success("Announcement added successfully!");
            const roles = newAnnouncement.roles

            const isVisibleToUser = !roles || roles.includes(userRole)
            if (isVisibleToUser) {
                queryClient.setQueryData<UnreadCounts>(['unread-counts', orgId], (old) => {
                    if (!old) return old;
                    return {
                        ...old,
                        announcements: old.announcements + 1,
                    }
                })
            }
            queryClient.invalidateQueries({queryKey: ['all-announcements', orgId]})
            queryClient.invalidateQueries({queryKey: ['upcoming-events', orgId]})
            queryClient.invalidateQueries({queryKey: ['unread-counts', orgId]});

            return newAnnouncement;
        },
        onError: (error) => {
            console.error("Error adding announcement:", error);
            toast.error("Failed to add announcement. Please try again.");
        },
    })

    // Form Submission
    const onSubmit = (data: FormSchema) => {
        mutate(data)
    };

    // Reset all steps and form data
    const resetAll = () => {
        setIsComplete(false);
        onCompleteChange?.(false);
        reset(defaultValues);
    }

    return (
        <div className={cn("max-h-[40vh] overflow-y-auto w-full mx-auto p-6 rounded-lg bg-card/40", className)}>
            {!isComplete ? (
                <>
                    {/* Form */}
                    <AnimatePresence mode="wait">
                        <MotionDiv
                            initial="hidden"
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
                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <div className="space-y-2">
                                                <Controller
                                                    name="name"
                                                    control={control}
                                                    render={({field, fieldState}) => (
                                                        <Field data-invalid={fieldState.invalid}>
                                                            <FieldLabel>Announcement Title</FieldLabel>
                                                            <Input
                                                                {...field}
                                                                id="name"
                                                                placeholder="Enter title"
                                                                disabled={isPending}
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
                                                    )}
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <Controller
                                                    name="audienceType"
                                                    control={control}
                                                    render={({field, fieldState}) => (
                                                        <Field data-invalid={fieldState.invalid}>
                                                            <FieldLabel>Announcement For</FieldLabel>
                                                            <Select
                                                                name={field.name}
                                                                value={field.value}
                                                                onValueChange={(value) => {
                                                                    field.onChange(value);
                                                                }}
                                                                disabled={isPending}
                                                            >
                                                                <SelectTrigger
                                                                    id="audience-type-trigger"
                                                                    aria-invalid={fieldState.invalid}
                                                                >
                                                                    <SelectValue
                                                                        placeholder="Select audience type"/>
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    {categories.map((c, index) => (
                                                                        <SelectItem
                                                                            key={index}
                                                                            value={c}>{capitalizeFirstLetter(c)}
                                                                        </SelectItem>
                                                                    ))}
                                                                </SelectContent>
                                                            </Select>
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="audience-type-error"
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
                                                    name="group"
                                                    control={control}
                                                    render={({field, fieldState}) => (
                                                        <Field data-invalid={fieldState.invalid}>
                                                            <FieldLabel>Specify receivers</FieldLabel>
                                                            <MultiSelector
                                                                value={Array.isArray(field.value) ? field.value : []}
                                                                options={user_roles}
                                                                onChange={(val) => field.onChange(val)}
                                                                disabled={!isAudienceTypeSelected || isPending}

                                                            />
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="group-error"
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
                                                    name="date"
                                                    control={control}
                                                    render={({field, fieldState}) => (
                                                        <Field data-invalid={fieldState.invalid}>
                                                            <FieldLabel>Date</FieldLabel>
                                                            <Input
                                                                {...field}
                                                                id="date"
                                                                type="date"
                                                                placeholder="Choose Date"
                                                                disabled={isPending}
                                                                aria-invalid={fieldState.invalid}
                                                                aria-describedby={
                                                                    fieldState.invalid ? "date-error" : undefined
                                                                }
                                                            />
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="date-error"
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
                                                    name="time"
                                                    control={control}
                                                    render={({field, fieldState}) => (
                                                        <Field data-invalid={fieldState.invalid}>
                                                            <FieldLabel>Time</FieldLabel>
                                                            <Input
                                                                {...field}
                                                                id="time"
                                                                type="time"
                                                                placeholder="HH:MM"
                                                                disabled={isPending}
                                                                aria-invalid={fieldState.invalid}
                                                                aria-describedby={
                                                                    fieldState.invalid ? "time-error" : undefined
                                                                }
                                                            />
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="time-error"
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
                                                    name="priority"
                                                    control={control}
                                                    render={({field, fieldState}) => (
                                                        <Field data-invalid={fieldState.invalid}>
                                                            <FieldLabel>Priority</FieldLabel>
                                                            <Select
                                                                name={field.name}
                                                                value={field.value ?? undefined}
                                                                onValueChange={(value) => {
                                                                    field.onChange(value);
                                                                }}
                                                                disabled={isPending}
                                                            >
                                                                <SelectTrigger
                                                                    id="priority-trigger"
                                                                    aria-invalid={fieldState.invalid}
                                                                >
                                                                    <SelectValue
                                                                        placeholder="Choose Priority"/>
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    {priorities.map((p, index) => (
                                                                        <SelectItem key={index}
                                                                                    value={p}>{capitalizeFirstLetter(p)}</SelectItem>
                                                                    ))}
                                                                </SelectContent>
                                                            </Select>
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="priority-error"
                                                                    errors={[fieldState.error]}
                                                                    className="form-error"
                                                                />
                                                            )}
                                                        </Field>
                                                    )}
                                                />
                                            </div>
                                        </div>
                                    </FieldSet>
                                </FieldGroup>

                                <div className="flex flex-col items-end gap-3 pt-4">
                                    <Button className="cursor-pointer" type="submit" disabled={isPending || !isOnline}>
                                        {isPending ? (
                                            <>
                                                <CustomLoader/>&nbsp;Submitting...
                                            </>
                                        ) : (
                                            "Submit"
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
                    <h2 className="text-2xl font-bold mb-2">Announcement Created!</h2>
                    <p className="text-muted-foreground mb-6">
                        Announcement has been published successfully.
                    </p>
                    <Button
                        className="cursor-pointer"
                        onClick={resetAll}
                    >
                        Create another.
                    </Button>
                </MotionDiv>
            )}
        </div>
    );
}
