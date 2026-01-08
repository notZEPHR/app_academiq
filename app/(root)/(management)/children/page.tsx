import React from 'react'
import Children from "./_components/children";
import {requireAuth} from "@/lib/server/user-authentication";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";

const ChildrenPage = async () => {
    const session = await requireAuth()

    const role = session.user.userRole as Role
    if (role === "user" || role === null) unauthorized()

    // Fetch the child ID from the database using the parent ID
    const children = [
        {
            id: "001",
            name: "John Doe",
            class: "10A",
            grade: "A",
            avatar: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQDQJ5P3pL8FCvpfX0nMqnlUmikfZY3TmwZRA&s",
            status: "Active"
        },
        {
            id: "002",
            name: "Jane Doe",
            class: "8B",
            grade: "A+",
            avatar: "https://static.vecteezy.com/system/resources/thumbnails/042/153/398/small/ai-generated-female-university-student-smiling-happily-on-transparent-background-png.png",
            status: "Active"
        },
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
