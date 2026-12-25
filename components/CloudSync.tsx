"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient, type Session, type SupabaseClient } from "@supabase/supabase-js";

type Category = "Projects" | "Documents" | "Code Library" | "Tools & Applications" | "Lists & Checklists" | "Ideas" | "Prompts & AI Outputs";
type ResourceVersion = { id: string; savedAt: string; title: string; description: string; content: string; category: Category; folder: string; tags: string[]; relatedIds?: string[] };
type Resource = { id: string; title: string; description: string; content: string; category: Category; createdAt: string; updatedAt?: string; folder?: string; tags?: string[]; pinned?: boolean; archived?: boolean; history?: ResourceVersion[]; relatedIds?: string[] };

const localStorageKey = "personal-ai-workspace.resources.v1";

function errorMessage(cause: unknown, fallback: string) {
  if (cause && typeof cause === "object" && "message" in cause) {
    const message = (cause as { message?: unknown }).message;
    if (typeof message === "string" && message.trim()) return message;
  }
  return cause instanceof Error ? cause.message : fallback;
}

type Props = {
  resources: Resource[];
  onCloudLoad: (resources: Resource[]) => void;
};

export default function CloudSync({ resources, onCloudLoad }: Props) {
  const supabase = useMemo<SupabaseClient | null>(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    return url && key ? createClient(url, key, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    }) : null;
  }, []);

  const [session, setSession] = useState<Session | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMode, setAuthMode] = useState<"signin" | "signup" | "recovery">("signin");
  const [status, setStatus] = useState("Checking cloud connection…");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [cloudReady, setCloudReady] = useState(false);

  const loadCloud = useCallback(async (client: SupabaseClient, userId: string) => {
    const [resourceResult, versionResult, linkResult] = await Promise.all([
      client.from("workspace_resources").select("*").eq("user_id", userId).order("updated_at", { ascending: false }),
      client.from("workspace_resource_versions").select("resource_id,snapshot,created_at").eq("user_id", userId).order("created_at", { ascending: false }),
      client.from("workspace_resource_links").select("resource_id,related_resource_id").eq("user_id", userId)
    ]);
    if (resourceResult.error) throw resourceResult.error;
    if (versionResult.error) throw versionResult.error;
    if (linkResult.error) throw linkResult.error;

    const versionsByResource = new Map<string, ResourceVersion[]>();
    for (const row of versionResult.data ?? []) {
      const snapshot = row.snapshot as ResourceVersion;
      const current = versionsByResource.get(row.resource_id) ?? [];
      if (snapshot && typeof snapshot.title === "string") current.push(snapshot);
      versionsByResource.set(row.resource_id, current);
    }
    const linksByResource = new Map<string, string[]>();
    for (const row of linkResult.data ?? []) {
      const current = linksByResource.get(row.resource_id) ?? [];
      current.push(row.related_resource_id);
      linksByResource.set(row.resource_id, current);
    }
    return (resourceResult.data ?? []).map((row): Resource => ({
      id: row.id,
      title: row.title,
      description: row.description ?? "",
      content: row.content ?? "",
      category: row.category as Category,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      folder: row.folder ?? "",
      tags: row.tags ?? [],
      pinned: row.pinned ?? false,
      archived: row.archived ?? false,
      history: (versionsByResource.get(row.id) ?? []).slice(0, 20),
      relatedIds: linksByResource.get(row.id) ?? []
    }));
  }, []);

  const syncAll = useCallback(async (client: SupabaseClient, userId: string, items: Resource[]) => {
    const rows = items.map((item) => ({
      id: item.id,
      user_id: userId,
      title: item.title,
      description: item.description ?? "",
      content: item.content ?? "",
      category: item.category,
      folder: item.folder ?? "",
      tags: item.tags ?? [],
      pinned: item.pinned ?? false,
      archived: item.archived ?? false,
      created_at: item.createdAt,
      updated_at: item.updatedAt ?? item.createdAt
    }));
    if (rows.length) {
      const { error: resourceError } = await client.from("workspace_resources").upsert(rows, { onConflict: "id" });
      if (resourceError) throw resourceError;
    }

    const versionRows = items.flatMap((item) => (item.history ?? []).map((version) => ({
      id: version.id,
      resource_id: item.id,
      user_id: userId,
      snapshot: version,
      created_at: version.savedAt
    })));
    if (versionRows.length) {
      const { data: existingVersions, error: existingVersionsError } = await client
        .from("workspace_resource_versions").select("id").eq("user_id", userId);
      if (existingVersionsError) throw existingVersionsError;
      const existingVersionIds = new Set((existingVersions ?? []).map((row) => row.id));
      const newVersions = versionRows.filter((row) => !existingVersionIds.has(row.id));
      if (newVersions.length) {
        const { error: versionError } = await client.from("workspace_resource_versions").insert(newVersions);
        if (versionError) throw versionError;
      }
    }

    const { error: clearLinksError } = await client.from("workspace_resource_links").delete().eq("user_id", userId);
    if (clearLinksError) throw clearLinksError;
    const linkRows = items.flatMap((item) => (item.relatedIds ?? [])
      .filter((relatedId) => items.some((candidate) => candidate.id === relatedId) && relatedId !== item.id)
      .map((relatedId) => ({ user_id: userId, resource_id: item.id, related_resource_id: relatedId })));
    if (linkRows.length) {
      const { error: linkError } = await client.from("workspace_resource_links").insert(linkRows);
      if (linkError) throw linkError;
    }

    const { data: remoteRows, error: listError } = await client.from("workspace_resources").select("id").eq("user_id", userId);
    if (listError) throw listError;
    const keep = new Set(items.map((item) => item.id));
    const staleIds = (remoteRows ?? []).map((row) => row.id).filter((id) => !keep.has(id));
    if (staleIds.length) {
      const { error: deleteError } = await client.from("workspace_resources").delete().eq("user_id", userId).in("id", staleIds);
      if (deleteError) throw deleteError;
    }

    // Confirm every intended row is readable before reporting a successful sync.
    const { data: verifiedRows, error: verifyError } = await client
      .from("workspace_resources").select("id").eq("user_id", userId);
    if (verifyError) throw verifyError;
    const verifiedIds = new Set((verifiedRows ?? []).map((row) => row.id));
    const missingCount = items.filter((item) => !verifiedIds.has(item.id)).length;
    if (missingCount > 0 || (verifiedRows ?? []).length !== items.length) {
      throw new Error("Cloud verification failed: " + missingCount + " of " + items.length + " workspace items could not be confirmed as saved.");
    }
  }, []);

  useEffect(() => {
    if (!supabase) {
      setStatus("Cloud setup is incomplete. Check the Vercel environment variables.");
      return;
    }
    let mounted = true;
    const applySession = async (nextSession: Session | null) => {
      if (!mounted) return;
      setSession(nextSession);
      setCloudReady(false);
      setError("");
      if (!nextSession) {
        setStatus("Not signed in. Your current browser data remains available.");
        return;
      }
      setStatus("Loading your private cloud workspace…");
      try {
        const cloudItems = await loadCloud(supabase, nextSession.user.id);
        if (!mounted) return;
        if (cloudItems.length) {
          onCloudLoad(cloudItems);
          setCloudReady(true);
          setStatus("Cloud workspace connected. Changes sync automatically.");
        } else {
          setStatus("Signed in. Your cloud workspace is empty; upload or merge this browser's data to begin.");
        }
      } catch (cause) {
        if (!mounted) return;
        setError(errorMessage(cause, "Could not load cloud data. Check the Supabase table permissions and API configuration."));
        setStatus("Could not load cloud data. Your browser data has not been uploaded.");
      }
    };
    supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (sessionError) setError(sessionError.message);
      return applySession(data.session);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (event === "PASSWORD_RECOVERY") setAuthMode("recovery");
      // Supabase advises keeping auth callbacks synchronous. Defer database reads
      // until after its internal auth lock has been released.
      window.setTimeout(() => { void applySession(nextSession); }, 0);
    });
    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [supabase, loadCloud, onCloudLoad]);

  useEffect(() => {
    if (!supabase || !session || !cloudReady) return;
    const timer = window.setTimeout(() => {
      setStatus("Saving changes to your private cloud…");
      void syncAll(supabase, session.user.id, resources)
        .then(() => setStatus("Cloud workspace connected. Changes sync automatically."))
        .catch((cause) => {
          setError(errorMessage(cause, "Cloud sync failed."));
          setStatus("Cloud sync needs attention. Your browser copy is still available.");
        });
    }, 700);
    return () => window.clearTimeout(timer);
  }, [supabase, session, cloudReady, resources, syncAll]);

  async function submitPasswordAuth(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !email.trim() || !password) return;
    setBusy(true);
    setError("");
    try {
      if (authMode === "signup") {
        const { data, error: authError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: window.location.origin }
        });
        if (authError) throw authError;
        if (!data.session) {
          setStatus("Account created. Check your email once to confirm your address, then return here to sign in.");
        } else {
          setStatus("Account created and signed in.");
        }
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        });
        if (authError) throw authError;
        setStatus("Signed in successfully.");
      }
    } catch (cause) {
      setError(errorMessage(cause, "Authentication failed."));
    } finally {
      setBusy(false);
    }
  }

  async function sendPasswordReset() {
    if (!supabase || !email.trim()) {
      setError("Enter your email address first.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: window.location.origin
      });
      if (resetError) throw resetError;
      setStatus("Password reset link sent. Use it once to choose a password, then you can sign in with that password.");
    } catch (cause) {
      setError(errorMessage(cause, "Could not send password reset email."));
    } finally {
      setBusy(false);
    }
  }

  async function saveNewPassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || password.length < 8) {
      setError("Choose a password with at least 8 characters.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) throw updateError;
      setAuthMode("signin");
      setPassword("");
      setStatus("Password updated. You are signed in and can use it for future visits.");
    } catch (cause) {
      setError(errorMessage(cause, "Could not update password."));
    } finally {
      setBusy(false);
    }
  }

  async function mergeBrowserData() {
    if (!supabase || !session) return;
    setBusy(true);
    setError("");
    try {
      let localItems: Resource[] = [];
      const saved = window.localStorage.getItem(localStorageKey);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (!Array.isArray(parsed)) throw new Error("The browser's saved workspace data is not a valid resource list.");
        localItems = parsed as Resource[];
      }
      const merged = [...resources];
      const knownIds = new Set(merged.map((item) => item.id));
      for (const item of localItems) {
        if (!knownIds.has(item.id)) {
          merged.push(item);
          knownIds.add(item.id);
        }
      }
      await syncAll(supabase, session.user.id, merged);
      onCloudLoad(merged);
      setCloudReady(true);
      setStatus("Merge complete. Added " + (merged.length - resources.length) + " browser-only items; existing cloud items were kept.");
    } catch (cause) {
      setError(errorMessage(cause, "Could not merge browser data."));
    } finally {
      setBusy(false);
    }
  }

  async function startEmptyCloud() {
    if (!supabase || !session) return;
    setBusy(true);
    setError("");
    try {
      await syncAll(supabase, session.user.id, resources);
      setCloudReady(true);
      setStatus("Cloud workspace is ready. Your current items are now synced.");
    } catch (cause) {
      setError(errorMessage(cause, "Could not initialize cloud workspace."));
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    if (!supabase) return;
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) setError(signOutError.message);
  }

  const panelStyle: React.CSSProperties = { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", padding: "8px 10px", border: "1px solid var(--border)", borderRadius: 9, background: "var(--surface)" };
  const buttonStyle: React.CSSProperties = { border: "1px solid var(--border)", borderRadius: 6, padding: "7px 10px", background: "var(--surface-raised)", color: "var(--text)", fontSize: 12, cursor: busy ? "wait" : "pointer" };

  return (
    <section aria-label="Cloud account" style={panelStyle}>
      {!session || authMode === "recovery" ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 8, width: "100%" }}>
          {authMode === "recovery" ? (
            <form onSubmit={saveNewPassword} style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
              <strong style={{ fontSize: 12 }}>Choose a new password</strong>
              <input aria-label="New password" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" style={{ width: 190, maxWidth: "48vw", padding: "7px 8px", borderRadius: 6, border: "1px solid var(--border)", background: "var(--background)", color: "var(--text)", fontSize: 12 }} />
              <button type="submit" disabled={busy || !supabase} style={buttonStyle}>{busy ? "Please wait…" : "Save password"}</button>
            </form>
          ) : (
            <form onSubmit={submitPasswordAuth} style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
              <strong style={{ fontSize: 12, color: "var(--text-muted)" }}>{authMode === "signup" ? "Create account" : "Sign in"}</strong>
              <input aria-label="Email for cloud account" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email address" style={{ width: 170, maxWidth: "42vw", padding: "7px 8px", borderRadius: 6, border: "1px solid var(--border)", background: "var(--background)", color: "var(--text)", fontSize: 12 }} />
              <input aria-label="Password" type="password" autoComplete={authMode === "signup" ? "new-password" : "current-password"} minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password (8+ characters)" style={{ width: 175, maxWidth: "42vw", padding: "7px 8px", borderRadius: 6, border: "1px solid var(--border)", background: "var(--background)", color: "var(--text)", fontSize: 12 }} />
              <button type="submit" disabled={busy || !supabase} style={buttonStyle}>{busy ? "Please wait…" : authMode === "signup" ? "Create account" : "Sign in"}</button>
            </form>
          )}
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", fontSize: 11 }}>
            {authMode !== "recovery" && <button type="button" disabled={busy} onClick={() => { setAuthMode(authMode === "signin" ? "signup" : "signin"); setError(""); }} style={{ ...buttonStyle, padding: "5px 8px" }}>{authMode === "signin" ? "Create an account" : "Already have an account? Sign in"}</button>}
            {authMode === "signin" && <button type="button" disabled={busy} onClick={sendPasswordReset} style={{ ...buttonStyle, padding: "5px 8px" }}>Forgot / set password</button>}
            {authMode === "recovery" && <button type="button" disabled={busy} onClick={() => { setAuthMode("signin"); setPassword(""); }} style={{ ...buttonStyle, padding: "5px 8px" }}>Back to sign in</button>}
          </div>
        </div>
      ) : (
        <>
          <span style={{ fontSize: 12, color: "var(--text-muted)" }}>Signed in: {session.user.email}</span>
          <button type="button" disabled={busy} onClick={mergeBrowserData} style={buttonStyle}>Merge browser data</button>
          {!cloudReady && <button type="button" disabled={busy} onClick={startEmptyCloud} style={buttonStyle}>Start cloud workspace</button>}
          <button type="button" disabled={busy} onClick={signOut} style={buttonStyle}>Sign out</button>
        </>
      )}
      <span role="status" style={{ width: "100%", fontSize: 11, color: "var(--text-muted)" }}>{status}</span>
      {error && <span role="alert" style={{ width: "100%", fontSize: 11, color: "#e07b7b" }}>{error}</span>}
    </section>
  );
}
