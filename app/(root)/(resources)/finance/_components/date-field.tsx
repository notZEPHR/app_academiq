import {Control, Controller} from "react-hook-form";
import {Field, FieldError, FieldLabel} from "@/components/ui/field";
import {Input} from "@/components/ui/input";
import {FormSchema} from "@/app/(root)/(resources)/finance/_components/add-finance-record-form";

export const DateField = ({control, disabled}: { control: Control<FormSchema>, disabled?: boolean }) => (
    <Controller
        name="date"
        control={control}
        render={({field, fieldState}) => (
            <Field data-invalid={fieldState.invalid}>
                <FieldLabel>Date</FieldLabel>
                <Input{...field} type="date" disabled={disabled}/>
                {fieldState.invalid && (
                    <FieldError id="date-error" errors={[fieldState.error]}/>
                )}
            </Field>
        )}
    />
)
