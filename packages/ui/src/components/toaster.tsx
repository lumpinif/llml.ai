"use client";

import { Toaster as RadToaster } from "sonner";

import { useIsMobile } from "@llml/ui/hooks/use-mobile";
import { CheckIcon } from "lucide-react";

export function Toaster() {
  const isMobile = useIsMobile();
  return (
    <RadToaster
      expand={false}
      position={isMobile ? "top-center" : "top-center"}
      toastOptions={{
        className: "bg-card border-none py-3 text-card-foreground",
      }}
      icons={{
        success: <CheckIcon className="size-4 text-green-500" />,
      }}
    />
  );
}
