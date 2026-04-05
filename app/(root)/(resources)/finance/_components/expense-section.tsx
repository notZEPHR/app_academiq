import {Field, FieldError, FieldLabel} from "@/components/ui/field";
import {Input} from "@/components/ui/input";
import {Control, Controller} from "react-hook-form";
import {FormSchema} from "./add-finance-record-form";
import {AmountField} from "@/app/(root)/(resources)/finance/_components/amount-field";
import {DateField} from "@/app/(root)/(resources)/finance/_components/date-field";
import {ReceiptField} from "@/app/(root)/(resources)/finance/_components/receipt-field";


export const ExpenseSection = ({control, disabled}: { control: Control<FormSchema>, disabled?: boolean }) => (
    <>
        <Controller
            name="name"
            control={control}
            render={({field, fieldState}) => (
                <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>Name</FieldLabel>
                    <Input{...field} placeholder="Enter name" disabled={disabled}/>
                    {fieldState.invalid && (
                        <FieldError id="name-error" errors={[fieldState.error]}/>
                    )}
                </Field>
            )}
        />
        <AmountField control={control} disabled={disabled}/>
        <DateField control={control} disabled={disabled}/>

        <ReceiptField control={control} disabled={disabled}/>
    </>
)
