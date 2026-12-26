import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { prisma } from "../lib/db";

function average(values: number[]) {
  return (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1);
}

async function SpotList() {
  await connection();
  const spots = await prisma.spot.findMany({
    orderBy: { name: "asc" },
    include: { reviews: true },
  });

  return (
    <ul>
      {spots.map((spot) => (
        <li key={spot.id} className="mb-3">
          <Link href={`/spots/${spot.id}`} className="block border rounded-lg p-4">
            <h2 className="text-xl font-semibold">{spot.name}</h2>
            <p>{spot.description}</p>
            {spot.reviews.length > 0 ? (
              <p className="mt-2 text-sm">
                Quietness {average(spot.reviews.map((r) => r.noise))} · Wi-Fi{" "}
                {average(spot.reviews.map((r) => r.wifi))} · Outlets{" "}
                {average(spot.reviews.map((r) => r.outlets))} (
                {spot.reviews.length} ratings)
              </p>
            ) : (
              <p className="mt-2 text-sm">No ratings yet.</p>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function Home() {
  return (
    <main className="max-w-xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Campus Study Spots</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <SpotList />
      </Suspense>
    </main>
  );
}