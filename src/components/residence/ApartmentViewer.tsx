"use client";

import { useState } from "react";
import { breakdownRooms } from "@/lib/apartments";
import { formatArea, type Apartment, type Residence } from "@/lib/residences";
import { ZoomImage } from "./ZoomImage";

type TabKey = "3d" | "2d" | "locator";

const pill = (active: boolean) =>
  `rounded-full px-4 py-2.5 text-xs font-semibold tracking-[0.04em] transition ${
    active ? "bg-navy text-white shadow-[0_6px_18px_rgba(9,56,110,0.25)]" : "bg-white text-navy ring-1 ring-line hover:ring-navy/40"
  }`;

/**
 * Fiche interactive d'un appartement : plan 3D, plan 2D coté, emplacement dans l'étage,
 * et détail des surfaces pièce par pièce. Utilisée dans la grille des typologies (en fenêtre)
 * et dans l'explorateur d'étages (en ligne).
 */
export function ApartmentViewer({
  residence,
  apartment,
  displayRef,
  note,
  titleId,
  stickyClass = "lg:top-28",
  onInquire,
}: {
  residence: Residence;
  apartment: Apartment;
  /** Référence affichée si elle diffère de celle de la fiche (ex. B8 → plan type B5). */
  displayRef?: string;
  note?: string;
  titleId?: string;
  /** Décalage du plan « collant » : plus petit dans une fenêtre modale, sans en-tête fixe. */
  stickyClass?: string;
  onInquire: (reference: string) => void;
}) {
  const [tab, setTab] = useState<TabKey>("3d");
  const [levelKey, setLevelKey] = useState(apartment.plans.views3d[0].key);
  const [hoveredRoom, setHoveredRoom] = useState<string | null>(null);

  const { plans } = apartment;
  const view3d = plans.views3d.find((item) => item.key === levelKey) ?? plans.views3d[0];
  const { groups, interior, exterior, sum } = breakdownRooms(apartment);
  const maxRoom = Math.max(...apartment.rooms.map((room) => room.area));
  const title = displayRef ?? apartment.ref;

  const stage =
    tab === "3d"
      ? { src: view3d.src, alt: `Plan 3D de l'appartement ${apartment.ref} — ${view3d.label}`, bg: "bg-[radial-gradient(circle_at_50%_40%,#ffffff,#e6eef6_75%)]" }
      : tab === "2d"
        ? { src: plans.plan2d, alt: `Plan 2D coté de l'appartement ${apartment.ref}`, bg: "bg-white" }
        : { src: plans.locator, alt: `Emplacement de l'appartement ${apartment.ref} dans l'étage`, bg: "bg-white" };

  const captions: Record<TabKey, string> = {
    "3d": apartment.isDuplex ? "Plan 3D détaillé · vue de dessus, par niveau" : "Plan 3D détaillé · vue de dessus",
    "2d": apartment.isDuplex ? "Plan 2D · niveau bas et niveau haut" : "Plan 2D d'exécution, avec les cotes",
    locator: "Emplacement du logement (en bleu) sur le plan de l'étage",
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.3fr_1fr] lg:gap-10">
      <div className={`min-w-0 lg:sticky lg:self-start ${stickyClass}`}>
        <div className="mb-3 flex flex-wrap items-center gap-2" role="tablist" aria-label="Type de plan">
          <button type="button" role="tab" aria-selected={tab === "3d"} className={pill(tab === "3d")} onClick={() => setTab("3d")}>
            Plan 3D
          </button>
          <button type="button" role="tab" aria-selected={tab === "2d"} className={pill(tab === "2d")} onClick={() => setTab("2d")}>
            Plan 2D coté
          </button>
          <button type="button" role="tab" aria-selected={tab === "locator"} className={pill(tab === "locator")} onClick={() => setTab("locator")}>
            Emplacement
          </button>
          {tab === "3d" && plans.views3d.length > 1 ? (
            <span className="ml-auto flex items-center gap-1 rounded-full bg-mist p-1" role="group" aria-label="Niveau du duplex">
              {plans.views3d.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  aria-pressed={item.key === view3d.key}
                  onClick={() => setLevelKey(item.key)}
                  className={`rounded-full px-3 py-1.5 text-[0.7rem] font-semibold transition ${
                    item.key === view3d.key ? "bg-gold text-navy" : "text-navy/70 hover:text-navy"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </span>
          ) : null}
        </div>

        <ZoomImage
          key={stage.src}
          src={stage.src}
          alt={stage.alt}
          className={`h-[320px] rounded-2xl ring-1 ring-line sm:h-[440px] lg:h-[540px] ${stage.bg}`}
        />
        <p className="mt-3 text-xs text-muted">{captions[tab]}</p>
      </div>

      <div className="min-w-0">
        <p className="mb-3 text-[0.65rem] font-semibold tracking-[0.2em] text-muted">{residence.name.toUpperCase()}</p>
        <h3 id={titleId} className="text-4xl tracking-tighter">
          Appartement {title}
        </h3>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-mist px-3 py-1.5 text-navy">{apartment.typology}</span>
          <span className="rounded-full bg-mist px-3 py-1.5 text-navy">
            {apartment.bedrooms} chambre{apartment.bedrooms > 1 ? "s" : ""}
          </span>
          {apartment.isDuplex ? <span className="rounded-full bg-mist px-3 py-1.5 text-navy">Duplex</span> : null}
          {apartment.hasPool ? <span className="rounded-full bg-gold/20 px-3 py-1.5 text-gold-dark">Piscine privée</span> : null}
        </div>

        {note ? (
          <p className="mt-4 rounded-lg border border-gold/50 bg-gold/10 px-4 py-3 text-xs leading-relaxed text-ink">
            <strong className="font-semibold">{title}</strong> · {note}
          </p>
        ) : null}

        <p className="mt-5 font-display text-5xl tracking-tight">
          {formatArea(apartment.area)} <small className="text-2xl">m²{apartment.provisional ? "*" : ""}</small>
        </p>
        <p className="mt-1 text-sm text-muted">
          Surface totale, balcons et terrasses inclus
          {exterior > 0 ? ` · dont ${formatArea(exterior)} m² d'extérieurs` : ""}.
        </p>

        <div className="mt-6 border-t border-line pt-5">
          <div className="mb-3 flex items-baseline justify-between">
            <p className="text-xs font-semibold tracking-[0.15em] text-muted">DIMENSIONS PIÈCE PAR PIÈCE</p>
            <p className="text-xs text-muted">
              Intérieur {formatArea(interior)} m²
            </p>
          </div>

          <div className="flex h-3 w-full overflow-hidden rounded-full bg-mist" role="img" aria-label="Répartition des surfaces par famille de pièces">
            {groups.map(({ group, share }) => (
              <span key={group.key} style={{ width: `${share * 100}%`, backgroundColor: group.color }} title={`${group.label} · ${Math.round(share * 100)} %`} />
            ))}
          </div>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[0.7rem] text-muted">
            {groups.map(({ group, share }) => (
              <li key={group.key} className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: group.color }} aria-hidden />
                {group.label} {Math.round(share * 100)} %
              </li>
            ))}
          </ul>

          <div className="mt-4">
            {groups.map(({ group, rooms, total }) => (
              <div key={group.key} className="mb-3 last:mb-0">
                <p className="mb-1 flex items-center justify-between text-[0.65rem] font-semibold tracking-[0.1em] text-navy/70">
                  <span>{group.label.toUpperCase()}</span>
                  <span>{formatArea(total)} m²</span>
                </p>
                {rooms.map((room) => {
                  const rowKey = `${group.key}-${room.label}`;
                  return (
                    <div
                      key={rowKey}
                      onMouseEnter={() => setHoveredRoom(rowKey)}
                      onMouseLeave={() => setHoveredRoom(null)}
                      className={`rounded-md px-2 py-1.5 transition ${hoveredRoom === rowKey ? "bg-mist" : ""}`}
                    >
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-ink">{room.label}</span>
                        <span className="font-display text-base tracking-tight text-navy">{formatArea(room.area)} m²</span>
                      </div>
                      <div className="mt-1 h-1 w-full rounded-full bg-mist">
                        <div className="h-full rounded-full" style={{ width: `${(room.area / maxRoom) * 100}%`, backgroundColor: group.color }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
          <p className="mt-3 flex items-center justify-between border-t border-line pt-3 text-sm font-semibold text-navy">
            <span>Total des pièces</span>
            <span>{formatArea(sum)} m²</span>
          </p>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-muted">
          {apartment.provisional
            ? "* Surface à confirmer. Données indicatives, selon études d'exécution et documents contractuels."
            : "Surfaces indicatives, selon études d'exécution et documents contractuels."}{" "}
          Le plan 2D reprend les cotes d&apos;architecte.
        </p>

        <button
          type="button"
          onClick={() => onInquire(apartment.ref)}
          className="mt-5 w-full rounded-lg bg-navy px-5 py-4 text-sm text-white transition hover:bg-navy-light"
        >
          Recevoir les informations sur {apartment.ref} <span aria-hidden>↗</span>
        </button>
        <a href={`/residences/${residence.slug}/catalogue`} className="mt-3 inline-block text-sm underline underline-offset-4">
          Voir la fiche {apartment.ref} dans le catalogue (page {apartment.ficheNumber}) ↗
        </a>
      </div>
    </div>
  );
}
