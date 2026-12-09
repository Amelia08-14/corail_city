import { ImmersiveHero } from "@/components/hero/ImmersiveHero";
import { residences } from "@/lib/residences";

export function HomeHero() {
  const residence = residences[0];
  const areas = residence.apartments.map((apartment) => apartment.area);
  const minArea = Math.floor(Math.min(...areas));
  const maxArea = Math.ceil(Math.max(...areas));

  return (
    <ImmersiveHero
      eyebrow={`RÉSIDENCE ${residence.shortName.toUpperCase()} · ${residence.city.toUpperCase()}`}
      title={["El Bahdja,", "notre première"]}
      emphasis="résidence à Alger."
      description="Promoteur immobilier installé à Tébessa, Corail City construit à Saïd Hamdine une résidence de quatorze plans d'appartements, du F3 au duplex avec piscine."
      primary={{ href: `/residences/${residence.slug}`, label: `Découvrir ${residence.shortName}` }}
      secondary={{ href: `/residences/${residence.slug}/catalogue`, label: "Feuilleter le catalogue" }}
      stats={[
        { value: String(residence.apartments.length), label: "références, du F3 au duplex" },
        { value: `${minArea}–${maxArea}`, unit: "m²", label: "de surfaces, terrasses incluses" },
        { value: residence.buildingProfile.replace("+Attique", ""), label: "plus l'attique, à Saïd Hamdine" },
      ]}
      scenes={[
        {
          key: "facade",
          src: "/images/brand/hero-el-bahdja.jpg",
          alt: "Résidence El Bahdja au coucher du soleil : tour en pierre claire et bois dans un cadre arboré, à Saïd Hamdine, Alger",
          note: "Perspective d'ambiance · non contractuelle",
          focus: "50% 38%",
        },
      ]}
      card={{
        cta: "VISITER LA RÉSIDENCE",
        title: residence.name,
        subtitle: "Plans, 3D et surfaces",
        href: `/residences/${residence.slug}#etages`,
        thumb: { src: "/images/el-bahdja/entrance-signage.jpg", alt: "Entrée de la Résidence El Bahdja, enseigne illuminée" },
      }}
    />
  );
}
