/*jslint browser, long, white */
import setupNavigation from "./navigation.js";
import setupCarousel from "./carousel.js";
import setupContact from "./contact.js";

setupNavigation(document.querySelector("nav"));
setupCarousel(document.querySelector(".paper"));
setupContact(document.querySelector("form"));
