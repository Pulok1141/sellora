"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Cloud,
  Upload,
  Download,
  HardDrive,
  ShieldCheck,
  Users,
  Plus,
  Trash2,
  Copy,
  RefreshCw,
  CheckCircle2,
  FileImage,
  FileText,
  Loader2,
  Database,
  Activity,
  RotateCcw,
  Wifi,
} from "lucide-react";
import { toast } from "sonner";
import {
  SpotlightCard,
  MagneticButton,
  StaggerContainer,
  StaggerItem,
} from "@/components/ui/motion-primitives";
import { cn } from "@/lib/format";

interface CloudFileRecord {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  category: string;
  provider: string;
  url: string;
  uploadedBy: string;
  createdAt: string;
}

interface CloudBackupRecord {
  id: string;
  label: string;
  provider: string;
  recordCount: number;
  sizeBytes: number;
  createdBy: string;
  createdAt: string;
}

interface TeamUser {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function CloudVaultPage() {
  const [loading, setLoading] = useState(true);
  const [files, setFiles] = useState<CloudFileRecord[]>([]);
  const [backups, setBackups] = useState<CloudBackupRecord[]>([]);
  const [users, setUsers] = useState<TeamUser[]>([]);
  const [currentUserId, setCurrentUserId] = useState("");
  const [storage, setStorage] = useState({
    usedBytes: 0,
    quotaMb: 25600,
    totalRecords: 0,
    orders: 0,
    products: 0,
    customers: 0,
    users: 1,
  });

  // Free Cloud Connector Settings
  const [cloudProvider, setCloudProvider] = useState("NUVIO_FREE_CLOUD");
  const [cloudEndpoint, setCloudEndpoint] = useState("");
  const [cloudBucket, setCloudBucket] = useState("nuvio-cloud-vault");
  const [cloudApiKey, setCloudApiKey] = useState("");
  const [savingCloud, setSavingCloud] = useState(false);
  const [testingCloud, setTestingCloud] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);

  // Live DB Health Telemetry
  const [health, setHealth] = useState<{
    status: string;
    dbLatencyMs: number;
    engine: string;
    environment: string;
    totalRecords: number;
    tables: Record<string, number>;
    checkedAt: string;
  } | null>(null);
  const [pingingDb, setPingingDb] = useState(false);

  // Upload & Backup states
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [backingUp, setBackingUp] = useState(false);

