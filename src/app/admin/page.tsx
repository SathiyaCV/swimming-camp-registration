import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { CATEGORIES, TIME_SLOTS, MAX_STUDENTS_PER_SLOT, type Category } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default async function AdminPage() {
  const cookieStore = await cookies();
  const adminAuth = cookieStore.get("admin_auth");
  if (!adminAuth?.value) redirect("/login");

  const supabase = await createClient();
  const { data: registrations } = await supabase
    .from("registrations")
    .select("*");

  const months = ["april", "may"] as const;

  // Revenue per month
  const revenueByMonth: Record<string, number> = { april: 0, may: 0 };
  // Slot usage: month -> category -> slot -> count
  const usage: Record<string, Record<string, Record<string, number>>> = {};
  for (const m of months) {
    usage[m] = {};
    for (const cat of Object.keys(CATEGORIES)) {
      usage[m][cat] = {};
      for (const slot of TIME_SLOTS) usage[m][cat][slot] = 0;
    }
  }

  registrations?.forEach((r) => {
    revenueByMonth[r.camp_month] = (revenueByMonth[r.camp_month] ?? 0) + Number(r.fee_paid);
    usage[r.camp_month]?.[r.category]?.[r.time_slot] !== undefined &&
      (usage[r.camp_month][r.category][r.time_slot] += 1);
  });

  const totalStudents = registrations?.length ?? 0;
  const totalRevenue = (revenueByMonth.april ?? 0) + (revenueByMonth.may ?? 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="flex items-center justify-between px-6 py-4 bg-white border-b">
        <Link href="/" className="text-xl font-bold text-blue-700">Aqua Summer Camp — Admin</Link>
        <form action="/api/auth/logout" method="POST">
          <Button type="submit" variant="outline" size="sm">Logout</Button>
        </form>
      </nav>

      <div className="max-w-5xl mx-auto py-10 px-4 space-y-8">
        <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>

        {/* Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-6 text-center">
              <p className="text-sm text-gray-500">Total Students</p>
              <p className="text-3xl font-bold text-blue-700 mt-1">{totalStudents}</p>
            </CardContent>
          </Card>
          {months.map((m) => (
            <Card key={m}>
              <CardContent className="p-6 text-center">
                <p className="text-sm text-gray-500 capitalize">{m} Revenue</p>
                <p className="text-3xl font-bold text-green-700 mt-1">₹{(revenueByMonth[m] ?? 0).toLocaleString()}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-sm text-gray-500">Total Revenue (April + May)</p>
            <p className="text-3xl font-bold text-purple-700 mt-1">₹{totalRevenue.toLocaleString()}</p>
          </CardContent>
        </Card>

        {/* Slot usage per month */}
        {months.map((m) => (
          <div key={m}>
            <h2 className="text-xl font-semibold mb-4 capitalize">{m} 2026 — Slot Occupancy</h2>
            {(Object.entries(CATEGORIES) as [Category, { label: string }][]).map(([cat, { label }]) => (
              <Card key={cat} className="mb-4">
                <CardHeader>
                  <CardTitle className="text-base">{label}</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Time Slot</TableHead>
                        <TableHead>Students</TableHead>
                        <TableHead>Capacity</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {TIME_SLOTS.map((slot) => {
                        const count = usage[m]?.[cat]?.[slot] ?? 0;
                        const full = count >= MAX_STUDENTS_PER_SLOT;
                        return (
                          <TableRow key={slot}>
                            <TableCell>{slot}</TableCell>
                            <TableCell>{count}</TableCell>
                            <TableCell>{MAX_STUDENTS_PER_SLOT}</TableCell>
                            <TableCell>
                              {full ? (
                                <Badge className="bg-red-100 text-red-700">Full</Badge>
                              ) : count > 0 ? (
                                <Badge className="bg-yellow-100 text-yellow-700">{count}/{MAX_STUDENTS_PER_SLOT}</Badge>
                              ) : (
                                <Badge className="bg-green-100 text-green-700">Open</Badge>
                              )}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
