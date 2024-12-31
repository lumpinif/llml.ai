import { FormMessage, type Message } from "@/components/auth/form-message";
import { SubmitButton } from "@/components/buttons/submit-button";
import { getI18n } from "@/locales/server";
import { forgotPasswordAction } from "@llml/supabase/auth";
import { Input } from "@llml/ui/components/ui/input";
import { Label } from "@llml/ui/components/ui/label";
import Link from "next/link";

export default async function ForgotPassword(props: {
  searchParams: Promise<Message>;
}) {
  const searchParams = await props.searchParams;
  const t = await getI18n();

  return (
    <>
      <form className="mx-auto flex min-w-64 flex-1 flex-col gap-2 p-2 text-foreground sm:p-8 [&>input]:mb-6">
        <div>
          <h1 className="font-medium text-2xl">{t("forgotPassword.title")}</h1>
          <div className="flex items-center justify-between text-muted-foreground text-sm">
            <p>{t("forgotPassword.haveAccount")}</p>
            <Link className="text-foreground hover:underline" href="/login">
              {t("forgotPassword.signInHere")}
            </Link>
          </div>
        </div>
        <div className="mt-8 flex flex-col gap-2 [&>input]:mb-3">
          <Label htmlFor="email">{t("forgotPassword.email")}</Label>
          <Input
            name="email"
            type="email"
            placeholder="you@example.com"
            required
            pattern="[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$"
          />
          <SubmitButton formAction={forgotPasswordAction}>
            {t("forgotPassword.resetButton")}
          </SubmitButton>
          <FormMessage message={searchParams} />
        </div>
      </form>
    </>
  );
}
