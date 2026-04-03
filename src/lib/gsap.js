import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, CustomEase, useGSAP);
gsap.config({ nullTargetWarn: false });

CustomEase.create('museum-reveal', '0.16, 1, 0.3, 1');
CustomEase.create('museum-drift', '0.23, 1, 0.32, 1');
CustomEase.create('paint-wipe', '0.77, 0, 0.175, 1');

export { gsap, ScrollTrigger, useGSAP };
