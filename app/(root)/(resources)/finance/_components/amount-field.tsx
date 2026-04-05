import {Control, Controller} from "react-hook-form";
import {Field, FieldError, FieldLabel} from "@/components/ui/field";
import {Input} from "@/components/ui/input";
import {formatAmount} from "@/lib/utils";
import {FormSchema} from "@/app/(root)/(resources)/finance/_components/add-finance-record-form";

export const AmountField = ({control, disabled}: { control: Control<FormSchema>, disabled?: boolean }) => (
    <Controller
        name="amount"
        control={control}
        render={({field, fieldState}) => (
            <Field data-invalid={fieldState.invalid}>
                <FieldLabel>Amount</FieldLabel>
                <Input
                    {...field}
                    value={formatAmount(field.value || "")}
                    onChange={(e) => {
                        const raw = e.target.value.replace(/\D/g, "")
                        field.onChange(raw)
                    }}
                    placeholder="Enter amount"
                    disabled={disabled}
                />
                {fieldState.invalid && (
                    <FieldError id="amount-error" errors={[fieldState.error]}/>
                )}
            </Field>
        )}
    />
)
