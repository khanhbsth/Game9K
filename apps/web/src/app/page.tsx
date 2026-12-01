const pillars = [
  { code: 'K1 · KNOW', title: 'Khám phá tri thức', detail: 'Game giáo dục được tuyển chọn theo độ tuổi, chủ đề và mục tiêu học tập.' },
  { code: 'K2 · KINSHIP', title: 'Phát triển cùng nhau', detail: 'Passport ghi nhận tiến bộ đã xác thực, thử thách và thành tựu.' },
  { code: 'K3 · CREATE', title: 'Sáng tạo tương lai', detail: 'Creator Studio và Launchpad theo dõi game version, milestone minh bạch.' },
];
export default function Home() {
  return <main className="shell"><header><a className="brand" href="/">GAME9K</a><span className="tag">KNOW · KINSHIP · CREATE</span></header><section className="hero"><p className="eyebrow">THE CURATED GAME LEARNING PORTAL</p><h1>Chơi có chọn lọc.<br/><em>Học qua trải nghiệm.</em></h1><p className="intro">Một thế giới game giáo dục được tuyển chọn như Netflix, kết hợp hành trình tiến bộ và cộng đồng sáng tạo.</p><div className="actions"><a className="primary" href="#pillars">Khám phá hệ sinh thái</a><span className="status">Core platform · Sprint 1</span></div></section><section id="pillars" className="grid">{pillars.map((item) => <article className="pillar" key={item.code}><p>{item.code}</p><h2>{item.title}</h2><span>{item.detail}</span></article>)}</section><footer><span>GAME9K · Product foundation</span><span>Preview build · No production authentication connected</span></footer></main>;
}
