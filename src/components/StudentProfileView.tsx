import {
  Award,
  Bus,
  Cake,
  Check,
  Droplet,
  GraduationCap,
  Hash,
  IdCard,
  Mail,
  MapPin,
  Pencil,
  Phone,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useErp } from "@/lib/erp-store";
import type { StudentProfile } from "@/lib/erp-types";
import { cn } from "@/lib/utils";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return "ST";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase();
}

export function StudentProfileView({
  student,
  onOpenIdCard,
  onOpenFees,
}: {
  student: StudentProfile;
  onOpenIdCard: () => void;
  onOpenFees: () => void;
}) {
  const { school, busRoutes, updateStudentProfile } = useErp();

  const [editing, setEditing] = useState(false);
  const [phone, setPhone] = useState(student.parentPhone);
  const [email, setEmail] = useState(
    student.email ?? `${student.name.toLowerCase().replace(/\s+/g, ".")}@merlinflow.edu.in`,
  );
  const [guardianEmail, setGuardianEmail] = useState(
    student.guardianEmail ?? "parent@merlinflow.in",
  );
  const [bloodGroup, setBloodGroup] = useState(student.bloodGroup);
  const [address, setAddress] = useState(student.address ?? "Hyderabad, Telangana");
  const [error, setError] = useState("");

  const assignedRoute = busRoutes.find((b) => b.id === student.busRouteId);

  const startEditing = () => {
    setPhone(student.parentPhone);
    setEmail(
      student.email ?? `${student.name.toLowerCase().replace(/\s+/g, ".")}@merlinflow.edu.in`,
    );
    setGuardianEmail(student.guardianEmail ?? "parent@merlinflow.in");
    setBloodGroup(student.bloodGroup);
    setAddress(student.address ?? "Hyderabad, Telangana");
    setError("");
    setEditing(true);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!phone.trim() || !email.trim()) {
      setError("Mobile number and student email are required.");
      return;
    }
    updateStudentProfile(student.id, {
      parentPhone: phone.trim(),
      email: email.trim(),
      guardianEmail: guardianEmail.trim(),
      bloodGroup: bloodGroup.trim() || student.bloodGroup,
      address: address.trim(),
    });
    setEditing(false);
    toast.success("Student profile details updated");
  };

  const detailRows = [
    {
      label: "Mobile Number",
      value: student.parentPhone,
      icon: Phone,
      tone: "bg-kpi-mint text-status-present",
    },
    {
      label: "Student Email",
      value: student.email ?? "aditya.rao@merlinflow.edu.in",
      icon: Mail,
      tone: "bg-kpi-sky text-primary",
    },
    {
      label: "Parent / Guardian Email",
      value: student.guardianEmail ?? "rao.family@merlinflow.in",
      icon: Mail,
      tone: "bg-kpi-lavender text-primary",
    },
    {
      label: "Admission Number",
      value: student.admissionNo,
      icon: Hash,
      tone: "bg-kpi-peach text-status-leave",
    },
    {
      label: "Class & Roll Number",
      value: `${student.className} • Roll No ${String(student.rollNo).padStart(2, "0")}`,
      icon: GraduationCap,
      tone: "bg-kpi-sky text-primary",
    },
    {
      label: "Parent / Guardian Name",
      value: student.parentName,
      icon: Users,
      tone: "bg-kpi-lavender text-primary",
    },
    {
      label: "Date of Birth",
      value: `${student.dateOfBirth ?? "14 Mar 2011"} (${student.gender ?? "Male"})`,
      icon: Cake,
      tone: "bg-kpi-peach text-status-leave",
    },
    {
      label: "Blood Group",
      value: student.bloodGroup,
      icon: Droplet,
      tone: "bg-rose-100 text-rose-700",
    },
    {
      label: "School House",
      value: student.house ?? "Sapphire Blue",
      icon: Award,
      tone: "bg-kpi-sky text-primary",
    },
    {
      label: "Transport / Boarding",
      value: assignedRoute
        ? `${assignedRoute.routeNo} • ${student.busStop ?? assignedRoute.currentStop}`
        : `Bus Route • ${student.busStop ?? "Film Nagar Cross"}`,
      icon: Bus,
      tone: "bg-kpi-mint text-status-present",
    },
    {
      label: "Residential Address",
      value: student.address ?? "Plot 42, Jubilee Hills Rd 12, Hyderabad – 500033",
      icon: MapPin,
      tone: "bg-secondary text-primary",
    },
  ];

  return (
    <div className="space-y-4">
      {/* Hero Student Identity Card */}
      <div className="rounded-2xl bg-primary p-5 text-primary-foreground shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border-2 border-brand-gold/60 bg-white/12 font-display text-lg font-black text-brand-gold">
              {getInitials(student.name)}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-2 py-0.5 text-[10px] font-bold text-emerald-200">
                  <ShieldCheck className="h-3 w-3" /> Verified {student.status}
                </span>
              </div>
              <h2 className="mt-1 truncate font-display text-xl font-black">{student.name}</h2>
              <p className="text-xs text-primary-foreground/85">
                {student.className} &bull; Adm No: {student.admissionNo}
              </p>
            </div>
          </div>

          {!editing && (
            <button
              type="button"
              onClick={startEditing}
              className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-xl bg-white/15 px-2.5 text-xs font-bold text-white hover:bg-white/25"
            >
              <Pencil className="h-3.5 w-3.5" /> Edit
            </button>
          )}
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-white/10 p-2.5 text-center text-xs">
          <div>
            <p className="text-[10px] text-primary-foreground/75">Roll No</p>
            <p className="font-display font-bold">#{student.rollNo}</p>
          </div>
          <div>
            <p className="text-[10px] text-primary-foreground/75">Academic Year</p>
            <p className="font-display font-bold">{school.academicYear}</p>
          </div>
          <div>
            <p className="text-[10px] text-primary-foreground/75">Attendance</p>
            <p className="font-display font-bold text-brand-gold">{student.attendancePct}%</p>
          </div>
        </div>
      </div>

      {/* Edit Profile Contact Details Form */}
      {editing && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-primary/30 bg-surface p-4 space-y-3 shadow-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-1.5 font-display text-base font-bold">
              <UserCheck className="h-4 w-4 text-primary" /> Edit Contact Details
            </h3>
            <button
              type="button"
              aria-label="Cancel edit"
              onClick={() => setEditing(false)}
              className="grid h-8 w-8 place-items-center rounded-lg hover:bg-muted"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-1">
            <Label htmlFor="prof-phone" className="text-xs font-bold">
              Mobile Number
            </Label>
            <Input
              id="prof-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              required
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="prof-email" className="text-xs font-bold">
              Student Email
            </Label>
            <Input
              id="prof-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@merlinflow.edu.in"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label htmlFor="prof-gemail" className="text-xs font-bold">
                Guardian Email
              </Label>
              <Input
                id="prof-gemail"
                type="email"
                value={guardianEmail}
                onChange={(e) => setGuardianEmail(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="prof-blood" className="text-xs font-bold">
                Blood Group
              </Label>
              <Input
                id="prof-blood"
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                placeholder="O+"
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="prof-address" className="text-xs font-bold">
              Residential Address
            </Label>
            <Input id="prof-address" value={address} onChange={(e) => setAddress(e.target.value)} />
          </div>

          {error && <p className="text-xs font-semibold text-destructive">{error}</p>}

          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setEditing(false)}
              className="min-h-10 rounded-xl text-xs font-bold"
            >
              Cancel
            </Button>
            <Button type="submit" className="min-h-10 rounded-xl text-xs font-bold">
              <Check className="mr-1.5 h-3.5 w-3.5" /> Save Changes
            </Button>
          </div>
        </form>
      )}

      {/* Personal & Academic Details List */}
      <div className="rounded-2xl border border-border bg-surface p-4 space-y-2.5 shadow-2xs">
        <h3 className="font-display text-base font-bold">Student Information</h3>
        <div className="space-y-2">
          {detailRows.map((row) => {
            const Icon = row.icon;
            return (
              <div
                key={row.label}
                className="flex items-start gap-3 rounded-xl border border-border/70 bg-background/70 p-3"
              >
                <span
                  className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-xl", row.tone)}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold text-muted-foreground">{row.label}</p>
                  <p className="mt-0.5 break-words text-sm font-bold text-foreground">
                    {row.value}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-2.5">
        <Button
          type="button"
          variant="outline"
          onClick={onOpenIdCard}
          className="min-h-11 rounded-xl text-xs font-bold"
        >
          <IdCard className="mr-1.5 h-4 w-4" /> Digital ID Card
        </Button>
        <Button
          type="button"
          onClick={onOpenFees}
          className="min-h-11 rounded-xl text-xs font-bold"
        >
          Fee Summary
        </Button>
      </div>
    </div>
  );
}
