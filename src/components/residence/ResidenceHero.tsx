import { ImmersiveHero } from "@/components/hero/ImmersiveHero";
import type { Residence } from "@/lib/residences";

export function ResidenceHero({ residence }: { residence: Residence }) {
  const areas = residence.apartments.map((apartment) => apartment.area);
  const minArea = Math.floor(Math.min(...areas));
  const maxArea = Math.ceil(Math.max(...areas));

  return (
    <ImmersiveHero
      eyebrow={`${residence.neighborhood.toUpperCase()} · ${residence.city.toUpperCase()}`}
      title={[residence.heroTitle]}
      emphasis={residence.heroTitleEmphasis}
      description={residence.heroDescription}
      primary={{ href: "#appartements", label: "Trouver mon appartement" }}
      secondary={{ href: `/residences/${residence.slug}/catalogue`, label: "Feuilleter le catalogue" }}
      stats={[
        { value: String(residence.apartments.length), label: "références, du F3 au duplex" },
        { value: `${minArea}–${maxArea}`, unit: "m²", label: "de surfaces, terrasses incluses" },
        { value: residence.buildingProfile.replace("+Attique", ""), label: "plus l'attique, piscines privées en duplex" },
      ]}
      scenes={residence.heroScenes}
      card={{
        cta: "VOTRE PROCHAINE ADRESSE",
        title: residence.name,
        subtitle: `${residence.neighborhood}, ${residence.city}`,
        href: `/residences/${residence.slug}/catalogue`,
      }}
    />
  );
}
