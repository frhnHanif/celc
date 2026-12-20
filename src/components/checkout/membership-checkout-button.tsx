import { Crown, ArrowRight } from "lucide-react";
import { createMembershipCheckoutAction } from "@/actions/checkout";
import { Button } from "@/components/ui/button";

export function MembershipCheckoutButton({
  label = "Upgrade ke Membership Paid",
  plan = "monthly",
  variant = "default",
  size = "lg",
  className = "",
}: {
  label?: string;
  plan?: "monthly" | "semester";
  variant?: "default" | "accent" | "outline";
  size?: "default" | "sm" | "lg" | "pill";
  className?: string;
}) {
  return (
    <form action={createMembershipCheckoutAction}>
      <input type="hidden" name="plan" value={plan} />
      <Button type="submit" variant={variant} size={size} className={className}>
        <Crown className="h-4 w-4" />
        {label}
        <ArrowRight className="h-4 w-4" />
      </Button>
    </form>
  );
}
