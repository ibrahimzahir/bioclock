import { getCurrentUserProfile } from "@/actions/account";
import { AccountForm } from "./account-form";
import { PasswordForm } from "./password-form";

export default async function AccountPage() {
  const user = await getCurrentUserProfile();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Account Settings</h1>
        <p className="text-muted-foreground">
          Manage your account settings and preferences
        </p>
      </div>
      
      <div className="grid gap-8 lg:grid-cols-2">
        <AccountForm user={user} />
        <PasswordForm />
      </div>
    </div>
  );
}
