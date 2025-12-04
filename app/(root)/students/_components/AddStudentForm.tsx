"use client";

import React, {useState} from "react";
import {AnimatePresence, motion} from "framer-motion";
import {z} from "zod";
import {Controller, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {cn} from "@/lib/utils";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Progress} from "@/components/ui/progress";
import {ArrowLeft, ArrowRight, CheckCircle2} from "lucide-react";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet} from "@/components/ui/field";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";

// Define the form schema for each step
const personalInfoSchema = z.object({
    firstName: z.string().min(2, "First name must be at least 2 characters"),
    lastName: z.string().min(2, "Last name must be at least 2 characters"),
    gender: z.string("Please choose a gender"),
    dateOfBirth: z.string("Please choose a date of birth"),
});

const addressSchema = z.object({
    address: z.string().min(5, "Address must be at least 5 characters"),
    city: z.string().min(2, "City must be at least 2 characters"),
    zipCode: z.string().min(5, "Zip code must be at least 5 characters"),
});

const guardian1Schema = z.object({
    guardian1firstName: z.string().min(2, "First name must be at least 2 characters"),
    guardian1lastName: z.string().min(2, "Last name must be at least 2 characters"),
    guardian1phone: z.string().min(10, "Phone Number must have 10 digits").max(10, "Phone Number must have 10 digits"),
    guardian1email: z.email("Please enter a valid email address"),
    guardian1relationship: z.string("Please choose a relationship"),
    guardian1address: z.string().min(5, "Address must be at least 5 characters"),
});

const guardian2Schema = z.object({
    guardian2firstName: z.string().min(5, "First name must be at least 2 characters"),
    guardian2lastName: z.string().min(5, "Last name must be at least 2 characters"),
    guardian2phone: z.string().min(10, "Phone Number must have 10 digits").max(10, "Phone Number must have 10 digits"),
    guardian2email: z.email("Please enter a valid email address"),
    guardian2relationship: z.string("Please choose a relationship"),
    guardian2address: z.string().min(5, "Address must be at least 5 characters"),
});

const schoolInfoSchema = z.object({
    admissionNumber: z.string().min(3, "Username must be at least 3 characters"),
    enrollmentDate: z.string("Please choose a enrollment date"),
    class: z.string("Please choose a class"),
})

// Combine all schemas for the final form data
const formSchema = z.object({
    ...personalInfoSchema.shape,
    ...addressSchema.shape,
    ...guardian1Schema.shape,
    ...guardian2Schema.shape,
    ...schoolInfoSchema.shape,
});

type FormData = z.infer<typeof formSchema>;

interface MultiStepFormProps {
    className?: string;
    onSubmit?: (data: FormData) => void;
}

