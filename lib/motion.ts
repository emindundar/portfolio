import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flip } from "gsap/Flip";

gsap.registerPlugin(useGSAP, ScrollTrigger, Flip);

export const EASE = { out: "expo.out", inOut: "expo.inOut", soft: "power2.out" } as const;

export { gsap, useGSAP, ScrollTrigger, Flip };
