"use client";
import { ExtendedDocument } from "@/types/extendedDocuments";
import { useNavigate } from "@tanstack/react-router";

export default function useAnimatedRouter() {
  const navigate = useNavigate();
  const viewTransitionsStatus = () => {
    const extendedDocument = document as ExtendedDocument;
    let status = "Opss, Your browser doesn't support View Transitions API";
    if (typeof extendedDocument.startViewTransition === "function") {
      status = "Yess, Your browser support View Transitions API";
    }
    return status;
  };
  // Navigate to the new route
  const animatedRoute = (url: string) => {
    const extendedDocument = document as ExtendedDocument;
    if (!extendedDocument.startViewTransition) {
      return navigate({ to: url });
    } else {
      extendedDocument.startViewTransition(() => {
        navigate({ to: url });
      });
    }
  };
  return { animatedRoute, viewTransitionsStatus };
}
