"use client";

import { TestRigFigure } from "./examples/test-rig/figure";

export function TestRigObject({ locale }: { locale: "vi" | "en" }) {
  return (
    <div className="test-rig-object iso" data-theme="light" aria-label={locale === "vi" ? "Mô hình thử nghiệm tương tác Anatomy" : "Interactive Anatomy test rig"}>
      <TestRigFigure locale={locale} />
    </div>
  );
}
