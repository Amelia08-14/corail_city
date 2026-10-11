"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { breakdownRooms, typologyFamily } from "@/lib/apartments";
import { formatArea, type Residence } from "@/lib/residences";
import { Reveal } from "@/components/ui/Reveal";
import { TextLink } from "@/components/ui/TextLink";

type Family = "all" | "F3" | "F4" | "F5" | "Duplex";
type SortKey = "reference" | "area-asc" | "area-desc";

const families: { key: Family; label: string }[] = [
  { key: "all", label: "Toutes" },
  { key: "F3", label: "F3" },
  { key: "F4", label: "F4" },
  { key: "F5", label: "F5" },
  { key: "Duplex", label: "Duplex & piscine" },
];

export function ApartmentsCatalog({
  residence,
  onSelectApartment,
}: {
  residence: Residence;
  onSelectApartment: (ref: string) => void;
}) {
  const [family, setFamily] = useState<Family>("all");
  const [sort, setSort] = useState<SortKey>("reference");

  const counts = useMemo(() => {
    const result: Record<string, number> = { all: residence.apartments.length };
    for (const apartment of residence.apartments) {
      const key = typologyFamily(apartment);
      result[key] = (result[key] ?? 0) + 1;
    }
    return result;
  }, [residence.apartments]);

  const shown = useMemo(() => {
    return residence.apartments
      .filter((apartment) => family === "all" || typologyFamily(apartment) === family)
      .sort((a, b) => {
        if (sort === "area-asc") return a.area - b.area;
        if (sort === "area-desc") return b.area - a.area;
        return a.ref.localeCompare(b.ref, "fr", { numeric: true });
      });
  }, [residence.apartments, family, sort]);

  return (
    <section className="wrap section" id="appartements">
      <div className="mb-12 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
        <Reveal>
          <p className="mb-6 flex items-center gap-3 text-xs font-semibold tracking-[0.2em] text-muted">
            <span className="gold-rule" /> 02 / LES TYPOLOGIES
          </p>
          <h2 className="text-[clamp(2.5rem,4.5vw,4rem)] leading-[1.1] tracking-tighter">
            Votre espace.
            <br />
            <em className="font-display">Vos possibles.</em>
          </h2>
        </Reveal>
        <Reveal className="max-w-[400px]">
          <p className="mb-3 text-sm leading-loose text-ink">
            {residence.apartments.length} références, du F3 aux duplex avec piscine. Ouvrez une typologie pour explorer son plan
            3D, son plan 2D coté et la surface de chaque pièce.
          </p>
          <TextLink href={`/residences/${residence.slug}/catalogue`} className="text-xs">
            Feuilleter le catalogue complet <span aria-hidden>↗</span>
          </TextLink>
        </Reveal>
      </div>

      <div className="flex flex-col gap-4 border-y border-line py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrer par typologie">
          {families.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setFamily(item.key)}
              aria-pressed={family === item.key}
              className={`rounded-full px-4 py-2.5 text-sm transition ${
                family === item.key ? "bg-navy text-white" : "text-muted hover:text-navy"
              }`}
            >
              {item.label}
              <span className={`ml-2 text-[0.65rem] ${family === item.key ? "text-white/70" : "text-muted/70"}`}>{counts[item.key] ?? 0}</span>
            </button>
          ))}
        </div>
        <label className="flex items-center gap-3 text-sm text-muted">
          <span>Trier par</span>
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as SortKey)}
            className="rounded-none border-0 bg-transparent py-2 text-navy"
          >
            <option value="reference">Référence</option>
            <option value="area-asc">Surface croissante</option>
            <option value="area-desc">Surface décroissante</option>
          </select>
        </label>
      </div>

      <ul className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-live="polite">
        {shown.map((apartment) => {
          const { groups } = breakdownRooms(apartment);
          const thumb = apartment.plans.views3d[apartment.plans.views3d.length - 1].src;
          return (
            <li key={apartment.ref}>
              <button
                type="button"
                onClick={() => onSelectApartment(apartment.ref)}
                aria-label={`Explorer l'appartement ${apartment.ref}, ${apartment.typology}, ${formatArea(apartment.area)} mètres carrés`}
                className="group block w-full overflow-hidden rounded-2xl border border-line bg-white text-left transition hover:-translate-y-1 hover:border-navy/30 hover:shadow-[0_18px_44px_rgba(9,56,110,0.14)]"
              >
                <span className="relative block h-[230px] bg-[radial-gradient(circle_at_50%_40%,#ffffff,#e4edf6_78%)]">
                  <Image
                    src={thumb}
                    alt=""
                    fill
                    sizes="(min-width: 1280px) 30vw, (min-width: 640px) 45vw, 100vw"
                    className="object-contain p-5 transition duration-700 group-hover:scale-105"
                  />
                  <span className="absolute left-4 top-4 rounded-full bg-navy px-3 py-1 text-[0.65rem] font-semibold tracking-[0.1em] text-white">
                    {apartment.typology.toUpperCase()}
                  </span>
                  {apartment.hasPool ? (
                    <span className="absolute right-4 top-4 rounded-full bg-gold px-3 py-1 text-[0.65rem] font-semibold tracking-[0.1em] text-navy">
                      PISCINE
                    </span>
                  ) : null}
                </span>
                <span className="block p-5">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="font-display text-4xl leading-none tracking-tight text-navy">{apartment.ref}</span>
                    <span className="text-lg tracking-tight text-ink">
                      {formatArea(apartment.area)}
                      {apartment.provisional ? "*" : ""} <small className="text-xs text-muted">m²</small>
                    </span>
                  </span>
                  <span className="mt-2 block text-xs text-muted">
                    {apartment.bedrooms} chambre{apartment.bedrooms > 1 ? "s" : ""}
                    {apartment.isDuplex ? " · duplex" : ""} · {apartment.rooms.length} espaces
                  </span>
                  <span className="mt-4 flex h-1.5 w-full overflow-hidden rounded-full bg-mist" aria-hidden>
                    {groups.map(({ group, share }) => (
                      <span key={group.key} style={{ width: `${share * 100}%`, backgroundColor: group.color }} />
                    ))}
                  </span>
                  <span className="mt-4 flex items-center justify-between text-sm text-navy">
                    <span>3D · 2D · dimensions</span>
                    <span className="grid h-9 w-9 place-items-center rounded-full border border-line transition group-hover:border-navy group-hover:bg-navy group-hover:text-white" aria-hidden>
                      ↗
                    </span>
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <p className="mt-8 max-w-4xl text-xs leading-relaxed text-muted">
        Surfaces totales indicatives, balcons et terrasses inclus, selon études d&apos;exécution et documents contractuels.
        Tarifs, typologies par lot et disponibilités sur demande.
      </p>
    </section>
  );
}
