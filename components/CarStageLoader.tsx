"use client";

import dynamic from "next/dynamic";
import { withBasePath } from "@/lib/base-path";

const CarStage = dynamic(() => import("./CarStage"), {
  ssr: false,
  loading: () => <StagePlaceholder />,
});

export function StagePlaceholder() {
  return (
    <div className="stage-shell">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="stage-preview"
        src={withBasePath("/models/Car-preview.png")}
        alt=""
        width={720}
        height={420}
      />
      <p className="stage-status">Loading the car</p>
    </div>
  );
}

export default CarStage;
