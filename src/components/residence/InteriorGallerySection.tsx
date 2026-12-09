import type { Residence } from "@/lib/residences";
import { Reveal } from "@/components/ui/Reveal";
import { InteriorGalleryGrid } from "@/components/shared/InteriorGalleryGrid";

export function InteriorGallerySection({
  residence,
  onOpenGallery,
}: {
  residence: Residence;
  onOpenGallery: (index: number) => void;
}) {
  return (
    <section className="wrap section" id="galerie">
      <Reveal className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <p className="mb-6 text-xs font-semibold tracking-[0.2em] text-muted">LA GALERIE</p>
          <h2 className="text-[clamp(2.3rem,4vw,3.6rem)] leading-[1.1] tracking-tighter">
            Les visuels
            <br />
            <em className="font-display">de la résidence.</em>
          </h2>
        </div>
        <p className="max-w-[365px] text-sm leading-loose text-muted">
          Cuisine, chambres, bureau, salles de bains et façade : cliquez sur une image pour l&apos;agrandir et parcourir
          tous les visuels de la résidence.
        </p>
      </Reveal>

      <InteriorGalleryGrid
        residence={residence}
        skipFeatured
        indices={[1, 6, 7, 5, 9, 3, 4]}
        spans={[
          "md:col-span-2 md:row-span-2",
          "md:col-span-1",
          "md:col-span-1",
          "md:col-span-1",
          "md:col-span-1",
          "md:col-span-2",
          "md:col-span-2",
        ]}
        onOpen={onOpenGallery}
      />
    </section>
  );
}
