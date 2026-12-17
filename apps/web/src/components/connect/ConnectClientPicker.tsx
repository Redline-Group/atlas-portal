import { CONNECT_CLIENTS, clientVisibilityCss } from "./connectClients";

const VISIBILITY_CSS = clientVisibilityCss(CONNECT_CLIENTS);

/** "Which AI tool do you use?": native radios; the generated CSS shows only the picked tool's steps, no JS. */
export function ConnectClientPicker() {
  return (
    <fieldset className="mb-2">
      <style>{VISIBILITY_CSS}</style>
      <legend className="text-base font-semibold mb-3" style={{ color: "var(--tan)" }}>
        Which AI tool do you use?
      </legend>
      <div className="flex flex-wrap gap-2">
        {CONNECT_CLIENTS.map((c, i) => (
          <label key={c.id} className="connect-client-option text-sm rounded-md px-3 py-1.5 cursor-pointer">
            <input type="radio" name="connect-client" value={c.id} defaultChecked={i === 0} className="sr-only" />
            {c.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
