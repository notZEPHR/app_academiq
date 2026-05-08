"use client"

import {useMemo, useState} from "react";
import {z} from "zod";
import {Controller, useFieldArray, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {gradeScaleSchema} from "@/lib/formSchemas";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from "@/components/ui/table";
import {CheckCircle2, Trash2} from "lucide-react";
import {cn} from "@/lib/utils";
import CustomLoader from "@/components/custom-loader";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import {toast} from "sonner";
import {Grade} from "@/types/utils";
import {updateGradesScale} from "@/lib/actions/user-actions";
import {useNetwork} from "@/components/providers/network-provider";
import {Field, FieldError} from "@/components/ui/field";
import {AnimatePresence, MotionDiv} from "@/app/(root)/_components/lazy-motion";
import {useOrganization} from "@/components/providers/organization-provider";

const FormSchema = z.object({
    gradeScale: gradeScaleSchema,
});

type FormValues = z.infer<typeof FormSchema>;

type EditGradesFormProps = {
    initialData: Grade[];
    onCompleteChange?: (isComplete: boolean) => void;
    className?: string;
};

export default function EditGradesForm({
                                           initialData,
                                           onCompleteChange,
                                           className,
                                       }: EditGradesFormProps) {
    const [isComplete, setIsComplete] = useState(false);
    const {isOnline} = useNetwork();
    const {activeOrganization} = useOrganization();

    const defaultValues = useMemo<FormValues>(() => {
        const sorted = [...(initialData ?? [])].sort((a, b) => (b.maxScore ?? 0) - (a.maxScore ?? 0));
        return {
            gradeScale: sorted.map((g) => ({
                letterGrade: String(g.letterGrade ?? "").toLowerCase(),
                minScore: Number(g.minScore ?? 0),
                maxScore: Number(g.maxScore ?? 100),
            })),
        };
    }, [initialData]);

    const {control, handleSubmit} = useForm<FormValues>({
        resolver: zodResolver(FormSchema),
        defaultValues,
        mode: "onChange",
    });

    const gradeScaleArray = useFieldArray({
        control,
        name: "gradeScale",
    });

    const queryClient = useQueryClient();
    const orgId = activeOrganization?.id

    const {mutate, isPending} = useMutation({
        mutationFn: updateGradesScale,
        mutationKey: ["update-grades-scale"],
        onSuccess: () => {
            setIsComplete(true);
            onCompleteChange?.(true);
            queryClient.invalidateQueries({queryKey: ["grades", orgId]});
        },
        onError: (error: any) => {
            toast.error(error?.message || "Failed to update grades");
        },
    });

    const submit = (values: FormValues) => {
        setIsComplete(false);
        mutate(values.gradeScale);
    };

    return (
        <div className={cn("w-full mx-auto p-6 rounded-lg bg-card/40", className)}>
            {!isComplete ? (
                <AnimatePresence mode="wait">
                    <MotionDiv
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        transition={{duration: 0.3}}
                    >
                        <form onSubmit={handleSubmit(submit)} className="space-y-4">
                            <Table className="w-full border rounded-md">
                                <TableHeader>
                                    <TableRow className="text-left">
                                        <TableHead className="p-2">Grade</TableHead>
                                        <TableHead className="p-2">From (%)</TableHead>
                                        <TableHead className="p-2">To (%)</TableHead>
                                        <TableHead/>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {gradeScaleArray.fields.map((field, index) => (
                                        <TableRow key={field.id} className="border-t">
                                            <TableCell className="p-2">
                                                <Controller
                                                    control={control}
                                                    name={`gradeScale.${index}.letterGrade`}
                                                    render={({field, fieldState}) => (
                                                        <Field data-invalid={fieldState.invalid}>
                                                            <Input
                                                                {...field}
                                                                disabled={isPending}
                                                                className="uppercase"
                                                                aria-invalid={fieldState.invalid}
                                                                aria-describedby={
                                                                    fieldState.invalid ? `gradeScale.${index}.letterGrade-error` : undefined
                                                                }
                                                            />
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id={`gradeScale.${index}.letterGrade-error`}
                                                                    errors={[fieldState.error]}
                                                                    className="form-error"
                                                                />
                                                            )}
                                                        </Field>
                                                    )}
                                                />
                                            </TableCell>
                                            <TableCell className="p-2">
                                                <Controller
                                                    control={control}
                                                    name={`gradeScale.${index}.minScore`}
                                                    render={({field, fieldState}) => (
                                                        <Field data-invalid={fieldState.invalid}>
                                                            <Input
                                                                type="number"
                                                                value={field.value ?? ""}
                                                                onChange={(e) => field.onChange(Number(e.target.value))}
                                                                disabled={isPending}
                                                                aria-invalid={fieldState.invalid}
                                                                aria-describedby={
                                                                    fieldState.invalid ? `gradeScale.${index}.minScore-error` : undefined
                                                                }
                                                            />
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id={`gradeScale.${index}.minScore-error`}
                                                                    errors={[fieldState.error]}
                                                                    className="form-error"
                                                                />
                                                            )}
                                                        </Field>
                                                    )}
                                                />
                                                {/*<Input*/}
                                                {/*    type="number"*/}
                                                {/*    {...register(`gradeScale.${index}.minScore`, {valueAsNumber: true})}*/}
                                                {/*    disabled={isPending}*/}
                                                {/*/>*/}
                                            </TableCell>
                                            <TableCell className="p-2">
                                                <Controller
                                                    control={control}
                                                    name={`gradeScale.${index}.maxScore`}
                                                    render={({field, fieldState}) => (
                                                        <Field data-invalid={fieldState.invalid}>
                                                            <Input
                                                                type="number"
                                                                value={field.value ?? ""}
                                                                onChange={(e) => field.onChange(Number(e.target.value))}
                                                                disabled={isPending}
                                                                aria-invalid={fieldState.invalid}
                                                                aria-describedby={
                                                                    fieldState.invalid ? `gradeScale.${index}.maxScore-error` : undefined
                                                                }
                                                            />
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id={`gradeScale.${index}.maxScore-error`}
                                                                    errors={[fieldState.error]}
                                                                    className="form-error"
                                                                />
                                                            )}
                                                        </Field>
                                                    )}
                                                />
                                                {/*<Input*/}
                                                {/*    type="number"*/}
                                                {/*    {...register(`gradeScale.${index}.maxScore`, {valueAsNumber: true})}*/}
                                                {/*    disabled={isPending}*/}
                                                {/*/>*/}
                                            </TableCell>
                                            <TableCell className="p-2">
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    className="hover:bg-destructive hover:text-white cursor-pointer"
                                                    onClick={() => gradeScaleArray.remove(index)}
                                                    disabled={isPending || gradeScaleArray.fields.length <= 1}
                                                >
                                                    <Trash2/>
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>

                            <div
                                className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="cursor-pointer"
                                    onClick={() =>
                                        gradeScaleArray.append({
                                            letterGrade: "",
                                            minScore: 0,
                                            maxScore: 100,
                                        })
                                    }
                                    disabled={isPending}
                                >
                                    + Add grade
                                </Button>

                                <Button className="cursor-pointer" type="submit" disabled={isPending || !isOnline}>
                                    {!isOnline ? (
                                        <p className="text-xs text-yellow-600 font-medium">
                                            Network error
                                        </p>
                                    ) : isPending ? (
                                        <>
                                            <CustomLoader/>&nbsp;Saving...
                                        </>
                                    ) : (
                                        "Save changes"
                                    )}
                                </Button>
                            </div>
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
                    <h2 className="text-2xl font-bold mb-2">Grades Updated!</h2>
                    <p className="text-muted-foreground">
                        TThe grade scale has been successfully updated.
                    </p>
                </MotionDiv>
            )}
        </div>
    );
}

