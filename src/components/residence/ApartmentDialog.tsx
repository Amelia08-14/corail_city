"use client";

import type { Residence } from "@/lib/residences";
import { useNativeDialog } from "@/lib/useNativeDialog";
import { ApartmentViewer } from "./ApartmentViewer";

export function ApartmentDialog({
  residence,
  reference,
  onClose,
  onInquire,
}: {
  residence: Residence;
  reference: string | null;
  onClose: () => void;
  onInquire: (reference: string) => void;
}) {
  const ref = useNativeDialog(Boolean(reference), onClose);
  const apartment = residence.apartments.find((item) => item.ref === reference);

  return (
    <dialog ref={ref} className="w-[1240px] max-w-[calc(100vw-24px)]" aria-labelledby="apartment-title">
      <button type="button" className="dialog-close" onClick={onClose} aria-label="Fermer la fiche appartement">
        ×
      </button>
      {apartment ? (
        <div className="p-5 pt-16 sm:p-8 sm:pt-16 lg:p-10 lg:pt-12">
          <ApartmentViewer key={apartment.ref} residence={residence} apartment={apartment} titleId="apartment-title" stickyClass="lg:top-2" onInquire={onInquire} />
        </div>
      ) : null}
    </dialog>
  );
}
