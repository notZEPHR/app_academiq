"use client"

import React, {useState} from 'react'
import {PasskeySchema} from "@/lib/formSchemas";
import {z} from "zod";
import {Controller, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet} from "@/components/ui/field";
import {Input} from "@/components/ui/input";
import {Button} from "@/components/ui/button";
import {Trash2} from "lucide-react";
import {useRouter} from "next/navigation";
import {Passkey} from "@better-auth/passkey";
import {Card, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from "@/components/ui/dialog";
import CustomLoader from "@/components/custom-loader";
import {authClient} from "@/lib/auth/auth-client";
import {toast} from "sonner";


type formSchema = z.infer<typeof PasskeySchema>
type PasskeyData = {
    passkeys: Passkey[]
}

const PasskeyForm = ({passkeys}: PasskeyData) => {
    const [isDeleting, setIsDeleting] = useState(false)
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const router = useRouter();

    const defaultValues: formSchema = {
        name: "",
    };

    // Setup form with the current step schema
    const form = useForm<formSchema>({
        resolver: zodResolver(PasskeySchema),
        defaultValues,
    });

    const {isSubmitting} = form.formState;

    // Form Submission

    const handleAddPasskey = async (data: formSchema) => {
        await authClient.passkey.addPasskey({
            ...data,
        }, {
            onError: (error) => {
                toast.error(error.error.message || "Failed to add passkey")
            },
            onSuccess: () => {
                toast.success("Passkey added successfully.");
                setIsDialogOpen(false)
                router.refresh()
            }
        })
    };

    const handleDeletePasskey = async (passkeyId: string) => {
        return (
            setIsDeleting(true),
                await authClient.passkey.deletePasskey({
                    id: passkeyId,
                }, {
                    onSuccess: () => {
                        toast.success("Passkey deleted successfully")
                        setIsDeleting(false)
                        router.refresh()
                    }
                })
        )
    }

    return (
        <div className="space-y-6">
            {passkeys.length === 0 ? (
                <Card>
                    <CardHeader>
                        <CardTitle className="text-xl">No Passkeys set</CardTitle>
                        <CardDescription>
                            Add your first passkey for secure, passwordless authentication.
                        </CardDescription>
                    </CardHeader>
                </Card>
            ) : (
                <div className="space-y-4">
                    {passkeys.map((passkey) => (
                        <Card key={passkey.id}>
                            <CardHeader className="flex flex-row gap-2 justify-between items-center">
                                <div className="space-y-1">
                                    <CardTitle className="text-xl">{passkey.name}</CardTitle>
                                    <CardDescription>
                                        Created {new Date(passkey.createdAt).toLocaleDateString()}
                                    </CardDescription>
                                </div>
                                <Button
                                    variant="destructive"
                                    size="icon"
                                    onClick={() => handleDeletePasskey(passkey.id)}
                                    disabled={isDeleting}
                                    className="cursor-pointer"
                                >
                                    {isDeleting ? (
                                        <CustomLoader className="h-4 w-4"/>
                                    ) : (
                                        <Trash2/>
                                    )}
                                </Button>
                            </CardHeader>
                        </Card>
                    ))}
                </div>
            )}
            <Dialog open={isDialogOpen} onOpenChange={(o) => {
                if (o) form.reset()
                setIsDialogOpen(o)
            }}>
                <DialogTrigger asChild>
                    <Button className="cursor-pointer">New Passkey</Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add New Passkey</DialogTitle>
                        <DialogDescription>
                            Create a new passkey for secure, passwordless authentication.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={form.handleSubmit(handleAddPasskey)} className="space-y-4">
                        <FieldGroup>
                            <FieldSet>
                                <Controller
                                    name="name"
                                    control={form.control}
                                    render={({field, fieldState}) => (
                                        <Field>
                                            <FieldLabel>Name</FieldLabel>
                                            <Input
                                                {...field}
                                                id="name"
                                                type="text"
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
                            </FieldSet>
                        </FieldGroup>

                        <div className="flex justify-between">
                            <Button
                                className="auth-btn cursor-pointer w-full"
                                type="submit"
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? (
                                    <>
                                        <CustomLoader className="h-4 w-4"/>
                                        &nbsp;Adding...
                                    </>
                                ) : (
                                    "Add"
                                )}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    )
}
export default PasskeyForm


