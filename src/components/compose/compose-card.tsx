import { Card } from "@/components/ui/card";
import { ComposeForm } from "@/components/compose/compose-form";
import { getEnv } from "@/lib/env";

/** Server wrapper: reads runtime limits and renders the client composer inside its bento card. */
export function ComposeCard({ className }: { className?: string }) {
  const { MAX_RECIPIENTS } = getEnv();
  return (
    <Card id="compose" className={className}>
      <div className="p-6">
        <ComposeForm maxRecipients={MAX_RECIPIENTS} />
      </div>
    </Card>
  );
}
