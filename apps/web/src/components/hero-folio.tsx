import type { Locale } from '@/lib/i18n/server';
import { IllustrationFrame } from './illustration-frame';

type HeroPlate = 'hashmap' | 'heart' | 'grid' | 'attention';
const plates: Record<HeroPlate, { number: string; label: [string, string]; title: [string, string]; description: [string, string] }> = {
  hashmap: { number: 'IV', label: ['MỤC LỤC TRÒ CHƠI', 'GAME INDEX'], title: ['Bảng băm như một bưu cục phân loại', 'The hash map as a sorting office'], description: ['Minh họa tương tác về sắp xếp và tra cứu, không phải dữ liệu game thực tế.', 'An interactive illustration of sorting and lookup, not real game data.'] },
  heart: { number: 'II', label: ['NHỊP CHƠI LÀNH MẠNH', 'HEALTHY PLAY'], title: ['Trái tim như một máy bơm kép', 'The heart as a double pump'], description: ['Ẩn dụ tương tác về nhịp điệu và sự quan tâm, không phải dữ liệu sức khỏe người chơi.', 'An interactive metaphor for rhythm and care, not player health data.'] },
  grid: { number: 'III', label: ['MẠNG LƯỚI STUDIO', 'STUDIO NETWORK'], title: ['Lưới điện thu nhỏ', 'The grid as a miniature'], description: ['Minh họa tương tác về kết nối và nguồn lực, không phải dữ liệu hay số liệu tài trợ.', 'An interactive illustration of connections and resources, not funding data or metrics.'] },
  attention: { number: 'I', label: ['THẨM ĐỊNH BIÊN TẬP', 'EDITORIAL REVIEW'], title: ['Cơ chế chú ý như một bàn thí nghiệm', 'Attention as an assay bench'], description: ['Minh họa tương tác về sự tập trung và cân nhắc tín hiệu, không phải công cụ thẩm định tự động.', 'An interactive illustration of attention and signals, not an automated review tool.'] },
};

export function HeroFolio({ plate, locale }: { plate: HeroPlate; locale: Locale }) {
  const data = plates[plate]; const lang = locale === 'en' ? 1 : 0;
  return <figure className="illustration-exhibit hero-folio">
    <div className="hero-folio-heading"><span>GAME9K / {data.label[lang]}</span><span>FOLIO / {locale === 'en' ? 'Plate' : 'Tấm'} {data.number}</span></div>
    <IllustrationFrame kind="folio" name={plate} locale={locale} title={locale === 'en' ? `Interactive illustration: ${data.title[lang]}` : `Minh họa tương tác: ${data.title[lang]}`} />
    <figcaption><span>{data.description[lang]}</span><a href="/folio/THIRD_PARTY_NOTICES.txt">Folio Anatomy · MIT</a></figcaption>
  </figure>;
}
