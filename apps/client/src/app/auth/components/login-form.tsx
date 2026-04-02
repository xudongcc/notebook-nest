import { useSearch } from "@tanstack/react-router";
import { t } from "i18next";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldDescription, FieldGroup } from "@/components/ui/field";
import { authClient } from "@/lib/auth-client";

const INVITE_TOKEN_KEY = "workspace_invite_token";

export function LoginForm({
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "ref">) {
  const redirect = useSearch({
    from: "/auth/login/",
    select: (search) => search.redirect,
  });

  const handleOidcLogin = () => {
    // 检查是否有邀请 token（在用户交互时访问，此时肯定在客户端）
    const inviteToken =
      typeof window !== "undefined"
        ? localStorage.getItem(INVITE_TOKEN_KEY)
        : null;

    // 如果有邀请 token，登录成功后跳转到接受邀请页面
    // 使用 tanstack router 的方式构建 URL
    const callbackURL = inviteToken
      ? `/invite?token=${inviteToken}`
      : redirect || "/workspaces";

    authClient.signIn.oauth2({
      providerId: "oidc",
      callbackURL,
    });
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-xl">{t("auth:welcomeBack")}</CardTitle>
          <CardDescription>{t("auth:loginWithOIDCAccount")}</CardDescription>
        </CardHeader>
        <CardContent>
          <form>
            <FieldGroup>
              <Field>
                <Button
                  variant="outline"
                  type="button"
                  onClick={handleOidcLogin}
                >
                  {t("auth:loginWithOIDC")}
                </Button>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
      <FieldDescription className="px-6 text-center">
        {t("auth:byClickingContinue")}{" "}
        <a href="#">{t("auth:termsOfService")}</a> {t("auth:and")}{" "}
        <a href="#">{t("auth:privacyPolicy")}</a>.
      </FieldDescription>
    </div>
  );
}
