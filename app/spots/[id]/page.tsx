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

const levels = [
  { value: 1, label: "Empty" },
  { value: 2, label: "Some seats" },
  { value: 3, label: "Full" },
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

  const latest = await prisma.checkIn.findFirst({
    where: {
      spotId,
      createdAt: { gte: new Date(Date.now() - 2 * 60 * 60 * 1000) },
    },
    orderBy: { createdAt: "desc" },
  });
  const minutes = latest
    ? Math.floor((Date.now() - latest.createdAt.getTime()) / 60000)
    : 0;

  async function addCheckIn(formData: FormData) {
    "use server";
    const level = Number(formData.get("level"));
    if (![1, 2, 3].includes(level)) return;

    await prisma.checkIn.create({ data: { spotId, level } });
    revalidatePath(`/spots/${spotId}`);
  }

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

      <form action={addCheckIn} className="mt-6">
        <h2 className="text-xl font-bold">How busy is it now?</h2>
        <p className="mb-2">
          {latest
            ? `${levels.find((l) => l.value === latest.level)?.label} (reported ${minutes} min ago)`
            : "No report in the last 2 hours."}
        </p>
        <div className="flex gap-2">
          {levels.map((l) => (
            <button
              key={l.value}
              type="submit"
              name="level"
              value={l.value}
              className="border rounded px-3 py-2"
            >
              {l.label}
            </button>
          ))}
        </div>
      </form>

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