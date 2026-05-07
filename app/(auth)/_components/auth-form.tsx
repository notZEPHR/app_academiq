"use client";

import {useEffect, useRef, useState} from "react";
import {usePathname, useRouter} from "next/navigation";
import {Controller, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {z} from "zod";
import Link from "next/link";
import {toast} from "sonner";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import Image from "next/image";
import {socialIcons} from "@/constants/utils";
import {Eye, EyeOff} from "lucide-react";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet,} from "@/components/ui/field";
import CustomLoader from "@/components/custom-loader";
import {SignInSchema, SignUpSchema} from "@/lib/formSchemas";
import {cn, getPasswordStrength} from "@/lib/utils";
import {Progress} from "@/components/ui/progress";
import {authClient} from "@/lib/auth/auth-client";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import PasskeyButton from "@/app/(auth)/_components/passkey-button";
import {Route} from "next";

type SignUpValues = z.input<typeof SignUpSchema>;
type SignInValues = z.input<typeof SignInSchema>;
type SocialProvider = (typeof socialIcons)[number]["name"];

export default function AuthForm({invitationId}: { invitationId?: string }) {
    const router = useRouter();
    const pathname = usePathname();
    const [showPassword, setShowPassword] = useState(false);
    const [strength, setStrength] = useState({score: 0, color: "red-600"})
    const [activeProvider, setActiveProvider] = useState<SocialProvider | null>(null);

    const isTransitioning = useRef(false)

    // Determine initial panel from route: sign-up route activates sign-up panel
    // const initialActive = useMemo(
    //     () => pathname?.includes("/sign-up"),
    //     [pathname]
    // );

    const initialActive = pathname?.includes("/sign-up") ?? false;

    // const [isActive, setIsActive] = useState(initialActive); // controls panel slide
    const [isActive, setIsActive] = useState(initialActive); // controls panel slide

    useEffect(() => {
        if (!isTransitioning.current) {
            setIsActive(initialActive);
        }
        ;
    }, [initialActive]);

    // Prevent initial flicker when landing on sign-up by disabling animations on first paint
    const [isInitializing, setIsInitializing] = useState(true);
    useEffect(() => {
        // Allow animations after first render
        const id = requestAnimationFrame(() => setIsInitializing(false));
        return () => cancelAnimationFrame(id);
    }, []);

    const signUpForm = useForm<SignUpValues>({
        resolver: zodResolver(SignUpSchema),
        defaultValues: {
            name: "",
            email: "",
            password: "",
            gender: undefined,
            user_role: null,
        },
    });

    const signInForm = useForm<SignInValues>({
        resolver: zodResolver(SignInSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    });

    const {isSubmitting: isSigningUp} = signUpForm.formState;

    const {isSubmitting: isSigningIn} = signInForm.formState;

    const onSignUp = async (values: SignUpValues) => {
        await authClient.signUp.email({
            ...values,
        }, {
            onError: (error) => {
                if (error.error.code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL") {
                    toast.error("Failed to Sign Up. Please try again.");
                } else {
                    toast.error("An unexpected error occurred. Please try again.");
                }
            },
            onSuccess: () => {
                sessionStorage.setItem("just-signed-up", "true");
                signUpForm.reset()
                toast.info("Email OTP has been sent, check your inbox");
                router.refresh();
                setTimeout(() => {
                    router.push(`/otp?email=${values.email}&invitationId=${invitationId}`);
                }, 500)
            }
        })
    };

    const handleSwitch = ({invitationId}: { invitationId?: string }) => {
        const nextActive = !isActive;
        const basePath = nextActive ? "/sign-up" : "/sign-in";
        const url: Route = invitationId ? `${basePath}?invitationId=${invitationId}` : basePath;
        setIsActive(nextActive);
        setTimeout(() => {
            router.replace(url);
        }, 600)
    }

    const onSignIn = async (values: SignInValues) => {
        await authClient.signIn.email({
            ...values,
        }, {
            onError: (error) => {
                toast.error(error.error.message || "Failed to Sign In");
            },
            onSuccess: () => {
                sessionStorage.setItem("just-signed-in", "true");
                signInForm.reset()
                toast.success("Welcome back to Academiq");
                setTimeout(() => {
                    if (invitationId) {
                        router.push(`/api/post-auth?invitationId=${invitationId}`);
                    } else {
                        router.push("/api/post-auth");
                    }
                }, 500)
            }
        })
    };

    const handleSocialSignIn = async (provider: SocialProvider) => {
        setActiveProvider(provider);
        try {
            await authClient.signIn.social({
                provider,
                callbackURL: "/api/post-auth",
            }, {
                onError: (error) => {
                    toast.error(error.error.message || "An unexpected error occurred.");
                },
                onSuccess: () => {
                    sessionStorage.setItem("just-signed-in", "true");
                }
            })
        } finally {
            setActiveProvider(null);
        }
    }

    return (
        <div className="auth-form">
            <div
                id="auth-container"
                className={`auth-container ${isActive ? "active" : ""} ${
                    isInitializing && initialActive ? "no-anim" : ""
                }`}
            >
                <div className="form-container sign-in">
                    <form
                        id="sign-in-form"
                        className="the-form"
                        onSubmit={signInForm.handleSubmit(onSignIn)}
                    >
                        <h1>Sign In</h1>
                        <div className="social-icons space-x-3">
                            {socialIcons.map((icon) => {
                                const isActive = activeProvider === icon.name;

                                return (
                                    <Button
                                        key={icon.name}
                                        type="button"
                                        variant="outline"
                                        disabled={activeProvider !== null || icon.name === "facebook" || isSigningIn}
                                        onClick={() => handleSocialSignIn(icon.name)}
                                        className="cursor-pointer"
                                    >
                                        {isActive ? (
                                            <CustomLoader className="h-5 w-5 border-primary"/>
                                        ) : (
                                            <div>
                                                <Image
                                                    src={`${icon.src}-light.svg`}
                                                    alt={icon.alt}
                                                    width={20}
                                                    height={20}
                                                    className="dark:hidden"
                                                />
                                                <Image
                                                    src={`${icon.src}-dark.svg`}
                                                    alt={icon.alt}
                                                    width={20}
                                                    height={20}
                                                    className="hidden dark:block"
                                                />
                                            </div>
                                        )}
                                    </Button>
                                )
                            })}
                        </div>
                        <span className="text-xs mb-2.5">
              or use your email and password to login
            </span>

                        <FieldGroup className="w-full">
                            <FieldSet className="w-full">
                                <Controller
                                    name="email"
                                    control={signInForm.control}
                                    render={({field, fieldState}) => (
                                        <Field
                                            data-invalid={fieldState.invalid}
                                            className="input-group w-full"
                                        >
                                            <FieldLabel
                                                htmlFor="email-sign-in"
                                                className="form-label max-w-[43px] font-normal"
                                            >
                                                Email
                                            </FieldLabel>
                                            <Input
                                                {...field}
                                                type="email"
                                                id="email-sign-in"
                                                className="form-input"
                                                placeholder=" "
                                                autoComplete="email webauthn"
                                                disabled={isSigningIn || activeProvider !== null}
                                                aria-invalid={fieldState.invalid}
                                                aria-describedby={
                                                    fieldState.invalid ? "email-sign-in-error" : undefined
                                                }
                                            />
                                            {fieldState.invalid && (
                                                <FieldError
                                                    id="email-sign-in-error"
                                                    errors={[fieldState.error]}
                                                    className="form-error"
                                                />
                                            )}
                                            {/* <div className="error-container"></div> */}
                                        </Field>
                                    )}
                                />
                                <Controller
                                    name="password"
                                    control={signInForm.control}
                                    render={({field, fieldState}) => (
                                        <Field
                                            data-invalid={fieldState.invalid}
                                            className="input-group w-full"
                                        >
                                            <FieldLabel
                                                htmlFor="password-sign-in"
                                                className="form-label max-w-[65px] font-normal"
                                            >
                                                Password
                                            </FieldLabel>
                                            <div className="relative">
                                                <Input
                                                    {...field}
                                                    type={showPassword ? "text" : "password"}
                                                    id="password-sign-in"
                                                    className="form-input"
                                                    placeholder=" "
                                                    autoComplete="current-password webauthn"
                                                    disabled={isSigningIn || activeProvider !== null}
                                                    aria-invalid={fieldState.invalid}
                                                    aria-describedby={
                                                        fieldState.invalid
                                                            ? "password-sign-in-error"
                                                            : undefined
                                                    }
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword((v) => !v)}
                                                    className="absolute inset-y-0 z-1 right-3 flex items-center text-muted-foreground hover:text-primary cursor-pointer"
                                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                                    title={showPassword ? "Hide password" : "Show password"}
                                                >
                                                    {showPassword ? (
                                                        <EyeOff className="h-4 w-4"/>
                                                    ) : (
                                                        <Eye className="h-4 w-4"/>
                                                    )}
                                                </button>
                                            </div>
                                            {fieldState.invalid && (
                                                <FieldError
                                                    id="password-sign-in-error"
                                                    errors={[fieldState.error]}
                                                    className="form-error"
                                                />
                                            )}
                                            {/* <div className="error-container"></div> */}
                                        </Field>
                                    )}
                                />
                            </FieldSet>
                        </FieldGroup>

                        <Field className="w-fit">
                            <Link
                                href={`${(isSigningIn || activeProvider !== null) ? "#" : "/forgot-password"}`}
                                id="forgot-password"
                                className="text-xs text-center mt-5"
                            >
                                Forgot your password?
                            </Link>
                        </Field>
                        <Field className="w-full">
                            <Button className="auth-btn" type="submit" disabled={isSigningIn || activeProvider !== null}
                                    aria-busy={isSigningIn}>
                                {isSigningIn ? (
                                    <>
                                        <CustomLoader/>
                                        <p>Logging in...</p>
                                    </>
                                ) : "SIGN IN"}
                            </Button>
                            <PasskeyButton disabled={isSigningIn || activeProvider !== null}/>
                        </Field>
                        {/* Mobile-only switch to Sign Up */}
                        <Field>
                            <p
                                className="mt-4 text-xs text-center md:hidden dark:text-white/70"
                                aria-live="polite"
                            >
                                Don&apos;t have an account?{" "}
                                <Link
                                    // type="button"
                                    href={`${isSigningIn || activeProvider !== null ? "#" : "/sign-up"}`}
                                    onClick={() => setIsActive(true)}
                                    className="text-[#512da8] font-semibold underline-offset-2 hover:underline focus:underline dark:text-white"
                                    aria-controls="auth-container"
                                    aria-pressed={isActive}
                                >
                                    Sign Up
                                </Link>
                            </p>
                        </Field>
                    </form>
                </div>
                <div className="form-container sign-up">
                    <form
                        id="sign-up-form"
                        className="the-form"
                        onSubmit={signUpForm.handleSubmit(onSignUp)}
                    >
                        <h1>Create Account</h1>
                        <div className="social-icons space-x-3">
                            {socialIcons.map((icon) => {
                                const isActive = activeProvider === icon.name;

                                return (
                                    <Button
                                        key={icon.name}
                                        type="button"
                                        variant="outline"
                                        disabled={activeProvider !== null || icon.name === "facebook" || isSigningUp}
                                        onClick={() => handleSocialSignIn(icon.name)}
                                        className="cursor-pointer"
                                    >
                                        {isActive ? (
                                            <CustomLoader className="h-5 w-5 border-primary"/>
                                        ) : (
                                            <div>
                                                <Image
                                                    src={`${icon.src}-light.svg`}
                                                    alt={icon.alt}
                                                    width={20}
                                                    height={20}
                                                    className="dark:hidden"
                                                />
                                                <Image
                                                    src={`${icon.src}-dark.svg`}
                                                    alt={icon.alt}
                                                    width={20}
                                                    height={20}
                                                    className="hidden dark:block"
                                                />
                                            </div>
                                        )}
                                    </Button>
                                )
                            })}
                        </div>
                        <span className="text-xs mb-2.5">
              or use your email for registration
            </span>
                        <FieldGroup className="w-full">
                            <FieldSet className="w-full">
                                <Controller
                                    name="name"
                                    control={signUpForm.control}
                                    render={({field, fieldState}) => (
                                        <Field
                                            data-invalid={fieldState.invalid}
                                            className="input-group w-full"
                                        >
                                            <FieldLabel
                                                htmlFor="name"
                                                className="form-label max-w-[70px] font-normal"
                                            >
                                                Full Name
                                            </FieldLabel>
                                            <Input
                                                {...field}
                                                type="text"
                                                id="name"
                                                className="form-input"
                                                placeholder=" "
                                                disabled={isSigningUp || activeProvider !== null}
                                                aria-invalid={fieldState.invalid}
                                                aria-describedby={
                                                    fieldState.invalid ? "name-error" : undefined
                                                }
                                            />
                                            {fieldState.invalid && (
                                                <FieldError
                                                    id="name-error"
                                                    errors={[fieldState.error]}
                                                    className="form-error"
                                                />
                                            )}
                                            {/* <div className="error-container"></div> */}
                                        </Field>
                                    )}
                                />
                                <Controller
                                    name="gender"
                                    control={signUpForm.control}
                                    render={({field, fieldState}) => (
                                        <Field
                                            data-invalid={fieldState.invalid}
                                            className="input-group w-full"
                                        >
                                            <FieldLabel
                                                htmlFor="gender"
                                                className="form-label max-w-[70px] font-normal"
                                            >
                                                Gender
                                            </FieldLabel>
                                            <Select
                                                name="gender"
                                                value={field.value}
                                                onValueChange={(value: "male" | "female") => {
                                                    field.onChange(value);
                                                }}
                                                disabled={isSigningUp || activeProvider !== null}
                                            >
                                                <SelectTrigger
                                                    id="gender-trigger"
                                                    aria-invalid={fieldState.invalid}
                                                    className={`${field.value ? "form-input" : ""}`}
                                                >
                                                    <SelectValue placeholder=" "/>
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="male">Male</SelectItem>
                                                    <SelectItem value="female">Female</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            {fieldState.invalid && (
                                                <FieldError
                                                    id="gender-error"
                                                    errors={[fieldState.error]}
                                                    className="form-error"
                                                />
                                            )}
                                            {/* <div className="error-container"></div> */}
                                        </Field>
                                    )}
                                />
                                <Controller
                                    name="email"
                                    control={signUpForm.control}
                                    render={({field, fieldState}) => (
                                        <Field
                                            data-invalid={fieldState.invalid}
                                            className="input-group w-full"
                                        >
                                            <FieldLabel
                                                htmlFor="email-sign-up"
                                                className="form-label max-w-[42px] font-normal"
                                            >
                                                Email
                                            </FieldLabel>
                                            <Input
                                                {...field}
                                                type="email"
                                                id="email-sign-up"
                                                className="form-input"
                                                placeholder=" "
                                                disabled={isSigningUp || activeProvider !== null}
                                                aria-invalid={fieldState.invalid}
                                                aria-describedby={
                                                    fieldState.invalid ? "email-sign-up-error" : undefined
                                                }
                                            />
                                            {fieldState.invalid && (
                                                <FieldError
                                                    id="email-sign-up-error"
                                                    errors={[fieldState.error]}
                                                    className="form-error"
                                                />
                                            )}
                                            {/* <div className="error-container"></div> */}
                                        </Field>
                                    )}
                                />
                                <Controller
                                    name="password"
                                    control={signUpForm.control}
                                    render={({field, fieldState}) => (
                                        <Field
                                            data-invalid={fieldState.invalid}
                                            className="input-group w-full"
                                        >
                                            <FieldLabel
                                                htmlFor="password-sign-up"
                                                className="form-label max-w-[65px] font-normal"
                                            >
                                                Password
                                            </FieldLabel>
                                            <div className="relative">
                                                <Input
                                                    {...field}
                                                    type={showPassword ? "text" : "password"}
                                                    id="password-sign-up"
                                                    className="form-input"
                                                    placeholder=" "
                                                    disabled={isSigningUp || activeProvider !== null}
                                                    aria-invalid={fieldState.invalid}
                                                    aria-describedby={
                                                        fieldState.invalid
                                                            ? "password-sign-up-error"
                                                            : undefined
                                                    }
                                                    onChange={(e) => {
                                                        field.onChange(e);
                                                        setStrength(getPasswordStrength(e.target.value))
                                                    }}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword((v) => !v)}
                                                    className="absolute inset-y-0 z-1 right-3 flex items-center text-muted-foreground hover:text-primary cursor-pointer"
                                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                                    title={showPassword ? "Hide password" : "Show password"}
                                                >
                                                    {showPassword ? (
                                                        <EyeOff className="h-4 w-4"/>
                                                    ) : (
                                                        <Eye className="h-4 w-4"/>
                                                    )}
                                                </button>
                                            </div>
                                            {fieldState.invalid && (
                                                <FieldError
                                                    id="password-sign-up-error"
                                                    errors={[fieldState.error]}
                                                    className="form-error"
                                                />
                                            )}
                                            {/* <div className="error-container"></div> */}
                                            <div className={cn(strength.score === 0 && "hidden")}>
                                                <Progress color={strength.color} value={strength.score}/>
                                            </div>
                                        </Field>
                                    )}
                                />
                            </FieldSet>
                        </FieldGroup>
                        <Field className="w-full">
                            <Button className="auth-btn" type="submit" disabled={isSigningUp}
                                    aria-busy={isSigningUp || activeProvider !== null}>
                                {isSigningUp ? (
                                    <>
                                        <CustomLoader/>
                                        <p>Registering...</p>
                                    </>
                                ) : "SIGN UP"}
                            </Button>
                        </Field>
                        {/* Mobile-only switch to Sign In */}
                        <Field>
                            <p
                                className="mt-4 text-xs text-center md:hidden dark:text-white/70"
                                aria-live="polite"
                            >
                                Already have an account?{" "}
                                <Link
                                    // type="button"
                                    href={`${isSigningUp || activeProvider !== null ? "#" : "/sign-in"}`}
                                    onClick={() => setIsActive(false)}
                                    className="text-[#512da8] font-semibold underline-offset-2 hover:underline focus:underline dark:text-white"
                                    aria-controls="auth-container"
                                    aria-pressed={!isActive}
                                >
                                    Sign In
                                </Link>
                            </p>
                        </Field>
                    </form>
                </div>
                <div className="toggle-container">
                    <div className="toggle">
                        <div className="toggle-panel toggle-left">
                            <h1>Welcome Back!</h1>
                            <p className="text-sm mx-5 tracking-[0.3px]">
                                Enter your email and password to login
                            </p>
                            <Button
                                type="button"
                                id="login"
                                disabled={isSigningUp || activeProvider !== null}
                                aria-pressed={!isActive}
                                onClick={() => handleSwitch({invitationId})}
                                className="hidden-btn auth-btn bg-transparent border-background"
                            >
                                Sign In
                            </Button>
                        </div>
                        <div className="toggle-panel toggle-right">
                            <h1>Hello, Friend!</h1>
                            <p className="text-sm mx-5 tracking-[0.3px]">
                                Don&apos;t have an account? Click the button below to register
                            </p>
                            <Button
                                type="button"
                                id="register"
                                disabled={isSigningIn || activeProvider !== null}
                                aria-pressed={isActive}
                                onClick={() => handleSwitch({invitationId})}
                                className="hidden-btn auth-btn bg-transparent border-background"
                            >
                                Sign Up
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
