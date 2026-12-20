"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import type { Role } from "@prisma/client";
import { updateUserRoleAction } from "@/actions/admin-users";
import { ROLE_LABELS } from "@/lib/constants";
import { formatDate, getInitials } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatarUrl: string | null;
  membershipExpiresAt: string | null;
  createdAt: string;
  _count: {
    transactions: number;
    classRegistrations: number;
  };
}

export function UsersManager({
  users,
  currentUserId,
}: {
  users: UserRow[];
  currentUserId: string;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | Role>("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const filtered = users.filter((u) => {
    const matchesQuery =
      u.name.toLowerCase().includes(query.toLowerCase()) ||
      u.email.toLowerCase().includes(query.toLowerCase());
    const matchesRole = roleFilter === "all" || u.role === roleFilter;
    return matchesQuery && matchesRole;
  });

  async function handleRoleChange(userId: string, nextRole: Role) {
    setUpdatingId(userId);
    setFeedback(null);
    const res = await updateUserRoleAction(userId, nextRole);
    setUpdatingId(null);
    if (res.error) {
      setFeedback({ type: "error", text: res.error });
      return;
    }
    setFeedback({ type: "success", text: res.success ?? "Role diperbarui." });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-celc-primary">
          Kontrol Owner
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-celc-dark">
          Manajemen Akun & Role User
        </h1>
        <p className="mt-1 text-sm text-celc-muted">
          Promote/demote role akun antara Free, Paid, Tutor, dan Owner.
        </p>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === "error"
              ? "border-red-200 bg-celc-primary-light text-celc-primary"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          {feedback.type === "error" ? (
            <AlertCircle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Search & Role Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama atau email user..."
            className="pl-10"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value as "all" | Role)}
          className="h-10 rounded-xl border border-celc-border bg-white px-3.5 text-sm text-celc-dark"
        >
          <option value="all">Semua Role ({users.length})</option>
          <option value="free">{ROLE_LABELS.free}</option>
          <option value="paid">{ROLE_LABELS.paid}</option>
          <option value="admin">{ROLE_LABELS.admin}</option>
          <option value="superadmin">{ROLE_LABELS.superadmin}</option>
        </select>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-celc-border bg-zinc-50 text-xs uppercase tracking-wider text-celc-muted">
              <tr>
                <th className="px-5 py-3.5 font-semibold">User</th>
                <th className="px-5 py-3.5 font-semibold">Role Saat Ini</th>
                <th className="px-5 py-3.5 font-semibold">Ubah Role</th>
                <th className="px-5 py-3.5 font-semibold">Aktivitas</th>
                <th className="px-5 py-3.5 font-semibold">Bergabung</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-celc-border">
              {filtered.map((user) => {
                const isSelf = user.id === currentUserId;
                return (
                  <tr key={user.id} className="hover:bg-zinc-50/70">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9">
                          {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt={user.name} />}
                          <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-bold text-celc-dark">
                            {user.name} {isSelf && <span className="text-xs text-celc-primary">(Kamu)</span>}
                          </p>
                          <p className="text-xs text-celc-muted">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <Badge
                        variant={
                          user.role === "superadmin"
                            ? "dark"
                            : user.role === "admin"
                              ? "offline"
                              : user.role === "paid"
                                ? "paid"
                                : "free"
                        }
                      >
                        {ROLE_LABELS[user.role] ?? user.role}
                      </Badge>
                      {user.role === "paid" && user.membershipExpiresAt && (
                        <p className="mt-1 text-[10px] text-celc-muted">
                          s.d. {formatDate(user.membershipExpiresAt)}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <select
                          value={user.role}
                          disabled={updatingId === user.id || isSelf}
                          onChange={(e) => handleRoleChange(user.id, e.target.value as Role)}
                          className="h-9 rounded-lg border border-celc-border bg-white px-2.5 text-xs font-semibold text-celc-dark disabled:opacity-50"
                        >
                          <option value="free">{ROLE_LABELS.free}</option>
                          <option value="paid">{ROLE_LABELS.paid}</option>
                          <option value="admin">{ROLE_LABELS.admin}</option>
                          <option value="superadmin">{ROLE_LABELS.superadmin}</option>
                        </select>
                        {updatingId === user.id && (
                          <Loader2 className="h-4 w-4 animate-spin text-celc-primary" />
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-xs text-celc-muted">
                      <p>{user._count.classRegistrations} kelas diikuti</p>
                      <p>{user._count.transactions} transaksi</p>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-xs text-celc-muted">
                      {formatDate(user.createdAt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
