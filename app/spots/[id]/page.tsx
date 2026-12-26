import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "../../../lib/db";

const ratings = [
  { name: "noise", label: "Quietness (1 = very noisy, 5 = very quiet)" },
  { name: "wifi", label: "Wi-Fi (1 = bad, 5 = great)" },
  { name: "outlets", label: "Outlets (1 = none, 5 = many)" },
];

async function SpotDetails({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const spotId = Number(id);
  if (!Number.isInteger(spotId)) notFound();

  const spot = await prisma.spot.findUnique({
    where: { id: spotId },
    include: { reviews: { orderBy: { createdAt: "desc" } } },
  });
  if (!spot) notFound();

  async function addReview(formData: FormData) {
    "use server";
    const noise = Number(formData.get("noise"));
    const wifi = Number(formData.get("wifi"));
    const outlets = Number(formData.get("outlets"));
    const comment = String(formData.get("comment") ?? "").trim().slice(0, 500);

    const valid = [noise, wifi, outlets].every(
      (n) => Number.isInteger(n) && n >= 1 && n <= 5
    );
    if (!valid) return;

    await prisma.review.create({
      data: { spotId, noise, wifi, outlets, comment: comment || null },
    });
    revalidatePath(`/spots/${spotId}`);
  }

  const count = spot.reviews.length;
  const average = (values: number[]) =>
    (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1);

  return (
    <>
      <div className="border rounded-lg p-4">
        <h1 className="text-2xl font-bold">{spot.name}</h1>
        <p>{spot.description}</p>
        {count > 0 ? (
          <p className="mt-2 font-semibold">
            Quietness {average(spot.reviews.map((r) => r.noise))} · Wi-Fi{" "}
            {average(spot.reviews.map((r) => r.wifi))} · Outlets{" "}
            {average(spot.reviews.map((r) => r.outlets))} ({count} ratings)
          </p>
        ) : (
          <p className="mt-2">No ratings yet.</p>
        )}
      </div>

      <form action={addReview} className="mt-6 flex flex-col gap-3">
        <h2 className="text-xl font-bold">Rate this spot</h2>
        {ratings.map((rating) => (
          <label key={rating.name} className="flex flex-col">
            {rating.label}
            <select name={rating.name} required className="border rounded p-2">
              <option value="">Choose</option>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        ))}
        <textarea
          name="comment"
          maxLength={500}
          placeholder="Comment (optional)"
          className="border rounded p-2"
        />
        <button type="submit" className="border rounded p-2 font-semibold">
          Submit rating
        </button>
      </form>

      <ul className="mt-6">
        {spot.reviews.map((r) => (
          <li key={r.id} className="border-b py-2">
            <p>
              Quietness {r.noise} · Wi-Fi {r.wifi} · Outlets {r.outlets}
            </p>
            {r.comment && <p>{r.comment}</p>}
          </li>
        ))}
      </ul>
    </>
  );
}

export default function SpotPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="max-w-xl mx-auto p-6">
      <Link href="/" className="underline block mb-4">
        Back to all spots
      </Link>
      <Suspense fallback={<p>Loading...</p>}>
        <SpotDetails params={params} />
      </Suspense>
    </main>
  );
}