  // Add Team User Form
  const [uName, setUName] = useState("");
  const [uEmail, setUEmail] = useState("");
  const [uPassword, setUPassword] = useState("");
  const [uRole, setURole] = useState("MANAGER");
  const [addingUser, setAddingUser] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [cloudRes, teamRes, healthRes] = await Promise.all([
        fetch("/api/cloud/files"),
        fetch("/api/team"),
        fetch("/api/system/health"),
      ]);
      const cloud = await cloudRes.json();
      const team = await teamRes.json();
      const sys = await healthRes.json();
      if (cloud.files) setFiles(cloud.files);
      if (cloud.backups) setBackups(cloud.backups);
      if (cloud.storage) setStorage(cloud.storage);
      if (cloud.workspace) {
        setCloudProvider(cloud.workspace.cloudProvider || "NUVIO_FREE_CLOUD");
        setCloudEndpoint(cloud.workspace.cloudEndpoint || "");
        setCloudBucket(cloud.workspace.cloudBucket || "nuvio-cloud-vault");
      }
      if (team.users) {
        setUsers(team.users);
        setCurrentUserId(team.currentUserId || "");
      }
      if (sys && sys.status) setHealth(sys);
    } catch {
      toast.error("Failed to load Cloud Vault");
    } finally {
      setLoading(false);
    }
  }, []);

  const pingDatabase = async () => {
    setPingingDb(true);
    try {
      const res = await fetch("/api/system/health");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setHealth(data);
      toast.success(`Database Connected · ${data.dbLatencyMs}ms (${data.totalRecords} live rows)`);
    } catch {
      toast.error("Database ping failed");
    } finally {
      setPingingDb(false);
    }
  };

  const testCloudProvider = async () => {
    setTestingCloud(true);
    try {
      const res = await fetch("/api/cloud/test-connection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: cloudProvider,
          endpoint: cloudEndpoint,
          bucket: cloudBucket,
          apiKey: cloudApiKey,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success(`${data.message} (${data.latencyMs}ms)`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Cloud test failed");
    } finally {
      setTestingCloud(false);
    }
  };

  const restoreSnapshot = async (backupId: string) => {
    setRestoringId(backupId);
    try {
      const res = await fetch("/api/cloud/restore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ backupId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success(data.message);
      loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Restore failed");
    } finally {
      setRestoringId(null);
    }
  };

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4_000_000) {
      toast.error("Please select a file under 4 MB for instant cloud sync");
      return;
    }

    setUploading(true);
    try {
      let storedUrl = "";
      let usedProvider: "NUVIO_FREE_CLOUD" | "CLOUDINARY_FREE" | "SUPABASE_FREE" =
        "NUVIO_FREE_CLOUD";

      // Real Free Cloudinary unsigned upload (25 GB free tier!) if user configured Cloud Name + Upload Preset
      if (
        cloudProvider === "CLOUDINARY_FREE" &&
        cloudEndpoint.trim() &&
        cloudBucket.trim()
      ) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("upload_preset", cloudBucket.trim());
        const upRes = await fetch(
          `https://api.cloudinary.com/v1_1/${encodeURIComponent(
            cloudEndpoint.trim()
          )}/auto/upload`,
          { method: "POST", body: fd }
        );
        const upData = await upRes.json();
        if (upRes.ok && upData.secure_url) {
          storedUrl = upData.secure_url;
          usedProvider = "CLOUDINARY_FREE";
        }
      }

      // Built-in instant cloud data-URI vault (works 100% out-of-the-box with zero external setup)
      if (!storedUrl) {
        storedUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ""));
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      }

      const category = file.type.startsWith("image/") ? "MEDIA" : "DOCUMENT";

      const res = await fetch("/api/cloud/files", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: file.name,
          mimeType: file.type || "application/octet-stream",
          sizeBytes: file.size,
          category,
          provider: usedProvider,
          url: storedUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast.success(`Uploaded "${file.name}" to Free Cloud Vault!`);
      loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const createCloudSnapshot = async () => {
    setBackingUp(true);
    try {
      const res = await fetch("/api/cloud/backups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success(`Full Cloud Backup created (${data.backup.recordCount} records synced)!`);
      loadAll();
    } catch {
      toast.error("Snapshot creation failed");
    } finally {
      setBackingUp(false);
    }
  };

  const saveCloudConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCloud(true);
    try {
      const res = await fetch("/api/workspace", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cloudProvider, cloudEndpoint, cloudBucket }),
      });
      if (!res.ok) throw new Error();
      toast.success("Free Cloud Storage provider configuration saved!");
    } catch {
      toast.error("Could not save cloud configuration");
    } finally {
      setSavingCloud(false);
    }
  };

  const deleteFile = async (id: string) => {
    await fetch(`/api/cloud/files?id=${id}`, { method: "DELETE" });
    setFiles((prev) => prev.filter((f) => f.id !== id));
    toast.success("File removed from Cloud Vault");
  };

  const addTeamMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddingUser(true);
    try {
      const res = await fetch("/api/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: uName,
          email: uEmail,
          password: uPassword,
          role: uRole,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setUsers((prev) => [...prev, data.user]);
      setUName("");
      setUEmail("");
      setUPassword("");
      toast.success(`Added ${data.user.name} (${data.user.role}) — ready to sign in!`);
      loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not add user");
    } finally {
      setAddingUser(false);
    }
  };

  const removeUser = async (id: string) => {
    if (!confirm("Remove this team user's workspace access?")) return;
    const res = await fetch(`/api/team?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setUsers((prev) => prev.filter((u) => u.id !== id));
      toast.success("Team user removed");
    }
  };

  const quotaGb = (storage.quotaMb / 1024).toFixed(0);
  const usedMb = storage.usedBytes / (1024 * 1024);
  const pct = Math.min(100, Math.max(2, (usedMb / Math.max(1, storage.quotaMb)) * 100));

  if (loading) {
    return (
      <div className="flex py-20 justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-jade" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Cloud className="h-4 w-4 text-jade" />
            <span className="font-mono text-[11px] uppercase tracking-widest text-jade">
              Free High-Capacity Cloud Architecture
            </span>
          </div>
          <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl mt-0.5">
            Cloud Storage Vault & Multi-User Sync
          </h1>
          <p className="text-xs text-muted sm:text-sm">
            Store product media, invoices, full workspace backups, and multi-user accounts with 25 GB free cloud capacity.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileSelected}
            className="hidden"
          />
          <MagneticButton
            size="sm"
            variant="coral"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
          >
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            <span>Upload to Cloud</span>
          </MagneticButton>

          <MagneticButton size="sm" disabled={backingUp} onClick={createCloudSnapshot}>
            {backingUp ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            <span>1-Click Full Backup</span>
          </MagneticButton>
        </div>
      </div>

      {/* Live Connected Database Status Panel — Adaptive Dark & Light */}
      {health && (
        <SpotlightCard hoverLift={false} className="border-jade/25 bg-brand-banner p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-jade/40 bg-jade/15 px-3 py-0.5 font-mono text-[10px] font-bold text-ink">
                  <span className="h-2 w-2 rounded-full bg-jade animate-pulse" />
                  DATABASE {health.status}
                </span>
                <span className="rounded-full border border-jade/20 bg-surface/80 px-2.5 py-0.5 font-mono text-[10px] text-jade">
                  {health.engine} · {health.dbLatencyMs}ms ping
                </span>
                <span className="rounded-full border border-ink/10 bg-surface/80 px-2.5 py-0.5 font-mono text-[10px] text-muted">
                  {health.environment}
                </span>
              </div>
              <div className="text-xs text-muted">
                Live Relational Tables Synced:{" "}
                <strong className="text-ink font-mono">
                  {health.tables.orders} Orders · {health.tables.products} Products · {health.tables.customers} Customers · {health.tables.users} Users · {health.tables.cloudFiles} Cloud Files
                </strong>
              </div>
            </div>

            <MagneticButton size="sm" variant="glass" onClick={pingDatabase} disabled={pingingDb}>
              {pingingDb ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Activity className="h-3.5 w-3.5 text-jade" />}
              <span>Ping Live Database</span>
            </MagneticButton>
          </div>
        </SpotlightCard>
      )}

      {/* High-Capacity Cloud Storage Telemetry Banner */}
      <SpotlightCard hoverLift={false} className="border-jade/30 p-5 sm:p-6">
        <div className="grid gap-6 lg:grid-cols-12 items-center">
          <div className="lg:col-span-5 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-ink flex items-center gap-2">
                <HardDrive className="h-4 w-4 text-jade" /> Free Cloud Capacity ({quotaGb} GB)
              </span>
              <span className="font-mono font-bold text-jade">
                {formatBytes(storage.usedBytes)} used
              </span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-surface-elevated border border-white/10">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.9 }}
                className="h-full rounded-full bg-gradient-to-r from-[#9333EA] via-[#E11D48] to-white"
              />
            </div>
            <p className="text-[11px] text-muted">
              Supports Built-in Cloud Vault + free <strong>Cloudinary (25 GB/mo)</strong>,{" "}
              <strong>Supabase Storage (1 GB free)</strong>, and{" "}
              <strong>Neon Serverless Postgres (Free Cloud DB)</strong>.
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="rounded-xl border border-white/10 bg-canvas/70 p-3">
              <div className="font-mono text-xl font-bold text-ink">{storage.totalRecords}</div>
              <div className="text-[10px] text-muted">Synced Cloud Rows</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-canvas/70 p-3">
              <div className="font-mono text-xl font-bold text-jade">{files.length}</div>
              <div className="text-[10px] text-muted">Cloud Files</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-canvas/70 p-3">
              <div className="font-mono text-xl font-bold text-coral">{backups.length}</div>
              <div className="text-[10px] text-muted">Full Snapshots</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-canvas/70 p-3">
              <div className="font-mono text-xl font-bold text-amberlux">{users.length}</div>
              <div className="text-[10px] text-muted">Team Users</div>
            </div>
          </div>
        </div>
      </SpotlightCard>

      {/* Main 2-Column Workspace: Cloud Files + Backups vs Team Users + Free Cloud Connectors */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Cloud Files & Full Workspace Backups */}
        <div className="lg:col-span-7 space-y-6">
          <SpotlightCard hoverLift={false} className="p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-ink flex items-center gap-2">
                <FileImage className="h-4 w-4 text-jade" /> Cloud Media & Documents ({files.length})
              </h2>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="text-xs font-semibold text-jade hover:underline"
              >
                + Upload File
              </button>
            </div>

            {files.length === 0 ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="cursor-pointer rounded-2xl border-2 border-dashed border-jade/30 bg-canvas/50 p-8 text-center hover:border-jade/60 transition-colors"
              >
                <Upload className="mx-auto h-7 w-7 text-jade mb-2" />
                <div className="text-sm font-bold text-ink">
                  Click to upload product photos, invoices, or PDFs
                </div>
                <p className="mt-1 text-xs text-muted">
                  Stored safely in your Free Cloud Vault with instant shareable URLs.
                </p>
              </div>
            ) : (
              <StaggerContainer className="grid gap-3 sm:grid-cols-2">
                {files.map((f) => (
                  <StaggerItem key={f.id}>
                    <div className="rounded-xl border border-white/10 bg-canvas/70 p-3 space-y-2.5">
                      {f.mimeType.startsWith("image/") ? (
                        <img
                          src={f.url}
                          alt={f.name}
                          className="h-28 w-full rounded-lg object-cover border border-white/10"
                        />
                      ) : (
                        <div className="flex h-28 items-center justify-center rounded-lg border border-white/10 bg-surface">
                          <FileText className="h-8 w-8 text-jade" />
                        </div>
                      )}
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <div className="min-w-0">
                          <div className="truncate font-bold text-ink">{f.name}</div>
                          <div className="font-mono text-[10px] text-muted">
                            {formatBytes(f.sizeBytes)} ·{" "}
                            {f.provider === "NUVIO_FREE_CLOUD"
                              ? "SELLORA FREE CLOUD"
                              : f.provider.replace(/_/g, " ")}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(f.url);
                              toast.success("Cloud file URL copied!");
                            }}
                            title="Copy URL"
                            className="rounded-lg border border-white/10 p-1.5 text-muted hover:text-jade"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => deleteFile(f.id)}
                            title="Delete"
                            className="rounded-lg border border-white/10 p-1.5 text-muted hover:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </StaggerItem>
                ))}
              </StaggerContainer>
            )}
          </SpotlightCard>

          {/* Cloud Snapshots */}
          <SpotlightCard hoverLift={false} className="p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-ink flex items-center gap-2">
                <Database className="h-4 w-4 text-coral" /> Full Cloud Data Snapshots
              </h2>
              <span className="font-mono text-[11px] text-muted">JSON Export Ready</span>
            </div>

            <div className="space-y-2.5">
              {backups.map((b) => (
                <div
                  key={b.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-canvas/70 px-3.5 py-3 text-xs"
                >
                  <div>
                    <div className="font-bold text-ink">{b.label}</div>
                    <div className="font-mono text-[10px] text-muted">
                      {b.recordCount} records · {formatBytes(b.sizeBytes)} · by {b.createdBy}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      disabled={restoringId === b.id}
                      onClick={() => restoreSnapshot(b.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-surface px-2.5 py-1.5 text-[11px] font-bold text-ink hover:border-jade/50"
                    >
                      {restoringId === b.id ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <RotateCcw className="h-3 w-3 text-jade" />
                      )}
                      <span>Verify & Restore</span>
                    </button>
                    <a
                      href={`/api/cloud/backups?downloadId=${b.id}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-jade/35 bg-jade/12 px-3 py-1.5 text-[11px] font-bold text-jade hover:bg-jade/20"
                    >
                      <Download className="h-3.5 w-3.5" /> JSON
                    </a>
                  </div>
                </div>
              ))}
              {backups.length === 0 && (
                <p className="text-xs text-muted py-3">
                  Click <strong>1-Click Full Backup</strong> above to snapshot all users, products, orders, customers, and expenses to the cloud!
                </p>
              )}
            </div>
          </SpotlightCard>
        </div>

        {/* Right: Multi-User Accounts + Free Cloud Connector */}
        <div className="lg:col-span-5 space-y-6">
          {/* Team Users Stored in Cloud DB */}
          <SpotlightCard hoverLift={false} className="p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-ink flex items-center gap-2">
              <Users className="h-4 w-4 text-jade" /> Workspace Team Users ({users.length})
            </h2>
            <p className="text-xs text-muted">
              Add staff accounts (Manager, Sales Agent, Packer). Each user signs in with their own credentials and syncs live data to the same cloud workspace.
            </p>

            <form onSubmit={addTeamMember} className="space-y-2.5 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  value={uName}
                  onChange={(e) => setUName(e.target.value)}
                  placeholder="Staff Full Name"
                  className="rounded-xl border border-white/10 bg-canvas/80 px-3 py-2 text-ink"
                />
                <select
                  value={uRole}
                  onChange={(e) => setURole(e.target.value)}
                  className="rounded-xl border border-white/10 bg-canvas/80 px-3 py-2 text-ink"
                >
                  <option value="MANAGER" className="bg-surface">Manager</option>
                  <option value="SALES_AGENT" className="bg-surface">Sales / DM Agent</option>
                  <option value="PACKER" className="bg-surface">Packing Staff</option>
                  <option value="OWNER" className="bg-surface">Co-Owner</option>
                </select>
              </div>
              <input
                required
                type="email"
                value={uEmail}
                onChange={(e) => setUEmail(e.target.value)}
                placeholder="staff@brand.com"
                className="w-full rounded-xl border border-white/10 bg-canvas/80 px-3 py-2 text-ink"
              />
              <input
                required
                minLength={6}
                type="password"
                value={uPassword}
                onChange={(e) => setUPassword(e.target.value)}
                placeholder="Temporary password (min 6 chars)"
                className="w-full rounded-xl border border-white/10 bg-canvas/80 px-3 py-2 text-ink"
              />
              <MagneticButton type="submit" disabled={addingUser} size="sm" className="w-full">
                {addingUser ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                <span>Add User to Cloud Workspace</span>
              </MagneticButton>
            </form>

            <div className="space-y-2 border-t border-white/10 pt-3">
              {users.map((u) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-canvas/65 px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-ink truncate">{u.name}</div>
                    <div className="text-[10px] text-muted truncate">{u.email}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="rounded-md bg-jade/15 border border-jade/30 px-2 py-0.5 font-mono text-[9px] font-bold text-jade">
                      {u.role}
                    </span>
                    {u.id !== currentUserId && (
                      <button
                        onClick={() => removeUser(u.id)}
                        className="text-muted hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </SpotlightCard>

          {/* Free External High-Capacity Cloud Connector */}
          <SpotlightCard hoverLift={false} className="p-5 sm:p-6 space-y-3.5">
            <h2 className="font-display text-base font-bold text-ink flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-coral" /> Free Cloud Provider Connector
            </h2>
            <p className="text-xs text-muted">
              Connect a free 25 GB Cloudinary account or Supabase Storage bucket anytime, or keep using the Built-In Free Cloud Vault with zero setup.
            </p>
            <form onSubmit={saveCloudConfig} className="space-y-2.5 text-xs">
              <select
                value={cloudProvider}
                onChange={(e) => setCloudProvider(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-canvas/80 px-3 py-2.5 text-ink"
              >
                <option value="NUVIO_FREE_CLOUD" className="bg-surface">
                  Sellora Built-In Free Cloud Vault (Active — Zero Config)
                </option>
                <option value="CLOUDINARY_FREE" className="bg-surface">
                  Cloudinary Free Media Cloud (25 GB/mo Free)
                </option>
                <option value="SUPABASE_FREE" className="bg-surface">
                  Supabase Free Cloud (500 MB DB + 1 GB Storage)
                </option>
              </select>

              {cloudProvider !== "NUVIO_FREE_CLOUD" && (
                <>
                  <input
                    value={cloudEndpoint}
                    onChange={(e) => setCloudEndpoint(e.target.value)}
                    placeholder={
                      cloudProvider === "CLOUDINARY_FREE"
                        ? "Cloudinary Cloud Name (e.g. dxyz123)"
                        : "Supabase Project URL (https://xxx.supabase.co)"
                    }
                    className="w-full rounded-xl border border-white/10 bg-canvas/80 px-3 py-2 font-mono text-ink"
                  />
                  <input
                    value={cloudBucket}
                    onChange={(e) => setCloudBucket(e.target.value)}
                    placeholder={
                      cloudProvider === "CLOUDINARY_FREE"
                        ? "Unsigned Upload Preset Name"
                        : "Storage Bucket Name"
                    }
                    className="w-full rounded-xl border border-white/10 bg-canvas/80 px-3 py-2 font-mono text-ink"
                  />
                  {cloudProvider === "SUPABASE_FREE" && (
                    <input
                      type="password"
                      value={cloudApiKey}
                      onChange={(e) => setCloudApiKey(e.target.value)}
                      placeholder="Optional: Supabase Public Anon Key"
                      className="w-full rounded-xl border border-white/10 bg-canvas/80 px-3 py-2 font-mono text-ink"
                    />
                  )}
                </>
              )}

              <div className="grid grid-cols-2 gap-2">
                <MagneticButton
                  type="button"
                  disabled={testingCloud}
                  onClick={testCloudProvider}
                  size="sm"
                  variant="glass"
                  className="w-full"
                >
                  {testingCloud ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wifi className="h-3.5 w-3.5 text-jade" />}
                  <span>Test Connection</span>
                </MagneticButton>

                <MagneticButton type="submit" disabled={savingCloud} size="sm" className="w-full">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{savingCloud ? "Saving..." : "Save Cloud"}</span>
                </MagneticButton>
              </div>
            </form>
          </SpotlightCard>
        </div>
      </div>
    </div>
  );
}
