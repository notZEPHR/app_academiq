"use client";

import React, {useEffect, useRef, useState} from "react";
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
import {authClient} from "@/lib/auth/auth-client";
import {useRouter} from "next/navigation";
import FileUploader from "@/app/(root)/_components/file-uploader";

type formSchema = z.infer<typeof userProfileSchema>;

type ProfileField = keyof formSchema;

type InputType = "text" | "tel" | "file";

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
    {name: "photo", label: "Profile Photo", type: "file", placeholder: ""},
];

interface ProfileFormProps {
    className?: string;
    user: {
        name: string,
        email: string,
        phone?: string | null,
        image?: string | null,
    };
}

const ProfileForm = ({className, user}: ProfileFormProps) => {
    // const [uploadedFile, setUploadedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string>(user.image ?? "");
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const router = useRouter();

    const defaultValues: Omit<formSchema, "photo"> = {
        name: user.name ?? "",
        email: user.email ?? "",
        phone: user.phone ?? null,
    };

    useEffect(() => {
        return () => {
            if (previewUrl?.startsWith("blob:")) {
                URL.revokeObjectURL(previewUrl);
            }
            console.log("previewUrl", previewUrl);
        };
    }, [previewUrl]);

    // Setup form with the current step schema
    const form = useForm<formSchema>({
        resolver: zodResolver(userProfileSchema),
        defaultValues,
    });

    const {isSubmitting} = form.formState;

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
    const onSubmit = async (data: formSchema) => {
        const formData = new FormData();
        let photoUrl = user.image ?? "";

        if (data.photo) {
            formData.set("photo", data.photo);

            const uploadRes = await fetch("/api/supabase/avatar", {
                method: "POST",
                body: formData,
            })

            const json = await uploadRes.json();
            photoUrl = json.url;
        }

        const promises = [
            await authClient.updateUser({
                name: data.name,
                phone: data.phone,
                image: photoUrl,
            })
        ]
        if (data.email !== user.email) {
            promises.push(
                await authClient.changeEmail({
                    newEmail: data.email,
                    callbackURL: "/settings"
                })
            )
        }
        const res = await Promise.all(promises)

        const updatedUserInfo = res[0];
        const updatedUserEmail = res[1] ?? {error: false}

        if (updatedUserInfo.error) {
            toast.error(updatedUserInfo.error.message || "Failed to update user");
        } else if (updatedUserEmail.error) {
            toast.error(updatedUserEmail.error.message || "Failed to update email");
        } else {
            if (data.email !== user.email) {
                toast.success("Verify your new email address to complete the change")
            } else {
                toast.success("Profile updated successfully")
            }
            router.refresh()
        }
    };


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
                                                            }}
                                                        />
                                                    )}
                                                </>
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
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? (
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
