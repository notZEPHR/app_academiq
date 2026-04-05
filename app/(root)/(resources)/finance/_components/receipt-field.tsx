import {Control, Controller} from "react-hook-form";
import {Field, FieldError, FieldLabel} from "@/components/ui/field";
import {Input} from "@/components/ui/input";
import {FormSchema} from "@/app/(root)/(resources)/finance/_components/add-finance-record-form";

interface Props {
    control: Control<FormSchema>;
    disabled?: boolean;
}

export const ReceiptField = ({control, disabled}: Props) => (
    <Controller
        name="receipt"
        control={control}
        render={({field, fieldState}) => (
            <Field data-invalid={fieldState.invalid}>
                <FieldLabel>Receipt</FieldLabel>
                <Input
                    type="file"
                    accept="application/pdf, image/png, image/jpeg, image/jpg"
                    placeholder="Upload the file"
                    aria-invalid={fieldState.invalid}
                    disabled={disabled}
                    aria-describedby={
                        fieldState.invalid ? "receipt-error" : undefined
                    }
                    onChange={(e) => {
                        const file = e.target.files?.[0];
                        field.onChange(file)
                    }}
                />
                {fieldState.invalid && (
                    <FieldError id="amount-error" errors={[fieldState.error]}/>
                )}
            </Field>
        )}
    />
)
