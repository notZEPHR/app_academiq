"use client"

import React, {useEffect, useState} from 'react'
import {Input} from "@/components/ui/input";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {MultiSelector} from "@/app/(root)/_components/multi-selector";
import {Textarea} from "@/components/ui/textarea";
import {cn} from "@/lib/utils";
import {AnimatePresence, MotionDiv} from "@/app/(root)/_components/lazy-motion";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet} from "@/components/ui/field";
import {Controller, useForm} from "react-hook-form";
import {Button} from "@/components/ui/button";
import {CheckCircle2} from "lucide-react";
import {z} from "zod";
import {sendMessageSchema} from "@/lib/formSchemas";
import {zodResolver} from "@hookform/resolvers/zod";
import CustomLoader from "@/components/custom-loader";
import {Message} from "@/types/utils";
import {useMessageStore} from "@/lib/store/message-store";

type formSchema = z.infer<typeof sendMessageSchema>

type SendMessageFields = keyof formSchema;

type InputType = "text" | "select";

interface SendMessageProps {
    className?: string
    onCompleteChange?: (isComplete: boolean) => void;
}

const inputFields: {
    name: SendMessageFields,
    label: string,
    type: InputType,
    placeholder: string,
}[] = [
    {name: "title", label: "Message Title", type: "text", placeholder: "Enter message title"},
    {name: "category", label: "Recipient Category", type: "select", placeholder: "Select Category"},
    {name: "recipient", label: "Select recipients", type: "select", placeholder: "Select specific recipients"},
    {name: "body", label: "Message Body", type: "text", placeholder: "Enter your message"},
];

const categories = ["admins", "students", "secretaries", "accountants", "teachers"]

const admins = [
    {label: "Somoye Ligombela", value: "somoye ligombela"},
    {label: "Kaka Kuona", value: "kaka kuona"}
]
const students = [
    {label: "Baba", value: "baba"},
    {label: "Mama", value: "mama"},
    {label: "Kaka", value: "kaka"},
    {label: "Dada", value: "dada"},
]

const secretaries = [
    {label: "Nishai Kitwango", value: "nishai kitwango"},
    {label: "Zombi Hajui", value: "zombi hajui"},
]
const accountants = [
    {label: "Aisha Mwalugulu", value: "aisha mwalugulu"},
    {label: "Uwiii Uwiii", value: "uwiii uwiii"},
]
const teachers = [
    {label: "Mtumishi Wabwana", value: "mtumishi wabwana"},
    {label: "Karungu Yeye", value: "karungu yeye"},
]

