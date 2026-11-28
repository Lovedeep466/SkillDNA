import { PASSWORD_RULES } from "../../utils/passwordPolicy";

// Shows each password rule and ticks it off as the user types.
export default function PasswordRules({ password, id }) {
  return (
    <ul id={id} aria-label="Password requirements" className="grid gap-x-4 gap-y-1.5 sm:grid-cols-2">
      {PASSWORD_RULES.map((rule) => {
        const met = rule.test(password);
        return (
          <li
            key={rule.id}
            data-met={met}
            className={`flex items-center gap-2 text-xs transition-colors ${met ? "text-success-600" : "text-muted"}`}
          >
            <span
              aria-hidden="true"
              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                met ? "bg-success-100" : "border border-field"
              }`}
            >
              {met ? "✓" : ""}
            </span>
            <span className="sr-only">{met ? "Met:" : "Not met:"}</span>
            {rule.label}
          </li>
        );
      })}
    </ul>
  );
}
