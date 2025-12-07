"use client";

import React, {useState} from "react";
import {AnimatePresence, motion} from "framer-motion";
import {z} from "zod";
import {Controller, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {cn} from "@/lib/utils";
import {Button} from "@/components/ui/button";
import {Progress} from "@/components/ui/progress";
import {ArrowLeft, ArrowRight, CheckCircle2} from "lucide-react";
import {FieldGroup, FieldSet,} from "@/components/ui/field";
import CustomField from "@/components/custom-field";
import {useClassStore} from "@/lib/store/class-store";
import {addressSchema, guardian1Schema, guardian2Schema, personalInfoSchema, schoolInfoSchema} from "@/lib/formSchemas";

// Combine all schemas in each step for the final form data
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

const guardianFields = (prefix: string) => {
    return [
        {name: `${prefix}name`, label: "Name", type: "text", placeholder: "John Doe"},
        {name: `${prefix}email`, label: "Email", type: "email", placeholder: "johndoe@gmail.com"},
        {name: `${prefix}phone`, label: "Phone", type: "text", placeholder: "0712345678"},
        {name: `${prefix}nida`, label: "NIDA", type: "text", placeholder: "XXXXXXXX-XXXX-XXXXX-XXX"},
        {name: `${prefix}relationship`, label: "Relationship", type: "text", placeholder: "Select guardian"},
        {name: `${prefix}address`, label: "Address", type: "text", placeholder: "123 Main St"},
    ]
}

// Define the steps
const steps = [
    {
        id: "personal",
        title: "Personal",
        description: "Student's personal information.",
        schema: personalInfoSchema,
        fields: [
            {
                name: "name",
                label: "Full Name",
                type: "text",
                placeholder: "John Doe",
            },
            {
                name: "gender",
                label: "Gender",
                type: "text",
                placeholder: "Select gender",
            },
            {
                name: "dateOfBirth",
                label: "Date of Birth",
                type: "date",
                placeholder: "mm/dd/yyyy",
            },
            {
                name: "image",
                label: "Photo",
                type: "file",
                placeholder: ""
            },
        ],
    },
    {
        id: "address",
        title: "Address",
        description: "Where do you live?",
        schema: addressSchema,
        fields: [
            {
                name: "address",
                label: "Address",
                type: "text",
                placeholder: "123 Main St",
            },
            {name: "city", label: "City", type: "text", placeholder: "New York"},
            {
                name: "zipCode",
                label: "Zip Code",
                type: "text",
                placeholder: "10001",
            },
        ],
    },
    {
        id: "guardian1",
        title: "Guardian",
        description: "Primary Guardian",
        schema: guardian1Schema,
        fields: guardianFields("guardian1"),
    },
    {
        id: "guardian2",
        title: "Guardian",
        description: "Secondary Guardian",
        schema: guardian2Schema,
        fields: guardianFields("guardian2"),
    },
    {
        id: "school",
        title: "School",
        description: "Enter your school information.",
        schema: schoolInfoSchema,
        fields: [
            {
                name: "admissionNumber",
                label: "Admission Number",
                type: "text",
                placeholder: "ADM-2025-001",
            },
            {
                name: "enrollmentDate",
                label: "Enrollment Date",
                type: "date",
                placeholder: "mm/dd/yyyy",
            },
            {
                name: "class",
                label: "Class",
                type: "text",
                placeholder: "Select class",
            },
            {name: "classTeacher", label: "Class Teacher", type: "text"},
        ],
    },
];

// Animation variants
const variants = {
    hidden: {opacity: 0, x: 50},
    visible: {opacity: 1, x: 0},
    exit: {opacity: 0, x: -50},
};

export default function AddStudentForm({
                                           className,
                                           onSubmit,
                                       }: MultiStepFormProps) {
    const [step, setStep] = useState(0);
    const [formData, setFormData] = useState<Partial<FormData>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isComplete, setIsComplete] = useState(false);


    // Access class and setClass from store
    const selectedClass = useClassStore((state) => state.class);
    const setClass = useClassStore((state) => state.setClass);

    // Choose class teacher
    const classTeacher = [
        {class: "7A", teacher: "Mrs.Sarah Johnson"},
        {class: "6C", teacher: "Mr.Benedict Sanga"},
        {class: "5B", teacher: "Mr.Aloyce Luchiga"},
        {class: "7C", teacher: "Mrs.Jane Doe"},
        {class: "5A", teacher: "Mr.Kajuna Mbosso"},
        {class: "7D", teacher: "Mrs.Catherine Mbugani"},
    ];

    const selectedTeacher =
        classTeacher.find((t) => t.class === selectedClass)?.teacher ?? "";

    // Get the current step schema
    const currentStepSchema = steps[step].schema;

    const defaultValues = {
        name: "",
        gender: "",
        dateOfBirth: "",
        address: "",
        city: "",
        zipCode: "",
        guardian1name: "",
        guardian1email: "",
        guardian1phone: "",
        guardian1nida: "",
        guardian1relationship: "",
        guardian1address: "",
        guardian2name: "",
        guardian2email: "",
        guardian2phone: "",
        guardian2nida: "",
        guardian2relationship: "",
        guardian2address: "",
        admissionNumber: "",
        enrollmentDate: "",
        class: "",
    };

    // Setup form with the current step schema
    const form = useForm<z.infer<typeof currentStepSchema>>({
        resolver: zodResolver(currentStepSchema),
        defaultValues,
    });

    // Keep classTeacher in sync with selected class
    React.useEffect(() => {
        form.setValue("classTeacher", selectedTeacher ?? "", {
            shouldValidate: false,
            shouldDirty: true
        })
    }, [selectedTeacher]);

    // Calculate progress percentage
    const progress = ((step + 1) / steps.length) * 100;

    // Handle next step
    const handleNextStep = (data: any) => {
        const updatedData = {...defaultValues, ...formData, ...data};
        setFormData(updatedData);

        if (step < steps.length - 1) {
            setStep(step + 1);
            // Reset form with the updated data for the next step
            form.reset(updatedData);
        } else {
            // Final step submission
            console.log("the updated data is:", updatedData);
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

    // Reset all steps and form data
    const resetAll = () => {
        setStep(0);
        setFormData({});
        setIsComplete(false);
        form.reset({});
        setClass("")
    }

    return (
        <div className={cn("w-full mx-auto p-6 rounded-lg bg-card/40", className)}>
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
                                <p className="text-sm text-muted-foreground">
                                    {steps[step].description}
                                </p>
                            </div>

                            <form
                                onSubmit={form.handleSubmit(handleNextStep)}
                                className="space-y-4"
                            >
                                <FieldGroup>
                                    <FieldSet>
                                        {steps[step].fields.map((f) => (
                                            <div key={f.name} className="space-y-2">
                                                <Controller
                                                    name={f.name as any}
                                                    control={form.control}
                                                    render={({field, fieldState}) => (
                                                        <CustomField f={f} field={field} fieldState={fieldState}
                                                                     type="student" selectedTeacher={selectedTeacher}/>
                                                    )}
                                                />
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
                                            isSubmitting ? (
                                                "Submitting..."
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
                    <Button
                        onClick={resetAll}
                    >
                        Start Over
                    </Button>
                </motion.div>
            )}
        </div>
    );
}
