import {getAllClasses, getClassStudents} from "@/lib/actions/db-queries";
import {useQuery} from "@tanstack/react-query";
import {useEffect} from "react";
import {SelectField} from "./select-field";
import {AmountField} from "./amount-field";
import {DateField} from "./date-field";
import {Control, UseFormSetValue} from "react-hook-form";
import {FormSchema} from "./add-finance-record-form";
import {capitalizeFirstLetter} from "@/lib/utils";
import {ReceiptField} from "@/app/(root)/(resources)/finance/_components/receipt-field";

interface Props {
    control: Control<FormSchema>;
    selectedClass: string;
    setValue: UseFormSetValue<FormSchema>
    disabled?: boolean;
    orgId?: string;
}

export const FeeSection = ({
                               control,
                               selectedClass,
                               setValue,
                               disabled,
                               orgId
                           }: Props) => {

    const {data: allClasses = [], isLoading: loadingClasses} = useQuery({
        queryKey: ['all-classes', orgId],
        queryFn: getAllClasses,
        enabled: !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000,
    })

    const {data: allClassStudents = [], isLoading: loadingClassStudents} = useQuery({
        queryKey: ['all-classes', orgId, 'class-students', selectedClass],
        queryFn: () => getClassStudents(selectedClass),
        enabled: !!selectedClass && !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000,
    })

    const classes = allClasses.map((c) => ({
        value: c.id,
        label: c.name,
    }))

    const students = allClassStudents.flatMap((s) =>
        s.students.map((std) => ({
            value: std.id,
            label: capitalizeFirstLetter(std.name),
        }))
    )

    useEffect(() => {
        setValue("name", "");
    }, [selectedClass, setValue]);

    return (
        <>
            <SelectField
                name="class"
                label="Class"
                control={control}
                options={classes}
                loading={loadingClasses}
                placeholder="Choose class"
                disabled={disabled}
            />
            <SelectField
                name="name"
                label="Student Name"
                control={control}
                options={students}
                loading={loadingClassStudents}
                disabled={!selectedClass || disabled}
                placeholder="Select student"
            />

            <AmountField control={control} disabled={disabled}/>
            <DateField control={control} disabled={disabled}/>

            <ReceiptField
                control={control}
                disabled={!selectedClass || disabled}
            />
        </>
    )
}
