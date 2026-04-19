"use client"

import {useState} from 'react'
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
import AddFinanceRecordForm from "./add-finance-record-form";
import {useNetwork} from "@/components/providers/network-provider";

const AddFinanceRecord = () => {
    const [isFormComplete, setIsFormComplete] = useState(false);
    const {isOnline} = useNetwork();

    return (
        <div className="flex items-center justify-between">
            <Dialog onOpenChange={(open) => {
                if (!open) {
                    setIsFormComplete(false);
                }
            }}>
                <DialogTrigger asChild>
                    <Button className="cursor-pointer" disabled={!isOnline}>
                        {!isOnline ? (
                            <p className="text-xs text-yellow-600 font-medium">
                                Network error
                            </p>
                        ) : (
                            <>
                                <Plus className="h-4 w-4"/>
                                <span className="action-btn">Add Record</span>
                            </>
                        )}
                    </Button>
                </DialogTrigger>
                <DialogContent className="rounded-lg p-6 max-w-3xl space-y-4">
                    {!isFormComplete && (
                        <DialogHeader>
                            <DialogTitle className="text-3xl">Add Record</DialogTitle>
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
