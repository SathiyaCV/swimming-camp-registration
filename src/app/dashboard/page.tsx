import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { CATEGORIES } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: student } = await supabase
    .from("students")
    .select("*")
    .eq("id", user.id)
    .single();

  const { data: registrations } = await supabase
    .from("registrations")
    .select("*")
    .eq("student_id", user.id)
    .order("created_at", { ascending: false });

  const levelLabel = student?.current_level ? CATEGORIES[student.current_level as keyof typeof CATEGORIES]?.label : "Not assigned";

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="flex items-center justify-between px-6 py-4 bg-white border-b">
        <Link href="/" className="text-xl font-bold text-blue-700">Aqua Summer Camp</Link>
        <form action="/api/auth/logout" method="POST">
          <Button type="submit" variant="outline" size="sm">Logout</Button>
        </form>
      </nav>

      <div className="max-w-3xl mx-auto py-10 px-4 space-y-6">
        <h1 className="text-2xl font-bold text-gray-800">My Dashboard</h1>

        {/* Profile */}
        <Card>
          <CardHeader><CardTitle>Profile</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-6 items-start">
              {student?.photo_url && (
                <img src={student.photo_url} alt="Student" className="w-20 h-20 rounded-full object-cover border" />
              )}
              <div className="space-y-1">
                <p className="text-lg font-semibold">{student?.name ?? "—"}</p>
                <p className="text-gray-500 text-sm">{user.email}</p>
                <p className="text-sm">DOB: {student?.date_of_birth ?? "—"}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-sm text-gray-600">Current Level:</span>
                  <Badge className="bg-blue-100 text-blue-700">{levelLabel}</Badge>
                </div>
                {student?.is_existing_student && (
                  <Badge className="bg-green-100 text-green-700 text-xs">Returning Student</Badge>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Registrations */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>My Registrations</CardTitle>
              <Link href="/register">
                <Button size="sm">Register for Camp</Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {!registrations || registrations.length === 0 ? (
              <p className="text-gray-500 text-sm">No registrations yet.</p>
            ) : (
              <div className="space-y-4">
                {registrations.map((reg) => (
                  <div key={reg.id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium capitalize">{reg.camp_month} 2026</p>
                        <p className="text-sm text-gray-600">
                          {CATEGORIES[reg.category as keyof typeof CATEGORIES]?.label} · {reg.time_slot}
                        </p>
                        <p className="text-sm text-gray-500 mt-1">Fee paid: ₹{Number(reg.fee_paid).toLocaleString()}</p>
                      </div>
                      <div className="text-right">
                        <Badge className="bg-blue-100 text-blue-700">
                          {reg.classes_completed} classes done
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
