import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { startLogin } from "@/const";
import { ArrowDownLeft, ArrowUpRight, CalendarDays, Check, ChevronRight, CircleDollarSign, LogOut, Pencil, Plus, ReceiptText, Trash2, WalletCards, X } from "lucide-react";
import { useMemo, useState } from "react";

type EntryType = "added" | "spent";
type Entry = { id: number; type: EntryType; amountCents: number; entryDate: string; note: string | null; createdAt: Date };

const today = () => new Date().toISOString().slice(0, 10);
const money = (cents: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(cents / 100);
const dateLabel = (value: string) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(new Date(`${value}T12:00:00`));

export default function Home() {
  const { user, loading: authLoading, logout } = useAuth({ redirectOnUnauthenticated: true });
  const utils = trpc.useUtils();
  const entriesQuery = trpc.finance.list.useQuery(undefined, { enabled: Boolean(user) });
  const createMutation = trpc.finance.create.useMutation({ onSuccess: () => { utils.finance.list.invalidate(); resetForm(); } });
  const updateMutation = trpc.finance.update.useMutation({ onSuccess: () => { utils.finance.list.invalidate(); resetForm(); } });
  const removeMutation = trpc.finance.remove.useMutation({ onSuccess: () => utils.finance.list.invalidate() });
  const [type, setType] = useState<EntryType>("added");
  const [amount, setAmount] = useState("");
  const [entryDate, setEntryDate] = useState(today);
  const [note, setNote] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "history">("overview");

  function resetForm() { setAmount(""); setEntryDate(today()); setNote(""); setEditingId(null); setType("added"); }
  function beginEdit(entry: Entry) { setEditingId(entry.id); setType(entry.type); setAmount((entry.amountCents / 100).toFixed(2)); setEntryDate(entry.entryDate); setNote(entry.note ?? ""); window.scrollTo({ top: 0, behavior: "smooth" }); }
  function submit(event: React.FormEvent) {
    event.preventDefault();
    const amountCents = Math.round(Number(amount) * 100);
    if (!amountCents || amountCents < 1) return;
    const data = { type, amountCents, entryDate, note: note.trim() || null };
    if (editingId) updateMutation.mutate({ id: editingId, data }); else createMutation.mutate(data);
  }

  const entries = (entriesQuery.data ?? []) as unknown as Entry[];
  const balance = useMemo(() => entries.reduce((total, entry) => total + (entry.type === "added" ? entry.amountCents : -entry.amountCents), 0), [entries]);
  const totalAdded = useMemo(() => entries.filter(e => e.type === "added").reduce((sum, e) => sum + e.amountCents, 0), [entries]);
  const totalSpent = useMemo(() => entries.filter(e => e.type === "spent").reduce((sum, e) => sum + e.amountCents, 0), [entries]);
  const busy = createMutation.isPending || updateMutation.isPending;

  if (authLoading || !user) return <div className="min-h-screen grid place-items-center bg-[#0b111c] text-slate-300"><div className="flex items-center gap-3 text-sm"><span className="h-2 w-2 animate-pulse rounded-full bg-[#4CC9F0]" />Loading your ledger…</div></div>;

  return (
    <div className="min-h-screen bg-[#0b111c] text-slate-100 selection:bg-[#4CC9F0]/30">
      <aside className="fixed inset-y-0 left-0 hidden w-[238px] flex-col border-r border-white/[0.07] bg-[#101827] px-5 py-7 lg:flex">
        <div className="flex items-center gap-3 px-2"><div className="grid h-9 w-9 place-items-center rounded-xl bg-[#4CC9F0] text-[#0b111c]"><WalletCards size={19} strokeWidth={2.5} /></div><div><p className="text-[15px] font-semibold tracking-tight">Finance Tracker</p><p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Personal ledger</p></div></div>
        <nav className="mt-14 space-y-2"><button onClick={() => setActiveTab("overview")} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${activeTab === "overview" ? "bg-[#4CC9F0]/10 text-[#7cddfa]" : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"}`}><CircleDollarSign size={17} />Overview</button><button onClick={() => setActiveTab("history")} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${activeTab === "history" ? "bg-[#4CC9F0]/10 text-[#7cddfa]" : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"}`}><ReceiptText size={17} />History <span className="ml-auto rounded-full bg-white/[0.07] px-2 py-0.5 text-[11px]">{entries.length}</span></button></nav>
        <div className="mt-auto border-t border-white/[0.07] pt-5"><div className="mb-4 flex items-center gap-3"><div className="grid h-8 w-8 place-items-center rounded-full bg-[#26364d] text-xs font-semibold text-[#bdefff]">{(user.name ?? user.email ?? "U").slice(0, 1).toUpperCase()}</div><div className="min-w-0"><p className="truncate text-xs font-medium text-slate-200">{user.name ?? "Your account"}</p><p className="truncate text-[11px] text-slate-500">{user.email ?? "Signed in"}</p></div></div><button onClick={() => logout()} className="flex items-center gap-2 px-1 text-xs text-slate-500 transition hover:text-slate-200"><LogOut size={14} />Sign out</button></div>
      </aside>

      <main className="lg:pl-[238px]"><header className="flex items-center justify-between border-b border-white/[0.07] px-5 py-5 lg:hidden"><div className="flex items-center gap-3"><div className="grid h-8 w-8 place-items-center rounded-lg bg-[#4CC9F0] text-[#0b111c]"><WalletCards size={17} /></div><span className="text-sm font-semibold">Finance Tracker</span></div><button onClick={() => logout()} className="text-slate-400"><LogOut size={17} /></button></header>
        <div className="mx-auto max-w-[1180px] px-5 py-8 sm:px-8 sm:py-10">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="mb-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#4CC9F0]">{new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" }).format(new Date())}</p><h1 className="text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl">Know your balance.</h1><p className="mt-2 text-sm text-slate-400">Keep a clear record of what comes in and what goes out.</p></div><div className="flex gap-2 lg:hidden"><Button variant={activeTab === "overview" ? "default" : "outline"} size="sm" onClick={() => setActiveTab("overview")}>Overview</Button><Button variant={activeTab === "history" ? "default" : "outline"} size="sm" onClick={() => setActiveTab("history")}>History</Button></div></div>

          {activeTab === "overview" && <>
            <section className="grid gap-4 md:grid-cols-[1.6fr_1fr_1fr]">
              <div className="relative overflow-hidden rounded-2xl border border-[#4CC9F0]/20 bg-gradient-to-br from-[#162b42] via-[#122235] to-[#101827] p-6 sm:p-7"><div className="absolute -right-10 -top-16 h-44 w-44 rounded-full bg-[#4CC9F0]/10 blur-3xl" /><div className="relative"><div className="flex items-center justify-between"><p className="text-sm text-slate-400">Remaining balance</p><div className="rounded-lg bg-[#4CC9F0]/10 p-2 text-[#7cddfa]"><WalletCards size={18} /></div></div><p className={`mt-5 text-4xl font-semibold tracking-[-0.05em] tabular-nums ${balance < 0 ? "text-[#ff8e8e]" : "text-white"}`}>{money(balance)}</p><p className="mt-2 text-xs text-slate-500">Updated from {entries.length} {entries.length === 1 ? "entry" : "entries"}</p></div></div>
              <div className="rounded-2xl border border-white/[0.07] bg-[#101827] p-6"><div className="flex items-center gap-2 text-sm text-slate-400"><span className="grid h-7 w-7 place-items-center rounded-lg bg-[#9be7bd]/10 text-[#9be7bd]"><ArrowDownLeft size={15} /></span>Money added</div><p className="mt-5 text-2xl font-semibold tracking-[-0.04em] tabular-nums text-[#d8f7e5]">{money(totalAdded)}</p><p className="mt-2 text-xs text-slate-500">All recorded additions</p></div>
              <div className="rounded-2xl border border-white/[0.07] bg-[#101827] p-6"><div className="flex items-center gap-2 text-sm text-slate-400"><span className="grid h-7 w-7 place-items-center rounded-lg bg-[#ff8e8e]/10 text-[#ffabab]"><ArrowUpRight size={15} /></span>Money used</div><p className="mt-5 text-2xl font-semibold tracking-[-0.04em] tabular-nums text-[#ffd1d1]">{money(totalSpent)}</p><p className="mt-2 text-xs text-slate-500">All recorded spending</p></div>
            </section>

            <section className="mt-8 grid gap-6 xl:grid-cols-[minmax(320px,390px)_1fr]">
              <div className="rounded-2xl border border-white/[0.07] bg-[#101827] p-5 sm:p-6"><div className="mb-6 flex items-start justify-between"><div><p className="text-base font-semibold text-white">{editingId ? "Edit entry" : "Record a money movement"}</p><p className="mt-1 text-xs text-slate-500">Add money held or record money used.</p></div>{editingId && <button onClick={resetForm} className="text-slate-500 transition hover:text-white"><X size={17} /></button>}</div><form onSubmit={submit} className="space-y-5"><div><label className="mb-2 block text-xs font-medium text-slate-400">Movement type</label><div className="grid grid-cols-2 gap-2"><button type="button" onClick={() => setType("added")} className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-sm transition ${type === "added" ? "border-[#9be7bd]/40 bg-[#9be7bd]/10 text-[#bdf5d4]" : "border-white/[0.09] text-slate-500 hover:border-white/20"}`}><ArrowDownLeft size={15} />Money added</button><button type="button" onClick={() => setType("spent")} className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-sm transition ${type === "spent" ? "border-[#ff8e8e]/40 bg-[#ff8e8e]/10 text-[#ffb4b4]" : "border-white/[0.09] text-slate-500 hover:border-white/20"}`}><ArrowUpRight size={15} />Money used</button></div></div><div><label className="mb-2 block text-xs font-medium text-slate-400" htmlFor="amount">Amount</label><div className="relative"><span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">$</span><Input id="amount" type="number" min="0.01" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00" className="h-12 border-white/[0.09] bg-[#0b111c] pl-8 text-lg tabular-nums text-white placeholder:text-slate-600" required /></div></div><div><label className="mb-2 block text-xs font-medium text-slate-400" htmlFor="date">Date</label><div className="relative"><CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} /><Input id="date" type="date" value={entryDate} onChange={e => setEntryDate(e.target.value)} className="h-11 border-white/[0.09] bg-[#0b111c] pl-10 text-slate-200" required /></div></div><div><label className="mb-2 block text-xs font-medium text-slate-400" htmlFor="note">Note <span className="font-normal text-slate-600">(optional)</span></label><Input id="note" value={note} onChange={e => setNote(e.target.value)} placeholder="e.g. Monthly pay, groceries" maxLength={160} className="h-11 border-white/[0.09] bg-[#0b111c] text-slate-200 placeholder:text-slate-600" /></div><Button type="submit" disabled={busy} className="h-11 w-full rounded-xl bg-[#4CC9F0] font-semibold text-[#0b111c] hover:bg-[#7cddfa]">{busy ? "Saving…" : editingId ? <><Check size={16} />Save changes</> : <><Plus size={16} />Add entry</>}</Button></form></div>

              <div className="rounded-2xl border border-white/[0.07] bg-[#101827] p-5 sm:p-6"><div className="mb-5 flex items-center justify-between"><div><p className="text-base font-semibold text-white">Recent activity</p><p className="mt-1 text-xs text-slate-500">Your latest money movements.</p></div><button onClick={() => setActiveTab("history")} className="flex items-center gap-1 text-xs font-medium text-[#7cddfa] hover:text-white">View all <ChevronRight size={14} /></button></div><EntryList entries={entries.slice(0, 5)} onEdit={beginEdit} onDelete={(id) => removeMutation.mutate({ id })} deleting={removeMutation.isPending} /></div>
            </section>
          </>}

          {activeTab === "history" && <section className="rounded-2xl border border-white/[0.07] bg-[#101827] p-5 sm:p-7"><div className="mb-6"><p className="text-base font-semibold text-white">Transaction history</p><p className="mt-1 text-xs text-slate-500">A complete chronological record of your ledger.</p></div><EntryList entries={entries} onEdit={beginEdit} onDelete={(id) => removeMutation.mutate({ id })} deleting={removeMutation.isPending} /></section>}
        </div>
      </main>
    </div>
  );
}

function EntryList({ entries, onEdit, onDelete, deleting }: { entries: Entry[]; onEdit: (entry: Entry) => void; onDelete: (id: number) => void; deleting: boolean }) {
  if (!entries.length) return <div className="grid min-h-[230px] place-items-center rounded-xl border border-dashed border-white/[0.09] px-6 text-center"><div><div className="mx-auto mb-3 grid h-10 w-10 place-items-center rounded-full bg-white/[0.05] text-slate-500"><ReceiptText size={18} /></div><p className="text-sm font-medium text-slate-300">Your ledger is empty</p><p className="mt-1 text-xs text-slate-500">Add your first money movement to see it here.</p></div></div>;
  return <div className="divide-y divide-white/[0.06]">{entries.map(entry => <div key={entry.id} className="group flex items-center gap-3 py-4 first:pt-0 last:pb-0"><div className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${entry.type === "added" ? "bg-[#9be7bd]/10 text-[#9be7bd]" : "bg-[#ff8e8e]/10 text-[#ffabab]"}`}>{entry.type === "added" ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}</div><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-slate-200">{entry.note || (entry.type === "added" ? "Money added" : "Money used")}</p><p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500"><CalendarDays size={12} />{dateLabel(entry.entryDate)}</p></div><div className="text-right"><p className={`text-sm font-semibold tabular-nums ${entry.type === "added" ? "text-[#bdf5d4]" : "text-[#ffb4b4]"}`}>{entry.type === "added" ? "+" : "−"}{money(entry.amountCents)}</p><div className="mt-1 flex justify-end gap-2 opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100"><button onClick={() => onEdit(entry)} className="text-slate-500 hover:text-white" aria-label="Edit entry"><Pencil size={13} /></button><button onClick={() => onDelete(entry.id)} disabled={deleting} className="text-slate-500 hover:text-[#ff8e8e]" aria-label="Delete entry"><Trash2 size={13} /></button></div></div></div>)}</div>;
}
