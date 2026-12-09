"use client";

import Image from "next/image";
import { useMemo, useRef, useState } from "react";
import { formatArea, getApartmentBlock, type FloorGroup, type FloorSpot, type Residence } from "@/lib/residences";
import { Reveal } from "@/components/ui/Reveal";
import { ApartmentViewer } from "./ApartmentViewer";
import { ZoomImage } from "./ZoomImage";

type Unit = { id: string; label: string; typeRef: string; note?: string; spot?: FloorSpot };

const PLAN_3D_ASPECT = "2051 / 1131";

function unitsOf(group: FloorGroup): Unit[] {
  if (group.plan) return group.plan.spots.map((spot) => ({ id: spot.id, label: spot.label, typeRef: spot.typeRef, note: spot.note, spot }));
  return group.units.map((ref) => ({ id: ref, label: ref, typeRef: ref }));
}

export function FloorExplorer({
  residence,
  onInquire,
}: {
  residence: Residence;
  onInquire: (ref: string) => void;
}) {
  const groups = residence.floorGroups;
  const defaultGroup = groups.find((group) => group.plan) ?? groups[0];
  const [selectedKey, setSelectedKey] = useState(defaultGroup.key);
  const [unitId, setUnitId] = useState<string>(unitsOf(defaultGroup)[0].id);
  const [mode, setMode] = useState<"2d" | "3d">("2d");
  const [hovered, setHovered] = useState<string | null>(null);
  const viewerRef = useRef<HTMLDivElement | null>(null);

  const totalHeight = useMemo(() => groups.reduce((sum, group) => sum + group.bandHeight, 0), [groups]);

  const markers = useMemo(() => {
    const ordered = [...groups].reverse();
    return ordered.reduce<{ group: FloorGroup; fromTop: number; centerPercent: number }[]>((acc, group) => {
      const previous = acc[acc.length - 1];
      const fromTop = previous ? previous.fromTop + previous.group.bandHeight : 0;
      const centerPercent = ((fromTop + group.bandHeight / 2) / totalHeight) * 100;
      return [...acc, { group, fromTop, centerPercent }];
    }, []);
  }, [groups, totalHeight]);

  const selected = groups.find((group) => group.key === selectedKey) ?? groups[0];
  const units = unitsOf(selected);
  const unit = units.find((item) => item.id === unitId) ?? units[0];
  const apartment = residence.apartments.find((item) => item.ref === unit.typeRef);

  function selectLevel(key: string) {
    const group = groups.find((item) => item.key === key);
    if (!group) return;
    setSelectedKey(key);
    setUnitId(unitsOf(group)[0].id);
  }

  function selectUnit(id: string) {
    setUnitId(id);
    window.requestAnimationFrame(() => viewerRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
  }

  const plan = selected.plan;
  const view: "2d" | "3d" = plan?.image3d ? mode : "2d";

  return (
    <section className="wrap section" id="etages">
      <Reveal className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <p className="mb-6 flex items-center gap-3 text-xs font-semibold tracking-[0.2em] text-muted">
            <span className="gold-rule" /> LE PROJET, NIVEAU PAR NIVEAU
          </p>
          <h2 className="text-[clamp(2.3rem,4vw,3.6rem)] leading-[1.1] tracking-tighter">
            Étage par étage,
            <br />
            <em className="font-display">logement par logement.</em>
          </h2>
        </div>
        <p className="max-w-[400px] text-sm leading-loose text-muted">
          Résidence {residence.buildingProfile} : cliquez sur un niveau de la façade pour afficher son plan, puis sur un
          logement pour explorer sa 3D, son plan 2D et ses dimensions.
        </p>
      </Reveal>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[300px_1fr]">
        <div className="relative mx-auto aspect-[9/16] w-full max-w-[300px] self-start">
          <Image
            src="/images/brand/el-bahdja-elevation.jpg"
            alt="Élévation architecturale de la Résidence El Bahdja"
            fill
            sizes="300px"
            className="object-contain"
            priority
          />
          {markers.map(({ group, centerPercent }) => (
            <button
              key={group.key}
              type="button"
              onClick={() => selectLevel(group.key)}
              aria-pressed={group.key === selectedKey}
              aria-label={`${group.label} (${group.floorLabel})`}
              style={{ top: `${centerPercent}%` }}
              className={`absolute left-1/2 flex h-7 min-w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border px-2 text-[0.6rem] font-semibold tracking-tight transition ${
                group.key === selectedKey
                  ? "border-gold bg-gold text-navy shadow-[0_6px_18px_rgba(203,178,122,0.5)]"
                  : "border-navy/30 bg-white text-navy hover:border-navy"
              }`}
            >
              {group.floorLabel}
            </button>
          ))}
        </div>

        <div className="min-w-0 rounded-2xl bg-mist p-5 sm:p-7 lg:p-8">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs tracking-[0.15em] text-muted">NIVEAU SÉLECTIONNÉ · {selected.floorLabel}</p>
              <h3 className="mt-2 text-3xl tracking-tight text-ink">{selected.label}</h3>
              <p className="mt-1 max-w-md text-sm text-muted">{selected.caption}</p>
            </div>
            {plan?.image3d ? (
              <div className="flex items-center gap-1 rounded-full bg-white p-1 ring-1 ring-line" role="group" aria-label="Type de plan d'étage">
                {(["2d", "3d"] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={mode === item}
                    onClick={() => setMode(item)}
                    className={`rounded-full px-4 py-2 text-xs font-semibold transition ${mode === item ? "bg-navy text-white" : "text-navy/70 hover:text-navy"}`}
                  >
                    {item === "2d" ? "Plan 2D" : "Vue 3D"}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          {plan ? (
            <ZoomImage
              key={`${selected.key}-${view}`}
              src={view === "2d" || !plan.image3d ? plan.image2d : plan.image3d}
              alt={`${view === "2d" ? "Plan 2D" : "Vue 3D"} du niveau « ${selected.label} » de la Résidence ${residence.shortName}`}
              className="w-full rounded-xl bg-white ring-1 ring-line"
              style={{ aspectRatio: view === "2d" ? `${plan.width} / ${plan.height}` : PLAN_3D_ASPECT }}
            >
              {view === "2d" ? (
                <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" role="group" aria-label="Logements de l'étage">
                  {plan.spots.map((spot) => {
                    const active = spot.id === unit.id;
                    const hover = spot.id === hovered;
                    return (
                      <polygon
                        key={spot.id}
                        points={spot.polygon.map(([x, y]) => `${x},${y}`).join(" ")}
                        role="button"
                        tabIndex={0}
                        aria-label={`Logement ${spot.label}`}
                        aria-pressed={active}
                        vectorEffect="non-scaling-stroke"
                        onClick={() => selectUnit(spot.id)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            selectUnit(spot.id);
                          }
                        }}
                        onMouseEnter={() => setHovered(spot.id)}
                        onMouseLeave={() => setHovered(null)}
                        className="cursor-pointer outline-none transition-[fill,stroke] duration-200"
                        fill={active ? "rgba(195,164,107,0.38)" : hover ? "rgba(28,38,49,0.22)" : "rgba(28,38,49,0.05)"}
                        stroke={active ? "#2e3b49" : hover ? "#554e46" : "rgba(28,38,49,0.45)"}
                        strokeWidth={active ? 3 : 1.5}
                        strokeLinejoin="round"
                      />
                    );
                  })}
                </svg>
              ) : null}
              {view === "2d"
                ? plan.spots.map((spot) => {
                    const [cx, cy] = spot.labelAt;
                    const active = spot.id === unit.id;
                    return (
                      <span
                        key={spot.id}
                        aria-hidden
                        style={{ left: `${cx}%`, top: `${cy}%` }}
                        className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full px-3 py-1 text-[0.7rem] font-bold tracking-[0.04em] shadow-[0_3px_10px_rgba(28,38,49,0.25)] sm:text-sm ${
                          active ? "bg-navy text-white" : "bg-white text-navy"
                        }`}
                      >
                        {spot.label}
                      </span>
                    );
                  })
                : plan.spots.map((spot) => {
                    const active = spot.id === unit.id;
                    if (!spot.pin3d) return null;
                    return (
                      <button
                        key={spot.id}
                        type="button"
                        onClick={() => selectUnit(spot.id)}
                        aria-pressed={active}
                        aria-label={`Logement ${spot.label}`}
                        style={{ left: `${spot.pin3d[0]}%`, top: `${spot.pin3d[1]}%` }}
                        className={`absolute grid h-9 min-w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full px-2 text-[0.7rem] font-bold shadow-[0_4px_14px_rgba(28,38,49,0.35)] ring-2 transition sm:h-11 sm:min-w-11 sm:text-sm ${
                          active ? "bg-navy text-white ring-cyan" : "bg-gold text-navy ring-white hover:scale-110"
                        }`}
                      >
                        {spot.label}
                      </button>
                    );
                  })}
            </ZoomImage>
          ) : apartment ? (
            <ZoomImage
              key={apartment.plans.locator}
              src={apartment.plans.locator}
              alt={`Plan du niveau ${selected.label} : emplacement du logement ${unit.label}`}
              className="h-[260px] w-full rounded-xl bg-white ring-1 ring-line sm:h-[380px]"
            />
          ) : null}

          <p className="mt-3 text-xs text-muted">
            {plan
              ? view === "2d"
                ? "Cliquez sur un logement du plan. Zoomez (+, double-clic) pour lire les cotes."
                : "Cliquez sur une pastille pour ouvrir le logement correspondant."
              : "Plan du niveau : le logement sélectionné est surligné en bleu."}
          </p>

          <div className="mt-5 grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 lg:grid-cols-3">
            {units.map((item) => {
              const itemApartment = residence.apartments.find((entry) => entry.ref === item.typeRef);
              if (!itemApartment) return null;
              const active = item.id === unit.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectUnit(item.id)}
                  aria-pressed={active}
                  onMouseEnter={() => setHovered(item.id)}
                  onMouseLeave={() => setHovered(null)}
                  className={`flex items-center justify-between rounded-lg px-4 py-3 text-left transition ${
                    active ? "bg-navy text-white shadow-[0_8px_20px_rgba(28,38,49,0.25)]" : "bg-white hover:-translate-y-0.5 hover:shadow-[0_8px_20px_rgba(28,38,49,0.12)]"
                  }`}
                >
                  <span>
                    <span className="flex items-center gap-2">
                      <span className={`font-display text-2xl tracking-tight ${active ? "text-white" : "text-navy"}`}>{item.label}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[0.6rem] ${active ? "bg-white/15 text-white" : "bg-mist text-muted"}`}>
                        Bloc {getApartmentBlock(item.label)}
                      </span>
                    </span>
                    <span className={`mt-1 block text-xs ${active ? "text-white/75" : "text-muted"}`}>
                      {itemApartment.typology} · {itemApartment.bedrooms} ch.
                    </span>
                  </span>
                  <span className={`text-sm ${active ? "text-white" : "text-ink"}`}>{formatArea(itemApartment.area)} m²</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {apartment ? (
        <div ref={viewerRef} className="mt-10 scroll-mt-32 rounded-2xl border border-line bg-white p-5 sm:p-8 lg:p-10">
          <ApartmentViewer
            key={`${selected.key}-${unit.id}`}
            residence={residence}
            apartment={apartment}
            displayRef={unit.label}
            note={unit.note}
            onInquire={onInquire}
          />
        </div>
      ) : null}
    </section>
  );
}
