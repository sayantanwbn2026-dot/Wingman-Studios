import { Trash2, UserPlus } from "lucide-react";
import React, { useEffect, useState } from "react";
import { supabase } from "../supabase";
import { addEditor, listEditors, removeEditor } from "../store";
import { Button, FieldShell, IconButton, TextInput, confirmDialog, errorText, toast } from "../ui";

/* Who can edit the site, and your own password. */
export const Editors: React.FC<{ me: string }> = ({ me }) => {
  const [rows, setRows] = useState<{ user_id: string; email: string; created_at: string }[] | null>(null);
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");

  const load = () =>
    listEditors()
      .then(setRows)
      .catch((e) => toast(errorText(e), "error"));
  useEffect(() => {
    load();
  }, []);

  const add = async () => {
    try {
      const r = await addEditor(email.trim());
      if (r === "not_found") {
        toast("No account with that email yet — create it in Supabase → Authentication → Users first.", "error");
        return;
      }
      setEmail("");
      toast("Editor added");
      load();
    } catch (e) {
      toast(errorText(e), "error");
    }
  };

  const remove = async (id: string, em: string) => {
    const ok = await confirmDialog({ title: "Remove this editor?", body: `${em} will no longer be able to change the site. Their account stays in Supabase.`, confirm: "Remove", danger: true });
    if (!ok) return;
    try {
      const r = await removeEditor(id);
      if (r === "last_editor") toast("You can't remove the last editor.", "error");
      else {
        toast("Editor removed");
        load();
      }
    } catch (e) {
      toast(errorText(e), "error");
    }
  };

  const changePassword = async () => {
    if (pw.length < 8) return toast("Use at least 8 characters.", "error");
    if (pw !== pw2) return toast("The two passwords don't match.", "error");
    const { error } = await supabase!.auth.updateUser({ password: pw });
    if (error) return toast(errorText(error), "error");
    setPw("");
    setPw2("");
    toast("Password changed");
  };

  return (
    <div className="mx-auto w-full max-w-[820px] px-5 pb-24 pt-8 min-[1024px]:px-8">
      <div className="flex flex-col gap-1 border-b border-[#DEDAD3] pb-6">
        <span className="type-micro text-[#6E6B64]">Access</span>
        <h1 className="text-[28px] leading-tight tracking-[-0.02em] text-[#2A2926]">Editors & account</h1>
        <p className="type-body max-w-[60ch] text-[#6E6B64]">Everyone here can change anything on the site. Accounts are created in Supabase (Authentication → Users), then added here.</p>
      </div>

      <section className="flex flex-col gap-4 pt-8">
        <h2 className="text-[18px] tracking-[-0.01em] text-[#2A2926]">Editors</h2>
        <ul className="flex flex-col border-t border-[#DEDAD3]">
          {rows?.map((r) => (
            <li key={r.user_id} className="flex items-center justify-between gap-3 border-b border-[#DEDAD3] py-3">
              <span className="flex flex-col">
                <span className="type-small text-[#2A2926]">
                  {r.email}
                  {r.email === me ? <span className="type-micro ml-2 text-[#6E6B64]">· you</span> : null}
                </span>
                <span className="type-micro text-[#6E6B64]">Editor since {new Date(r.created_at).toLocaleDateString()}</span>
              </span>
              <IconButton label={`Remove ${r.email}`} onClick={() => remove(r.user_id, r.email)}>
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
              </IconButton>
            </li>
          ))}
          {!rows ? <li className="type-small py-3 text-[#6E6B64]">Loading…</li> : null}
        </ul>
        <FieldShell label="Add an editor" help="Their account must already exist in Supabase Authentication.">
          <div className="flex gap-2">
            <TextInput type="email" placeholder="name@company.com" value={email} onChange={(e) => setEmail(e.target.value)} onKeyDown={(e) => e.key === "Enter" && email && add()} />
            <Button variant="primary" disabled={!/\S+@\S+\.\S+/.test(email)} onClick={add}>
              <UserPlus className="h-3.5 w-3.5" strokeWidth={1.5} />
              Add
            </Button>
          </div>
        </FieldShell>
      </section>

      <section className="flex flex-col gap-4 border-t border-[#DEDAD3] pt-8 mt-10">
        <h2 className="text-[18px] tracking-[-0.01em] text-[#2A2926]">Your password</h2>
        <p className="type-small text-[#6E6B64]">Signed in as {me}.</p>
        <div className="grid grid-cols-1 gap-3 min-[640px]:grid-cols-2">
          <TextInput type="password" autoComplete="new-password" placeholder="New password" value={pw} onChange={(e) => setPw(e.target.value)} />
          <TextInput type="password" autoComplete="new-password" placeholder="Repeat new password" value={pw2} onChange={(e) => setPw2(e.target.value)} />
        </div>
        <Button className="w-fit" disabled={!pw || !pw2} onClick={changePassword}>
          Change password
        </Button>
      </section>
    </div>
  );
};
