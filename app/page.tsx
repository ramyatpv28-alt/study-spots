import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { prisma } from "@/lib/db";

async function SpotList() {
  await connection();
  const spots = await prisma.spot.findMany({ orderBy: { name: "asc" } });

  return (
    <ul>
      {spots.map((spot) => (
        <li key={spot.id} className="mb-3">
          <Link href={`/spots/${spot.id}`} className="block border rounded-lg p-4">
            <h2 className="font-bold">{spot.name}</h2>
            <p>{spot.description}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function Home() {
  return (
    <main className="max-w-xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Campus Study Spots</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <SpotList />
      </Suspense>
    </main>
  );
}