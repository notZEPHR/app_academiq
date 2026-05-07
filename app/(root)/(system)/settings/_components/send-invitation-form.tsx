import {useState} from 'react'
import {AddInviteSchema} from "@/lib/formSchemas";
import {z} from "zod";
import {Controller, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {toast} from "sonner";
import {cn} from "@/lib/utils";
import {AnimatePresence, MotionDiv} from "@/app/(root)/_components/lazy-motion";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet} from "@/components/ui/field";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {Button} from "@/components/ui/button";
import {CheckCircle2} from "lucide-react";
import CustomLoader from "@/components/custom-loader";
import {Input} from "@/components/ui/input";
import {ROLES} from "@/lib/sidebar-data";
import {Organization} from "better-auth/client";
import {useMutation, useQuery} from "@tanstack/react-query";
import {sendUserInvitation} from "@/lib/actions/user-actions";
import {getUserOrganizations} from "@/lib/actions/db-queries";
import {useOrganization} from "@/components/providers/organization-provider";

type FormSchema = z.input<typeof AddInviteSchema>

interface InvitationFormProps {
    className?: string;
    onCompleteChange?: (isComplete: boolean) => void;
}

const SendInvitationForm = ({className, onCompleteChange}: InvitationFormProps) => {
    const {activeOrganization} = useOrganization()
    const [isComplete, setIsComplete] = useState(false);
    const [invitationEmail, setInvitationEmail] = useState<string | null>(null)

    const userRoles = ROLES.filter((r) => r !== "user")
    const orgId = activeOrganization?.id

    const {data: organizations = [], isLoading: organizationsLoading} = useQuery<Organization[]>({
        queryKey: ["organizations", orgId],
        queryFn: getUserOrganizations,
        staleTime: 5 * 60 * 1000,
        enabled: !!orgId,
    })

    const defaultValues = {
        userOrganizationId: "",
        email: "",
        user_role: undefined,
    }
    const {control, handleSubmit, reset} = useForm<FormSchema>({
        resolver: zodResolver(AddInviteSchema),
        defaultValues
    })

    const {mutate, isPending} = useMutation({
        mutationFn: sendUserInvitation,
        mutationKey: ["user-invite-send"],
        onMutate: async (values) => {
            setInvitationEmail(values.email)
        },
        onSuccess: () => {
            onCompleteChange?.(true)
            setIsComplete(true)
            toast.success("Invitation sent!")
            resetAll()
        },
        onError: (error) => {
            toast.error(error.message || "Failed to send invite")
        }
    })

    const onSend = (values: FormSchema) => {
        mutate(values)
    }

    const resetAll = () => {
        setIsComplete(false);
        onCompleteChange?.(false);
        reset(defaultValues);
    }

    return (
        <div className={cn("contents", className)}>
            {!isComplete ? (
                <AnimatePresence mode="wait">
                    <MotionDiv initial="hidden" animate="visible" exit="exit" transition={{duration: 0.18}}>
                        <form onSubmit={handleSubmit(onSend)} className="space-y-6">
                            <FieldGroup>
                                <FieldSet>
                                    <div className="grid gap-4 sm:grid-cols-2">

                                        <div className="space-y-2">
                                            <Controller
                                                name="userOrganizationId"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <Field
                                                        data-invalid={fieldState.invalid}
                                                        className="input-group w-full"
                                                    >
                                                        <FieldLabel
                                                            htmlFor="organization"
                                                            className="form-label max-w-[85px] font-normal"
                                                        >
                                                            Organization
                                                        </FieldLabel>
                                                        <Select
                                                            name={field.name}
                                                            value={field.value ?? undefined}
                                                            onValueChange={(val) => {
                                                                field.onChange(val);
                                                            }}
                                                        >
                                                            <SelectTrigger
                                                                id="organization-trigger"
                                                                aria-invalid={fieldState.invalid}
                                                                className={`${field.value ? "form-input" : ""}`}
                                                            >
                                                                <SelectValue placeholder=" "/>
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                {organizationsLoading ? (
                                                                    <SelectItem value="loading"
                                                                                disabled>Loading...</SelectItem>
                                                                ) : organizations.length === 0 ? (
                                                                    <SelectItem value="none"
                                                                                disabled>No organization
                                                                        found</SelectItem>
                                                                ) : (
                                                                    organizations.map((org) => (
                                                                        <SelectItem key={org.id} value={org.id}
                                                                                    className="cursor-pointer">
                                                                            {org.name}
                                                                        </SelectItem>
                                                                    ))
                                                                )}
                                                            </SelectContent>
                                                        </Select>
                                                        {fieldState.invalid && (
                                                            <FieldError
                                                                id="organization-error"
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
                                                name="email"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <Field
                                                        data-invalid={fieldState.invalid}
                                                        className="input-group w-full"
                                                    >
                                                        <FieldLabel
                                                            htmlFor="email"
                                                            className="form-label max-w-[43px] font-normal"
                                                        >
                                                            Email
                                                        </FieldLabel>
                                                        <Input
                                                            {...field}
                                                            type="email"
                                                            id="email"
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
                                                )}
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Controller
                                                name="user_role"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <Field
                                                        data-invalid={fieldState.invalid}
                                                        className="input-group w-full"
                                                    >
                                                        <FieldLabel
                                                            htmlFor="user_role"
                                                            className="form-label max-w-[66px] font-normal"
                                                        >
                                                            User Role
                                                        </FieldLabel>
                                                        <Select
                                                            name={field.name}
                                                            value={field.value ?? ""}
                                                            onValueChange={(val) => {
                                                                field.onChange(val);
                                                            }}
                                                        >
                                                            <SelectTrigger
                                                                id="user_role-trigger"
                                                                aria-invalid={fieldState.invalid}
                                                                className={`${field.value ? "form-input" : ""}`}
                                                            >
                                                                <SelectValue placeholder=" "/>
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                {userRoles.map((role) => (
                                                                    <SelectItem key={role} value={role}
                                                                                className="cursor-pointer">
                                                                        {role}
                                                                    </SelectItem>
                                                                ))}
                                                            </SelectContent>
                                                        </Select>
                                                        {fieldState.invalid && (
                                                            <FieldError
                                                                id="user_role-error"
                                                                errors={[fieldState.error]}
                                                                className="form-error"
                                                            />
                                                        )}
                                                        {/* <div className="error-container"></div> */}
                                                    </Field>
                                                )}
                                            />
                                        </div>
                                    </div>

                                    <div className="flex justify-end">
                                        <Button type="submit"
                                                className="cursor-pointer"
                                                disabled={isPending}>
                                            {isPending ? (
                                                <>
                                                    <CustomLoader/>&nbsp;Sending...
                                                </>
                                            ) : "Send Invitation"}
                                        </Button>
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
                    <h2 className="text-2xl font-bold mb-2">Invitation Sent!</h2>
                    <p className="text-muted-foreground mb-6">
                        {`Invitation has been sent to ${invitationEmail}.`}
                    </p>
                    <Button
                        className="cursor-pointer"
                        onClick={resetAll}
                    >
                        Send Another
                    </Button>
                </MotionDiv>
            )}
        </div>
    )
}
export default SendInvitationForm
