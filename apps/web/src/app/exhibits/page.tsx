import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '@/components/site-header';
import { IllustrationFrame } from '@/components/illustration-frame';
import { getLocale } from '@/lib/i18n/server';

const plates = [
  { id: 'attention', number: 'I', vi: 'Cơ chế chú ý như một bàn thí nghiệm', en: 'Attention as an assay bench', viDesc: 'Minh họa về sự tập trung và cân nhắc tín hiệu, không phải công cụ kiểm duyệt tự động.', enDesc: 'An illustration of attention and signals, not an automated moderation tool.' },
  { id: 'heart', number: 'II', vi: 'Trái tim như một máy bơm kép', en: 'The heart as a double pump', viDesc: 'Ẩn dụ về nhịp điệu và sự quan tâm, không phải dữ liệu sức khỏe người chơi.', enDesc: 'A metaphor for rhythm and care, not player health data.' },
  { id: 'grid', number: 'III', vi: 'Lưới điện thu nhỏ', en: 'The grid as a miniature', viDesc: 'Minh họa về kết nối và nguồn lực, không phải dữ liệu hay số liệu tài trợ.', enDesc: 'An illustration of connections and resources, not funding data or metrics.' },
  { id: 'hashmap', number: 'IV', vi: 'Bảng băm như một bưu cục phân loại', en: 'The hash map as a sorting office', viDesc: 'Minh họa về sắp xếp và tra cứu, không đại diện dữ liệu game thực tế.', enDesc: 'An illustration of sorting and lookup, not actual game data.' },
] as const;
export async function generateMetadata(): Promise<Metadata> { const locale = await getLocale(); return { title: locale === 'en' ? 'Folio exhibits | GAME9K' : 'Trưng bày Folio | GAME9K' }; }
export default async function ExhibitsPage() {
  const locale = await getLocale();
  return <main className="shell concept-shell"><SiteHeader><Link className="login-cta" href="/concepts">{locale === 'en' ? 'Game concepts' : 'Ý tưởng game'}</Link></SiteHeader>
    <section id="main-content" tabIndex={-1} className="catalog-hero"><h1>{locale === 'en' ? 'Folio exhibits.' : 'Trưng bày Folio.'}</h1><p className="intro">{locale === 'en' ? 'Four interactive illustrations from Folio Anatomy, adapted for the Game9K-Theme prototype.' : 'Bốn minh họa tương tác từ Folio Anatomy, được chuyển thể cho prototype Game9K-Theme.'}</p><p className="concept-notice">{locale === 'en' ? 'Illustrations only — not game content, player data or a live service.' : 'Chỉ là minh họa — không phải nội dung game, dữ liệu người chơi hay dịch vụ thực.'}</p></section>
    {plates.map(plate => <section className="exhibit-section" key={plate.id}><h2>Folio {plate.number} · {locale === 'en' ? plate.en : plate.vi}</h2><p>{locale === 'en' ? plate.enDesc : plate.viDesc}</p><figure className="illustration-exhibit"><IllustrationFrame kind="folio" name={plate.id} title={locale === 'en' ? `Interactive illustration: ${plate.en}` : `Minh họa tương tác: ${plate.vi}`} locale={locale} /><figcaption>Folio Anatomy · <a href="/folio/THIRD_PARTY_NOTICES.txt">MIT</a></figcaption></figure></section>)}
    <footer><Link href="/">{locale === 'en' ? 'Home' : 'Trang chủ'}</Link><Link href="/concepts">{locale === 'en' ? 'Game concepts' : 'Ý tưởng game'}</Link></footer></main>;
}
