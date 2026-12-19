"use client";

import Image from "next/image";
import { useState } from "react";

// Next Image fires onLoad after decoding, including for a cached image.
export default function GuideHeroImage({ src, className, width = 960, height = 640 }) {
  const [ready, setReady] = useState(false);

  return (
    <Image
      src={src} alt="" className={className} width={width} height={height}
      priority fetchPriority="high" unoptimized
      data-pending={ready ? undefined : ""}
      onLoad={({ currentTarget }) => setReady(currentTarget.naturalWidth > 0)}
    />
  );
}
