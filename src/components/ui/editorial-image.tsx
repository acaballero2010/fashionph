"use client";

import * as React from "react";
import Image, { type ImageProps } from "next/image";
import { cn } from "@/lib/utils";

interface EditorialImageProps extends Omit<ImageProps, "onLoad"> {
  aspectClassName?: string;
  containerClassName?: string;
}

export function EditorialImage({
  aspectClassName = "aspect-[3/4]",
  containerClassName,
  className,
  alt,
  ...props
}: EditorialImageProps) {
  const [loaded, setLoaded] = React.useState(false);

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden bg-[#F1F0EC]",
        aspectClassName,
        containerClassName
      )}
    >
      {!loaded && (
        <div
          aria-hidden="true"
          className="skeleton-shimmer absolute inset-0 z-0"
        />
      )}
      <Image
        alt={alt}
        onLoad={() => setLoaded(true)}
        className={cn(
          "object-cover transition-opacity duration-500 ease-out",
          loaded ? "opacity-100" : "opacity-0",
          className
        )}
        {...props}
      />
    </div>
  );
}
