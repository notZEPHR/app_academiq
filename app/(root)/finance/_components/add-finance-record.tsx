"use client"

import React, {useState} from 'react'
import {Button} from "@/components/ui/button";
import {Plus} from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from "@/components/ui/dialog";
import AddFinanceRecordForm from "@/app/(root)/finance/_components/add-finance-record-form";

const AddFinanceRecord = () => {
    const [isFormComplete, setIsFormComplete] = useState(false);

    return (
        <div className="flex items-center justify-between">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Finance & Fees</h1>
                <p className="text-muted-foreground">
                    Manage fees, payments, and financial records
                </p>
            </div>
            <Dialog onOpenChange={(open) => {
                if (!open) {
                    setIsFormComplete(false);
                }
            }}>
                <DialogTrigger asChild>
                    <Button className="cursor-pointer">
                        <Plus className="h-4 w-4"/>
                        <span className="action-btn">Add Record</span>
                    </Button>
                </DialogTrigger>
                <DialogContent className="rounded-lg p-6 max-w-3xl space-y-4">
                    {!isFormComplete && (
                        <DialogHeader className="space-y-1">
                            <DialogTitle>Add Record</DialogTitle>
                            <DialogDescription>
                                Create a finance record for your school
                            </DialogDescription>
                        </DialogHeader>
                    )}
                    <AddFinanceRecordForm
                        className="shadow-none bg-transparent"
                        onCompleteChange={setIsFormComplete}
                    />
                </DialogContent>
            </Dialog>
        </div>
    )
}
export default AddFinanceRecord
