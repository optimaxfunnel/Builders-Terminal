import { requireUser } from "@/lib/auth";
import { DetailsForm, PasswordForm } from "@/components/account/AccountForms";

export default async function TradesmanAccountPage() {
  const user = await requireUser(["TRADESMAN"]);
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="card p-5 md:p-6">
        <h2 className="mb-4 text-[20px] font-normal text-ink">Your details</h2>
        <DetailsForm initial={{ firstName: user.firstName, lastName: user.lastName, phone: user.phone ?? "" }} email={user.email} />
      </section>
      <section className="card p-5 md:p-6">
        <h2 className="mb-4 text-[20px] font-normal text-ink">Change password</h2>
        <PasswordForm />
      </section>
    </div>
  );
}
