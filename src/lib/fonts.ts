import { Instrument_Serif, Manrope } from "next/font/google";

export const instrumentSerif = Instrument_Serif({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: "400",
});

export const manrope = Manrope({
  variable: "--font-sans",
  subsets: ["latin"],
});
