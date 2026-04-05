import React, {useRef, useState} from "react";
import {Field, FieldError, FieldLabel} from "@/components/ui/field";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue,} from "@/components/ui/select";
import {Input} from "@/components/ui/input";
import {ControllerFieldState, ControllerRenderProps} from "react-hook-form";
import {useClassStore} from "@/lib/store/class-store";
import {CheckCircle2} from "lucide-react";
import {Progress} from "@/components/ui/progress";
import {capitalizeFirstLetter} from "@/lib/utils";
import {Class, DepartmentSubjects, Subject} from "@/types/utils";

interface CustomFieldProps {
    f: {
        name: string
        label: string
        type: string
        placeholder?: string
    };
    field: ControllerRenderProps;
    fieldState: ControllerFieldState;
    type: "teacher" | "student";
    departments?: DepartmentSubjects[]
    subjects?: Pick<Subject, "name" | "id">[]
    loadingDepartments?: boolean
    selectedTeacher?: string;
}

const CustomField = ({
                         f,
                         field,
                         fieldState,
                         type,
                         departments,
                         subjects,
                         loadingDepartments,
                         selectedTeacher
                     }: CustomFieldProps) => {
    const [uploadProgress, setUploadProgress] = useState(0);
    const [isUploading, setIsUploading] = useState(false);
    const [uploaded, setUploaded] = useState(false);
    const uploadIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    // Access the store to set the class
    const setClass = useClassStore((state) => state.setClass);

    function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];

        // Clear any existing interval
        if (uploadIntervalRef.current) {
            clearInterval(uploadIntervalRef.current);
            uploadIntervalRef.current = null;
        }

        if (file) {
            setUploaded(false);
            setIsUploading(true);
            setUploadProgress(0);

            // Simulate file upload progress
            uploadIntervalRef.current = setInterval(() => {
                setUploadProgress((prev) => {
                    if (prev >= 100) {
                        if (uploadIntervalRef.current) {
                            clearInterval(uploadIntervalRef.current);
                            uploadIntervalRef.current = null;
                        }
                        setUploaded(true);
                        setIsUploading(false);
                        // setUploadProgress(0);
                        return 100;
                    }
                    return prev + 2;
                });
            }, 100);

        } else {
            setUploadProgress(0);
            setIsUploading(false);
        }
    }

    return (
        <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={f.name}>{f.label}</FieldLabel>
            {f.name === "gender" ||
            f.name === "subject" ||
            f.name === "department" ||
            f.name === "class" ||
            f.name === "guardian1relationship" ||
            f.name === "guardian2relationship" ? (
                <>
                    <Select
                        name={field.name}
                        value={field.value ?? undefined}
                        onValueChange={(value) => {
                            field.onChange(value);
                            if (f.name === "class") {
                                setClass((value as unknown) as Class);
                            }
                            // if (f.name === "department") {
                            //     setDepartment(value);
                            // }
                        }}
                    >
                        <SelectTrigger
                            id={`${f.name}-trigger`}
                            aria-invalid={fieldState.invalid}
                        >
                            <SelectValue placeholder={f.placeholder}/>
                        </SelectTrigger>
                        <SelectContent>
                            {f.name === "gender" && (
                                <>
                                    <SelectItem value="male">Male</SelectItem>
                                    <SelectItem value="female">Female</SelectItem>
                                </>
                            )}
                            {type === "teacher" && (
                                <>
                                    {f.name === "department" && (
                                        loadingDepartments ? (
                                            <SelectItem disabled value="loading">
                                                Loading...
                                            </SelectItem>
                                        ) : (
                                            departments?.map((d) => (
                                                <SelectItem key={d.id}
                                                            value={d.id}>{capitalizeFirstLetter(d.name)}</SelectItem>
                                            ))
                                        )
                                    )}
                                    {f.name === "subject" && (
                                        subjects?.map((s) => (
                                            <SelectItem key={s.id}
                                                        value={s.id}>{capitalizeFirstLetter(s.name)}</SelectItem>
                                        ))
                                    )}
                                </>
                            )}
                            {type === "student" && (
                                <>
                                    {f.name === "class" && (
                                        <>
                                            <SelectItem value="7A">7A</SelectItem>
                                            <SelectItem value="6C">6C</SelectItem>
                                            <SelectItem value="5B">5B</SelectItem>
                                            <SelectItem value="7C">7C</SelectItem>
                                            <SelectItem value="5A">5A</SelectItem>
                                            <SelectItem value="7D">7D</SelectItem>
                                        </>
                                    )}
                                    {f.name === "guardian1relationship" && (
                                        <>
                                            <SelectItem value="father">
                                                Father
                                            </SelectItem>
                                            <SelectItem value="mother">
                                                Mother
                                            </SelectItem>
                                            <SelectItem value="guardian">
                                                Guardian
                                            </SelectItem>
                                        </>
                                    )}
                                    {f.name === "guardian2relationship" && (
                                        <>
                                            <SelectItem value="father">
                                                Father
                                            </SelectItem>
                                            <SelectItem value="mother">
                                                Mother
                                            </SelectItem>
                                            <SelectItem value="guardian">
                                                Guardian
                                            </SelectItem>
                                        </>
                                    )}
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
            ) : f.type === "file" ? (
                <>
                    <Input
                        id={f.name}
                        type="file"
                        placeholder={f.placeholder}
                        aria-invalid={fieldState.invalid}
                        aria-describedby={
                            fieldState.invalid ? `${f.name}-error` : undefined
                        }
                        onChange={async (e) => {
                            await handleFileChange(e);
                            field.onChange(e.target.files?.[0] ?? null);
                        }}
                    />

                    {(isUploading || uploaded) && (
                        <div className="mt-2 space-y-1">
                            <div
                                className="flex justify-between text-xs text-muted-foreground">
                                <span>
                                    {!uploaded ? "Uploading..." : "Uploaded"}
                                </span>
                                <span>
                                    {!uploaded ? `${Math.round(uploadProgress)}%` :
                                        <CheckCircle2
                                            className="h-5 w-5 stroke-emerald-400"/>
                                    }
                                </span>
                            </div>
                            <Progress value={uploadProgress} className="h-2"/>
                        </div>
                    )}

                    {fieldState.invalid && (
                        <FieldError
                            id={`${f.name}-error`}
                            errors={[fieldState.error]}
                            className="form-error"
                        />
                    )}
                </>
            ) : (
                (type === "student" && f.name === "classTeacher") ? (
                    <Input
                        id={f.name}
                        type={f.type}
                        value={selectedTeacher}
                        readOnly
                        aria-disabled
                        placeholder={f.placeholder}
                    />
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
                )
            )}
        </Field>
    );
};
export default CustomField;
