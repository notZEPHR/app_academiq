import {NextResponse} from 'next/server';

export async function GET() {
    const data = [
        {name: "Jan", students: 400, teachers: 50},
        {name: "Feb", students: 300, teachers: 45},
        {name: "Mar", students: 500, teachers: 60},
        {name: "Apr", students: 450, teachers: 55},
        {name: "May", students: 600, teachers: 70},
        {name: "Jun", students: 550, teachers: 65},
    ];

    return NextResponse.json(data);
}
