export type GameCategory = "Kinh Thánh" | "Tư duy" | "Sáng tạo" | "Khoa học" | "Kỹ năng sống";
export type AnatomyFigure = "arcade-cabinet" | "ripple-tank" | "dial-indicator" | "raptor-engine" | "desk-computer" | "push-button";

export type GameConcept = {
  slug: string;
  title: string;
  subtitle: string;
  category: GameCategory;
  format: string;
  age: string;
  learning: string;
  description: string;
  story: string;
  mechanics: string[];
  values: string[];
  art: string;
  anatomy: AnatomyFigure;
  featured?: boolean;
};

export const games: GameConcept[] = [
  {
    slug: "parable-path",
    title: "Parable Path",
    subtitle: "Bước vào những dụ ngôn",
    category: "Kinh Thánh",
    format: "Phiêu lưu giải đố",
    age: "7+ · Đề xuất",
    learning: "Hiểu câu chuyện, suy ngẫm lựa chọn, thực hành lòng nhân ái.",
    description: "Một hành trình tương tác qua những câu chuyện dụ ngôn. Người chơi khám phá bối cảnh, gặp các nhân vật và tự lựa chọn cách phản hồi trước những tình huống đời thường.",
    story: "Concept game lấy cảm hứng từ cách kể chuyện bằng dụ ngôn trong Tân Ước. Nội dung Kinh Thánh và trích dẫn cụ thể cần được biên tập, kiểm chứng trước khi phát hành.",
    mechanics: ["Khám phá khung cảnh theo từng chương", "Giải câu đố dựa trên ngữ cảnh câu chuyện", "Chọn cách ứng xử và xem hệ quả", "Ghi lại điều mình học được sau mỗi màn"],
    values: ["Lòng trắc ẩn", "Tha thứ", "Khiêm nhường"],
    art: "parable",
    anatomy: "arcade-cabinet",
    featured: true
  },
  {
    slug: "seed-and-seasons",
    title: "Seed & Seasons",
    subtitle: "Gieo điều tốt, chăm điều lành",
    category: "Khoa học",
    format: "Mô phỏng · Chiến lược",
    age: "6+ · Đề xuất",
    learning: "Hệ sinh thái, vòng đời cây trồng và tinh thần chăm sóc.",
    description: "Người chơi chăm sóc một khu vườn qua nhiều mùa, quan sát mối liên hệ giữa đất, nước, cây trồng và cộng đồng.",
    story: "Một thế giới mô phỏng nhẹ nhàng về sự kiên nhẫn, trách nhiệm và chăm sóc thiên nhiên.",
    mechanics: ["Lựa chọn hạt giống và điều kiện trồng", "Quan sát thay đổi theo mùa", "Giải quyết tình huống về tài nguyên", "Chia sẻ thành quả cho cộng đồng"],
    values: ["Trách nhiệm", "Kiên nhẫn", "Chăm sóc"],
    art: "seed",
    anatomy: "ripple-tank"
  },
  {
    slug: "wisdom-workshop",
    title: "Wisdom Workshop",
    subtitle: "Suy nghĩ trước khi lựa chọn",
    category: "Tư duy",
    format: "Giải đố · Ra quyết định",
    age: "9+ · Đề xuất",
    learning: "Lập luận, nhìn nhiều góc độ và cân nhắc hệ quả.",
    description: "Một xưởng giải đố nơi mỗi lựa chọn mở ra một góc nhìn mới. Không có bảng xếp hạng hơn thua; trọng tâm là quá trình suy nghĩ.",
    story: "Concept trải nghiệm rèn tư duy phản biện và khả năng giải quyết vấn đề trong những bối cảnh gần gũi.",
    mechanics: ["Thu thập manh mối", "So sánh các góc nhìn", "Thử giả thuyết", "Giải thích lý do lựa chọn"],
    values: ["Khôn ngoan", "Trung thực", "Tôn trọng"],
    art: "wisdom",
    anatomy: "dial-indicator"
  },
  {
    slug: "river-of-courage",
    title: "River of Courage",
    subtitle: "Một dòng sông, nhiều lựa chọn",
    category: "Kinh Thánh",
    format: "Phiêu lưu kể chuyện",
    age: "8+ · Đề xuất",
    learning: "Tìm hiểu nhân vật, bối cảnh lịch sử và lòng can đảm.",
    description: "Một câu chuyện phiêu lưu theo chương, nơi người chơi khám phá nhân vật và những quyết định đòi hỏi lòng can đảm.",
    story: "Concept lịch sử - Kinh Thánh. Nhân vật, mốc thời gian và nội dung trích dẫn cần được hội đồng biên tập xác minh.",
    mechanics: ["Mở khoá chương truyện", "Khám phá hiện vật và bối cảnh", "Thực hiện thử thách suy luận", "Viết lại bài học bằng lời của mình"],
    values: ["Can đảm", "Đức tin", "Trách nhiệm"],
    art: "river",
    anatomy: "raptor-engine"
  },
  {
    slug: "word-builders",
    title: "Wordbuilders",
    subtitle: "Xây thế giới bằng ngôn từ",
    category: "Sáng tạo",
    format: "Ngôn ngữ · Sáng tác",
    age: "6+ · Đề xuất",
    learning: "Từ vựng, kể chuyện và diễn đạt ý tưởng.",
    description: "Ghép từ, xây câu chuyện và tạo nên những thế giới nhỏ bằng trí tưởng tượng của người chơi.",
    story: "Concept game ngôn ngữ khuyến khích trẻ đọc, viết và thể hiện suy nghĩ theo cách riêng.",
    mechanics: ["Ghép từ thành câu", "Tạo nhân vật và bối cảnh", "Hoàn thiện câu chuyện ngắn", "Đọc và chia sẻ sáng tác"],
    values: ["Sáng tạo", "Diễn đạt", "Hợp tác"],
    art: "words",
    anatomy: "desk-computer"
  },
  {
    slug: "kindred-quest",
    title: "Kindred Quest",
    subtitle: "Cùng nhau vượt thử thách",
    category: "Kỹ năng sống",
    format: "Co-op · Giải quyết vấn đề",
    age: "8+ · Đề xuất",
    learning: "Giao tiếp, hợp tác và giải quyết xung đột tích cực.",
    description: "Một cuộc phiêu lưu hợp tác. Mỗi người chơi có thế mạnh khác nhau; cả nhóm cần lắng nghe và cùng đưa ra quyết định.",
    story: "Concept nhiều người chơi với tương tác giới hạn, không có trò chuyện mở mặc định và không có cơ chế công kích người chơi.",
    mechanics: ["Chia vai theo thế mạnh", "Giải nhiệm vụ theo nhóm", "Thảo luận lựa chọn", "Phản hồi tích cực cho đồng đội"],
    values: ["Đồng cảm", "Hợp tác", "Tôn trọng"],
    art: "kindred",
    anatomy: "push-button"
  }
];

export const categories = ["Tất cả", "Kinh Thánh", "Tư duy", "Sáng tạo", "Khoa học", "Kỹ năng sống"] as const;

export function getGame(slug: string) {
  return games.find((game) => game.slug === slug);
}