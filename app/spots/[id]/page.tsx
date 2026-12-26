import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";

type Props = { params: Promise<{ id: string }> };

async function SpotDetails({ params }: Props) {
  await connection();
  const { id } = await params;
  const spotId = Number(id);
  if (!Number.isInteger(spotId)) notFound();

  const spot = await prisma.spot.findUnique({ where: { id: spotId } });
  if (!spot) notFound();

  return (
    <div className="border rounded-lg p-4 mt-4">
      <h1 className="text-2xl font-bold mb-2">{spot.name}</h1>
      <p>{spot.description}</p>
    </div>
  );
}

export default function SpotPage({ params }: Props) {
  return (
    <main className="max-w-xl mx-auto p-6">
      <Link href="/" className="underline">Back to all spots</Link>
      <Suspense fallback={<p>Loading...</p>}>
        <SpotDetails params={params} />
      </Suspense>
    </main>
  );
}