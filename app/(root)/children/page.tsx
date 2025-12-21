import React from 'react'
import Children from "./_components/children";
import {getCurrentUser} from "@/lib/server/user-authentication";

const ChildrenPage = async () => {
    const session = await getCurrentUser()

    // Fetch the child ID from the database using the parent ID
    const children = [
        {id: "001", name: "John Doe", class: "10A", grade: "A", status: "Active"},
        {id: "002", name: "Jane Doe", class: "8B", grade: "A+", status: "Active"},
    ];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">My Children</h1>
                <p className="text-muted-foreground">
                    View information about your children
                </p>
            </div>
            <Children kids={children}/>
        </div>
    )
}
export default ChildrenPage
