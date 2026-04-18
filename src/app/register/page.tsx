"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { CATEGORIES, CAMP_MONTHS, TIME_SLOTS, MAX_STUDENTS_PER_SLOT, EXISTING_STUDENT_DISCOUNT, type Category, type CampMonth, type TimeSlot } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

function getAge(dob: string): number {
  const today = new Date();
  const birth = new Date(dob);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

type SlotCounts = Record<string, number>;
type AuthState = "loading" | "guest" | "authenticated";

export default function RegisterPage() {
  const router = useRouter();
  const supabase = createClient();

  const [authState, setAuthState] = useState<AuthState>("loading");
  const [user, setUser] = useState<{ id: string; email: string } | null>(null);
  const [studentName, setStudentName] = useState("");
  const [dob, setDob] = useState("");
  const [isExisting, setIsExisting] = useState(false);
  const [category, setCategory] = useState<Category>("kids");
  const [month, setMonth] = useState<CampMonth>("april");
  const [timeSlot, setTimeSlot] = useState<TimeSlot | "">("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [slotCounts, setSlotCounts] = useState<SlotCounts>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUser({ id: data.user.id, email: data.user.email! });
        setAuthState("authenticated");
        supabase.from("students").select("name,date_of_birth,is_existing_student").eq("id", data.user.id).single().then(({ data: s }) => {
          if (s) {
            setStudentName(s.name);
            setDob(s.date_of_birth);
            setIsExisting(s.is_existing_student ?? false);
          }
        });
      } else {
        setAuthState("guest");
      }
    });
  }, [supabase]);

  const fetchSlotCounts = useCallback(async () => {
    const { data } = await supabase
      .from("registrations")
      .select("time_slot")
      .eq("camp_month", month)
      .eq("category", category);
    const counts: SlotCounts = {};
    for (const slot of TIME_SLOTS) counts[slot] = 0;
    data?.forEach((r) => { counts[r.time_slot] = (counts[r.time_slot] ?? 0) + 1; });
    setSlotCounts(counts);
  }, [supabase, month, category]);

  useEffect(() => { fetchSlotCounts(); }, [fetchSlotCounts]);

  const baseFee = CATEGORIES[category].fee;
  const fee = isExisting ? baseFee * (1 - EXISTING_STUDENT_DISCOUNT) : baseFee;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!timeSlot) { toast.error("Please select a time slot"); return; }
    if (!user) return;

    if (dob) {
      const age = getAge(dob);
      const { minAge, maxAge } = CATEGORIES[category];
      if (age < minAge) {
        toast.error(`Minimum age for ${CATEGORIES[category].label} is ${minAge} years.`);
        return;
      }
      if (maxAge !== null && age > maxAge) {
        toast.error(`${CATEGORIES[category].label} is for ages ${minAge}–${maxAge} only.`);
        return;
      }
    }

    setLoading(true);

    let photoUrl = null;
    if (photo) {
      const ext = photo.name.split(".").pop();
      const path = `${user.id}-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from("student-photos").upload(path, photo);
      if (upErr) { toast.error("Photo upload failed"); setLoading(false); return; }
      const { data: urlData } = supabase.storage.from("student-photos").getPublicUrl(path);
      photoUrl = urlData.publicUrl;
    }

    await supabase.from("students").upsert({ id: user.id, name: studentName, date_of_birth: dob, email: user.email, is_existing_student: isExisting, photo_url: photoUrl, current_level: category });

    const { error } = await supabase.from("registrations").insert({
      student_id: user.id,
      camp_month: month,
      category,
      time_slot: timeSlot,
      is_existing_student: isExisting,
      fee_paid: fee,
    });

    if (error) {
      toast.error(error.message.includes("unique") ? "You are already registered for this month." : error.message);
    } else {
      toast.success("Registration successful!");
      router.push("/dashboard");
    }
    setLoading(false);
  }

  // Loading state
  if (authState === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  // Guest gate — shown before the form
  if (authState === "guest") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-md text-center space-y-6">
          <Link href="/" className="text-2xl font-bold text-blue-700 block">Aqua Summer Camp</Link>
          <Card>
            <CardContent className="p-8 space-y-4">
              <div className="text-4xl">🏊</div>
              <h2 className="text-xl font-semibold text-gray-800">Sign in to Register</h2>
              <p className="text-gray-500 text-sm">
                You need an account to register for summer camp. It only takes a minute to sign up.
              </p>
              <div className="flex flex-col gap-3 pt-2">
                <Link href="/login?redirect=/register">
                  <Button className="w-full">Login to my account</Button>
                </Link>
                <Link href="/signup">
                  <Button variant="outline" className="w-full">Create a new account</Button>
                </Link>
              </div>
              <Link href="/" className="block text-sm text-gray-400 hover:text-gray-600 pt-2">
                ← Back to home
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Authenticated — show form
  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-blue-700">Aqua Summer Camp</Link>
          <span className="text-sm text-gray-500">{user?.email}</span>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Camp Registration</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label>Full Name</Label>
                  <Input value={studentName} onChange={(e) => setStudentName(e.target.value)} required />
                </div>
                <div className="space-y-1">
                  <Label>Date of Birth</Label>
                  <Input type="date" value={dob} onChange={(e) => setDob(e.target.value)} required />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label>Camp Month</Label>
                  <select className="w-full border rounded-md px-3 py-2 text-sm" value={month} onChange={(e) => setMonth(e.target.value as CampMonth)}>
                    {CAMP_MONTHS.map((m) => <option key={m} value={m}>{m.charAt(0).toUpperCase() + m.slice(1)} 2026</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <Label>Swim Category</Label>
                  <select className="w-full border rounded-md px-3 py-2 text-sm" value={category} onChange={(e) => setCategory(e.target.value as Category)}>
                    {(Object.entries(CATEGORIES) as [Category, { label: string; fee: number; minAge: number; maxAge: number | null }][]).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.label} ({v.maxAge ? `${v.minAge}–${v.maxAge} yrs` : `${v.minAge}+ yrs`}) — ₹{v.fee}/mo
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Select Time Slot</Label>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {TIME_SLOTS.map((slot) => {
                    const count = slotCounts[slot] ?? 0;
                    const full = count >= MAX_STUDENTS_PER_SLOT;
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={full}
                        onClick={() => setTimeSlot(slot)}
                        className={`rounded-md border p-2 text-xs text-center transition-colors ${
                          full ? "bg-gray-100 text-gray-400 cursor-not-allowed line-through" :
                          timeSlot === slot ? "bg-blue-600 text-white border-blue-600" :
                          "hover:border-blue-400 hover:bg-blue-50"
                        }`}
                      >
                        <div>{slot}</div>
                        <div className={`mt-1 font-medium ${full ? "text-red-400" : "text-green-600"}`}>
                          {full ? "Full" : `${MAX_STUDENTS_PER_SLOT - count} left`}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <input id="existing" type="checkbox" checked={isExisting} onChange={(e) => setIsExisting(e.target.checked)} className="h-4 w-4" />
                <Label htmlFor="existing">Existing annual camp student (5% discount)</Label>
              </div>

              <div className="space-y-1">
                <Label>Student Photo (optional)</Label>
                <Input type="file" accept="image/*" onChange={(e) => setPhoto(e.target.files?.[0] ?? null)} />
              </div>

              <div className="bg-blue-50 rounded-md p-4 flex justify-between items-center">
                <div>
                  <p className="text-sm text-gray-600">Total Fee</p>
                  {isExisting && <p className="text-xs text-green-600">5% existing student discount applied</p>}
                </div>
                <div className="text-right">
                  {isExisting && <p className="text-xs line-through text-gray-400">₹{baseFee}</p>}
                  <p className="text-2xl font-bold text-blue-700">₹{fee.toLocaleString()}</p>
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Registering..." : "Complete Registration"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
