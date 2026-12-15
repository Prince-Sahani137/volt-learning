import { useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import { ArrowLeftIcon, CheckIcon, CloudIcon, DownloadIcon, KeyIcon, TrashIcon, UploadIcon } from "@/components/icons";
import { Button } from "@/components/Button";
import { SoundThemeToggles } from "@/components/Toggles";
import { cn } from "@/lib/cn";
import { useFeedbackStore, useProgressStore, useSyncStore } from "@/lib/store";
import {
  applySnapshot,
  buildSnapshot,
  deleteCloudSnapshot,
  downloadSnapshot,
  generateSyncKey,
  isSyncConfigured,
  isValidSyncKey,
  maskSyncKey,
  pullSnapshot,
  pushSnapshot,
  readSnapshotFile,
  snapshotStats,
  type VoltSnapshot,
} from "@/lib/sync";

type Pending =
  | { kind: "restore"; snapshot: VoltSnapshot; updatedAt: string }
  | { kind: "import"; snapshot: VoltSnapshot; fileName: string }
  | { kind: "delete" };

type Busy = "push" | "pull" | "delete" | null;

interface Notice {
  tone: "ok" | "error" | "info";
  text: string;
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong. Try again.";
}

function formatWhen(iso: string): string {
  return new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border-2 border-ink/10 bg-white px-3 py-2.5 dark:border-white/10 dark:bg-ink-soft">
      <p className="text-[11px] font-extrabold uppercase tracking-wide text-ink/50 dark:text-cream/50">{label}</p>
      <p className="mt-0.5 text-xl font-black leading-none">{value}</p>
    </div>
  );
}

