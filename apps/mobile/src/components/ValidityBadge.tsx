import type { ValidationResult } from "@pokemon-champions/schemas";
import { countBySeverity } from "../state/validate";
import { StatusBadge } from "./StatusBadge";

export function ValidityBadge({ result }: { result: ValidationResult }) {
  const { errors, warnings } = countBySeverity(result);

  if (errors > 0) {
    return <StatusBadge tone="danger" label={`${errors} error${errors === 1 ? "" : "s"}`} />;
  }
  if (warnings > 0) {
    return <StatusBadge tone="warning" label={`${warnings} warning${warnings === 1 ? "" : "s"}`} />;
  }
  return <StatusBadge tone="success" label="Valid" />;
}
