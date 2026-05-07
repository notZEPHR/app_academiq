"use client";

import {useEffect} from "react";
import {z} from "zod";
import {Controller, useForm, useWatch} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {capitalizeFirstLetter, cn} from "@/lib/utils";
import {Button} from "@/components/ui/button";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet,} from "@/components/ui/field";
import {editAnnouncementSchema} from "@/lib/formSchemas";
import {Input} from "@/components/ui/input";
import CustomLoader from "@/components/custom-loader";
import {MultiSelector} from "@/app/(root)/_components/multi-selector";
import {Announcement, Priority} from "@/types/utils";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue,} from "@/components/ui/select";
import {categories} from "@/constants/utils";
import {toast} from "sonner";
import {useAnnouncementStore} from "@/lib/store/announcement-store";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import {editAnnouncement} from "@/lib/actions/user-actions";
import {useNetwork} from "@/components/providers/network-provider";
import {useOrganization} from "@/components/providers/organization-provider";

type FormSchema = z.infer<typeof editAnnouncementSchema>;

const priorities: Priority[] = ["high", "medium", "low"];

const user_roles = [
    {label: "Admins", value: "admin"},
    {label: "Parents", value: "parent"},
    {label: "Teachers", value: "teacher"},
    {label: "Secretaries", value: "secretary"},
    {label: "Accountants", value: "accountant"},
];

interface EditAnnouncementFormProps {
    className?: string;
    initialData: Announcement;
    onCompleteChange?: (isComplete: boolean) => void;
}

function toInputDate(dateString: string) {
    const d = new Date(dateString);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
}

export default function EditAnnouncementForm({
                                                 className,
                                                 initialData,
                                             }: EditAnnouncementFormProps) {
    const open = useAnnouncementStore((s) => s.open)
    const closeDialog = useAnnouncementStore((s) => s.closeDialog)
    const {isOnline} = useNetwork();
    const {activeOrganization} = useOrganization()

    const defaultValues: FormSchema = {
        id: initialData.id,
        name: initialData.name,
        audienceType: initialData.audienceType,
        group: initialData.group,
        date: toInputDate(initialData.date),
        time: initialData.time,
        priority: initialData.priority,
    };

    const {reset, handleSubmit, control, setValue, clearErrors} = useForm<FormSchema>({
        resolver: zodResolver(editAnnouncementSchema),
        defaultValues,
    });

    useEffect(() => {
        if (open && initialData) {
            reset({
                id: initialData.id,
                name: initialData.name,
                audienceType: initialData.audienceType,
                group: initialData.group,
                date: toInputDate(initialData.date),
                time: initialData.time,
                priority: initialData.priority,
            });
        }
    }, [open, initialData, reset]);

    // const group = useWatch({control, name: "group"})
    const selectedAudienceType = useWatch({control, name: "audienceType"});
    const isAudienceTypeSelected = selectedAudienceType == "roles"

    useEffect(() => {
        if (selectedAudienceType !== "roles" && selectedAudienceType !== "") {
            setValue("group", []);
            clearErrors("group");
        }
    }, [selectedAudienceType, setValue, clearErrors]);

    const queryClient = useQueryClient()
    const orgId = activeOrganization?.id

    const {mutate, isPending} = useMutation({
        mutationFn: editAnnouncement,
        mutationKey: ['edit-announcement'],
        onSuccess: () => {
            toast.success("Announcement edited successfully!");
            closeDialog()
            queryClient.invalidateQueries({queryKey: ['all-announcements', orgId]})
            queryClient.invalidateQueries({queryKey: ['upcoming-events', orgId]})
        },
        onError: (error) => {
            console.error("Error editing announcement:", error);
            toast.error(error.message || "Failed to edit announcement. Please try again.");
        },
    })

    const onSubmit = (data: FormSchema) => {
        mutate(data)
    };

    return (
        <div className={cn("w-full max-h-[40vh] overflow-y-auto mx-auto p-6 rounded-lg bg-card/40", className)}>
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
                    <Button
                        className="cursor-pointer"
                        type="submit"
                        disabled={isPending || !isOnline}
                    >
                        {isPending ? (
                            <>
                                <CustomLoader/>
                                &nbsp;Submitting...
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
        </div>
    );
}
