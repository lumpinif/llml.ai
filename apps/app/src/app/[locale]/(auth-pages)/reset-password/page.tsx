import { FormMessage, type Message } from "@/components/auth/form-message";
import { SubmitButton } from "@/components/buttons/submit-button";
import { getI18n } from "@/locales/server";
import { resetPasswordAction } from "@llml/supabase/auth";
import { getUserProfile } from "@llml/supabase/queries/cached-queries";
import { Input } from "@llml/ui/components/ui/input";
import { Label } from "@llml/ui/components/ui/label";

export default async function ResetPassword(props: {
  searchParams: Promise<Message>;
}) {
  const searchParams = await props.searchParams;
  const t = await getI18n();
  const profile = await getUserProfile();

  return (
    <form className="flex w-full max-w-md flex-col gap-2 p-2 sm:p-8 [&>input]:mb-4">
      <h1 className="font-medium text-2xl">
        {profile ? t("resetPassword.title") : t("resetPassword.signInFirst")}
      </h1>
      <p className="mb-4 text-foreground/60 text-sm">
        {t("resetPassword.description")}
      </p>
      <Label htmlFor="password">{t("resetPassword.newPassword")}</Label>
      <Input
        type="password"
        name="password"
        placeholder={t("resetPassword.newPasswordPlaceholder")}
        required
        disabled={!profile}
      />
      <Label htmlFor="confirmPassword">
        {t("resetPassword.confirmPassword")}
      </Label>
      <Input
        type="password"
        name="confirmPassword"
        placeholder={t("resetPassword.confirmPasswordPlaceholder")}
        required
        disabled={!profile}
      />
      <SubmitButton
        disabled={!profile}
        formAction={resetPasswordAction}
        pendingText={t("resetPassword.resetting")}
      >
        {t("resetPassword.resetButton")}
      </SubmitButton>
      <FormMessage message={searchParams} />
    </form>
  );
}
