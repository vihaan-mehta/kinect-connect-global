import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { FileText, Loader2, Paperclip, Send, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { chatSearchSchema, selectActiveChat } from "@/lib/chat-navigation";
import s from "./portal.chat.module.css";

export const Route = createFileRoute("/portal/chat")({
  validateSearch: chatSearchSchema,
  head: () => ({
    meta: [
      { title: "Team Chat — Kinect Team Portal" },
      { name: "description", content: "Chat with your team and your mentor or mentee teams on Kinect, with image and file sharing." },
      { property: "og:title", content: "Team Chat — Kinect Team Portal" },
      { property: "og:description", content: "Real-time team and mentorship chat for FTC teams on Kinect." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ChatPage,
});

type Channel = { id: string; name: string; type: "team_internal" | "mentor_mentee" };
type Message = {
  id: string; channel_id: string; sender_id: string; content: string | null;
  attachment_url: string | null; attachment_type: "image" | "file" | null;
  attachment_name: string | null; created_at: string;
};
const BUCKET = "chat-attachments";
const MAX_BYTES = 20 * 1024 * 1024;

function initials(name: string) {
  return name.replace(/#.*/, "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "?";
}
function fmtTime(iso: string) {
  const d = new Date(iso);
  const sameDay = d.toDateString() === new Date().toDateString();
  return d.toLocaleString(undefined, sameDay ? { hour: "numeric", minute: "2-digit" } : { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

function ChatPage() {
  const { threadId } = Route.useSearch();
  const [userId, setUserId] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loadingChannels, setLoadingChannels] = useState(true);
  const [active, setActive] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});
  const [unread, setUnread] = useState<Record<string, number>>({});
  const [loadError, setLoadError] = useState<string | null>(null);
  const activeRef = useRef<string | null>(null);
  activeRef.current = active;

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => { setUserId(data.user?.id ?? null); setHydrated(true); });
  }, []);

  const loadUnread = useCallback(async (uid: string, chans: Channel[]) => {
    const { data: parts } = await supabase.from("chat_participants").select("channel_id,last_read_at").eq("user_id", uid);
    const out: Record<string, number> = {};
    await Promise.all((parts ?? []).map(async (p) => {
      const { count } = await supabase.from("chat_messages").select("id", { count: "exact", head: true })
        .eq("channel_id", p.channel_id).neq("sender_id", uid).gt("created_at", p.last_read_at);
      out[p.channel_id] = count ?? 0;
    }));
    if (chans.length) setUnread(out);
  }, []);

  // Create/join channels, then list them.
  useEffect(() => {
    if (!userId) { setLoadingChannels(false); return; }
    (async () => {
      setLoadingChannels(true);
      const ensure = await supabase.rpc("ensure_my_chat_channels");
      if (ensure.error) setLoadError(ensure.error.message);
      const { data, error } = await supabase.from("chat_channels").select("id,name,type").order("created_at");
      if (error) setLoadError(error.message);
      const list = (data ?? []) as Channel[];
      setChannels(list);
      setActive((cur) => selectActiveChat(list, threadId, cur));
      if (threadId && !list.some((c) => c.id === threadId)) {
        setLoadError("This conversation is not available to your team.");
      }
      setLoadingChannels(false);
      loadUnread(userId, list);
    })();
  }, [userId, loadUnread, threadId]);

  const markRead = useCallback(async (channelId: string) => {
    if (!userId) return;
    setUnread((u) => ({ ...u, [channelId]: 0 }));
    await supabase.from("chat_participants").update({ last_read_at: new Date().toISOString() })
      .eq("channel_id", channelId).eq("user_id", userId);
  }, [userId]);

  // Load history + participant names for active channel.
  useEffect(() => {
    if (!active) return;
    let live = true;
    (async () => {
      const [{ data: msgs }, { data: parts }] = await Promise.all([
        supabase.from("chat_messages").select("*").eq("channel_id", active).order("created_at").limit(500),
        supabase.from("chat_participants").select("user_id,display_name").eq("channel_id", active),
      ]);
      if (!live) return;
      setMessages((msgs ?? []) as Message[]);
      setNames((n) => {
        const next = { ...n };
        (parts ?? []).forEach((p) => { next[p.user_id] = p.display_name ?? "Team member"; });
        return next;
      });
      markRead(active);
    })();
    return () => { live = false; };
  }, [active, markRead]);

  // Live stream of new messages (RLS limits to my channels).
  useEffect(() => {
    if (!userId) return;
    const channel = supabase
      .channel(`chat-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "chat_messages" }, (payload) => {
        const m = payload.new as Message;
        if (m.channel_id === activeRef.current) {
          setMessages((prev) => (prev.some((x) => x.id === m.id) ? prev : [...prev, m]));
          if (m.sender_id !== userId) markRead(m.channel_id);
        } else if (m.sender_id !== userId) {
          setUnread((u) => ({ ...u, [m.channel_id]: (u[m.channel_id] ?? 0) + 1 }));
        }
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [userId, markRead]);

  if (!hydrated) return <Shell><p className={s.center}><Loader2 size={16} className={s.spin} /> Loading…</p></Shell>;
  if (!userId) {
    return (
      <Shell>
        <p className="k-text">Sign in with your team email to use chat.</p>
        <p style={{ marginTop: "var(--k-4)" }}><Link to="/signin" className="k-btn k-btn--primary">Sign in</Link></p>
      </Shell>
    );
  }

  const team = channels.filter((c) => c.type === "team_internal");
  const pairs = channels.filter((c) => c.type === "mentor_mentee");
  const current = channels.find((c) => c.id === active);

  return (
    <Shell>
      {loadError && <p className={s.error}>Couldn't load chats: {loadError}</p>}
      <div className={s.wrap}>
        <aside className={s.side}>
          <ChannelGroup label="My Team" items={team} active={active} unread={unread} onPick={setActive}
            emptyText={loadingChannels ? "Loading…" : "No team found for this email."} />
          <ChannelGroup label="Mentor/Mentee Connections" items={pairs} active={active} unread={unread} onPick={setActive}
            emptyText={loadingChannels ? "Loading…" : "Claim or get matched on a mentorship request to start a connection."} />
        </aside>
        <section className={s.main}>
          {current ? (
            <>
              <header className={s.head}><h2 className="k-h4">{current.name}</h2></header>
              <MessageList messages={messages} userId={userId} names={names} />
              <Composer channelId={current.id} userId={userId} />
            </>
          ) : (
            <p className={s.center}>{loadingChannels ? "Loading chats…" : "Pick a conversation."}</p>
          )}
        </section>
      </div>
    </Shell>
  );
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <main className="k-shell k-band--tight">
      <span className="k-eyebrow k-eyebrow--signal">Team Portal</span>
      <h1 className="k-h2" style={{ margin: "var(--k-1) 0 var(--k-4)" }}>Chat</h1>
      {children}
    </main>
  );
}

function ChannelGroup({ label, items, active, unread, onPick, emptyText }: {
  label: string; items: Channel[]; active: string | null; unread: Record<string, number>;
  onPick: (id: string) => void; emptyText: string;
}) {
  return (
    <div>
      <div className={s.group}><span className="k-eyebrow">{label}</span></div>
      {items.length === 0 && <p className={s.empty}>{emptyText}</p>}
      {items.map((c) => (
        <button key={c.id} type="button" onClick={() => onPick(c.id)} className={`${s.chan} ${c.id === active ? s.chanActive : ""}`}>
          <span>{c.name}</span>
          {(unread[c.id] ?? 0) > 0 && c.id !== active && <span className={s.badge} aria-label={`${unread[c.id]} unread`}>{unread[c.id]}</span>}
        </button>
      ))}
    </div>
  );
}

function useSignedUrl(path: string | null) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!path) return;
    if (/^https?:\/\//.test(path)) { setUrl(path); return; }
    supabase.storage.from(BUCKET).createSignedUrl(path, 60 * 60).then(({ data }) => setUrl(data?.signedUrl ?? null));
  }, [path]);
  return url;
}

function Attachment({ m }: { m: Message }) {
  const url = useSignedUrl(m.attachment_url);
  if (!m.attachment_url) return null;
  if (!url) return <p className={s.center} style={{ margin: "var(--k-2) 0 0" }}><Loader2 size={14} className={s.spin} /> Loading attachment…</p>;
  if (m.attachment_type === "image") {
    return <a href={url} target="_blank" rel="noreferrer"><img src={url} alt={m.attachment_name ?? "Image"} className={s.img} /></a>;
  }
  return (
    <a href={url} target="_blank" rel="noreferrer" download={m.attachment_name ?? undefined} className={s.file}>
      <FileText size={18} /> <span>{m.attachment_name ?? "Download file"}</span>
    </a>
  );
}

function MessageList({ messages, userId, names }: { messages: Message[]; userId: string; names: Record<string, string> }) {
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({ block: "end" }); }, [messages.length]);
  if (messages.length === 0) return <div className={s.list}><p className={s.center}>No messages yet. Say hello.</p></div>;
  return (
    <div className={s.list}>
      {messages.map((m) => {
        const mine = m.sender_id === userId;
        const name = mine ? "You" : names[m.sender_id] ?? "Team member";
        return (
          <div key={m.id} className={`${s.row} ${mine ? s.mine : ""}`}>
            <div className={s.avatar} aria-hidden>{initials(mine ? names[m.sender_id] ?? "You" : name)}</div>
            <div className={s.bubble}>
              <div className={s.meta}><strong>{name}</strong><span>{fmtTime(m.created_at)}</span></div>
              {m.content && <p className={s.text}>{m.content}</p>}
              <Attachment m={m} />
            </div>
          </div>
        );
      })}
      <div ref={endRef} />
    </div>
  );
}

function Composer({ channelId, userId }: { channelId: string; userId: string }) {
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const previewUrl = useMemo(() => (file && file.type.startsWith("image/") ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);
  useEffect(() => { setText(""); setFile(null); setError(null); }, [channelId]);

  function pick(f: File | undefined) {
    setError(null);
    if (!f) return;
    if (f.size > MAX_BYTES) { setError("That file is larger than 20 MB."); return; }
    setFile(f);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const content = text.trim();
    if ((!content && !file) || busy) return;
    setBusy(true); setError(null);
    try {
      let attachment_url: string | null = null;
      let attachment_type: "image" | "file" | null = null;
      if (file) {
        const safe = file.name.replace(/[^\w.\-]+/g, "_").slice(-80);
        const path = `${channelId}/${userId}/${Date.now()}-${safe}`;
        const up = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type || undefined });
        if (up.error) throw new Error(`Upload failed: ${up.error.message}`);
        attachment_url = path;
        attachment_type = file.type.startsWith("image/") ? "image" : "file";
      }
      const { error: insErr } = await supabase.from("chat_messages").insert({
        channel_id: channelId, sender_id: userId, content: content || null,
        attachment_url, attachment_type, attachment_name: file?.name ?? null,
      });
      if (insErr) throw new Error(insErr.message);
      setText(""); setFile(null);
      if (inputRef.current) inputRef.current.value = "";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't send message.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className={s.bar} onSubmit={submit}>
      {file && (
        <div className={s.preview}>
          {previewUrl ? <img src={previewUrl} alt="Selected" /> : <FileText size={22} />}
          <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis" }}>{file.name} · {(file.size / 1024).toFixed(0)} KB</span>
          <button type="button" className={s.iconBtn} onClick={() => { setFile(null); if (inputRef.current) inputRef.current.value = ""; }} aria-label="Remove attachment" disabled={busy}><X size={16} /></button>
        </div>
      )}
      {error && <p className={s.error} role="alert">{error}</p>}
      <div className={s.inputRow}>
        <input ref={inputRef} type="file" hidden accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.zip" onChange={(e) => pick(e.target.files?.[0])} />
        <button type="button" className={s.iconBtn} onClick={() => inputRef.current?.click()} aria-label="Attach image or file" disabled={busy}><Paperclip size={18} /></button>
        <input className={s.input} value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a message…" maxLength={4000} disabled={busy} aria-label="Message" />
        <button type="submit" className="k-btn k-btn--primary" disabled={busy || (!text.trim() && !file)}>
          {busy ? <Loader2 size={16} className={s.spin} /> : <Send size={16} />} {busy ? (file ? "Uploading…" : "Sending…") : "Send"}
        </button>
      </div>
    </form>
  );
}
