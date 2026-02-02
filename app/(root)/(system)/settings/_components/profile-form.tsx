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

type formSchema = z.infer<typeof userProfileSchema>;

type ProfileField = keyof formSchema;

type InputType = "text" | "tel" | "file" | "select";

const inputFields: {
    name: ProfileField,
    label: string,
    type: InputType,
    placeholder: string,
}[] = [
    {
        name: "name",
        label: "Full Name",
        type: "text",
        placeholder: "Enter full name",
    },
    {name: "email", label: "Email", type: "text", placeholder: "Enter Email"},
    {
        name: "phone",
        label: "Phone Number",
        type: "tel",
        placeholder: "Enter Phone Number",
    },
    {
        name: "gender",
        label: "Gender",
        type: "text",
        placeholder: "Choose Gender",
    },
    {name: "photo", label: "Profile Photo", type: "file", placeholder: ""},
];

interface UserIdentity {
    id: string
    createdAt: Date
    updatedAt: Date
    email: string
    emailVerified: boolean
    name: string
    image?: string | null | undefined
    imageKey?: string | null | undefined
    gender: string
    phone?: string | null | undefined
    userRole?: string | null | undefined
    banned: boolean | null | undefined
    role?: string | null | undefined
    banReason?: string | null | undefined
}

interface ProfileFormProps {
    className?: string;
    user: UserIdentity | null;
}

const ProfileForm = ({className, user}: ProfileFormProps) => {
    // const [uploadedFile, setUploadedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string>(user?.image ?? "");
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const defaultValues: Omit<formSchema, "photo"> = {
        name: user?.name ?? "",
        email: user?.email ?? "",
        phone: user?.phone ?? null,
        gender: user?.gender ?? "",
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
                phone: user.phone ?? null,
                gender: user.gender ?? "",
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
                queryKey: ["user"]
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


    return (
        <div className={className}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FieldGroup>
                    <FieldSet>
                        {inputFields.map((i) => (
                            <div key={i.name} className="space-y-2">
                                <Controller
                                    name={i.name}
                                    control={form.control}
                                    render={({field, fieldState}) => (
                                        <Field data-invalid={fieldState.invalid}>
                                            <FieldLabel>{i.label}</FieldLabel>
                                            {i.name === "photo" ? (
                                                <>
                                                    <Input
                                                        id="photo"
                                                        type="file"
                                                        ref={fileInputRef}
                                                        onChange={(e) =>
                                                            handleImageChange(e, field.onChange)
                                                        }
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
                                                </>
                                            ) : (
                                                i.name === "gender" ? (
                                                    <Select
                                                        name={field.name}
                                                        value={field.value as string | undefined}
                                                        onValueChange={(value) => {
                                                            field.onChange(value);
                                                        }}
                                                    >
                                                        <SelectTrigger
                                                            id={`${i.name}-trigger`}
                                                            aria-invalid={fieldState.invalid}
                                                        >
                                                            <SelectValue placeholder={i.placeholder}/>
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="male">Male</SelectItem>
                                                            <SelectItem value="female">Female</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                ) : (
                                                    <Input
                                                        {...field}
                                                        id={i.name}
                                                        type={i.type}
                                                        placeholder={i.placeholder}
                                                        value={typeof field.value === "string" ? field.value : ""}
                                                        aria-invalid={fieldState.invalid}
                                                        aria-describedby={
                                                            fieldState.invalid ? `${i.name}-error` : undefined
                                                        }
                                                    />
                                                )
                                            )}
                                            {fieldState.invalid && (
                                                <FieldError
                                                    id={`${i.name}-error`}
                                                    errors={[fieldState.error]}
                                                    className="form-error"
                                                />
                                            )}
                                        </Field>
                                    )}
                                />
                            </div>
                        ))}
                    </FieldSet>
                </FieldGroup>

                <div className="flex justify-between pt-4">
                    <Button
                        className="cursor-pointer"
                        type="submit"
                        disabled={isPending || removingImage}
                    >
                        {isPending ? (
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