export default function MultiStepForm({className, onSubmit}: MultiStepFormProps) {
    const [step, setStep] = useState(0);
    const [formData, setFormData] = useState<Partial<FormData>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isComplete, setIsComplete] = useState(false);

    // Define the steps
    const steps = [
        {
            id: "personal",
            title: "Personal",
            description: "Student's personal information.",
            schema: personalInfoSchema,
            fields: [
                {name: "firstName", label: "First Name", type: "text", placeholder: "John"},
                {name: "lastName", label: "Last Name", type: "text", placeholder: "Doe"},
                {name: "gender", label: "Gender", type: "text", placeholder: "Select gender"},
                {name: "dateOfBirth", label: "Date of Birth", type: "date", placeholder: "mm/dd/yyyy"},
            ],
        },
        {
            id: "address",
            title: "Address",
            description: "Where do you live?",
            schema: addressSchema,
            fields: [
                {name: "address", label: "Address", type: "text", placeholder: "123 Main St"},
                {name: "city", label: "City", type: "text", placeholder: "New York"},
                {name: "zipCode", label: "Zip Code", type: "text", placeholder: "10001"},
            ],
        },
        {
            id: "guardian1",
            title: "Guardian",
            description: "Primary Guardian",
            schema: guardian1Schema,
            fields: [
                {name: "guardian1firstName", label: "First Name", type: "text", placeholder: "John"},
                {name: "guardian1lastName", label: "Last Name", type: "text", placeholder: "Doe"},
                {name: "guardian1email", label: "Email", type: "email", placeholder: "johndoe@gmail.com"},
                {name: "guardian1phone", label: "Phone", type: "text", placeholder: "0712345678"},
                {name: "guardian1relationship", label: "Relationship", type: "text", placeholder: "Select guardian"},
                {name: "guardian1address", label: "Address", type: "text", placeholder: "123 Main St"},
            ],
        },
        {
            id: "guardian2",
            title: "Guardian",
            description: "Secondary Guardian",
            schema: guardian2Schema,
            fields: [
                {name: "guardian2firstName", label: "First Name", type: "text", placeholder: "John"},
                {name: "guardian2lastName", label: "Last", type: "text", placeholder: "Doe"},
                {name: "guardian2email", label: "Email", type: "email", placeholder: "johndoe@gmail.com"},
                {name: "guardian2phone", label: "Phone", type: "text", placeholder: "0712345678"},
                {name: "guardian2relationship", label: "Relationship", type: "text", placeholder: "Select guardian"},
                {name: "guardian2address", label: "Address", type: "text", placeholder: "123 Main St"},
            ],
        },
        {
            id: "school",
            title: "School",
            description: "Enter your school information.",
            schema: schoolInfoSchema,
            fields: [
                {name: "admissionNumber", label: "Admission Number", type: "text", placeholder: "ADM-2025-001"},
                {name: "enrollmentDate", label: "Enrollment Date", type: "date", placeholder: "mm/dd/yyyy"},
                {name: "class", label: "Class", type: "text", placeholder: "Select class"},
            ],
        },
    ];

    // Get the current step schema
    const currentStepSchema = steps[step].schema;

    // Setup form with the current step schema
    const form = useForm<z.infer<typeof currentStepSchema>>({
        resolver: zodResolver(currentStepSchema),
        defaultValues: formData as any,
    });

    // Calculate progress percentage
    const progress = ((step + 1) / steps.length) * 100;

    // Handle next step
    const handleNextStep = (data: any) => {
        const updatedData = {...formData, ...data};
        setFormData(updatedData);

        if (step < steps.length - 1) {
            setStep(step + 1);
            // Reset form with the updated data for the next step
            form.reset(updatedData);
        } else {
            // Final step submission
            setIsSubmitting(true);
            setTimeout(() => {
                if (onSubmit) {
                    onSubmit(updatedData as FormData);
                }
                setIsComplete(true);
                setIsSubmitting(false);
            }, 1500);
        }
    };

    // Handle previous step
    const handlePrevStep = () => {
        if (step > 0) {
            setStep(step - 1);
        }
    };

    // Animation variants
    const variants = {
        hidden: {opacity: 0, x: 50},
        visible: {opacity: 1, x: 0},
        exit: {opacity: 0, x: -50},
    };

    return (
        <div className={cn("w-full mx-auto p-6 rounded-lg bg-card/40", className)}>
            {!isComplete ? (
                <>
                    {/* Progress bar */}
                    <div className="mb-8">
                        <div className="flex justify-between mb-2">
                            <span className="text-sm font-medium">Step {step + 1} of {steps.length}</span>
                            <span className="text-sm font-medium">{Math.round(progress)}%</span>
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
                        <motion.div
                            key={step}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            variants={variants}
                            transition={{duration: 0.3}}
                        >
                            <div className="mb-6">
                                <h2 className="text-xl font-bold">{steps[step].title}</h2>
                                <p className="text-sm text-muted-foreground">{steps[step].description}</p>
                            </div>


                            <form onSubmit={form.handleSubmit(handleNextStep)} className="space-y-4">
                                <FieldGroup>
                                    <FieldSet>
                                        {steps[step].fields.map((f) => (
                                            <div key={f.name} className="space-y-2">
                                                <Controller name={f.name as any} control={form.control}
                                                            render={({field, fieldState}) => (
                                                                <Field data-invalid={fieldState.invalid}>
                                                                    <FieldLabel htmlFor={f.name}>{f.label}</FieldLabel>
                                                                    {f.name === "gender" || f.name === "class" || f.name === "guardian1relationship" || f.name === "guardian2relationship" ? (
                                                                        <>
                                                                            <Select
                                                                                name={field.name}
                                                                                value={field.value}
                                                                                onValueChange={field.onChange}>
                                                                                <SelectTrigger
                                                                                    id={`${f.name}-trigger`}
                                                                                    aria-invalid={fieldState.invalid}
                                                                                >
                                                                                    <SelectValue
                                                                                        placeholder={f.placeholder}/>
                                                                                </SelectTrigger>
                                                                                <SelectContent>
                                                                                    {f.name === "gender" && (
                                                                                        <>
                                                                                            <SelectItem
                                                                                                value="male">Male</SelectItem>
                                                                                            <SelectItem
                                                                                                value="female">Female</SelectItem>
                                                                                        </>
                                                                                    )}
                                                                                    {f.name === "class" && (
                                                                                        <>
                                                                                            <SelectItem
                                                                                                value="7-A">7A</SelectItem>
                                                                                            <SelectItem
                                                                                                value="7-B">7B</SelectItem>
                                                                                            <SelectItem
                                                                                                value="7-C">7C</SelectItem>
                                                                                            <SelectItem
                                                                                                value="7-D">7D</SelectItem>
                                                                                        </>
                                                                                    )}
                                                                                    {f.name === "guardian1relationship" && (
                                                                                        <>
                                                                                            <SelectItem
                                                                                                value="father">Father</SelectItem>
                                                                                            <SelectItem
                                                                                                value="mother">Mother</SelectItem>
                                                                                            <SelectItem
                                                                                                value="guardian">Guardian</SelectItem>
                                                                                        </>
                                                                                    )}
                                                                                    {f.name === "guardian2relationship" && (
                                                                                        <>
                                                                                            <SelectItem
                                                                                                value="father">Father</SelectItem>
                                                                                            <SelectItem
                                                                                                value="mother">Mother</SelectItem>
                                                                                            <SelectItem
                                                                                                value="guardian">Guardian</SelectItem>
                                                                                        </>
                                                                                    )}
                                                                                </SelectContent>
                                                                            </Select>
                                                                            {fieldState.invalid && (
                                                                                <FieldError
                                                                                    errors={[fieldState.error]}
                                                                                    className="form-error"
                                                                                />
                                                                            )}
                                                                        </>
                                                                    ) : (
                                                                        <>
                                                                            <Input
                                                                                {...field}
                                                                                id={f.name}
                                                                                type={f.type}
                                                                                placeholder={f.placeholder}
                                                                                aria-invalid={fieldState.invalid}
                                                                                aria-describedby={
                                                                                    fieldState.invalid ? `${f.name}-error` : undefined
                                                                                }
                                                                            />
                                                                            {fieldState.invalid && (
                                                                                <FieldError
                                                                                    id={`${f.name}-error`}
                                                                                    errors={[fieldState.error]}
                                                                                    className="form-error"
                                                                                />
                                                                            )}
                                                                        </>
                                                                    )}
                                                                </Field>
                                                            )}/>
                                            </div>
                                        ))}
                                    </FieldSet>
                                </FieldGroup>

                                <div className="flex justify-between pt-4">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={handlePrevStep}
                                        disabled={step === 0}
                                        className={cn(step === 0 && "invisible")}
                                    >
                                        <ArrowLeft className="mr-2 h-4 w-4"/> Back
                                    </Button>
                                    <Button type="submit" disabled={isSubmitting}>
                                        {step === steps.length - 1 ? (
                                            isSubmitting ? "Submitting..." : "Submit"
                                        ) : (
                                            <>
                                                Next <ArrowRight className="ml-2 h-4 w-4"/>
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </form>
                        </motion.div>
                    </AnimatePresence>
                </>
            ) : (
                <motion.div
                    initial={{opacity: 0, scale: 0.9}}
                    animate={{opacity: 1, scale: 1}}
                    transition={{duration: 0.5}}
                    className="text-center py-10"
                >
                    <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4">
                        <CheckCircle2 className="h-8 w-8 text-primary"/>
                    </div>
                    <h2 className="text-2xl font-bold mb-2">Form Submitted!</h2>
                    <p className="text-muted-foreground mb-6">
                        Thank you for completing the form. We&apos;ll be in touch soon.
                    </p>
                    <Button onClick={() => {
                        setStep(0);
                        setFormData({});
                        setIsComplete(false);
                        form.reset({});
                    }}>
                        Start Over
                    </Button>
                </motion.div>
            )}
        </div>
    );
}