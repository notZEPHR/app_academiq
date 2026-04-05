import {useState} from 'react'
import {AddUserSchema} from "@/lib/formSchemas";
import {z} from "zod";
import {Controller, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {authClient} from "@/lib/auth/auth-client";
import {toast} from "sonner";
import {cn, normalizePhoneNumber} from "@/lib/utils";
import {AnimatePresence, MotionDiv} from "@/app/(root)/_components/lazy-motion";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet} from "@/components/ui/field";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {Button} from "@/components/ui/button";
import {CheckCircle2, Eye, EyeOff} from "lucide-react";
import CustomLoader from "@/components/custom-loader";
import {Input} from "@/components/ui/input";
import {ROLES} from "@/lib/sidebar-data";
import {Organization} from "better-auth/client";
import {useRouter} from "next/navigation";

type formSchema = z.input<typeof AddUserSchema>

interface InvitationFormProps {
    organizations?: Organization[]
    className?: string;
    onCompleteChange?: (isComplete: boolean) => void;
}

const SendInvitationForm = ({organizations, className, onCompleteChange}: InvitationFormProps) => {
    const [isComplete, setIsComplete] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [invitationEmail, setInvitationEmail] = useState<string | null>(null)
    const router = useRouter();

    const userRoles = ROLES.filter((r) => r !== "user")

    const defaultValues = {
        name: "",
        email: "",
        password: "",
        gender: undefined,
        phone: "",
        organizationId: "",
        user_role: undefined,
    }
    const form = useForm<formSchema>({
        resolver: zodResolver(AddUserSchema),
        defaultValues
    })

    const {control, handleSubmit, reset, formState} = form;
    const {isSubmitting} = formState;

    const onSend = async (values: formSchema) => {
        const {
            name,
            email,
            password,
            user_role,
            phone,
            organizationId,
            gender,
        } = values

        const {data: users, error: checkError} = await authClient.admin.listUsers({
            query: {
                searchValue: email,
                searchField: "email",
            }
        })

        if (checkError) {
            toast.error(checkError.message || "Failed to check user")
            return
        }

        const userExists = users && users.users.length > 0

        if (!userExists) {
            const {data: user, error} = await authClient.admin.createUser({
                email,
                password,
                name,
                role: "user",
                data: {
                    phone: normalizePhoneNumber(phone),
                    gender,
                    userRole: user_role
                }
            })
            const userId = user?.user.id

            if (error) {
                toast.error(error.message || "Failed to create user")
                return
            }

            const {error: updateUserError} = await authClient.admin.updateUser({
                userId,
                data: {emailVerified: true}
            })

            if (updateUserError) {
                toast.error(updateUserError.message || "Failed to verify user")
                return
            }
        }

        setInvitationEmail(email)

        const data = await authClient.organization.inviteMember({
            email,
            role: "member",
            organizationId,
        })

        if (data.error) {
            toast.error(data.error.message || "Failed to send invite")
            return
        }

        onCompleteChange?.(true)
        setIsComplete(true)
        router.refresh()
        toast.success("Invitation sent!")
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
                                                name="name"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <Field
                                                        data-invalid={fieldState.invalid}
                                                        className="input-group w-full"
                                                    >
                                                        <FieldLabel
                                                            htmlFor="name"
                                                            className="form-label max-w-[43px] font-normal"
                                                        >
                                                            Name
                                                        </FieldLabel>
                                                        <Input
                                                            {...field}
                                                            type="text"
                                                            id="name"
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
                                                name="password"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <Field
                                                        data-invalid={fieldState.invalid}
                                                        className="input-group w-full"
                                                    >
                                                        <FieldLabel
                                                            htmlFor="password"
                                                            className="form-label max-w-[65px] font-normal"
                                                        >
                                                            Password
                                                        </FieldLabel>
                                                        <div className="relative">
                                                            <Input
                                                                {...field}
                                                                type={showPassword ? "text" : "password"}
                                                                id="password"
                                                                className="form-input"
                                                                placeholder=" "
                                                                aria-invalid={fieldState.invalid}
                                                                aria-describedby={
                                                                    fieldState.invalid
                                                                        ? "password-error"
                                                                        : undefined
                                                                }
                                                            />
                                                            <button
                                                                type="button"
                                                                onClick={() => setShowPassword((v) => !v)}
                                                                className="absolute inset-y-0 z-1 right-3 flex items-center text-muted-foreground hover:text-primary cursor-pointer"
                                                                aria-label={showPassword ? "Hide password" : "Show password"}
                                                                title={showPassword ? "Hide password" : "Show password"}
                                                            >
                                                                {showPassword ? (
                                                                    <EyeOff className="h-4 w-4"/>
                                                                ) : (
                                                                    <Eye className="h-4 w-4"/>
                                                                )}
                                                            </button>
                                                        </div>
                                                        {fieldState.invalid && (
                                                            <FieldError
                                                                id="password-error"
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
                                                            value={field.value ?? undefined}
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

                                        <div className="space-y-2">
                                            <Controller
                                                name="gender"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <Field
                                                        data-invalid={fieldState.invalid}
                                                        className="input-group w-full"
                                                    >
                                                        <FieldLabel
                                                            htmlFor="gender"
                                                            className="form-label max-w-[65px] font-normal"
                                                        >
                                                            Gender
                                                        </FieldLabel>
                                                        <Select
                                                            name={field.name}
                                                            value={field.value ?? undefined}
                                                            onValueChange={(val: "male" | "female") => {
                                                                field.onChange(val);
                                                            }}
                                                        >
                                                            <SelectTrigger
                                                                id="gender-trigger"
                                                                aria-invalid={fieldState.invalid}
                                                                className={`${field.value ? "form-input" : ""}`}
                                                            >
                                                                <SelectValue placeholder=" "/>
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                <SelectItem value="male"
                                                                            className="cursor-pointer">Male</SelectItem>
                                                                <SelectItem value="female"
                                                                            className="cursor-pointer">Female</SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                        {fieldState.invalid && (
                                                            <FieldError
                                                                id="gender-error"
                                                                errors={[fieldState.error]}
                                                                className="form-error"
                                                            />
                                                        )}
                                                        {/* <div className="error-container"></div> */}
                                                    </Field>
                                                )}
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Controller
                                                name="phone"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <Field
                                                        data-invalid={fieldState.invalid}
                                                        className="input-group w-full"
                                                    >
                                                        <FieldLabel
                                                            htmlFor="phone"
                                                            className="form-label max-w-12 font-normal"
                                                        >
                                                            Phone
                                                        </FieldLabel>
                                                        <Input
                                                            {...field}
                                                            id="phone"
                                                            className="form-input"
                                                            placeholder=" "
                                                            aria-invalid={fieldState.invalid}
                                                            aria-describedby={
                                                                fieldState.invalid
                                                                    ? "phone-error"
                                                                    : undefined
                                                            }
                                                        />
                                                        {fieldState.invalid && (
                                                            <FieldError
                                                                id="phone-error"
                                                                errors={[fieldState.error]}
                                                                className="form-error"
                                                            />
                                                        )}
                                                        {/* <div className="error-container"></div> */}
                                                    </Field>
                                                )}
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Controller
                                                name="organizationId"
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
                                                                {organizations?.map((org) => (
                                                                    <SelectItem key={org.id} value={org.id}
                                                                                className="cursor-pointer">
                                                                        {org.name}
                                                                    </SelectItem>
                                                                ))}
                                                            </SelectContent>
                                                        </Select>
                                                        {fieldState.invalid && (
                                                            <FieldError
                                                                id="organization-error"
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
                                                disabled={isSubmitting}>
                                            {isSubmitting ? (
                                                <>
                                                    <CustomLoader/>&nbsp;Saving...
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
