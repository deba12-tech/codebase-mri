import { AuthForm } from "@/features/auth/components/auth-form";

export default function LoginPage() {
  return (
    <main className="relative min-h-screen flex items-center justify-center bg-black overflow-hidden px-4">
      {/* Background Liquid Glass Highlights */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-neutral-800/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[500px] h-[500px] rounded-full bg-neutral-900/30 blur-[150px] pointer-events-none" />

      {/* Form Container */}
      <div className="relative z-10 flex flex-col items-center w-full">
        <AuthForm />
      </div>
    </main>
  );
}
