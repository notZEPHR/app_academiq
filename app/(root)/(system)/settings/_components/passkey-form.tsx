"use client"

import {useState} from 'react'
import {PasskeySchema} from "@/lib/formSchemas";
import {z} from "zod";
import {Controller, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet} from "@/components/ui/field";
import {Input} from "@/components/ui/input";
import {Button} from "@/components/ui/button";
import {Trash2} from "lucide-react";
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
import {toast} from "sonner";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {addUserPasskey, removeUserPasskey} from "@/lib/actions/user-actions";
import {getUserPasskeys} from "@/lib/actions/db-queries";
import {Skeleton} from "@/components/ui/skeleton";
import {useNetwork} from "@/components/providers/network-provider";


type formSchema = z.infer<typeof PasskeySchema>

const PasskeyForm = ({orgId}: { orgId?: string }) => {
    const [deletingId, setDeletingId] = useState<string | null>(null)
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const {isOnline} = useNetwork();

    const defaultValues: formSchema = {
        name: "",
    };

    // Setup form with the current step schema
    const form = useForm<formSchema>({
        resolver: zodResolver(PasskeySchema),
        defaultValues,
    });

    const {data: passkeys = [], isLoading: passkeysLoading} = useQuery<Passkey[]>({
        queryKey: ["passkeys", orgId],
        queryFn: getUserPasskeys,
        staleTime: 7 * 24 * 60 * 60 * 1000,
        enabled: !!orgId,
    })

    // Form Submission
    const queryClient = useQueryClient();
    const {mutate: addPasskey, isPending: addingPasskey} = useMutation({
        mutationFn: (data: formSchema) => addUserPasskey({data}),
        onSuccess: () => {
            toast.success("Passkey added successfully.");
            setIsDialogOpen(false);
            queryClient.invalidateQueries({queryKey: ["passkeys", orgId]});
        },
        onError: error => {
            toast.error(error.message || "Failed to add passkey")
        }
    })

    const handleAddPasskey = (data: formSchema) => {
        addPasskey(data)
    };

    const {mutate: removePasskey} = useMutation({
        mutationFn: (id: string) => removeUserPasskey({id}),
        onMutate: (id) => setDeletingId(id),
        onSuccess: () => {
            toast.success("Passkey deleted successfully.");
            setIsDialogOpen(false);
            queryClient.invalidateQueries({queryKey: ["passkeys", orgId]});
        },
        onError: error => {
            toast.error(error.message || "Failed to delete passkey")
        },
        onSettled: () => setDeletingId(null),
    })

    const handleDeletePasskey = (passkeyId: string) => {
        removePasskey(passkeyId)
    }

    if (passkeysLoading) {
        return (
            <Skeleton className="h-74 w-full"/>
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
                                    disabled={deletingId === passkey.id}
                                    className="cursor-pointer"
                                >
                                    {deletingId === passkey.id ? (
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
                    <Button className="cursor-pointer" disabled={!isOnline}>
                        {!isOnline ? (
                            <p className="text-xs text-yellow-600 font-medium">
                                You must be online to perform this action
                            </p>
                        ) : "New Passkey"}
                    </Button>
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
                                disabled={addingPasskey || !isOnline}
                            >
                                {!isOnline ? (
                                    <p className="text-xs text-yellow-600 font-medium">
                                        You must be online to perform this action
                                    </p>
                                ) : addingPasskey ? (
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


