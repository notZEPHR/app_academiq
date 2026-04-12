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
import {usePathname, useRouter} from "next/navigation";
import {authClient} from "@/lib/auth/auth-client";
import {toast} from "sonner";
import {addGrades} from "@/lib/actions/user-actions";
import {Grade} from "@/types/utils";

// Combine all schemas for the final form data
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const FormSchema = z.object({
    ...organizationInfoSchema.shape,
    gradeScale: gradeScaleSchema,
});

type FormData = z.infer<typeof FormSchema>;

interface MultiStepFormProps {
    className?: string;
    onSubmit?: (data: FormData) => void;
}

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

export default function AddOrganizationForm({
                                                className,
                                            }: MultiStepFormProps & { className?: string }) {
    const [step, setStep] = useState(0);
    const [formData, setFormData] = useState<Partial<FormData>>({});
    const [isComplete, setIsComplete] = useState(false);
    const router = useRouter();
    const pathname = usePathname()
    // const setActiveOrganization = useOrgStore((state) => state.setActiveOrganization)

    // Get the current step schema
    const currentStepSchema = steps[step]!.schema;

    const defaultValues: FormData = {
        name: "",
        email: "",
        address: "",
        region: "",
        gradeScale: []
    };

    // Setup form with the current step schema
    const {control, handleSubmit, register, formState, reset} = useForm<z.infer<typeof currentStepSchema>>({
        resolver: zodResolver(currentStepSchema),
        defaultValues: {
            ...defaultValues,
            ...formData,
        },
    });

    const {isSubmitting} = formState;

    const gradeScaleArray = useFieldArray({
        control,
        name: "gradeScale",
    })

    // Calculate progress percentage
    const progress = ((step + 1) / steps.length) * 100;

    // Handle next step
    const handleNextStep = async (data: z.infer<typeof currentStepSchema>) => {
        const updatedData = {
            ...formData,
            ...data
        };
        const orgName = updatedData.name as string;
        const email = updatedData.email as string;
        const address = updatedData.address as string;
        const region = updatedData.region as string;
        const gradeScale = updatedData.gradeScale as Grade[]

        setFormData(updatedData);

        if (step < steps.length - 1) {
            setStep(step + 1);
            // Reset form with the updated data for the next step
            reset(updatedData);
        } else {
            // Final step submission
            const slug = orgName.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-");
            const isSlugAvailable = await authClient.organization.checkSlug({
                slug
            })

            if (!isSlugAvailable) {
                return toast.info("The organization name is taken, Please choose another")
            } else {
                const res = await authClient.organization.create({
                    name: orgName,
                    slug,
                    email,
                    address,
                    region
                })

                if (res.error) {
                    toast.error(res.error.message || "Failed to create organization")
                } else {
                    const organizationId = res.data.id;

                    try {
                        await addGrades({organizationId, gradeScale})
                    } catch {
                        toast.error("Failed to add grades")
                        return
                    }
                    await authClient.organization.setActive({organizationId}, {
                        onSuccess: () => {
                            setIsComplete(true);
                            if (pathname.startsWith("/onboarding")) {
                                setTimeout(() => {
                                    router.push("/");
                                }, 1500)
                            } else {
                                router.push("/")
                            }
                        },
                        onError: (error) => {
                            toast.error(error.error.message || "Failed to activate organization")
                        }
                    })
                }
            }
        }
    };

    // Handle previous step
    const handlePrevStep = () => {
        if (step > 0) {
            setStep(step - 1);
        }
    };

    // Reset all steps and form data
    // const resetAll = () => {
    //     setStep(0);
    //     setFormData({});
    //     setIsComplete(false);
    //     form.reset({});
    // };

    return (
        <div className={cn("w-full max-w-4xl rounded-3xl p-8", className)}>
            {!isComplete ? (
                <>
                    {/* Progress bar */}
                    <div className="mb-8">
                        <div className="flex justify-between mb-2">
                          <span className="text-sm font-medium">
                            Step {step + 1} of {steps.length}
                          </span>
                            <span className="text-sm font-medium">
                                {Math.round(progress)}%
                            </span>
                        </div>
                        <Progress value={progress} className="h-2"/>
                    </div>

                    {/* Step indicators */}
                    <div className="flex justify-between mb-8">
                        {steps.map((s, i) => (
                            <div key={s.id} className="flex flex-col items-center">
                                <div
                                    className={cn(
                                        "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold",
                                        i < step
                                            ? "bg-primary text-primary-foreground"
                                            : i === step
                                                ? "bg-primary text-primary-foreground ring-2 ring-primary/30"
                                                : "bg-secondary text-secondary-foreground"
                                    )}
                                >
                                    {i < step ? <CheckCircle2 className="h-4 w-4"/> : i + 1}
                                </div>
                                <span className="text-xs mt-1 hidden sm:block">{s.title}</span>
                            </div>
                        ))}
                    </div>

                    {/* Form */}
                    <AnimatePresence mode="wait">
                        <MotionDiv
                            key={step}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            variants={variants}
                            transition={{duration: 0.3}}
                        >
                            <div className="mb-6">
                                <h2 className="text-xl font-bold">{steps[step]?.title}</h2>
                                <p className="text-sm text-muted-foreground">
                                    {steps[step]?.description}
                                </p>
                            </div>

                            <form
                                onSubmit={handleSubmit(handleNextStep)}
                                className="space-y-4"
                            >
                                <FieldGroup>
                                    <FieldSet className="grid gap-4 sm:grid-cols-2">
                                        {steps[step]?.id === "information" && (
                                            steps[step]?.fields.map((f) => (
                                                <div key={f.name} className="space-y-2">
                                                    <Controller
                                                        key={f.name}
                                                        name={f.name as any}
                                                        control={control}
                                                        render={({field, fieldState}) => (
                                                            <Field data-invalid={fieldState.invalid}>
                                                                <FieldLabel>{f.label}</FieldLabel>
                                                                <Input
                                                                    {...field}
                                                                    type={f.type}
                                                                    disabled={isSubmitting}
                                                                />
                                                            </Field>
                                                        )}
                                                    />
                                                </div>
                                            ))
                                        )}

                                        {steps[step]?.id === "gradeScale" && (
                                            <>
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
                                                                    <Input {...register(`gradeScale.${index}.letterGrade`)} />
                                                                </TableCell>

                                                                <TableCell className="p-2">
                                                                    <Input
                                                                        type="number"
                                                                        {...register(`gradeScale.${index}.minScore`, {
                                                                            valueAsNumber: true,
                                                                        })}
                                                                        disabled={isSubmitting}
                                                                    />
                                                                </TableCell>

                                                                <TableCell className="p-2">
                                                                    <Input
                                                                        type="number"
                                                                        {...register(`gradeScale.${index}.maxScore`, {
                                                                            valueAsNumber: true,
                                                                        })}
                                                                        disabled={isSubmitting}
                                                                    />
                                                                </TableCell>

                                                                <TableCell className="p-2">
                                                                    <Button
                                                                        type="button"
                                                                        variant="ghost"
                                                                        className="hover:bg-destructive hover:text-white cursor-pointer"
                                                                        onClick={() => gradeScaleArray.remove(index)}
                                                                        disabled={isSubmitting}
                                                                    >
                                                                        <Trash2/>
                                                                    </Button>
                                                                </TableCell>
                                                            </TableRow>
                                                        ))}
                                                    </TableBody>
                                                </Table>

                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    className="cursor-pointer"
                                                    onClick={() =>
                                                        gradeScaleArray.append({
                                                            letterGrade: "",
                                                            minScore: 0,
                                                            maxScore: 100
                                                        })
                                                    }
                                                    disabled={isSubmitting}
                                                >
                                                    + Add grade
                                                </Button>
                                            </>
                                        )}
                                    </FieldSet>
                                </FieldGroup>

                                <div className="flex justify-between pt-4">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={handlePrevStep}
                                        disabled={step === 0 || isSubmitting}
                                        className={cn(step === 0 && "invisible")}
                                    >
                                        <ArrowLeft className="mr-2 h-4 w-4"/> Back
                                    </Button>

                                    <Button className="cursor-pointer" type="submit" disabled={isSubmitting}>
                                        {step === steps.length - 1 ? (
                                            isSubmitting ? (
                                                <>
                                                    <CustomLoader/>
                                                    &nbsp;Submitting...
                                                </>
                                            ) : (
                                                "Submit"
                                            )
                                        ) : (
                                            <>
                                                Next <ArrowRight className="ml-2 h-4 w-4"/>
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </form>
                        </MotionDiv>
                    </AnimatePresence>
                </>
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
                    <h2 className="text-2xl font-bold mb-2">Welcome to Academiq!</h2>
                    <p className="text-muted-foreground mb-6">
                        Thank you for completing the form.
                    </p>
                </MotionDiv>
            )}
        </div>
    );
}
