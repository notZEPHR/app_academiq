import {useQuery} from "@tanstack/react-query";
import {capitalizeFirstLetter} from "@/lib/utils";
import {getAllNonTeachers, getAllTeachers} from "@/lib/actions/db-queries";
import {useEffect} from "react";
import {SelectField} from "@/app/(root)/(resources)/finance/_components/select-field";
import {AmountField} from "./amount-field";
import {DateField} from "./date-field";
import {Control, UseFormSetValue} from "react-hook-form";
import {FormSchema} from "./add-finance-record-form";

interface Props {
    control: Control<FormSchema>;
    selectedCategory: string;
    setValue: UseFormSetValue<FormSchema>
    disabled?: boolean;
    orgId?: string;
}

export const SalarySection = ({
                                  control,
                                  selectedCategory,
                                  setValue,
                                  disabled,
                                  orgId
                              }: Props) => {
    const {data: allTeachers = [], isLoading: loadingTeachers} = useQuery({
        queryKey: ["teachers", orgId],
        queryFn: getAllTeachers,
        enabled: (selectedCategory === "teaching") && !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000
    })

    const {data: allNonTeachers = [], isLoading: loadingNonTeachers} = useQuery({
        queryKey: ["non-teachers", orgId],
        queryFn: getAllNonTeachers,
        enabled: (selectedCategory === "non-teaching") && !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000
    })

    const staff =
        selectedCategory === "teaching"
            ? allTeachers.map((t) => ({
                value: t.id,
                label: capitalizeFirstLetter(t.name)
            }))
            : allNonTeachers.map((n) => ({
                value: n.id,
                label: capitalizeFirstLetter(n.name)
            }))

    useEffect(() => {
        setValue("name", "");
    }, [selectedCategory, setValue]);

    return (
        <>
            <SelectField
                name="category"
                label="Staff Category"
                control={control}
                options={[
                    {label: "Teaching Staff", value: "teaching"},
                    {label: "Non-Teaching Staff", value: "non-teaching"}
                ]}
                placeholder="Choose category"
                disabled={disabled}
            />
            <SelectField
                name="name"
                label="Name"
                control={control}
                options={staff}
                loading={loadingTeachers || loadingNonTeachers}
                disabled={!selectedCategory || disabled}
                placeholder="Choose staff"
            />
            <AmountField control={control} disabled={disabled}/>
            <DateField control={control} disabled={disabled}/>
        </>
    )
}
