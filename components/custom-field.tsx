import React from "react";
import {Field, FieldError, FieldLabel} from "@/components/ui/field";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue,} from "@/components/ui/select";
import {Input} from "@/components/ui/input";
import {ControllerFieldState, ControllerRenderProps} from "react-hook-form";
import {useClassStore} from "@/lib/store/class-store";
import {useDepartmentStore} from "@/lib/store/department-store";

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
    selectedTeacher?: string;
    subjectSelection?: string[];
}

const CustomField = ({f, field, fieldState, type, selectedTeacher, subjectSelection}: CustomFieldProps) => {
    // Access the store to set the class
    const setClass = useClassStore((state) => state.setClass);


    // Access the store to set the department
    const setDepartment = useDepartmentStore((state) => state.setDepartment);

    return (
        <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={f.name}>{f.label}</FieldLabel>
            {f.name === "gender" ||
            f.name === "headOf" ||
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
                                setClass(value);
                            }
                            if (f.name === "department") {
                                setDepartment(value);
                            }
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
                                    {f.name === "headOf" && (
                                        <>
                                            <SelectItem value="7-A">7A</SelectItem>
                                            <SelectItem value="7-B">7B</SelectItem>
                                            <SelectItem value="7-C">7C</SelectItem>
                                            <SelectItem value="7-D">7D</SelectItem>
                                        </>
                                    )}
                                    {f.name === "department" && (
                                        <>
                                            <SelectItem value="science">Science</SelectItem>
                                            <SelectItem value="business">Business</SelectItem>
                                            <SelectItem value="arts">Arts</SelectItem>
                                        </>
                                    )}
                                    {f.name === "subject" && (
                                        subjectSelection?.map((subject, index) => (
                                            <SelectItem key={index} value={subject}>{subject}</SelectItem>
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
                        onChange={(e) => field.onChange(e.target.files?.[0])}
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
