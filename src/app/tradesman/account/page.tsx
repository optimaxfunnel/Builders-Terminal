import { requireUser } from "@/lib/auth";
import { DetailsForm, PasswordForm } from "@/components/account/AccountForms";
import { DeleteAccount, EmailPrefs, EmailStatus, SignOutEverywhere } from "@/components/account/SecurityPanel";

export default async function TradesmanAccountPage() {
  const user = await requireUser(["TRADESMAN"]);
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="card p-5 md:p-6">
        <h2 className="mb-4 text-[20px] font-normal text-ink">Your details</h2>
        <DetailsForm initial={{ firstName: user.firstName, lastName: user.lastName, phone: user.phone ?? "" }} email={user.email} />
      </section>
      <section className="card p-5 md:p-6">
        <h2 className="mb-4 text-[20px] font-normal text-ink">{user.passwordHash ? "Change password" : "Set a password"}</h2>
        <PasswordForm hasPassword={Boolean(user.passwordHash)} />
      </section>
      <section className="card p-5 md:p-6">
        <h2 className="mb-4 text-[20px] font-normal text-ink">Email</h2>
        <EmailStatus email={user.email} verified={Boolean(user.emailVerifiedAt)} />
        <div className="mt-5"><EmailPrefs initial={user.marketingOptIn} /></div>
      </section>
      <section className="card p-5 md:p-6">
        <h2 className="mb-4 text-[20px] font-normal text-ink">Security</h2>
        <SignOutEverywhere />
        <div className="mt-6 border-t border-line pt-4"><DeleteAccount hasPassword={Boolean(user.passwordHash)} /></div>
      </section>
    </div>
  );
}
