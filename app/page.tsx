import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { prisma } from "../lib/db";
import SpotMap from "./SpotMap";

type Key = "noise" | "wifi" | "outlets";

const options: { key: Key; label: string }[] = [
  { key: "noise", label: "Quietest" },
  { key: "wifi", label: "Best Wi-Fi" },
  { key: "outlets", label: "Most outlets" },
];

function average(values: number[]) {
  if (values.length === 0) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

async function SpotList({
  searchParams,
}: {
  searchParams: Promise<{ sort?: string }>;
}) {
  await connection();
  const { sort } = await searchParams;
  const selected = options.find((o) => o.key === sort)?.key;

  const spots = await prisma.spot.findMany({
    orderBy: { name: "asc" },
    include: { reviews: true },
  });

  if (selected) {
    spots.sort(
      (a, b) =>
        average(b.reviews.map((r) => r[selected])) -
        average(a.reviews.map((r) => r[selected]))
    );
  }

  return (
    <>
      <SpotMap
        spots={spots.map((s) => ({
          id: s.id,
          name: s.name,
          latitude: s.latitude,
          longitude: s.longitude,
        }))}
      />

      <div className="flex flex-wrap gap-2 mb-4">
        <Link href="/" className={`border rounded px-3 py-1 ${!selected ? "font-bold" : ""}`}>
          All
        </Link>
        {options.map((o) => (
          <Link
            key={o.key}
            href={`/?sort=${o.key}`}
            className={`border rounded px-3 py-1 ${selected === o.key ? "font-bold" : ""}`}
          >
            {o.label}
          </Link>
        ))}
      </div>

      <ul>
        {spots.map((spot) => (
          <li key={spot.id} className="mb-3">
            <Link href={`/spots/${spot.id}`} className="block border rounded-lg p-4">
              <h2 className="text-xl font-semibold">{spot.name}</h2>
              <p>{spot.description}</p>
              {spot.reviews.length > 0 ? (
                <p className="mt-2 text-sm">
                  Quietness {average(spot.reviews.map((r) => r.noise)).toFixed(1)} · Wi-Fi{" "}
                  {average(spot.reviews.map((r) => r.wifi)).toFixed(1)} · Outlets{" "}
                  {average(spot.reviews.map((r) => r.outlets)).toFixed(1)} (
                  {spot.reviews.length} ratings)
                </p>
              ) : (
                <p className="mt-2 text-sm">No ratings yet.</p>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function Home({
  searchParams,
}: {
  searchParams: Promise<{ sort?: string }>;
}) {
  return (
    <main className="max-w-xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Campus Study Spots</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <SpotList searchParams={searchParams} />
      </Suspense>
    </main>
  );
}