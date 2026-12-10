import type { ArtKey } from "./catalogue";

import skillet from "../assets/photos/crop/skillet.jpg";
import knife from "../assets/photos/crop/knife.jpg";
import pourOver from "../assets/photos/crop/pourOver.jpg";
import board from "../assets/photos/crop/board.jpg";
import mug from "../assets/photos/crop/mug.jpg";
import towel from "../assets/photos/crop/towel.jpg";
import riser from "../assets/photos/crop/riser.jpg";
import lamp from "../assets/photos/crop/lamp.jpg";
import notebook from "../assets/photos/crop/notebook.jpg";
import mat from "../assets/photos/crop/mat.jpg";
import pencil from "../assets/photos/crop/pencil.jpg";
import tote from "../assets/photos/crop/tote.jpg";
import wallet from "../assets/photos/crop/wallet.jpg";
import duffel from "../assets/photos/crop/duffel.jpg";
import blanket from "../assets/photos/crop/blanket.jpg";
import rucksack from "../assets/photos/crop/rucksack.jpg";
import stool from "../assets/photos/crop/stool.jpg";
import cup from "../assets/photos/crop/cup.jpg";

/**
 * Photographed catalogue, one 4:5 still per piece, sourced from Pexels under the
 * Pexels licence (free for commercial use, no payment). Photo credits and the
 * licence line for each file are in PHOTO-CREDITS.md at the repository root.
 */
export const PHOTOS: Record<ArtKey, string> = {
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
