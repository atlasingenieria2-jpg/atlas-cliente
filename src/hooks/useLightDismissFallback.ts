"use client";

import { type RefObject, useEffect } from "react";

// Light dismiss of a modal <dialog> where <dialog closedby="any"> is missing (Safari): close it on
// a press and a release outside its box. The pointer position decides, not event.target: the
// <dialog> is also the target for its own padding. Shared by the lightbox (ProjectGallery) and the
// mobile menu (MobileMenu); the dialog still declares closedby="any" for the browsers that have it
export function useLightDismissFallback(dialogRef: RefObject<HTMLDialogElement | null>) {
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;
    const outside = (event: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };
    let pressedOutside = false;
    const onDown = (event: PointerEvent) => {
      pressedOutside = outside(event);
    };
    const onUp = (event: PointerEvent) => {
      if (pressedOutside && outside(event)) dialog.close();
    };
    dialog.addEventListener("pointerdown", onDown);
    dialog.addEventListener("pointerup", onUp);
    return () => {
      dialog.removeEventListener("pointerdown", onDown);
      dialog.removeEventListener("pointerup", onUp);
    };
  }, [dialogRef]);
}
