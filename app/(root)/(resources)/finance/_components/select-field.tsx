import {Control, Controller} from "react-hook-form";
import {Field, FieldError, FieldLabel} from "@/components/ui/field";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";

type Option = { label: string; value: string };

interface Props {
    name: string,
    label: string,
    control: Control<any>,
    options: Option[]
    loading?: boolean
    disabled?: boolean
    placeholder?: string
}

export const SelectField = ({
                                name,
                                label,
                                control,
                                options,
                                loading,
                                disabled,
                                placeholder,
                            }: Props) => (
    <Controller
        name={name}
        control={control}
        render={({field, fieldState}) => (
            <Field data-invalid={fieldState.invalid}>
                <FieldLabel>{label}</FieldLabel>
                <Select
                    value={field.value ?? ""}
                    onValueChange={field.onChange}
                    disabled={disabled}
                >
                    <SelectTrigger className="w-full">
                        <SelectValue placeholder={placeholder}/>
                    </SelectTrigger>
                    <SelectContent>
                        {loading ? (
                            <SelectItem value="loading" disabled>
                                Loading...
                            </SelectItem>
                        ) : options.length === 0 ? (
                            <SelectItem value="none" disabled>No data found</SelectItem>
                        ) : (
                            options.map((opt) => (
                                <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                            ))
                        )}
                    </SelectContent>
                </Select>
                {fieldState.invalid && (
                    <FieldError id={`${name}-error`} errors={[fieldState.error]}/>
                )}
            </Field>
        )}
    />
)
