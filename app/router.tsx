import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export function getRouter() {
  return createRouter({
    routeTree,
    scrollRestoration: true,
    // Pages appear at once, like a shell. Without this the page's smooth
    // scroll-behavior would slide to the top on every navigation.
    scrollRestorationBehavior: "instant",
    defaultPreload: "intent",
  });
}
