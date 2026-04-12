import {NextResponse} from 'next/server';

export async function GET() {
    const data = [
        {name: "Active", value: 1200, color: "#6C5CE7"},
        {name: "Inactive", value: 34, color: "#A1C9F2"},
    ];

    return NextResponse.json(data);
}