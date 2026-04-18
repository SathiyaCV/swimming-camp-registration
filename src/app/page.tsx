import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const features = [
  {
    title: "Individual Training Focus",
    description:
      "Every swimmer gets personalised attention to accelerate their progress.",
  },
  {
    title: "Australian Teaching Method",
    description:
      "Proven swim pedagogy used by top Australian swim academies.",
  },
  {
    title: "Well Maintained Pool",
    description:
      "Olympic-standard, temperature-controlled, and hygiene-certified pool.",
  },
  {
    title: "National Level Trainers",
    description:
      "Our coaches are national-level competitive swimmers turned certified instructors.",
  },
];

const categories = [
  { name: "Kids", age: "4–7 yrs", fee: "₹3,000 / month" },
  { name: "Learn to Swim", age: "7+ yrs", fee: "₹3,500 / month" },
  { name: "Advanced", age: "7+ yrs", fee: "₹4,500 / month" },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white font-[var(--font-geist-sans)]">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 border-b">
        <span className="text-xl font-bold text-blue-700">Aqua Summer Camp</span>
        <div className="flex gap-3">
          <Link href="/login">
            <Button variant="outline" size="sm">Login</Button>
          </Link>
          <Link href="/register">
            <Button size="sm">Register Now</Button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-600 to-cyan-500 text-white py-20 px-6 text-center">
        <Badge className="mb-4 bg-white/20 text-white border-white/30">April & May 2026</Badge>
        <h1 className="text-4xl font-bold mb-4">Summer Swim Camp 2026</h1>
        <p className="text-lg text-blue-100 max-w-xl mx-auto mb-8">
          World-class swimming training for all skill levels. Limited slots available.
        </p>
        <Link href="/register">
          <Button size="lg" className="bg-white text-blue-700 hover:bg-blue-50">
            Register Today
          </Button>
        </Link>
      </section>

      {/* Features */}
      <section className="py-16 px-6 max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold text-center mb-10 text-gray-800">Why Choose Us?</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {features.map((f) => (
            <Card key={f.title} className="border-blue-100">
              <CardContent className="p-6">
                <h3 className="font-semibold text-blue-700 mb-2">{f.title}</h3>
                <p className="text-gray-600 text-sm">{f.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Categories & Fees */}
      <section className="py-16 px-6 bg-gray-50">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-10 text-gray-800">Batches & Fees</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {categories.map((c) => (
              <Card key={c.name} className="text-center">
                <CardContent className="p-6">
                  <h3 className="font-bold text-lg text-blue-700 mb-1">{c.name}</h3>
                  <p className="text-gray-500 text-sm mb-3">{c.age}</p>
                  <p className="text-2xl font-semibold text-gray-800">{c.fee}</p>
                  <p className="text-xs text-green-600 mt-1">5% off for returning students</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Schedule */}
      <section className="py-16 px-6 max-w-2xl mx-auto text-center">
        <h2 className="text-2xl font-bold mb-4 text-gray-800">Class Timings</h2>
        <p className="text-gray-600 mb-2">Morning: 7 AM – 11 AM</p>
        <p className="text-gray-600 mb-6">Evening: 4 PM – 9 PM</p>
        <p className="text-sm text-gray-500">One batch per hour. Max 10 students per slot.</p>
      </section>

      {/* CTA */}
      <section className="py-12 bg-blue-600 text-white text-center px-6">
        <h2 className="text-2xl font-bold mb-4">Slots filling fast — secure yours now!</h2>
        <Link href="/register">
          <Button size="lg" className="bg-white text-blue-700 hover:bg-blue-50">
            Register Now
          </Button>
        </Link>
      </section>

      <footer className="text-center py-6 text-gray-400 text-sm border-t">
        © 2026 Aqua Summer Camp. All rights reserved.
      </footer>
    </div>
  );
}
