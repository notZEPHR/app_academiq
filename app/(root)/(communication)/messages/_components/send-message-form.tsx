"use client"

import {useEffect, useState} from 'react'
import {Input} from "@/components/ui/input";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {MultiSelector} from "@/app/(root)/_components/multi-selector";
import {Textarea} from "@/components/ui/textarea";
import {cn} from "@/lib/utils";
import {AnimatePresence, MotionDiv} from "@/app/(root)/_components/lazy-motion";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet} from "@/components/ui/field";
import {Controller, useForm, useWatch} from "react-hook-form";
import {Button} from "@/components/ui/button";
import {CheckCircle2} from "lucide-react";
import {z} from "zod";
import {sendMessageSchema} from "@/lib/formSchemas";
import {zodResolver} from "@hookform/resolvers/zod";
import CustomLoader from "@/components/custom-loader";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {getUsersByRole} from "@/lib/actions/db-queries";
import {sendMessage} from "@/lib/actions/user-actions";
import {useAuthStore} from "@/lib/store/auth-store";
import {toast} from "sonner";
import {useNetwork} from "@/components/providers/network-provider";
import {useOrganization} from "@/components/providers/organization-provider";

type formSchema = z.infer<typeof sendMessageSchema>

interface SendMessageProps {
    id?: string | null;
    className?: string
    onCompleteChange?: (isComplete: boolean) => void;
}

const categories = [
    {label: "Admins", value: "admin"},
    {label: "Parents", value: "parent"},
    {label: "Teachers", value: "teacher"},
    {label: "Secretaries", value: "secretary"},
    {label: "Accountants", value: "accountant"},
];

