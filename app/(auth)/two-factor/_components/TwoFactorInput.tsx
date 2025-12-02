"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Image from "next/image";
import Link from "next/link";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { useTheme } from "next-themes";
import { TwoFactorSchema } from "@/lib/utils";

type FormValues = z.infer<typeof TwoFactorSchema>;

export default function TwoFactorInput() {
    const router = useRouter();
    const { theme } = useTheme();
    const [loading, setLoading] = useState(false);
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<FormValues>({
        resolver: zodResolver(TwoFactorSchema),
    });

    const onSubmit = async (values: FormValues) => {
        setLoading(true);
        try {
            const res = await fetch("/api/auth/verify-2fa", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(values),
            });
            if (!res.ok) throw new Error("Invalid code");
            toast.success("Verification successful");
            router.push("/");
        } catch (e: any) {
            toast.error(e.message ?? "Invalid verification code");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-background p-4">
            <Card className="w-full max-w-md">
                <CardHeader className="space-y-1 text-center">
                    <div className="mx-auto mb-4">
                        <Image
                            src={theme === "dark" ? "/logo-dark.svg" : "/logo-light.svg"}
                            alt="Academiq"
                            width={120}
                            height={40}
                            priority
                        />
                    </div>
                    <CardTitle className="text-2xl font-bold">Two-Factor Authentication</CardTitle>
                    <CardDescription>
                        Enter the 6-digit code from your authenticator app
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="code">Verification Code</Label>
                            <Input
                                id="code"
                                type="text"
                                placeholder="000000"
                                maxLength={6}
                                className="text-center text-2xl tracking-widest"
                                {...register("code")}
                            />
                            {errors.code && (
                                <p className="text-xs text-destructive">{errors.code.message}</p>
                            )}
                        </div>
                        <Button className="w-full" disabled={loading}>
                            {loading ? "Verifying…" : "Verify"}
                        </Button>
                        <div className="text-center text-sm">
                            <Link href="/sign-in" className="text-primary hover:underline">
                                Back to login
                            </Link>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}