export function SyncPage() {
  const key = useSyncStore((state) => state.key);
  const lastSyncedAt = useSyncStore((state) => state.lastSyncedAt);
  const setKey = useSyncStore((state) => state.setKey);
  const setLastSyncedAt = useSyncStore((state) => state.setLastSyncedAt);

  const totalXp = useProgressStore((state) => state.totalXp);
  const lessons = useProgressStore((state) => state.lessons);
  const badgeCount = useProgressStore((state) => Object.keys(state.badges).length);
  const feedbackCount = useFeedbackStore((state) => Object.keys(state.entries).length);

  const [revealKey, setRevealKey] = useState(false);
  const [manualKey, setManualKey] = useState("");
  const [busy, setBusy] = useState<Busy>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const localStats = useMemo(
    () => ({
      xp: totalXp,
      screens: Object.values(lessons).reduce((sum, lesson) => sum + Object.keys(lesson.screens).length, 0),
      lessonsCompleted: Object.values(lessons).filter((lesson) => Boolean(lesson.completedAt)).length,
      badges: badgeCount,
      feedback: feedbackCount,
    }),
    [totalXp, lessons, badgeCount, feedbackCount],
  );

  const configured = isSyncConfigured();
  const pendingStats = pending && pending.kind !== "delete" ? snapshotStats(pending.snapshot) : null;

  const createKey = () => {
    const next = generateSyncKey();
    setKey(next);
    setLastSyncedAt(null);
    setRevealKey(true);
    setNotice({
      tone: "ok",
      text: "Key created. Save it now — it is the only way to open this data on another device.",
    });
  };

  const useManualKey = () => {
    const candidate = manualKey.trim();
    if (!isValidSyncKey(candidate)) {
      setNotice({ tone: "error", text: "That doesn't look like a Volt sync key. It should be 43 characters." });
      return;
    }
    setKey(candidate);
    setManualKey("");
    setLastSyncedAt(null);
    setRevealKey(false);
    setNotice({ tone: "ok", text: "Key saved on this device. Restore the cloud copy when you're ready." });
  };

  const forgetKey = () => {
    setKey(null);
    setLastSyncedAt(null);
    setPending(null);
    setRevealKey(false);
    setNotice({
      tone: "info",
      text: "Key removed from this device. The cloud copy still exists if you saved the key elsewhere.",
    });
  };

  const copyKey = async () => {
    if (!key) return;
    try {
      await navigator.clipboard.writeText(key);
      setNotice({ tone: "ok", text: "Key copied. Keep it somewhere safe." });
    } catch {
      setRevealKey(true);
      setNotice({ tone: "error", text: "Copy failed. Select the key text and copy it manually." });
    }
  };

  const handlePush = async () => {
    if (!key) return;
    setBusy("push");
    setNotice(null);
    try {
      const updatedAt = await pushSnapshot(key, buildSnapshot());
      setLastSyncedAt(updatedAt);
      setNotice({ tone: "ok", text: "Sent. This device's progress replaced the cloud copy for this key." });
    } catch (error) {
      setNotice({ tone: "error", text: errorText(error) });
    } finally {
      setBusy(null);
    }
  };

  const handlePull = async () => {
    if (!key) return;
    setBusy("pull");
    setNotice(null);
    try {
      const cloud = await pullSnapshot(key);
      if (!cloud) {
        setNotice({ tone: "info", text: "Nothing is saved under this key yet. Send this device first." });
        return;
      }
      setPending({ kind: "restore", snapshot: cloud.snapshot, updatedAt: cloud.updatedAt });
    } catch (error) {
      setNotice({ tone: "error", text: errorText(error) });
    } finally {
      setBusy(null);
    }
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setNotice(null);
    try {
      const snapshot = await readSnapshotFile(file);
      setPending({ kind: "import", snapshot, fileName: file.name });
    } catch (error) {
      setNotice({ tone: "error", text: errorText(error) });
    }
  };

  const confirmPending = async () => {
    if (!pending) return;

    if (pending.kind === "delete") {
      if (!key) return;
      setBusy("delete");
      try {
        await deleteCloudSnapshot(key);
        setLastSyncedAt(null);
        setNotice({ tone: "ok", text: "Cloud copy deleted. The key still works for a future upload." });
        setPending(null);
      } catch (error) {
        setNotice({ tone: "error", text: errorText(error) });
      } finally {
        setBusy(null);
      }
      return;
    }

    applySnapshot(pending.snapshot);
    if (pending.kind === "restore") {
      setLastSyncedAt(pending.updatedAt);
      setNotice({ tone: "ok", text: "Restored from the cloud. Progress and flags on this device were replaced." });
    } else {
      setLastSyncedAt(null);
      setNotice({ tone: "ok", text: `Imported ${pending.fileName}. Progress and flags on this device were replaced.` });
    }
    setPending(null);
  };

  return (
    <div className="min-h-dvh pb-16">
      <header className="mx-auto flex w-full max-w-3xl items-center justify-between px-4 py-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full border-2 border-ink/10 bg-white px-3 py-1.5 text-sm font-extrabold transition hover:border-ink/30 dark:border-white/10 dark:bg-ink-soft"
        >
          <ArrowLeftIcon className="h-4 w-4" /> All lessons
        </Link>
        <SoundThemeToggles />
      </header>

      <main className="mx-auto w-full max-w-3xl px-4">
        <h1 className="text-3xl font-black leading-tight sm:text-4xl">Your data</h1>
        <p className="mt-2 max-w-xl text-sm font-bold leading-relaxed text-ink/60 dark:text-cream/60 sm:text-base">
          Volt works without an account. If you want your progress on a second device, create a sync key or back up a
          JSON file. Nothing leaves this device until you press send.
        </p>

        {notice ? (
          <div
            role="status"
            className={cn(
              "anim-slide-up mt-4 flex items-start gap-2 rounded-2xl border-2 px-4 py-3 text-sm font-bold",
              notice.tone === "ok" && "border-mint/50 bg-mint/15",
              notice.tone === "error" && "border-coral/45 bg-coral/10",
              notice.tone === "info" && "border-sky/40 bg-sky/10",
            )}
          >
            <span aria-hidden="true">{notice.tone === "ok" ? "✅" : notice.tone === "error" ? "⚠️" : "ℹ️"}</span>
            <span>{notice.text}</span>
          </div>
        ) : null}

        <section className="mt-5 rounded-3xl border-2 border-ink/10 bg-white p-5 dark:border-white/10 dark:bg-ink-soft">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-black">On this device</h2>
            <span className="text-xs font-extrabold uppercase tracking-wide text-ink/45 dark:text-cream/45">
              Local only
            </span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            <Stat label="XP" value={localStats.xp} />
            <Stat label="Screens" value={localStats.screens} />
            <Stat label="Lessons done" value={localStats.lessonsCompleted} />
            <Stat label="Badges" value={localStats.badges} />
            <Stat label="Flags" value={localStats.feedback} />
          </div>
        </section>

        <section className="mt-4 rounded-3xl border-2 border-ink/10 bg-white p-5 dark:border-white/10 dark:bg-ink-soft">
          <h2 className="flex items-center gap-2 text-lg font-black">
            <KeyIcon className="h-5 w-5 text-volt-deep" /> Sync key
          </h2>

          {key ? (
            <>
              <p className="mt-1 text-sm font-bold text-ink/55 dark:text-cream/55">
                This is the key for your cloud copy. Keep it private and save it somewhere safe.
              </p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                <code className="min-w-0 flex-1 break-all rounded-2xl border-2 border-ink/15 bg-cream px-3 py-2.5 text-sm font-extrabold dark:border-white/15 dark:bg-ink/50">
                  {revealKey ? key : maskSyncKey(key)}
                </code>
                <div className="flex gap-2">
                  <Button variant="secondary" size="sm" onClick={() => setRevealKey((shown) => !shown)}>
                    {revealKey ? "Hide" : "Show"}
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => void copyKey()}>
                    Copy
                  </Button>
                </div>
              </div>
              <button
                type="button"
                onClick={forgetKey}
                className="mt-3 text-sm font-extrabold text-coral underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50"
              >
                Forget this key on this device
              </button>
            </>
          ) : (
            <>
              <p className="mt-1 text-sm font-bold leading-relaxed text-ink/55 dark:text-cream/55">
                A sync key is a random 43-character secret. The server stores only a hash of it, so we can't recover it
                for you. Lose the key, and the cloud copy is gone.
              </p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <Button onClick={createKey}>
                  <KeyIcon className="h-4 w-4" /> Create a sync key
                </Button>
              </div>

              <div className="mt-4 border-t border-ink/10 pt-3 dark:border-white/10">
                <label htmlFor="manual-key" className="block text-sm font-extrabold text-ink/60 dark:text-cream/60">
                  Already have a key from another device?
                </label>
                <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                  <input
                    id="manual-key"
                    type="text"
                    autoComplete="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    value={manualKey}
                    onChange={(event) => setManualKey(event.target.value)}
                    placeholder="Paste your 43-character key"
                    className="min-w-0 flex-1 rounded-2xl border-2 border-ink/15 bg-white px-3 py-3 font-mono text-sm font-bold outline-none transition placeholder:font-sans placeholder:text-ink/30 focus:border-volt-deep focus:ring-4 focus:ring-volt/40 dark:border-white/15 dark:bg-ink/50 dark:placeholder:text-cream/30"
                  />
                  <Button variant="secondary" onClick={useManualKey} disabled={manualKey.trim().length === 0}>
                    Use this key
                  </Button>
                </div>
              </div>
            </>
          )}
        </section>

        <section className="mt-4 rounded-3xl border-2 border-ink/10 bg-white p-5 dark:border-white/10 dark:bg-ink-soft">
          <h2 className="flex items-center gap-2 text-lg font-black">
            <CloudIcon className="h-5 w-5 text-volt-deep" /> Cloud sync
          </h2>

          {!configured ? (
            <p className="mt-1 rounded-2xl border-2 border-dashed border-ink/15 px-4 py-3 text-sm font-bold text-ink/55 dark:border-white/15 dark:text-cream/55">
              The sync server isn't configured in this build, so cloud buttons are off. Export and import below work
              without any server.
            </p>
          ) : !key ? (
            <p className="mt-1 text-sm font-bold text-ink/55 dark:text-cream/55">
              Create or enter a key above to turn on cloud sync.
            </p>
          ) : (
            <>
              <p className="mt-1 text-sm font-bold leading-relaxed text-ink/55 dark:text-cream/55">
                Upload this device, then restore on another device with the same key. It is manual and last-write-wins:
                whichever device sends last replaces the cloud copy.
              </p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <Button onClick={() => void handlePush()} disabled={busy !== null}>
                  <UploadIcon className="h-4 w-4" /> {busy === "push" ? "Sending…" : "Send this device"}
                </Button>
                <Button variant="secondary" onClick={() => void handlePull()} disabled={busy !== null}>
                  <DownloadIcon className="h-4 w-4" /> {busy === "pull" ? "Checking…" : "Restore from cloud"}
                </Button>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-ink/45 dark:text-cream/45">
                <span>{lastSyncedAt ? `Last synced ${formatWhen(lastSyncedAt)}` : "Not synced yet"}</span>
                <button
                  type="button"
                  onClick={() => setPending({ kind: "delete" })}
                  className="inline-flex items-center gap-1 rounded-full px-2 py-1 font-extrabold text-coral underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50"
                >
                  <TrashIcon className="h-3.5 w-3.5" /> Delete cloud copy
                </button>
              </div>
            </>
          )}
        </section>

        <section className="mt-4 rounded-3xl border-2 border-ink/10 bg-white p-5 dark:border-white/10 dark:bg-ink-soft">
          <h2 className="flex items-center gap-2 text-lg font-black">
            <DownloadIcon className="h-5 w-5 text-volt-deep" /> Backup file
          </h2>
          <p className="mt-1 text-sm font-bold leading-relaxed text-ink/55 dark:text-cream/55">
            Export progress, badges, streaks and feedback flags as JSON. Keep it private — it contains your classroom
            notes.
          </p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <Button
              variant="secondary"
              onClick={() => {
                downloadSnapshot();
                setNotice({ tone: "ok", text: "Backup downloaded." });
              }}
            >
              <DownloadIcon className="h-4 w-4" /> Download backup
            </Button>
            <Button variant="secondary" onClick={() => fileInput.current?.click()}>
              <UploadIcon className="h-4 w-4" /> Import backup
            </Button>
            <input
              ref={fileInput}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(event) => {
                void handleFile(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
          </div>
        </section>

        {pending ? (
          <section className="anim-slide-up mt-4 rounded-3xl border-2 border-volt-deep/50 bg-volt/15 p-5">
            <h2 className="text-lg font-black">
              {pending.kind === "delete"
                ? "Delete the cloud copy?"
                : pending.kind === "restore"
                  ? "Replace this device with the cloud copy?"
                  : `Import “${pending.fileName}”?`}
            </h2>
            {pending.kind === "delete" ? (
              <p className="mt-1 text-sm font-bold leading-relaxed text-ink/65">
                The snapshot stored under this key will be removed. This device keeps its progress, and the key still
                works for a future upload.
              </p>
            ) : (
              <>
                <p className="mt-1 text-sm font-bold leading-relaxed text-ink/65">
                  This replaces your local progress and flags. Export a backup first if you might want them back.
                </p>
                {pendingStats ? (
                  <p className="mt-2 text-sm font-extrabold text-ink/70">
                    Incoming: {pendingStats.xp} XP · {pendingStats.screens} screens · {pendingStats.lessonsCompleted}{" "}
                    lessons done · {pendingStats.badges} badges · {pendingStats.feedback} flags
                  </p>
                ) : null}
              </>
            )}
            <div className="mt-3 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button variant="secondary" onClick={() => setPending(null)} disabled={busy !== null}>
                Cancel
              </Button>
              <Button
                variant={pending.kind === "delete" ? "danger" : "primary"}
                onClick={() => void confirmPending()}
                disabled={busy !== null}
              >
                {pending.kind === "delete"
                  ? busy === "delete"
                    ? "Deleting…"
                    : "Delete cloud copy"
                  : pending.kind === "restore"
                    ? "Replace with cloud copy"
                    : "Replace with backup"}
              </Button>
            </div>
          </section>
        ) : null}

        <section className="mt-4 rounded-3xl border-2 border-ink/10 bg-cream/60 p-5 dark:border-white/10 dark:bg-ink/40">
          <h2 className="flex items-center gap-2 text-base font-black">
            <CheckIcon className="h-4 w-4 text-mint" /> What the server sees
          </h2>
          <p className="mt-1 text-sm font-bold leading-relaxed text-ink/60 dark:text-cream/60">
            Only the progress and feedback JSON above, stored under a SHA-256 hash of your key. No name, email, phone,
            school or device ID. Feedback notes are free text, so don't type personal details. Deleting the cloud copy
            or forgetting the key is the off-switch — there is no other copy on our side.
          </p>
        </section>
      </main>
    </div>
  );
}
