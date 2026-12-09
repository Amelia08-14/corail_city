import { residences } from "@/lib/residences";
import { Reveal } from "@/components/ui/Reveal";
import { TextLink } from "@/components/ui/TextLink";
import { InteriorGalleryGrid } from "@/components/shared/InteriorGalleryGrid";

export function InteriorsTeaser() {
  const residence = residences[0];

  return (
    <section className="wrap section">
      <Reveal className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <p className="mb-6 text-xs font-semibold tracking-[0.2em] text-muted">NOS INTÉRIEURS</p>
          <h2 className="text-[clamp(2.4rem,4.5vw,3.8rem)] leading-[1.1] tracking-tighter">
            Cuisine, chambres, salles d&apos;eau :
            <br />
            <em className="font-display">les intérieurs prévus.</em>
          </h2>
        </div>
        <TextLink href={`/residences/${residence.slug}#galerie`} className="text-sm">
          Voir tous les visuels d&apos;{residence.shortName} <span aria-hidden>↗</span>
        </TextLink>
      </Reveal>

      <InteriorGalleryGrid
        residence={residence}
        indices={[0, 2, 3, 7, 5]}
        spans={["md:col-span-2 md:row-span-2", "md:col-span-1", "md:col-span-1", "md:col-span-1", "md:col-span-1"]}
      />
    </section>
  );
}
