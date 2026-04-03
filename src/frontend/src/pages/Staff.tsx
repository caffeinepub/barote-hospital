import { useState } from "react";
import { toast } from "sonner";
import ConfirmDialog from "../components/ConfirmDialog";
import Modal from "../components/Modal";
import StatusBadge from "../components/StatusBadge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";

export type StaffRole =
  | "Doctor"
  | "Nurse"
  | "Receptionist"
  | "Lab Technician"
  | "Admin";

export type StaffStatus = "Active" | "Inactive";

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: StaffRole;
  department: string;
  status: StaffStatus;
  joinDate: string;
  username: string;
  password: string;
}

const ROLES: StaffRole[] = [
  "Doctor",
  "Nurse",
  "Receptionist",
  "Lab Technician",
  "Admin",
];

const ROLE_COLORS: Record<StaffRole, string> = {
  Doctor: "bg-blue-100 text-blue-700",
  Nurse: "bg-green-100 text-green-700",
  Receptionist: "bg-purple-100 text-purple-700",
  "Lab Technician": "bg-orange-100 text-orange-700",
  Admin: "bg-red-100 text-red-700",
};

const sampleStaff: StaffMember[] = [
  {
    id: "STF001",
    name: "Dr. Ashish R. Barote",
    email: "ashish.barote@barotehospital.com",
    phone: "9876543210",
    role: "Doctor",
    department: "Gynecology & Obstetrics",
    status: "Active",
    joinDate: "2015-01-10",
    username: "dr.ashish",
    password: "••••••••",
  },
  {
    id: "STF002",
    name: "Priya Patil",
    email: "priya.patil@barotehospital.com",
    phone: "9123456780",
    role: "Nurse",
    department: "Maternity Ward",
    status: "Active",
    joinDate: "2019-03-15",
    username: "priya.nurse",
    password: "••••••••",
  },
  {
    id: "STF003",
    name: "Rohit Deshmukh",
    email: "rohit.deshmukh@barotehospital.com",
    phone: "9001122334",
    role: "Receptionist",
    department: "Front Desk",
    status: "Active",
    joinDate: "2021-07-01",
    username: "rohit.reception",
    password: "••••••••",
  },
  {
    id: "STF004",
    name: "Sunita More",
    email: "sunita.more@barotehospital.com",
    phone: "9988776655",
    role: "Lab Technician",
    department: "Diagnostics",
    status: "Active",
    joinDate: "2020-11-20",
    username: "sunita.lab",
    password: "••••••••",
  },
  {
    id: "STF005",
    name: "Vikram Jadhav",
    email: "vikram.jadhav@barotehospital.com",
    phone: "9871234560",
    role: "Admin",
    department: "Administration",
    status: "Inactive",
    joinDate: "2018-04-22",
    username: "vikram.admin",
    password: "••••••••",
  },
];

const emptyForm = (): Omit<StaffMember, "id"> => ({
  name: "",
  email: "",
  phone: "",
  role: "Nurse",
  department: "",
  status: "Active",
  joinDate: new Date().toISOString().split("T")[0],
  username: "",
  password: "",
});

