"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { toast } from "sonner";
import { useTheme } from "next-themes";
import { SignInSchema, SignUpSchema } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Image from "next/image";
import { socialIcons } from "@/constants/utils";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from "@/components/ui/field";

type SignUpValues = z.input<typeof SignUpSchema>;
type SignInValues = z.input<typeof SignInSchema>;

export default function AuthForm() {
  const router = useRouter();
  const pathname = usePathname();
  const { theme } = useTheme();
  const [loading, setLoading] = useState(false);
  // Determine initial panel from route: sign-up route activates sign-up panel
  const initialActive = useMemo(
    () => !!pathname?.includes("/sign-up"),
    [pathname]
  );
  const [isActive, setIsActive] = useState(initialActive); // controls panel slide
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
      role: "admin",
    },
  });

  const signInForm = useForm<SignInValues>({
    resolver: zodResolver(SignInSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSignUp = async (values: SignUpValues) => {
    setLoading(true);
    console.log(values);
    toast.success("Welcome to Academiq");
    // try {
    //   const res = await fetch("/api/auth/sign-in", {
    //     method: "POST",
    //     headers: { "Content-Type": "application/json" },
    //     body: JSON.stringify(values),
    //   });
    //   if (!res.ok) throw new Error("Invalid credentials");
    //   toast.success("Welcome back to Academiq");
    //   router.push("/");
    //   router.refresh();
    // } catch (e: any) {
    //   toast.error(e.message ?? "Login failed");
    // } finally {
    //   setLoading(false);
    // }
  };

  const onSignIn = async (values: SignInValues) => {
    setLoading(true);
    console.log(values);
    toast.success("Welcome to Academiq");
    // try {
    //   const res = await fetch("/api/auth/sign-in", {
    //     method: "POST",
    //     headers: { "Content-Type": "application/json" },
    //     body: JSON.stringify(values),
    //   });
    //   if (!res.ok) throw new Error("Invalid credentials");
    //   toast.success("Welcome back to Academiq");
    //   router.push("/");
    //   router.refresh();
    // } catch (e: any) {
    //   toast.error(e.message ?? "Login failed");
    // } finally {
    //   setLoading(false);
    // }
  };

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
            <div className="social-icons">
              {socialIcons.map((icon) => (
                <Link key={icon.name} href="#" className="icon">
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
                </Link>
              ))}
            </div>
            <span className="text-xs mb-[10px]">
              or use your email and password to login
            </span>

            <FieldGroup className="w-full">
              <FieldSet className="w-full">
                <Controller
                  name="email"
                  control={signInForm.control}
                  render={({ field, fieldState }) => (
                    <Field
                      data-invalid={fieldState.invalid}
                      className="input-group w-full"
                    >
                      <FieldLabel
                        htmlFor="email-sign-in"
                        className="form-label max-w-[43px]"
                      >
                        Email
                      </FieldLabel>
                      <Input
                        {...field}
                        type="email"
                        id="email-sign-in"
                        className="form-input"
                        placeholder=" "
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
                  render={({ field, fieldState }) => (
                    <Field
                      data-invalid={fieldState.invalid}
                      className="input-group w-full"
                    >
                      <FieldLabel
                        htmlFor="password-sign-in"
                        className="form-label max-w-[65px]"
                      >
                        Password
                      </FieldLabel>
                      <Input
                        {...field}
                        type="password"
                        id="password-sign-in"
                        className="form-input"
                        placeholder=" "
                        aria-invalid={fieldState.invalid}
                        aria-describedby={
                          fieldState.invalid
                            ? "password-sign-in-error"
                            : undefined
                        }
                      />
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

            <Field className="w-full">
              <Link
                href="#"
                id="forgot-password"
                className="text-xs text-center mt-5"
              >
                Forgot your password?
              </Link>
            </Field>
            <Field className="w-full">
              <Button className="auth-btn" type="submit">
                Sign In
              </Button>
            </Field>
            {/* Mobile-only switch to Sign Up */}
            <Field>
              <p
                className="mt-4 text-xs text-center md:hidden"
                aria-live="polite"
              >
                Don&apos;t have an account?{" "}
                <Link
                  // type="button"
                  href="/sign-up"
                  onClick={() => setIsActive(true)}
                  className="text-[#512da8] font-semibold underline-offset-2 hover:underline focus:underline"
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
            <div className="social-icons">
              {socialIcons.map((icon) => (
                <Link key={icon.name} href="#" className="icon">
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
                </Link>
              ))}
            </div>
            <span className="text-xs mb-[10px]">
              or use your email for registration
            </span>
            <FieldGroup className="w-full">
              <FieldSet className="w-full">
                <Controller
                  name="name"
                  control={signUpForm.control}
                  render={({ field, fieldState }) => (
                    <Field
                      data-invalid={fieldState.invalid}
                      className="input-group w-full"
                    >
                      <FieldLabel
                        htmlFor="name"
                        className="form-label max-w-[70px]"
                      >
                        Full Name
                      </FieldLabel>
                      <Input
                        {...field}
                        type="text"
                        id="name"
                        className="form-input"
                        placeholder=" "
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
                  name="email"
                  control={signUpForm.control}
                  render={({ field, fieldState }) => (
                    <Field
                      data-invalid={fieldState.invalid}
                      className="input-group w-full"
                    >
                      <FieldLabel
                        htmlFor="email-sign-up"
                        className="form-label max-w-[42px]"
                      >
                        Email
                      </FieldLabel>
                      <Input
                        {...field}
                        type="email"
                        id="email-sign-up"
                        className="form-input"
                        placeholder=" "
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
                  render={({ field, fieldState }) => (
                    <Field
                      data-invalid={fieldState.invalid}
                      className="input-group w-full"
                    >
                      <FieldLabel
                        htmlFor="password-sign-up"
                        className="form-label max-w-[65px]"
                      >
                        Password
                      </FieldLabel>
                      <Input
                        {...field}
                        type="password"
                        id="password-sign-up"
                        className="form-input"
                        placeholder=" "
                        aria-invalid={fieldState.invalid}
                        aria-describedby={
                          fieldState.invalid
                            ? "password-sign-up-error"
                            : undefined
                        }
                      />
                      {fieldState.invalid && (
                        <FieldError
                          id="password-sign-up-error"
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
            <Field className="w-full">
              <Button className="auth-btn" type="submit">
                Sign Up
              </Button>
            </Field>
            {/* Mobile-only switch to Sign In */}
            <Field>
              <p
                className="mt-4 text-xs text-center md:hidden"
                aria-live="polite"
              >
                Already have an account?{" "}
                <Link
                  // type="button"
                  href="/sign-in"
                  onClick={() => setIsActive(false)}
                  className="text-[#512da8] font-semibold underline-offset-2 hover:underline focus:underline"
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
                aria-pressed={!isActive}
                onClick={() => setIsActive(false)}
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
                aria-pressed={isActive}
                onClick={() => setIsActive(true)}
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
