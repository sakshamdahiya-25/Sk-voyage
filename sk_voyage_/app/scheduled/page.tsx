"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const VEHICLES = [
  { label: "Hatchback (3)", value: "hatchback" },
  { label: "Sedan (3)", value: "sedan" },
  { label: "SUV (6)", value: "suv" },
  { label: "Others (7+)", value: "others" },
];

export default function ScheduledPage() {
  const router = useRouter();
  const [pickup, setPickup] = useState("");
  const [pickupTime, setPickupTime] = useState("");
  const [drop, setDrop] = useState("");
  const [vehicle, setVehicle] = useState("hatchback");
  const [eta, setEta] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_API_KEY;

  async function estimateEta(origin: string, destination: string) {
    if (!origin || !destination) return;
    if (!apiKey) {
      setEta("N/A (set NEXT_PUBLIC_GOOGLE_API_KEY)");
      return;
    }
    try {
      const url = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${encodeURIComponent(
        origin
      )}&destinations=${encodeURIComponent(destination)}&key=${apiKey}`;
      const res = await fetch(url);
      const data = await res.json();
      const duration = data?.rows?.[0]?.elements?.[0]?.duration?.text;
      setEta(duration ?? "N/A");
    } catch (e) {
      setEta("N/A");
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!pickup.trim() || !drop.trim() || !vehicle) {
      setError("Please fill pickup, drop and vehicle.");
      return;
    }
    if (!pickupTime) {
      setError("Please select pickup date and time.");
      return;
    }
    const params = new URLSearchParams({
      type: "scheduled",
      pickup,
      pickupTime,
      drop,
      vehicle,
      eta: eta ?? "",
    });
    router.push(`/confirm?${params.toString()}`);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-black">
      <main className="panel w-full max-w-xl p-8 bg-white dark:bg-gray-900 rounded-70 shadow">
        <h1 className="text-2xl font-bold mb-4 text-black dark:text-zinc-50">Scheduled Booking</h1>
        <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-zinc-200">Pickup address</label>
            <input value={pickup} onChange={(e) => setPickup(e.target.value)} className="mt-1 block w-full rounded-md border px-3 form-large-input" placeholder="123 Main St" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-zinc-200">Drop address</label>
            <input value={drop} onChange={(e) => setDrop(e.target.value)} className="mt-1 block w-full rounded-md border px-3 form-large-input" placeholder="456 Market St" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-zinc-200">Pickup date</label>
            <input value={pickupTime} onChange={(e) => setPickupTime(e.target.value)} type="date" className="mt-1 block w-full rounded-md border px-3 form-large-input" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-zinc-200">Pickup time</label>
            <input value={pickupTime} onChange={(e) => setPickupTime(e.target.value)} type="time" className="mt-1 block w-full rounded-md border px-3 form-large-input" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-zinc-200">Vehicle type</label>
            <select value={vehicle} onChange={(e) => setVehicle(e.target.value)} className="mt-1 block w-full rounded-md border px-3 form-large-input">
              {VEHICLES.map((v) => (
                <option key={v.value} value={v.value}>{v.label}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => estimateEta(pickup, drop)} className="rounded-md bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700">Get ETA</button>
            <div className="text-sm text-zinc-700 dark:text-zinc-300">Estimated time: {eta ?? "--"}</div>
          </div>
          {error && <div className="text-sm text-red-600">{error}</div>}
          <div className="flex items-center gap-3">
            <button type="submit" className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">Confirm Booking</button>
            <Link href="/" className="inline-flex items-center justify-center rounded-md border border-gray-300 px-4 py-2 text-gray-800 hover:bg-gray-100 dark:border-zinc-700 dark:text-zinc-50">Back</Link>
          </div>
        </form>
      </main>
    </div>
  );
}