const SendMessageForm = ({className, onCompleteChange}: SendMessageProps) => {
    const [isComplete, setIsComplete] = useState(false);
    const setSelectedMessage = useMessageStore((state) => state.setSelectedMessage);
    const addMessages = useMessageStore((state) => state.addMessages);


    const defaultValues: formSchema = {
        title: "",
        category: "",
        recipient: [],
        body: "",
    };

    const form = useForm<formSchema>({
        resolver: zodResolver(sendMessageSchema),
        defaultValues,
    });

    // eslint-disable-next-line react-hooks/incompatible-library
    const selectedCategory = form.watch("category")
    const isCategorySelected =
        selectedCategory == "admins" ||
        selectedCategory == "students" ||
        selectedCategory == "secretaries" ||
        selectedCategory == "accountants" ||
        selectedCategory == "teachers"

    useEffect(() => {
        if (
            selectedCategory !== "admins"
            && selectedCategory !== "students"
            && selectedCategory !== "secretaries"
            && selectedCategory !== "accountants"
            && selectedCategory !== "teachers") {

            form.setValue("recipient", [])
        }
    }, [selectedCategory, form]);

    const {isSubmitting} = form.formState;

    const onSubmit = async (data: formSchema) => {
        if (!data.title || !data.recipient || !data.body) {
            return;
        }

        const newMessage: Message = {
            id: Date.now(),
            receiver: Array.isArray(data.recipient)
                ? data.recipient
                : [data.recipient],
            title: data.title,
            preview: data.body.substring(0, 30) + "...",
            body: data.body,
            time: new Date().toISOString(),
            unread: false,
        };

        addMessages(newMessage);
        setSelectedMessage(newMessage);

        await new Promise((resolver) => setTimeout(resolver, 1000));
        setIsComplete(true);
        onCompleteChange?.(true);
    };

    const resetAll = () => {
        setIsComplete(false);
        onCompleteChange?.(false);
        form.reset({});
    }

    return (
        <div className={cn("w-full mx-auto p-6 rounded-lg bg-card/40", className)}>
            {!isComplete ? (
                <>
                    <AnimatePresence mode="wait">
                        <MotionDiv
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            transition={{duration: 0.3}}
                        >
                            <form
                                onSubmit={form.handleSubmit(onSubmit)}
                                className="space-y-4"
                            >
                                <FieldGroup>
                                    <FieldSet>
                                        <div className="flex flex-col gap-3">
                                            {inputFields.map((i, index) => (
                                                <div key={index} className="space-y-2">
                                                    <Controller
                                                        name={i.name as any}
                                                        control={form.control}
                                                        render={({field, fieldState}) => (
                                                            <Field data-invalid={fieldState.invalid}>
                                                                <FieldLabel>{i.label}</FieldLabel>
                                                                {i.name === "recipient" ? (
                                                                    <MultiSelector
                                                                        options={selectedCategory === "admins"
                                                                            ? admins
                                                                            : selectedCategory === "students"
                                                                                ? students
                                                                                : selectedCategory === "secretaries"
                                                                                    ? secretaries
                                                                                    : selectedCategory === "accountants"
                                                                                        ? accountants
                                                                                        : teachers

                                                                        }
                                                                        value={field.value || []}
                                                                        onChange={(val) => field.onChange(val)}
                                                                        disabled={!isCategorySelected}
                                                                    />
                                                                ) : (
                                                                    i.name === "body" ? (
                                                                        <Textarea
                                                                            id={i.name}
                                                                            placeholder={i.placeholder}
                                                                            value={field.value}
                                                                            onChange={(val) => field.onChange(val)}
                                                                            className="min-h-[120px]"
                                                                        />
                                                                    ) : (
                                                                        i.name === "category" ? (
                                                                            <Select
                                                                                name={field.name}
                                                                                value={field.value ?? undefined}
                                                                                onValueChange={(value) => {
                                                                                    field.onChange(value);
                                                                                }}
                                                                            >
                                                                                <SelectTrigger
                                                                                    id={`${i.name}-trigger`}
                                                                                    aria-invalid={fieldState.invalid}
                                                                                >
                                                                                    <SelectValue
                                                                                        placeholder={i.placeholder}/>
                                                                                </SelectTrigger>
                                                                                <SelectContent
                                                                                    className="max-h-[300px] overflow-y-auto">
                                                                                    {categories.map((category) => (
                                                                                        <SelectItem key={category}
                                                                                                    value={category}>
                                                                                            {category.charAt(0).toUpperCase() + category.slice(1)}
                                                                                        </SelectItem>
                                                                                    ))}
                                                                                </SelectContent>
                                                                            </Select>
                                                                        ) : (
                                                                            <Input
                                                                                {...field}
                                                                                id={i.name}
                                                                                placeholder={i.placeholder}
                                                                                value={field.value}
                                                                                onChange={(val) => field.onChange(val)}
                                                                            />
                                                                        )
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
                                        </div>
                                    </FieldSet>
                                </FieldGroup>

                                <div className="flex justify-between pt-4">
                                    <Button className="cursor-pointer" type="submit"
                                            disabled={isSubmitting || !isCategorySelected}>
                                        {isSubmitting ? (
                                            <>
                                                <CustomLoader/>&nbsp;Sending...
                                            </>
                                        ) : (
                                            "Send Message"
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
                    <h2 className="text-2xl font-bold mb-2">Message Sent!</h2>
                    <p className="text-muted-foreground mb-6">
                        The message has been successfully sent.
                    </p>
                    <Button
                        className="cursor-pointer"
                        onClick={resetAll}
                    >
                        Send another.
                    </Button>
                </MotionDiv>
            )}

        </div>
    )
}
export default SendMessageForm