export default function Staff() {
  const [staff, setStaff] = useState<StaffMember[]>(sampleStaff);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<StaffRole | "All">("All");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<StaffMember, "id">>(emptyForm());
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [viewMember, setViewMember] = useState<StaffMember | null>(null);
  const [showSignupGuide, setShowSignupGuide] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const filtered = staff.filter((s) => {
    const matchSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase()) ||
      s.username.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === "All" || s.role === roleFilter;
    return matchSearch && matchRole;
  });

  function openAdd() {
    setEditId(null);
    setForm(emptyForm());
    setShowPassword(false);
    setShowForm(true);
  }

  function openEdit(member: StaffMember) {
    setEditId(member.id);
    setForm({
      name: member.name,
      email: member.email,
      phone: member.phone,
      role: member.role,
      department: member.department,
      status: member.status,
      joinDate: member.joinDate,
      username: member.username,
      password: "",
    });
    setShowPassword(false);
    setShowForm(true);
  }

  function handleSave() {
    if (!form.name.trim() || !form.username.trim()) {
      toast.error("Name and username are required.");
      return;
    }
    if (!editId && !form.password.trim()) {
      toast.error("Password is required for new staff.");
      return;
    }

    if (editId) {
      setStaff((prev) =>
        prev.map((s) =>
          s.id === editId
            ? {
                ...s,
                ...form,
                password: form.password.trim() ? form.password : s.password,
              }
            : s,
        ),
      );
      toast.success("Staff member updated.");
    } else {
      const newMember: StaffMember = {
        ...form,
        id: `STF${String(Date.now()).slice(-4)}`,
      };
      setStaff((prev) => [newMember, ...prev]);
      toast.success(`${form.name} has been added as ${form.role}.`);
    }
    setShowForm(false);
  }

  function handleDelete() {
    if (!deleteId) return;
    setStaff((prev) => prev.filter((s) => s.id !== deleteId));
    toast.success("Staff member removed.");
    setDeleteId(null);
  }

  function handleRoleChange(memberId: string, newRole: StaffRole) {
    setStaff((prev) =>
      prev.map((s) => (s.id === memberId ? { ...s, role: newRole } : s)),
    );
    toast.success("Role updated successfully.");
  }

  function handleStatusToggle(memberId: string) {
    setStaff((prev) =>
      prev.map((s) =>
        s.id === memberId
          ? { ...s, status: s.status === "Active" ? "Inactive" : "Active" }
          : s,
      ),
    );
    toast.success("Status updated.");
  }

  return (
    <div className="space-y-5">
      {/* Page header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Staff Management</h1>
          <p className="text-sm text-gray-500">
            Manage hospital staff accounts, roles, and access
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowSignupGuide(true)}
            data-ocid="staff.signup-guide.btn"
          >
            How to Sign Up
          </Button>
          <Button
            size="sm"
            onClick={openAdd}
            className="bg-pink-500 hover:bg-pink-600 text-white"
            data-ocid="staff.add.btn"
          >
            + Add Staff
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {ROLES.slice(0, 4).map((role) => (
          <div key={role} className="rounded-xl border bg-card p-3 text-center">
            <p className="text-2xl font-bold text-gray-800">
              {staff.filter((s) => s.role === role).length}
            </p>
            <p className="text-xs text-gray-500">{role}s</p>
          </div>
        ))}
      </div>

      {/* Search & filter */}
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          placeholder="Search by name, email or username..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1"
          data-ocid="staff.search.input"
        />
        <Select
          value={roleFilter}
          onValueChange={(v) => setRoleFilter(v as StaffRole | "All")}
        >
          <SelectTrigger
            className="w-full sm:w-44"
            data-ocid="staff.role-filter.select"
          >
            <SelectValue placeholder="Filter by role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Roles</SelectItem>
            {ROLES.map((r) => (
              <SelectItem key={r} value={r}>
                {r}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Staff table */}
      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="px-4 py-3 text-left font-semibold text-gray-600">
                Staff
              </th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600 hidden md:table-cell">
                Username
              </th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">
                Role
              </th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600 hidden sm:table-cell">
                Department
              </th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">
                Status
              </th>
              <th className="px-4 py-3 text-right font-semibold text-gray-600">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="py-10 text-center text-gray-400">
                  No staff found.
                </td>
              </tr>
            )}
            {filtered.map((member) => (
              <tr
                key={member.id}
                className="border-b last:border-0 hover:bg-muted/30 transition-colors"
              >
                <td className="px-4 py-3">
                  <div>
                    <p className="font-medium text-gray-800">{member.name}</p>
                    <p className="text-xs text-gray-400">{member.email}</p>
                  </div>
                </td>
                <td className="px-4 py-3 hidden md:table-cell">
                  <code className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-600">
                    {member.username}
                  </code>
                </td>
                <td className="px-4 py-3">
                  <Select
                    value={member.role}
                    onValueChange={(v) =>
                      handleRoleChange(member.id, v as StaffRole)
                    }
                  >
                    <SelectTrigger
                      className={`h-7 w-36 text-xs font-medium border-0 ${ROLE_COLORS[member.role]} px-2`}
                      data-ocid={`staff.${member.id}.role.select`}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ROLES.map((r) => (
                        <SelectItem key={r} value={r}>
                          {r}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </td>
                <td className="px-4 py-3 hidden sm:table-cell text-gray-600 text-xs">
                  {member.department}
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => handleStatusToggle(member.id)}
                    className="cursor-pointer"
                    data-ocid={`staff.${member.id}.status.toggle`}
                  >
                    <StatusBadge
                      status={
                        member.status === "Active" ? "confirmed" : "cancelled"
                      }
                    />
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setViewMember(member)}
                      data-ocid={`staff.${member.id}.view.btn`}
                    >
                      View
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEdit(member)}
                      data-ocid={`staff.${member.id}.edit.btn`}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-500 hover:text-red-600 hover:bg-red-50"
                      onClick={() => setDeleteId(member.id)}
                      data-ocid={`staff.${member.id}.delete.btn`}
                    >
                      Delete
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ── Add / Edit Modal ─────────────────────────────────────── */}
      <Modal
        open={showForm}
        onClose={() => setShowForm(false)}
        title={editId ? "Edit Staff Member" : "Add New Staff / Sign Up"}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1 sm:col-span-2">
              <Label htmlFor="staff-name">Full Name *</Label>
              <Input
                id="staff-name"
                data-ocid="staff.form.name.input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Dr. Ashish R. Barote"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="staff-email">Email</Label>
              <Input
                id="staff-email"
                type="email"
                data-ocid="staff.form.email.input"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="email@barotehospital.com"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="staff-phone">Phone</Label>
              <Input
                id="staff-phone"
                data-ocid="staff.form.phone.input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="10-digit mobile"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="staff-role">Role *</Label>
              <Select
                value={form.role}
                onValueChange={(v) =>
                  setForm({ ...form, role: v as StaffRole })
                }
              >
                <SelectTrigger
                  id="staff-role"
                  data-ocid="staff.form.role.select"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROLES.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="staff-dept">Department</Label>
              <Input
                id="staff-dept"
                data-ocid="staff.form.department.input"
                value={form.department}
                onChange={(e) =>
                  setForm({ ...form, department: e.target.value })
                }
                placeholder="e.g. Gynecology"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="staff-joindate">Join Date</Label>
              <Input
                id="staff-joindate"
                type="date"
                data-ocid="staff.form.joindate.input"
                value={form.joinDate}
                onChange={(e) => setForm({ ...form, joinDate: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="staff-status">Status</Label>
              <Select
                value={form.status}
                onValueChange={(v) =>
                  setForm({ ...form, status: v as StaffStatus })
                }
              >
                <SelectTrigger
                  id="staff-status"
                  data-ocid="staff.form.status.select"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Login credentials */}
          <div className="rounded-xl border border-pink-100 bg-pink-50 p-4 space-y-3">
            <p className="text-xs font-semibold text-pink-700 uppercase tracking-wide">
              Login Credentials
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="staff-username">Username *</Label>
                <Input
                  id="staff-username"
                  data-ocid="staff.form.username.input"
                  value={form.username}
                  onChange={(e) =>
                    setForm({ ...form, username: e.target.value })
                  }
                  placeholder="e.g. dr.ashish"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="staff-password">
                  Password {editId ? "(leave blank to keep)" : "*"}
                </Label>
                <div className="relative">
                  <Input
                    id="staff-password"
                    type={showPassword ? "text" : "password"}
                    data-ocid="staff.form.password.input"
                    value={form.password}
                    onChange={(e) =>
                      setForm({ ...form, password: e.target.value })
                    }
                    placeholder={
                      editId ? "Leave blank to keep" : "Set password"
                    }
                  />
                  <button
                    type="button"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-gray-600"
                    onClick={() => setShowPassword((p) => !p)}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-2 pt-1">
            <Button
              className="flex-1 bg-pink-500 hover:bg-pink-600 text-white"
              onClick={handleSave}
              data-ocid="staff.form.save.btn"
            >
              {editId ? "Save Changes" : "Register Staff"}
            </Button>
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </Button>
          </div>
        </div>
      </Modal>

      {/* ── View Modal ──────────────────────────────────────────── */}
      {viewMember && (
        <Modal
          open={!!viewMember}
          onClose={() => setViewMember(null)}
          title="Staff Details"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div
                className={`flex h-14 w-14 items-center justify-center rounded-full text-xl font-bold text-white ${
                  viewMember.status === "Active" ? "bg-pink-400" : "bg-gray-300"
                }`}
              >
                {viewMember.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)}
              </div>
              <div>
                <p className="font-bold text-gray-800 text-lg">
                  {viewMember.name}
                </p>
                <span
                  className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${
                    ROLE_COLORS[viewMember.role]
                  }`}
                >
                  {viewMember.role}
                </span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {(
                [
                  ["Staff ID", viewMember.id],
                  ["Email", viewMember.email],
                  ["Phone", viewMember.phone],
                  ["Department", viewMember.department],
                  ["Status", viewMember.status],
                  ["Join Date", viewMember.joinDate],
                  ["Username", viewMember.username],
                ] as [string, string][]
              ).map(([label, value]) => (
                <div key={label}>
                  <p className="text-xs text-gray-400">{label}</p>
                  <p className="font-medium text-gray-700">
                    {label === "Username" ? (
                      <code className="rounded bg-gray-100 px-1.5 py-0.5 text-xs">
                        {value}
                      </code>
                    ) : (
                      value
                    )}
                  </p>
                </div>
              ))}
            </div>
            <div className="rounded-lg border bg-muted/40 p-3">
              <p className="text-xs font-semibold text-gray-500 mb-1">
                Change Role Instantly
              </p>
              <Select
                value={viewMember.role}
                onValueChange={(v) => {
                  handleRoleChange(viewMember.id, v as StaffRole);
                  setViewMember({ ...viewMember, role: v as StaffRole });
                }}
              >
                <SelectTrigger data-ocid="staff.view.role.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROLES.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button
                className="flex-1"
                onClick={() => {
                  setViewMember(null);
                  openEdit(viewMember);
                }}
              >
                Edit
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setViewMember(null)}
              >
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* ── Signup Guide Modal ─────────────────────────────────── */}
      <Modal
        open={showSignupGuide}
        onClose={() => setShowSignupGuide(false)}
        title="How to Add Staff & Assign Roles"
      >
        <div className="space-y-4 text-sm text-gray-700">
          <div className="rounded-xl bg-pink-50 border border-pink-100 p-4">
            <p className="font-semibold text-pink-700 mb-1">
              Step 1 — Add Staff
            </p>
            <p>
              Click the <strong>+ Add Staff</strong> button on this page. Fill
              in the staff member's name, email, phone number, department, and
              join date.
            </p>
          </div>
          <div className="rounded-xl bg-blue-50 border border-blue-100 p-4">
            <p className="font-semibold text-blue-700 mb-1">
              Step 2 — Assign a Role
            </p>
            <p>
              Choose one of the available roles from the <strong>Role</strong>{" "}
              dropdown:
            </p>
            <ul className="mt-2 space-y-1 pl-3">
              {ROLES.map((r) => (
                <li key={r} className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      ROLE_COLORS[r]
                    }`}
                  >
                    {r}
                  </span>
                  <span className="text-xs text-gray-500">
                    {r === "Doctor" &&
                      "Full clinical access — consultations, prescriptions"}
                    {r === "Nurse" &&
                      "Patient care, ward management, maternity"}
                    {r === "Receptionist" &&
                      "Appointments, patient registration, billing"}
                    {r === "Lab Technician" &&
                      "Lab orders, test results, diagnostics"}
                    {r === "Admin" &&
                      "Full system access — staff, reports, settings"}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl bg-green-50 border border-green-100 p-4">
            <p className="font-semibold text-green-700 mb-1">
              Step 3 — Set Login Credentials
            </p>
            <p>
              Provide a <strong>username</strong> and <strong>password</strong>{" "}
              in the Login Credentials section. Share these with the staff
              member so they can log in.
            </p>
          </div>
          <div className="rounded-xl bg-yellow-50 border border-yellow-100 p-4">
            <p className="font-semibold text-yellow-700 mb-1">
              Change Role Anytime
            </p>
            <p>
              To change a staff member's role, use the role dropdown directly in
              the staff list, or open their profile and update the role from the{" "}
              <strong>Change Role Instantly</strong> section.
            </p>
          </div>
          <Button
            className="w-full bg-pink-500 hover:bg-pink-600 text-white"
            onClick={() => setShowSignupGuide(false)}
          >
            Got it!
          </Button>
        </div>
      </Modal>

      {/* ── Delete Confirm ─────────────────────────────────────── */}
      <ConfirmDialog
        open={!!deleteId}
        title="Remove Staff Member"
        description="This will permanently remove the staff member. This action cannot be undone."
        onConfirm={handleDelete}
        onClose={() => setDeleteId(null)}
      />
    </div>
  );
}
