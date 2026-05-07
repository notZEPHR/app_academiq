"use client";

import React, {useRef, useState} from "react";
import {userProfileSchema} from "@/lib/formSchemas";
import {z} from "zod";
import {Controller, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet,} from "@/components/ui/field";
import {Input} from "@/components/ui/input";
import {Button} from "@/components/ui/button";
import CustomLoader from "@/components/custom-loader";
import {Save} from "lucide-react";
import {toast} from "sonner";
import FileUploader from "@/app/(root)/_components/file-uploader";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import {removeUserImage, updateUserData} from "@/lib/actions/user-actions";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {UserIdentity} from "@/types/utils";
import {revertPhoneNumber} from "@/lib/utils";
import {useNetwork} from "@/components/providers/network-provider";
import {useOrgStore} from "@/lib/store/organization-store";
import {ProfilePageSkeleton} from "@/components/global-skeletons";

type formSchema = z.infer<typeof userProfileSchema>;

interface ProfileFormProps {
    user: UserIdentity | null;
    className?: string;
    orgId?: string;
}

const ProfileForm = ({className, user, orgId}: ProfileFormProps) => {
    const isOrgLoading = useOrgStore((state) => state.isLoading)
    const [previewUrl, setPreviewUrl] = useState<string>(user?.image ?? "");
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const {isOnline} = useNetwork();

    const defaultValues: Omit<formSchema, "photo"> = {
        name: user?.name ?? "",
        email: user?.email ?? "",
        phone: revertPhoneNumber(user?.phone) ?? null,
        gender: user?.gender ?? undefined,
    };

    React.useEffect(() => {
        return () => {
            if (previewUrl?.startsWith("blob:")) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    // Setup form with the current step schema
    const form = useForm<formSchema>({
        resolver: zodResolver(userProfileSchema),
        defaultValues,
    });

    React.useEffect(() => {
        if (user) {
            form.reset({
                name: user.name ?? "",
                email: user.email ?? "",
                phone: revertPhoneNumber(user?.phone) ?? null,
                gender: user.gender ?? undefined,
            })
        }
    }, [user, form])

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

    // Form Submission
    const queryClient = useQueryClient()

    const {mutate, isPending} = useMutation({
        mutationFn: updateUserData,
        mutationKey: ["update-user", orgId],
        onError: (error: Error) => {
            toast.error(error.message)
        },
        onSuccess: ({emailChanged}) => {
            toast.success(
                emailChanged
                    ? "Verify your new email address to complete the change"
                    : "Profile updated successfully"
            );
            queryClient.invalidateQueries({
                queryKey: ["user", orgId]
            })
        }
    })
    const onSubmit = (data: formSchema) => {
        if (!user) return
        mutate({data, user})
    };

    const {mutate: removeImage, isPending: removingImage} = useMutation({
        mutationFn: removeUserImage,
        onError: (error: Error) => {
            toast.error(error.message)
        },
        onSuccess: () => {
            toast.success("Profile photo removed successfully, please save the changes");
            queryClient.invalidateQueries({queryKey: ["user"]})
        }
    })
    const handleRemoveImage = () => {
        removeImage()
    }

    if (isOrgLoading) return (
        <ProfilePageSkeleton/>
    )


    return (
        <div className={className}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FieldGroup>
                    <FieldSet>
                        <div className="space-y-2">
                            <Controller
                                name="name"
                                control={form.control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>Full Name</FieldLabel>
                                        <Input
                                            {...field}
                                            id="name"
                                            placeholder="Enter full name"
                                            value={field.value ?? ""}
                                            disabled={isPending || removingImage}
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
                                control={form.control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>Email</FieldLabel>
                                        <Input
                                            {...field}
                                            id="email"
                                            type="email"
                                            placeholder="Enter Email"
                                            value={field.value ?? ""}
                                            disabled={isPending || removingImage}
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
                                name="phone"
                                control={form.control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>Phone Number</FieldLabel>
                                        <Input
                                            {...field}
                                            id="phone"
                                            type="tel"
                                            placeholder="Enter Phone Number"
                                            value={field.value ?? ""}
                                            disabled={isPending || removingImage}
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
                                )}
                            />
                        </div>
                        <div className="space-y-2">
                            <Controller
                                name="gender"
                                control={form.control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>Gender</FieldLabel>
                                        <Select
                                            name={field.name}
                                            value={field.value as string | undefined}
                                            disabled={isPending || removingImage}
                                            onValueChange={(value) => {
                                                field.onChange(value);
                                            }}
                                        >
                                            <SelectTrigger
                                                id="gender-trigger"
                                                aria-invalid={fieldState.invalid}
                                            >
                                                <SelectValue placeholder="Choose Gender"/>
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
                                )}
                            />
                        </div>
                        <div className="space-y-2">
                            <Controller
                                name="photo"
                                control={form.control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>Profile Photo</FieldLabel>
                                        <Input
                                            id="photo"
                                            type="file"
                                            ref={fileInputRef}
                                            onChange={(e) =>
                                                handleImageChange(e, field.onChange)
                                            }
                                            disabled={isPending || removingImage}
                                            aria-invalid={fieldState.invalid}
                                            aria-describedby={
                                                fieldState.invalid ? "photo-error" : undefined
                                            }
                                        />

                                        {previewUrl && (
                                            <FileUploader
                                                previewUrl={previewUrl}
                                                onRemove={() => {
                                                    form.setValue("photo", null)
                                                    if (fileInputRef.current) {
                                                        fileInputRef.current.value = ""
                                                    }
                                                    if (previewUrl.startsWith("blob:")) {
                                                        URL.revokeObjectURL(previewUrl);
                                                    }
                                                    setPreviewUrl("");
                                                    handleRemoveImage()
                                                }}
                                            />
                                        )}
                                        {fieldState.invalid && (
                                            <FieldError
                                                id="photo-error"
                                                errors={[fieldState.error]}
                                                className="form-error"
                                            />
                                        )}
                                    </Field>
                                )}
                            />
                        </div>
                    </FieldSet>
                </FieldGroup>

                <div className="flex justify-between pt-4">
                    <Button
                        className="cursor-pointer"
                        type="submit"
                        disabled={isPending || removingImage || !isOnline}
                    >
                        {!isOnline ? (
                            <p className="text-xs text-yellow-600 font-medium">
                                Network error
                            </p>
                        ) : isPending ? (
                            <>
                                <CustomLoader className="h-4 w-4"/>
                                &nbsp;Saving...
                            </>
                        ) : (
                            <>
                                <Save className="h-4 w-4"/> Save
                            </>
                        )}
                    </Button>
                </div>
            </form>
        </div>
    );
};
export default ProfileForm;
