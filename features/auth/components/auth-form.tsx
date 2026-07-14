"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useSupabase } from "@/providers/supabase-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

const authSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
});

type AuthFormValues = z.infer<typeof authSchema>;

export function AuthForm() {
  const { supabase } = useSupabase();
  const [activeTab, setActiveTab] = useState<"login" | "signup">("login");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AuthFormValues>({
    resolver: zodResolver(authSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: AuthFormValues) => {
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      if (activeTab === "login") {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: values.email,
          password: values.password,
        });

        if (signInError) {
          setError(signInError.message);
        } else {
          setSuccess("Successfully logged in! Redirecting...");
        }
      } else {
        const { error: signUpError } = await supabase.auth.signUp({
          email: values.email,
          password: values.password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });

        if (signUpError) {
          setError(signUpError.message);
        } else {
          setSuccess("Registration successful! Check your email for the confirmation link.");
        }
      }
    } catch (err: any) {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleOAuthLogin = async (provider: "github" | "google") => {
    setIsLoading(true);
    setError(null);
    try {
      const { error: oAuthError } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (oAuthError) {
        setError(oAuthError.message);
        setIsLoading(false);
      }
    } catch (err) {
      setError(`Failed to connect with ${provider}.`);
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="w-full max-w-md"
    >
      <Card className="glass-panel border border-white/10 rounded-2xl shadow-2xl overflow-hidden bg-neutral-950/80">
        <CardHeader className="text-center pt-8 pb-6">
          <CardTitle className="text-2xl font-semibold tracking-tight text-white">
            Codebase MRI
          </CardTitle>
          <CardDescription className="text-zinc-400 text-sm mt-1">
            Software intelligence and architecture diagnostic platform
          </CardDescription>
        </CardHeader>
        <CardContent className="px-8">
          <Tabs
            value={activeTab}
            onValueChange={(v) => {
              setActiveTab(v as "login" | "signup");
              setError(null);
              setSuccess(null);
            }}
            className="w-full"
          >
            <TabsList className="grid grid-cols-2 bg-neutral-900/60 p-1 rounded-lg mb-6 border border-neutral-800/80">
              <TabsTrigger
                value="login"
                className="text-zinc-400 data-[state=active]:bg-neutral-800 data-[state=active]:text-white transition-all rounded-md text-xs py-1.5"
              >
                Sign In
              </TabsTrigger>
              <TabsTrigger
                value="signup"
                className="text-zinc-400 data-[state=active]:bg-neutral-800 data-[state=active]:text-white transition-all rounded-md text-xs py-1.5"
              >
                Create Account
              </TabsTrigger>
            </TabsList>

            {error && (
              <div className="flex items-center gap-2 bg-red-950/40 border border-red-900/40 p-3 rounded-lg mb-4 text-xs text-red-400">
                <AlertCircle className="size-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="flex items-center gap-2 bg-emerald-950/40 border border-emerald-900/40 p-3 rounded-lg mb-4 text-xs text-emerald-400">
                <CheckCircle2 className="size-4 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            <TabsContent value="login">
              <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="email-login" className="text-zinc-300 text-xs font-medium">
                    Email address
                  </Label>
                  <Input
                    id="email-login"
                    type="email"
                    placeholder="name@example.com"
                    className="glass-input h-9 px-3 text-sm text-white"
                    {...register("email")}
                    disabled={isLoading}
                  />
                  {errors.email && (
                    <span className="text-red-400 text-[10px] mt-0.5">{errors.email.message}</span>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-center">
                    <Label htmlFor="password-login" className="text-zinc-300 text-xs font-medium">
                      Password
                    </Label>
                  </div>
                  <Input
                    id="password-login"
                    type="password"
                    placeholder="••••••••"
                    className="glass-input h-9 px-3 text-sm text-white"
                    {...register("password")}
                    disabled={isLoading}
                  />
                  {errors.password && (
                    <span className="text-red-400 text-[10px] mt-0.5">{errors.password.message}</span>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-white hover:bg-zinc-200 text-neutral-950 text-xs font-medium h-9 rounded-lg mt-2 transition-all shadow-md active:scale-[0.98]"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 size-4 animate-spin inline-block" />
                      Authenticating...
                    </>
                  ) : (
                    "Sign In with Email"
                  )}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="signup">
              <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="email-signup" className="text-zinc-300 text-xs font-medium">
                    Email address
                  </Label>
                  <Input
                    id="email-signup"
                    type="email"
                    placeholder="name@example.com"
                    className="glass-input h-9 px-3 text-sm text-white"
                    {...register("email")}
                    disabled={isLoading}
                  />
                  {errors.email && (
                    <span className="text-red-400 text-[10px] mt-0.5">{errors.email.message}</span>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="password-signup" className="text-zinc-300 text-xs font-medium">
                    Password
                  </Label>
                  <Input
                    id="password-signup"
                    type="password"
                    placeholder="••••••••"
                    className="glass-input h-9 px-3 text-sm text-white"
                    {...register("password")}
                    disabled={isLoading}
                  />
                  {errors.password && (
                    <span className="text-red-400 text-[10px] mt-0.5">{errors.password.message}</span>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-white hover:bg-zinc-200 text-neutral-950 text-xs font-medium h-9 rounded-lg mt-2 transition-all shadow-md active:scale-[0.98]"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 size-4 animate-spin inline-block" />
                      Creating account...
                    </>
                  ) : (
                    "Create Account"
                  )}
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-neutral-800"></div>
            </div>
            <div className="relative flex justify-center text-[10px] uppercase">
              <span className="bg-neutral-950/80 px-2 text-zinc-500 font-medium">
                Or continue with
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-4">
            <Button
              variant="outline"
              type="button"
              onClick={() => handleOAuthLogin("github")}
              disabled={isLoading}
              className="border-neutral-800 hover:border-neutral-700 bg-neutral-900/40 text-white text-xs h-9 rounded-lg transition-all flex items-center justify-center gap-2 hover:bg-neutral-900 active:scale-[0.98]"
            >
              <svg className="size-4 fill-white" viewBox="0 0 24 24">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
              </svg>
              GitHub
            </Button>
            <Button
              variant="outline"
              type="button"
              onClick={() => handleOAuthLogin("google")}
              disabled={isLoading}
              className="border-neutral-800 hover:border-neutral-700 bg-neutral-900/40 text-white text-xs h-9 rounded-lg transition-all flex items-center justify-center gap-2 hover:bg-neutral-900 active:scale-[0.98]"
            >
              <svg className="size-4" viewBox="0 0 24 24">
                <path
                  fill="#EA4335"
                  d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.27C17.68 1.54 14.98 1 12 1 7.35 1 3.37 3.68 1.48 7.58l3.87 3C6.27 7.77 8.89 5.04 12 5.04z"
                />
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.51h6.44c-.28 1.47-1.11 2.71-2.36 3.55l3.66 2.84c2.14-1.97 3.75-4.87 3.75-8.54z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.35 14.88c-.24-.72-.38-1.49-.38-2.28s.14-1.56.38-2.28l-3.87-3C.56 9.07 0 10.48 0 12s.56 2.93 1.48 4.68l3.87-3z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.66-2.84c-1.01.68-2.31 1.09-4.3 1.09-3.11 0-5.73-2.73-6.65-5.54l-3.87 3C3.37 20.32 7.35 23 12 23z"
                />
              </svg>
              Google
            </Button>
          </div>
        </CardContent>
        <CardFooter className="bg-neutral-900/30 border-t border-neutral-900/60 py-4 px-8 justify-center">
          <p className="text-[10px] text-zinc-500 text-center">
            Protected by enterprise-grade 256-bit TLS encryption.
          </p>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
