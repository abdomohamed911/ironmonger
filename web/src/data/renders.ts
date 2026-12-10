import type { ArtKey } from "./catalogue";
import { PHOTOS } from "./photos";

import skillet from "../assets/renders/skillet.png";
import knife from "../assets/renders/knife.png";
import pourOver from "../assets/renders/pourOver.png";
import board from "../assets/renders/board.png";
import mug from "../assets/renders/mug.png";
import towel from "../assets/renders/towel.png";
import riser from "../assets/renders/riser.png";
import lamp from "../assets/renders/lamp.png";
import notebook from "../assets/renders/notebook.png";
import mat from "../assets/renders/mat.png";
import pencil from "../assets/renders/pencil.png";
import tote from "../assets/renders/tote.png";
import wallet from "../assets/renders/wallet.png";
import duffel from "../assets/renders/duffel.png";
import blanket from "../assets/renders/blanket.png";
import rucksack from "../assets/renders/rucksack.png";
import stool from "../assets/renders/stool.png";
import cup from "../assets/renders/cup.png";

/** One still per piece, baked from the same 3D stage the hero uses. */
export const ILLUSTRATIONS: Record<ArtKey, string> = {
  skillet,
  knife,
  pourOver,
  board,
  mug,
  towel,
  riser,
  lamp,
  notebook,
  mat,
  pencil,
  tote,
  wallet,
  duffel,
  blanket,
  rucksack,
  stool,
  cup,
};

/**
 * Which art the catalogue shows.
 *
 * "photos"  photographed set, one per piece, in data/photos.ts.
 * "renders" the illustrated stills above, baked from the 3D stage.
 *
 * Change this one value to swap the whole catalogue back. PHOTO-CREDITS.md
 * lists where the photographed set came from and its licence.
 */
export const CATALOGUE_ART: "photos" | "renders" = "photos";

export const RENDERS: Record<ArtKey, string> =
  CATALOGUE_ART === "photos" ? PHOTOS : ILLUSTRATIONS;
