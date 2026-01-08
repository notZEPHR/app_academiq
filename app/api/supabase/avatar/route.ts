import {NextRequest, NextResponse} from "next/server";
import {auth} from "@/lib/auth/auth";
import {headers} from "next/headers";
import {supabaseServer} from "@/lib/supabase/server";

export const POST = async (req: NextRequest) => {
    const session = await auth.api.getSession({
        headers: await headers()
    });

    if (!session?.user) {
        return NextResponse.json({error: "Unauthorized"}, {status: 401});
    }

    const data = await req.formData()
    const file: File | null = data.get("photo") as unknown as File;

    if (!file) {
        return NextResponse.json({error: "No file"}, {status: 400});
    }

    const name = session.user.name.toLocaleLowerCase().split(" ").join("_");

    const filePath = `users/${session.user.id}/${name}/avatar/${file.name}`;

    const bucketName = process.env.SUPABASE_BUCKET_NAME!;

    const result = await supabaseServer
        .storage.from(bucketName)
        .upload(filePath, file, {
            cacheControl: "3600"
        });

    console.log("The results are:", result);


    if (result.error) {
        return NextResponse.json({error: result.error.message}, {status: 500});
    }
    console.log("The path is:", result);

    const {data: publicUrl} = supabaseServer
        .storage
        .from(bucketName)
        .getPublicUrl(filePath)

    console.log("The public url is:", publicUrl);

    return NextResponse.json({url: publicUrl});
}