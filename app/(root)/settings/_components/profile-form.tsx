"use client";

import React, {useEffect, useState} from "react";
import {userProfileSchema} from "@/lib/formSchemas";
import {z} from "zod";
import {Controller, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet,} from "@/components/ui/field";
import {Input} from "@/components/ui/input";
import {Button} from "@/components/ui/button";
import CustomLoader from "@/components/custom-loader";
import {Save} from "lucide-react";
import FileUpload from "@/components/file-upload";
import {toast} from "sonner";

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
}

const imageUrl = "https://images.unsplash.com/photo-1527980965255-d3b416303d12?q=80&w=400&auto=format&fit=crop";

const ProfileForm = ({className}: ProfileFormProps) => {
    const [uploadedFile, setUploadedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string>(imageUrl ?? "");

    const defaultValues: formSchema = {
        name: "John Doe",
        email: "john@school.edu",
        phone: "+1 234 567 8900",
        photo: null,
    };

    useEffect(() => {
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

    const {isSubmitting} = form.formState;

    // Form Submission
    const onSubmit = async (data: formSchema) => {
        console.log("The data is:", data);
        await new Promise((resolve) => setTimeout(resolve, 1000));
        toast.success("Profile updated successfully!");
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
                                                <FileUpload
                                                    acceptedFileTypes={["image/png", "image/jpeg", "image/webp"]}
                                                    maxFileSize={5 * 1024 * 1024}
                                                    currentFile={uploadedFile}
                                                    previewUrl={previewUrl}
                                                    onFileRemove={() => {
                                                        setUploadedFile(null);
                                                        field.onChange("");
                                                        setPreviewUrl("");
                                                    }}
                                                    onUploadSuccess={(file) => {
                                                        setUploadedFile(file);
                                                        const localUrl = URL.createObjectURL(file);
                                                        setPreviewUrl(localUrl);
                                                        field.onChange(file);
                                                    }}
                                                    onUploadError={() => {
                                                        // Error handling is done by FileUpload component
                                                    }}
                                                    validateFile={(file) => {
                                                        if (!file.type.startsWith("image/")) {
                                                            return {
                                                                code: "invalid_type",
                                                                message: "Please select an image file",
                                                            };
                                                        }
                                                        return null;
                                                    }}
                                                />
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