const SendMessageForm = ({id, className, onCompleteChange}: SendMessageProps) => {
    const [isComplete, setIsComplete] = useState(false);
    const userId = useAuthStore((state) => state.user?.id)
    const queryClient = useQueryClient();
    const {isOnline} = useNetwork();
    const {activeOrganization} = useOrganization()


    const defaultValues: formSchema = {
        title: "",
        category: "",
        recipient: [],
        body: "",
    };

    const {control, handleSubmit, reset, setValue} = useForm<formSchema>({
        resolver: zodResolver(sendMessageSchema),
        defaultValues,
    });

    const selectedCategory = useWatch({control, name: "category"})
    const isCategorySelected =
        selectedCategory == "admin" ||
        selectedCategory == "parent" ||
        selectedCategory == "secretary" ||
        selectedCategory == "accountant" ||
        selectedCategory == "teacher"


    const orgId = activeOrganization?.id
    const {data, isLoading} = useQuery({
        queryKey: ['users', orgId, selectedCategory, id],
        queryFn: async ({queryKey}) => {
            const selectedCategory = queryKey[1];
            const recipientId = queryKey[2];
            if (!selectedCategory) return Promise.resolve([]);
            return getUsersByRole(selectedCategory, recipientId);
        },
        enabled: isCategorySelected && !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000,
    })

    const recipients = data
        ?.filter((r) => r.id !== userId)
        .map((r) => {
            return {label: r.name, value: r.id}
        }) ?? []

    console.log("The recipients are:", recipients)

    const {mutate, isPending} = useMutation({
        mutationFn: sendMessage,
        mutationKey: ['send-message', selectedCategory],
        onSuccess: () => {
            setIsComplete(true);
            onCompleteChange?.(true);
            toast.success("Message sent successfully!");
            queryClient.invalidateQueries({queryKey: ['sent-messages', orgId]});
            queryClient.invalidateQueries({queryKey: ['received-messages', orgId]});
            queryClient.invalidateQueries({queryKey: ['unread-counts', orgId]});
        },
        onError: (error) => {
            console.error("Error sending message:", error);
            toast.error("Failed to send message. Please try again.");
        }
    })
    useEffect(() => {
        if (id) {
            setValue("category", "parent")
        }
    }, [id, setValue]);

    useEffect(() => {
        if (
            selectedCategory !== "admin"
            && selectedCategory !== "parent"
            && selectedCategory !== "secretary"
            && selectedCategory !== "accountant"
            && selectedCategory !== "teacher") {

            setValue("recipient", [])
        }
    }, [selectedCategory, setValue]);

    const onSubmit = (data: formSchema) => {
        mutate(data)
    };

    const resetAll = () => {
        setIsComplete(false);
        onCompleteChange?.(false);
        reset(defaultValues);
    }

    return (
        <div className={cn("w-full max-h-[60vh] overflow-y-auto mx-auto p-6 rounded-lg bg-card/40", className)}>
            {!isComplete ? (
                <>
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
                                        <div className="flex flex-col gap-3">
                                            <div className="space-y-2">
                                                <Controller
                                                    name="title"
                                                    control={control}
                                                    render={({field, fieldState}) => (
                                                        <Field data-invalid={fieldState.invalid}>
                                                            <FieldLabel>Message Title</FieldLabel>
                                                            <Input
                                                                {...field}
                                                                id="title"
                                                                placeholder="Enter message title"
                                                                value={field.value}
                                                                onChange={(val) => field.onChange(val)}
                                                                disabled={isPending}
                                                                aria-invalid={fieldState.invalid}
                                                                aria-describedby={
                                                                    fieldState.invalid ? "title-error" : undefined
                                                                }
                                                            />
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="title-error"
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
                                                    name="category"
                                                    control={control}
                                                    render={({field, fieldState}) => (
                                                        <Field data-invalid={fieldState.invalid}>
                                                            <FieldLabel>Recipient Category</FieldLabel>
                                                            <Select
                                                                name={field.name}
                                                                value={field.value ?? undefined}
                                                                onValueChange={(value) => {
                                                                    field.onChange(value);
                                                                }}
                                                                disabled={isPending}
                                                            >
                                                                <SelectTrigger
                                                                    id="category-trigger"
                                                                    aria-invalid={fieldState.invalid}
                                                                >
                                                                    <SelectValue
                                                                        placeholder="Select Category"/>
                                                                </SelectTrigger>
                                                                <SelectContent
                                                                    className="max-h-[300px] overflow-y-auto">
                                                                    {categories.map((category) => (
                                                                        <SelectItem key={category.value}
                                                                                    value={category.value}>
                                                                            {category.label}
                                                                        </SelectItem>
                                                                    ))}
                                                                </SelectContent>
                                                            </Select>
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="category-error"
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
                                                    name="recipient"
                                                    control={control}
                                                    render={({field, fieldState}) => (
                                                        <Field data-invalid={fieldState.invalid}>
                                                            <FieldLabel>Select recipients</FieldLabel>
                                                            <MultiSelector
                                                                options={recipients}
                                                                value={field.value || []}
                                                                onChange={(val) => field.onChange(val)}
                                                                loading={isLoading}
                                                                disabled={!isCategorySelected || isLoading || isPending}
                                                            />
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="recipient-error"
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
                                                    name="body"
                                                    control={control}
                                                    render={({field, fieldState}) => (
                                                        <Field data-invalid={fieldState.invalid}>
                                                            <FieldLabel>Message Body</FieldLabel>
                                                            <Textarea
                                                                id="body"
                                                                placeholder="Enter your message"
                                                                value={field.value}
                                                                onChange={(val) => field.onChange(val)}
                                                                className="min-h-[120px]"
                                                                disabled={isPending}
                                                            />
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="body-error"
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
                                    <Button className="cursor-pointer" type="submit"
                                            disabled={isPending || !isCategorySelected || !isOnline}>
                                        {isPending ? (
                                            <>
                                                <CustomLoader/>&nbsp;Sending...
                                            </>
                                        ) : (
                                            "Send Message"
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
                    <h2 className="text-2xl font-bold mb-2">Message Sent!</h2>
                    <p className="text-muted-foreground mb-6">
                        The message has been successfully sent.
                    </p>
                    <Button
                        className="cursor-pointer"
                        onClick={resetAll}
                    >
                        Send another.
                    </Button>
                </MotionDiv>
            )}

        </div>
    )
}
export default SendMessageForm
