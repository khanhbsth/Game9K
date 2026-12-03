import { Plate } from "../../kit/react/draw";
import { StretchArt } from "./art";
import { readoutOf, PULLED } from "./rig";

export function TestRigFigure({ locale: language }: { locale: "vi" | "en" }) {
  const english: Record<string, string> = { "Hình 6": "Figure 6", "Nhấn và kéo": "Press and pull", "Nhấn, sau đó kéo ← →": "Press, then pull ← →", "Kính khi đang được giữ": "The glass while held", "Vị trí nghỉ": "Rest position", "Lực kéo từ điểm nhấn đến ngón tay": "Pull from the press point to the finger" };
  const t = (text: string) => language === "en" ? (english[text] ?? text) : text;
  const pulled = readoutOf(PULLED).split("lean ")[1];

  return (
    <Plate
      fig={t("Hình 6")}
      title={t("Nhấn và kéo")}
      hint={t("Nhấn, sau đó kéo ← →")}
      readout={language === "vi" ? "120.0 × 32.0 · nghiêng 0.0 px" : "120.0 × 32.0 · lean 0.0 px"}
      keys={[
        { mark: "raised", label: t("Kính khi đang được giữ") },
        { mark: "dotted", label: t("Vị trí nghỉ") },
        { mark: "edge", label: t("Lực kéo từ điểm nhấn đến ngón tay") },
      ]}
      caption={language === "vi" ? `Một nút kính 120 × 32 trên giàn thử: xe trượt trên hai thanh dẫn được giữ bằng bốn lò xo, phía sau là đầu dò trên ray và một đồng hồ đo độ nghiêng. Khi kéo 80 px, kính nghiêng ${pulled}.` : `A 120 × 32 glass button on a test rig, held by four springs with a probe and tilt gauge. Pulled 80 px, it leans ${pulled}.`}
    >
      <StretchArt locale={language} />
    </Plate>
  );
}
