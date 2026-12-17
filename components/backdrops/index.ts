import type { BackdropRegistry } from "./types";
import NeonBackdrop from "./NeonBackdrop";
import DarkBackdrop from "./DarkBackdrop";
import MinimalBackdrop from "./MinimalBackdrop";
import DoomsdayBackdrop from "./DoomsdayBackdrop";
import DuneBackdrop from "./DuneBackdrop";
import HailMaryBackdrop from "./HailMaryBackdrop";
import MichaelBackdrop from "./MichaelBackdrop";
import OdysseyBackdrop from "./OdysseyBackdrop";

/** Registry mapping each theme id to its backdrop component. */
export const backdrops: BackdropRegistry = {
    neon: NeonBackdrop,
    dark: DarkBackdrop,
    minimal: MinimalBackdrop,
    doomsday: DoomsdayBackdrop,
    dune: DuneBackdrop,
    hailmary: HailMaryBackdrop,
    michael: MichaelBackdrop,
    odyssey: OdysseyBackdrop,
};

export type { BackdropProps, BackdropComponent, BackdropRegistry } from "./types";
