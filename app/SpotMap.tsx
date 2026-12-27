"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

type MapSpot = {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
};

export default function SpotMap({ spots }: { spots: MapSpot[] }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let map: import("leaflet").Map | undefined;
    let cancelled = false;

    import("leaflet").then((L) => {
      if (cancelled || !box.current || spots.length === 0) return;

      map = L.map(box.current);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "&copy; OpenStreetMap contributors",
      }).addTo(map);

      map.fitBounds(
        spots.map((s) => [s.latitude, s.longitude] as [number, number]),
        { maxZoom: 17, padding: [60, 60] }
      );

      for (const spot of spots) {
        const link = document.createElement("a");
        link.href = `/spots/${spot.id}`;
        link.textContent = spot.name;

        L.circleMarker([spot.latitude, spot.longitude], { radius: 10 })
          .addTo(map)
          .bindPopup(link)
          .bindTooltip(document.createTextNode(spot.name).textContent!, { permanent: true, direction: "bottom"});
      }
    });

    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [spots]);

  return <div ref={box} className="relative z-0 h-72 w-full rounded-lg mb-4" />;
}