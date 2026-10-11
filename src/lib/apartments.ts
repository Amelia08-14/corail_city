import type { Apartment, RoomArea } from "@/lib/residences";

export type RoomGroupKey = "vie" | "nuit" | "eau" | "circulation" | "exterieur";

export const roomGroups: { key: RoomGroupKey; label: string; color: string }[] = [
  { key: "vie", label: "Pièces de vie", color: "#09386e" },
  { key: "nuit", label: "Espace nuit", color: "#33cbff" },
  { key: "eau", label: "Eau & services", color: "#7f9fc2" },
  { key: "circulation", label: "Circulations", color: "#cbb27a" },
  { key: "exterieur", label: "Extérieurs", color: "#6fbf8b" },
];

export function roomGroupOf(label: string): RoomGroupKey {
  const value = label.toLowerCase();
  if (/s[ée]jour|cuisine|manger/.test(value)) return "vie";
  if (/balcon|terrasse|piscine/.test(value)) return "exterieur";
  if (/chambre|suite|dressing/.test(value)) return "nuit";
  if (/salle|wc|buanderie/.test(value)) return "eau";
  if (/hall|d[ée]gagement/.test(value)) return "circulation";
  return "vie";
}

export type RoomBreakdown = {
  group: (typeof roomGroups)[number];
  rooms: RoomArea[];
  total: number;
  share: number;
};

/** Regroupe les pièces d'un appartement par famille, avec le poids de chacune dans la surface totale. */
export function breakdownRooms(apartment: Apartment): { groups: RoomBreakdown[]; sum: number; interior: number; exterior: number } {
  const sum = apartment.rooms.reduce((acc, room) => acc + room.area, 0);
  const groups = roomGroups
    .map((group) => {
      const rooms = apartment.rooms.filter((room) => roomGroupOf(room.label) === group.key);
      const total = rooms.reduce((acc, room) => acc + room.area, 0);
      return { group, rooms, total, share: sum > 0 ? total / sum : 0 };
    })
    .filter((entry) => entry.rooms.length > 0);
  const exterior = groups.find((entry) => entry.group.key === "exterieur")?.total ?? 0;
  return { groups, sum, interior: sum - exterior, exterior };
}

/** Famille de typologie pour les filtres : F3, F4, F5 ou Duplex. */
export function typologyFamily(apartment: Apartment): "F3" | "F4" | "F5" | "Duplex" {
  if (apartment.isDuplex) return "Duplex";
  return apartment.typology.startsWith("F5") ? "F5" : apartment.typology.startsWith("F4") ? "F4" : "F3";
}
