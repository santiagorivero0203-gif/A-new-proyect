/**
 * @file constants.ts
 * @description Constantes físicas y químicas fundamentales CODATA / IUPAC para todos los
 * módulos de Principios de Química I (M1–M8).
 */

/** Constante de Planck ($J \cdot s$). */
export const PLANCK_H = 6.62607015e-34;

/** Rapidez de la luz en el vacío ($m / s$). */
export const SPEED_OF_LIGHT_C = 2.99792458e8;

/** Constante de Rydberg en energía ($J$) para el átomo de hidrógeno. */
export const RYDBERG_RH_J = 2.17987236e-18;

/** Constante de Rydberg espectroscópica ($m^{-1}$). */
export const RYDBERG_RH_M = 1.09737316e7;

/** Constante de Avogadro ($\text{mol}^{-1}$). */
export const AVOGADRO_NA = 6.02214076e23;

/** Constante universal de los gases ideales ($\text{atm}\cdot\text{L} / (\text{mol}\cdot\text{K})$). */
export const GAS_R_ATM = 0.082057366;

/** Constante universal de los gases ideales en SI ($\text{J} / (\text{mol}\cdot\text{K})$). */
export const GAS_R_J = 8.314462618;

/** Masa en reposo del electrón ($kg$). */
export const ELECTRON_MASS_KG = 9.1093837e-31;

/** Masa en reposo del protón ($kg$). */
export const PROTON_MASS_KG = 1.67262192e-27;

/** Masa en reposo del neutrón ($kg$). */
export const NEUTRON_MASS_KG = 1.67492749e-27;

/** Factor de conversión de electronvoltios a julios ($1\text{ eV} = 1.602176634 \times 10^{-19}\text{ J}$). */
export const EV_TO_J = 1.602176634e-19;

/** Factor de conversión de nanómetros a metros ($1\text{ nm} = 10^{-9}\text{ m}$). */
export const NM_TO_M = 1e-9;

/** Factor $h / (4\pi)$ para la desigualdad de Heisenberg ($\Delta x \cdot \Delta p \ge \hbar / 2$). */
export const HBAR_OVER_TWO = PLANCK_H / (4 * Math.PI);
