"use client";

import {useState} from "react";
import {AnimatePresence, MotionDiv} from "@/app/(root)/_components/lazy-motion";
import {z} from "zod";
import {Controller, useFieldArray, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {cn} from "@/lib/utils";
import {Button} from "@/components/ui/button";
import {Progress} from "@/components/ui/progress";
import {ArrowLeft, ArrowRight, CheckCircle2, Trash2} from "lucide-react";
import {Field, FieldGroup, FieldLabel, FieldSet} from "@/components/ui/field";
import {gradeScaleSchema, organizationInfoSchema,} from "@/lib/formSchemas";
import CustomLoader from "@/components/custom-loader";
import {Input} from "@/components/ui/input";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from "@/components/ui/table";
import {authClient} from "@/lib/auth/auth-client";
import {toast} from "sonner";
import {addOrganization} from "@/lib/actions/user-actions";
import {useMutation} from "@tanstack/react-query";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const FormSchema = z.object({
    ...organizationInfoSchema.shape,
    gradeScale: gradeScaleSchema,
});

type FormData = z.infer<typeof FormSchema>;

// Define the steps
const steps = [
    {
        id: "information",
        title: "Organization Information",
        description: "Organization's general information.",
        schema: organizationInfoSchema,
        fields: [
            {name: "name", label: "Organization Name", type: "text", placeholder: "St Joseph Cathedral High School"},
            {name: "email", label: "Organization Email", type: "text", placeholder: "school@edu.com"},
            {name: "address", label: "Address", type: "text", placeholder: "123 Main St"},
            {name: "region", label: "Region", type: "text", placeholder: "Dodoma"},
        ],
    },
    {
        id: "gradeScale",
        title: "Organization Grades",
        description: "What is your organization grade scale?",
        schema: z.object({gradeScale: gradeScaleSchema}),
        fields: [],
    },
];

// Animation variants
const variants = {
    hidden: {opacity: 0, x: 50},
    visible: {opacity: 1, x: 0},
    exit: {opacity: 0, x: -50},
};

export default function NewOrganizationForm() {
    const [step, setStep] = useState(0);
    const [isComplete, setIsComplete] = useState(false);

    // ✅ Single form, single schema, never changes
    const {control, handleSubmit, register, trigger, reset} = useForm<FormData>({
        resolver: zodResolver(FormSchema),
        defaultValues: {
            name: "",
            email: "",
            address: "",
            region: "",
            gradeScale: [],
        },
    });

    const gradeScaleArray = useFieldArray({control, name: "gradeScale"});

    const {mutate: createOrganization, isPending: creatingOrganization} = useMutation({
        mutationKey: ["create-organization"],
        mutationFn: addOrganization,
        onSuccess: () => {
            setIsComplete(true);
            toast.success("Organization created successfully!");
        },
        onError: (error) => {
            toast.error(error.message || "Failed to create organization");
        },
    });

    // ✅ Validate only current step fields, no schema swap
    const handleNext = async () => {
        const fields = step === 0
            ? ["name", "email", "address", "region"] as const
            : ["gradeScale"] as const;
        const valid = await trigger(fields);
        if (valid) setStep(s => s + 1);
    };

    const handleFinalSubmit = async (data: FormData) => {
        const slug = data.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-");
        const {data: slugData, error} = await authClient.organization.checkSlug({slug});
        if (error || !slugData?.status) {
            return toast.info("Organization name is taken, please choose another");
        }
        createOrganization({
            slug,
            orgName: data.name,
            email: data.email,
            address: data.address,
            region: data.region,
            gradeScale: data.gradeScale,
        });
    };

    const resetAll = () => {
        setStep(0);
        setIsComplete(false);
        reset();
    };

    const progress = ((step + 1) / steps.length) * 100;

    return (
        <div className="w-full max-w-4xl rounded-3xl p-8">
            {!isComplete ? (
                <>
                    <div className="mb-8">
                        <div className="flex justify-between mb-2">
                            <span className="text-sm font-medium">Step {step + 1} of {steps.length}</span>
                            <span className="text-sm font-medium">{Math.round(progress)}%</span>
                        </div>
                        <Progress value={progress} className="h-2"/>
                    </div>

                    <div className="flex justify-between mb-8">
                        {steps.map((s, i) => (
                            <div key={s.id} className="flex flex-col items-center">
                                <div className={cn(
                                    "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold",
                                    i < step ? "bg-primary text-primary-foreground"
                                        : i === step ? "bg-primary text-primary-foreground ring-2 ring-primary/30"
                                            : "bg-secondary text-secondary-foreground"
                                )}>
                                    {i < step ? <CheckCircle2 className="h-4 w-4"/> : i + 1}
                                </div>
                                <span className="text-xs mt-1 hidden sm:block">{s.title}</span>
                            </div>
                        ))}
                    </div>

                    {/* ✅ Single form wraps everything — only final step submits */}
                    <form onSubmit={handleSubmit(handleFinalSubmit)} className="space-y-4">
                        <AnimatePresence mode="wait">
                            <MotionDiv key={step} initial="hidden" animate="visible" exit="exit"
                                       variants={variants} transition={{duration: 0.3}}>
                                <div className="mb-6">
                                    <h2 className="text-xl font-bold">{steps[step]?.title}</h2>
                                    <p className="text-sm text-muted-foreground">{steps[step]?.description}</p>
                                </div>

                                <FieldGroup>
                                    <FieldSet className="grid gap-4 sm:grid-cols-2">
                                        {steps[step]?.id === "information" && steps[step]?.fields.map((f) => (
                                            <div key={f.name} className="space-y-2">
                                                <Controller
                                                    name={f.name as any}
                                                    control={control}
                                                    render={({field, fieldState}) => (
                                                        <Field data-invalid={fieldState.invalid}>
                                                            <FieldLabel>{f.label}</FieldLabel>
                                                            <Input {...field} type={f.type}
                                                                   disabled={creatingOrganization}/>
                                                        </Field>
                                                    )}
                                                />
                                            </div>
                                        ))}

                                        {steps[step]?.id === "gradeScale" && (
                                            <>
                                                <Table className="w-full border rounded-md">
                                                    <TableHeader>
                                                        <TableRow>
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
                                                                    <Input {...register(`gradeScale.${index}.letterGrade`)}/>
                                                                </TableCell>
                                                                <TableCell className="p-2">
                                                                    <Input type="number"
                                                                           {...register(`gradeScale.${index}.minScore`, {valueAsNumber: true})}
                                                                           disabled={creatingOrganization}/>
                                                                </TableCell>
                                                                <TableCell className="p-2">
                                                                    <Input type="number"
                                                                           {...register(`gradeScale.${index}.maxScore`, {valueAsNumber: true})}
                                                                           disabled={creatingOrganization}/>
                                                                </TableCell>
                                                                <TableCell className="p-2">
                                                                    <Button type="button" variant="ghost"
                                                                            className="hover:bg-destructive hover:text-white cursor-pointer"
                                                                            onClick={() => gradeScaleArray.remove(index)}
                                                                            disabled={creatingOrganization}>
                                                                        <Trash2/>
                                                                    </Button>
                                                                </TableCell>
                                                            </TableRow>
                                                        ))}
                                                    </TableBody>
                                                </Table>
                                                <Button type="button" variant="outline" className="cursor-pointer"
                                                        onClick={() => gradeScaleArray.append({
                                                            letterGrade: "",
                                                            minScore: 0,
                                                            maxScore: 100
                                                        })}
                                                        disabled={creatingOrganization}>
                                                    + Add grade
                                                </Button>
                                            </>
                                        )}
                                    </FieldSet>
                                </FieldGroup>

                                <div className="flex justify-between pt-4">
                                    <Button type="button" variant="outline" onClick={() => setStep(s => s - 1)}
                                            disabled={step === 0 || creatingOrganization}
                                            className={cn("cursor-pointer", step === 0 && "invisible")}>
                                        <ArrowLeft className="mr-2 h-4 w-4"/> Back
                                    </Button>

                                    {/* ✅ Next is type="button", only last step has type="submit" */}
                                    {step < steps.length - 1 ? (
                                        <Button type="button" onClick={handleNext} disabled={creatingOrganization}
                                                className="cursor-pointer">
                                            Next <ArrowRight className="ml-2 h-4 w-4"/>
                                        </Button>
                                    ) : (
                                        <Button type="submit" disabled={creatingOrganization}
                                                className="cursor-pointer">
                                            {creatingOrganization ? <><CustomLoader/>&nbsp;Submitting...</> : "Submit"}
                                        </Button>
                                    )}
                                </div>
                            </MotionDiv>
                        </AnimatePresence>
                    </form>
                </>
            ) : (
                <MotionDiv initial={{opacity: 0, scale: 0.9}} animate={{opacity: 1, scale: 1}}
                           transition={{duration: 0.5}} className="text-center py-10">
                    <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4">
                        <CheckCircle2 className="h-8 w-8 text-primary"/>
                    </div>
                    <h2 className="text-2xl font-bold mb-2">Organization created!</h2>
                    <p className="text-muted-foreground mb-6">
                        Organization has been created. You can activate it using the organization switcher.
                    </p>
                    <Button className="cursor-pointer mt-5" onClick={resetAll}>Create Another</Button>
                </MotionDiv>
            )}
        </div>
    );
}
