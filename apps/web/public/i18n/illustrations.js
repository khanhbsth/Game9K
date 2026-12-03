/* Language support for the local Anatomy and Folio illustrations.
 * Their original artwork, simulation data and user-entered text stay untouched.
 */
(() => {
  "use strict";

  // The source documents are English. Keep the technical example tokens and units
  // (such as the words in the attention model and the keys in the hash map) intact.
  const pairs = [
    ["Fig 1", "Hình 1"], ["Fig 2", "Hình 2"], ["Fig 3", "Hình 3"], ["Fig 4", "Hình 4"],
    ["Open the printable PDF", "Mở bản PDF để in"],
    ["Arcade cabinet", "Tủ trò chơi arcade"],
    ["Upright cabinet, side off", "Tủ trò chơi, tháo mặt bên"],
    ["C or click the quarters · ← → · space", "Nhấn C hoặc đồng xu · ← → · phím cách"],
    ["The picture: drawn in the plane of the CRT behind the tilted glass", "Hình ảnh được vẽ trên màn hình CRT phía sau tấm kính nghiêng"],
    ["Coin path: slot, mech, switch wire, meter, cash box", "Đường đi đồng xu: khe, bộ kiểm tra, công tắc, bộ đếm, hộp tiền"],
    ["Harness from the joystick, buttons and coin switch to the board's edge connector", "Bó dây nối cần điều khiển, các nút và công tắc xu với bảng mạch"],
    ["An upright cabinet in the style of 1981, 178 cm tall, with the left side panel off. Drop a quarter (24.26 mm) in the left slot: the mech checks it and lets it fall 27 cm past the coin-switch wire into the open cash box. The switch pulses the meter and the board's coin line, and on this machine it also latches the power relay, so the first coin wakes the cabinet: the marquee strikes, the CRT's heater warms for about two seconds, the board runs its RAM and ROM self-test and the attract mode starts. The monitor lies on its side for a vertical game, 224 × 288 pixels on a 15.734 kHz raster, so its scan lines run up and down the glass and it collapses to a vertical line when switched off. Move the stick to see the actuator close a microswitch under the panel.", "Tủ trò chơi kiểu năm 1981, cao 178 cm và đã tháo tấm bên trái. Thả đồng xu 25 cent (24,26 mm) vào khe trái: bộ máy kiểm tra rồi để xu rơi 27 cm qua công tắc vào hộp tiền. Công tắc kích bộ đếm, báo cho bảng mạch và đóng rơ-le nguồn. Đồng xu đầu tiên khởi động tủ: đèn bảng hiệu sáng, màn hình CRT làm nóng khoảng hai giây, bảng mạch tự kiểm tra RAM và ROM rồi chạy màn hình giới thiệu. Màn hình đặt nghiêng cho trò chơi dọc, độ phân giải 224 × 288 pixel và tần số quét 15,734 kHz; các dòng quét chạy dọc mặt kính và co thành một vạch khi tắt. Di chuyển cần để thấy cơ cấu đóng công tắc nhỏ dưới bảng điều khiển."],
    ["Arcade cabinet. Press C or click the quarters to insert a coin; left and right arrows move the joystick; space presses the fire button; Escape switches the cabinet off.", "Tủ trò chơi arcade. Nhấn C hoặc chọn đồng xu để bỏ xu; dùng mũi tên trái và phải để di chuyển cần; phím cách để nhấn nút bắn; Escape để tắt tủ."],
    ["An upright arcade cabinet on a bench with its left side panel off: a CRT turned on its side behind the tilted glass, a marquee lamp and speaker above, a control panel with a joystick and four buttons whose microswitches hang below it, a coin door with two coin mechs, a coin switch, a meter and a cash box, the game board on the far wall, and the power supply on the floor. A stack of quarters sits on a tray on the bench.", "Tủ trò chơi arcade trên bàn, đã tháo mặt bên trái: màn hình CRT đặt nghiêng sau kính, đèn bảng hiệu và loa phía trên, bảng điều khiển với cần và bốn nút, cửa nhận xu với hai bộ kiểm tra, công tắc, bộ đếm và hộp tiền, bảng mạch cùng bộ nguồn. Một chồng xu nằm trên khay."],
    ["Self-test.", "Đang tự kiểm tra."], ["Switched off.", "Đã tắt."],
    ["Coin accepted. The cabinet wakes and the CRT warms up.", "Đã nhận xu. Tủ khởi động và màn hình CRT nóng lên."],

    ["Ripple tank", "Bể sóng"], ["RIPPLE TANK", "BỂ SÓNG"],
    ["Move across for f · up and down for spacing", "Di chuyển ngang để chỉnh tần số · lên xuống để chỉnh khoảng cách"],
    ["Two dippers, in phase: the sources", "Hai đầu tạo sóng cùng pha: nguồn sóng"],
    ["Tank on legs, bridge and vibrating bar", "Bể trên chân đỡ, cầu đỡ và thanh rung"],
    ["The paper, 21.2 cm down: the pattern 1.53× life size", "Tờ giấy cách 21,2 cm bên dưới: hình ảnh lớn gấp 1,53 lần"],
    ["A ripple tank seen by strobe light. Two dippers on one vibrating bar touch 6 mm of water in phase; the lamp flashes 0.75 times a second slower than they dip, so each wave seems to crawl outward at 0.75 Hz, which is honest slow motion. Ripples this small are held flat by surface tension as well as gravity, ω² = (gk + σk³/ρ) tanh kh, so at 16 Hz the wavelength is 1.45 cm and a crest travels 23 cm/s. Wherever the paths from the two dippers differ by half a wavelength the waves cancel, so dippers d apart draw 2⌊d/λ + ½⌋ nodal lines: 6 at 5 cm. A crest one wavelength out stands only 0.069 mm high (ka = 0.03), yet it is a weak lens. The lamp is 40.0 cm above the water and the paper 21.2 cm below it, so the shadow is 1.53 times life size and the paper sits 0.59 of a crest's focal length down at 16 Hz, 0.94 at 28 Hz. Near the dippers, where the two waves add, the light passes through focus and every crest draws a sharp bright line, and the plain grey bands that break them are the nodal lines. A sloped foam beach inside the walls soaks up each wave before it can reflect. The damping here is clean water's viscosity alone, so these ripples carry farther than in a real tank, where a surface film calms them sooner.", "Bể sóng được quan sát dưới ánh đèn nhấp nháy. Hai đầu tạo sóng trên cùng một thanh rung chạm vào lớp nước sâu 6 mm và dao động cùng pha. Đèn nháy chậm hơn 0,75 lần mỗi giây, khiến sóng trông như lan ra ở 0,75 Hz. Sức căng bề mặt và trọng lực cùng chi phối các gợn sóng nhỏ, theo công thức ω² = (gk + σk³/ρ) tanh kh. Ở 16 Hz, bước sóng là 1,45 cm và đỉnh sóng đi được 23 cm/s. Nơi hiệu đường đi bằng nửa bước sóng, hai sóng triệt tiêu; hai nguồn cách nhau d tạo ra 2⌊d/λ + ½⌋ đường nút: 6 đường ở khoảng cách 5 cm. Đỉnh sóng cách nguồn một bước sóng chỉ cao 0,069 mm nhưng vẫn hoạt động như một thấu kính yếu. Đèn cách mặt nước 40 cm, giấy cách phía dưới 21,2 cm, tạo bóng lớn gấp 1,53 lần. Gần nguồn, ánh sáng hội tụ tạo các đường sáng sắc nét, còn những dải xám là đường nút. Lớp bọt nghiêng hấp thụ sóng trước khi phản xạ. Mô hình chỉ tính độ nhớt của nước sạch, nên sóng lan xa hơn trong bể thực tế."],
    ["ripple tank control", "điều khiển bể sóng"],
    ["Ripple tank. Move the pointer across the tank to set the frequency and up or down to set the dipper spacing; or use the left and right arrow keys for frequency and up and down for spacing, with Shift for bigger steps.", "Bể sóng. Di chuyển con trỏ ngang để chỉnh tần số, lên xuống để chỉnh khoảng cách hai nguồn; hoặc dùng các phím mũi tên. Giữ Shift để thay đổi nhanh hơn."],
    ["A ripple tank on a base plate: a shallow glass-bottomed tank of water standing on four tall legs with knurled levelling screws, high over a paper screen. A strobe lamp on an arm from a post behind the tank shines down through the water. A bridge across the tank carries a vibrating bar on two coil springs, shaken by a small motor with an eccentric; two point dippers on the bar touch the water. A control box beside the paper sets the frequency. The two sets of circular ripples interfere; the water's surface sheen moves with them, and the lamp projects the pattern of bright crest lines and grey nodal lines onto the paper far below.", "Bể nước đáy kính đặt trên bốn chân cao phía trên màn giấy. Đèn nhấp nháy chiếu xuyên qua nước. Một cầu đỡ giữ thanh rung trên hai lò xo, được động cơ nhỏ làm rung; hai đầu chạm mặt nước tạo hai hệ sóng tròn giao thoa. Hộp điều khiển chỉnh tần số, còn đèn chiếu các đường đỉnh sáng và đường nút xám xuống giấy."],

    ["Dial indicator", "Đồng hồ so"], ["Hover to slide the carriage", "Di chuột để di chuyển xe trượt"],
    ["Plunger and needle: what moves when the height changes", "Đầu dò và kim di chuyển khi chiều cao thay đổi"],
    ["Three gauge blocks, 18, 14 and 10 tall", "Ba khối chuẩn cao 18, 14 và 10"],
    ["A dial indicator on a surface plate. Slide the carriage and the plunger rides up or down onto the block beneath it; one turn of the needle is 20 px of travel, so every block reads its own height.", "Đồng hồ so trên bàn chuẩn. Khi xe trượt di chuyển, đầu dò lên xuống theo khối bên dưới; một vòng kim tương ứng hành trình 20 px, nhờ đó mỗi khối cho biết chiều cao của nó."],
    ["Dial indicator: arrow keys move the carriage from block to block", "Đồng hồ so: dùng các phím mũi tên để chuyển xe trượt giữa các khối"],
    ["A dial indicator on a surface plate. A magnetic base holds a post and an arm; the arm carries a dial whose plunger rests on three gauge blocks, 18, 14 and 10 tall, on a carriage that slides along two rails. Wherever the carriage stops, the plunger rises to the block under it and the needle turns by the same amount.", "Đồng hồ so trên bàn chuẩn. Đế từ giữ trụ và tay đỡ đồng hồ; đầu dò tựa lên ba khối chuẩn cao 18, 14 và 10 trên xe trượt chạy dọc hai thanh ray. Khi xe dừng, đầu dò và kim phản ánh chiều cao của khối bên dưới."],

    ["Desk computer", "Máy tính để bàn"], ["Type on it · click it to switch", "Gõ phím · nhấp để bật hoặc tắt"],
    ["The screen: the Anthropic mark and what you type", "Màn hình: biểu tượng Anthropic và nội dung bạn gõ"],
    ["Fifty-eight keys; each one goes down as it is typed", "Năm mươi tám phím; mỗi phím hạ xuống khi được nhấn"],
    ["A coiled cord from the keyboard to the side port", "Dây xoắn nối bàn phím với cổng bên hông"],
    ["An all-in-one desk computer in the spirit of 1984: a CRT set into a tall case, a floppy slot and speaker grille under it, vents and a rocker switch on the side. Focus it and type: each key you press goes down on the keyboard and the character lands on the screen beneath the Anthropic mark. Backspace and Return work, Escape or a click on the case switches it off and the picture collapses to a line and a dot, as a CRT does.", "Máy tính để bàn tất cả trong một theo phong cách năm 1984: màn hình CRT trong thân máy cao, khe đĩa mềm và loa phía dưới, khe thoáng và công tắc bên hông. Chọn máy rồi gõ: phím hạ xuống và ký tự xuất hiện trên màn hình dưới biểu tượng Anthropic. Có thể dùng Backspace và Enter; nhấn Escape hoặc nhấp thân máy để tắt, hình ảnh thu lại thành một vạch rồi một chấm như màn hình CRT."],
    ["Desk computer. Type to write on its screen; Escape switches the power.", "Máy tính để bàn. Gõ để viết lên màn hình; Escape bật hoặc tắt nguồn."],
    ["An all-in-one desk computer in the spirit of 1984 on a bench plate: a tall case with a CRT set into its front showing the Anthropic mark and a typing prompt, a floppy slot and speaker grille below, vents and a rocker switch on the side, and a keyboard joined to a side port by a coiled cord.", "Máy tính để bàn tất cả trong một theo phong cách năm 1984: thân máy cao với màn hình CRT hiển thị biểu tượng Anthropic và dòng nhập, khe đĩa mềm và loa phía dưới, khe thoáng cùng công tắc bên hông, bàn phím nối bằng dây xoắn."],
    ["Computer on.", "Máy tính đã bật."], ["Computer off.", "Máy tính đã tắt."],

    ["Push button", "Nút nhấn"], ["Press and hold", "Nhấn và giữ"],
    ["Cap and copper bridge: what moves when you press", "Nắp và cầu nối đồng di chuyển khi nhấn"],
    ["Two contact posts: the gap the bridge closes", "Hai tiếp điểm: khe hở được cầu nối đóng lại"],
    ["A push button wired in a loop with a 1.5 V cell and a small bulb. A spring holds the copper bridge 7 px above two contact posts, so no current can flow. Press the cap and the bridge lands on both posts, the loop closes, and about 0.3 A lights the bulb. Let go and the spring lifts the bridge off again.", "Nút nhấn được nối thành mạch với pin 1,5 V và bóng đèn nhỏ. Lò xo giữ cầu nối đồng cao hơn hai tiếp điểm 7 px nên không có dòng điện. Nhấn nắp để cầu nối chạm cả hai tiếp điểm, đóng mạch và cho dòng khoảng 0,3 A thắp sáng đèn. Khi thả, lò xo nâng cầu nối lên."],
    ["Push button: press and hold the figure, or hold Space, to close the circuit and light the bulb", "Nút nhấn: nhấn và giữ hình hoặc phím cách để đóng mạch và bật đèn"],
    ["A push button on a bench plate, wired in a loop with a 1.5 volt cell in a holder and a small bulb in a socket. Inside the button's open frame, a spring holds a plunger and a copper bridge 7 units above two contact posts. Press the cap and the bridge comes down onto both posts, closing the loop, and the bulb lights.", "Nút nhấn trên bàn, nối thành mạch với pin 1,5 V và bóng đèn nhỏ. Trong khung nút, lò xo giữ đầu nhấn và cầu nối đồng phía trên hai tiếp điểm. Nhấn nắp để cầu nối chạm cả hai tiếp điểm, đóng mạch và làm đèn sáng."],

    ["Raptor 2 · test stand", "Raptor 2 · giàn thử"], ["Ignite", "Khởi động"], ["Shut down", "Tắt động cơ"],
    ["Hover the engine to take it apart", "Di chuột lên động cơ để tách các bộ phận"],
    ["Tap to take apart", "Chạm để tách các bộ phận"],
    ["Gimbal and thrust puck", "Khớp xoay và tấm truyền lực đẩy"],
    ["Oxygen turbopump", "Bơm tuabin oxy"], ["Oxygen-rich preburner", "Buồng đốt sơ cấp giàu oxy"],
    ["Oxygen duct and main valve", "Ống oxy và van chính"], ["Engine controller and harness", "Bộ điều khiển động cơ và bó dây"],
    ["Injector and main chamber", "Bộ phun và buồng đốt chính"], ["Hot-gas manifold", "Ống góp khí nóng"],
    ["Methane turbopump and fuel-rich preburner", "Bơm tuabin metan và buồng đốt sơ cấp giàu nhiên liệu"],
    ["Downcomer and main fuel valve", "Ống dẫn xuống và van nhiên liệu chính"], ["Plumbing", "Hệ thống đường ống"], ["Nozzle", "Loa phụt"],
    ["Raptor 2 is SpaceX's full-flow staged-combustion engine: liquid oxygen and methane at a mixture ratio of 3.6, 300 bar in the main chamber, 230 tf at sea level, 1,630 kg dry. Every drop of oxygen passes through an oxygen-rich preburner that spins the oxygen pump, and every drop of methane through a fuel-rich preburner that spins the methane pump; the two hot gases meet in the main chamber, which has no igniter of its own. The load cell above the gimbal reads the thrust while it burns.", "Raptor 2 là động cơ đốt phân tầng toàn dòng của SpaceX: oxy lỏng và metan với tỉ lệ hỗn hợp 3,6, áp suất buồng đốt chính 300 bar, lực đẩy 230 tấn lực ở mực nước biển và khối lượng khô 1.630 kg. Toàn bộ oxy đi qua buồng đốt sơ cấp giàu oxy để quay bơm oxy; toàn bộ metan đi qua buồng đốt sơ cấp giàu nhiên liệu để quay bơm metan. Hai dòng khí nóng gặp nhau trong buồng đốt chính, không có bộ đánh lửa riêng. Cảm biến phía trên khớp xoay đo lực đẩy khi động cơ hoạt động."],
    ["Raptor 2 on a test stand. Hover or use the arrow keys to take the engine apart part by part; press I or the Ignite button to fire it, Escape to put it back together.", "Raptor 2 trên giàn thử. Di chuột hoặc dùng phím mũi tên để tách từng bộ phận; nhấn I hoặc nút Khởi động để đốt động cơ, nhấn Escape để lắp lại."],
    ["SpaceX Raptor 2 hanging from a vertical test stand: a deck on feet with a flame cone and deluge ring, two columns, and a crosshead with a load cell and two gimbal actuators. Below the gimbal sit the oxygen turbopump, the oxygen-rich preburner, the injector and main chamber, and the bell nozzle with its cooling manifold; the methane turbopump and fuel-rich preburner hang on the right, joined by the hot-gas manifold, a downcomer, ducts, sense lines and the engine controller's harness.", "Động cơ SpaceX Raptor 2 treo trên giàn thử đứng gồm bệ, phễu lửa, vòng phun nước, hai cột và dầm ngang với cảm biến lực cùng hai bộ điều khiển khớp xoay. Bên dưới là bơm oxy, buồng đốt sơ cấp, bộ phun, buồng đốt chính và loa phụt; bơm metan và buồng đốt giàu nhiên liệu nằm bên phải, nối bằng các ống, đường tín hiệu và bó dây điều khiển."],
    ["gimbal · carries 230 tf into the stand", "khớp xoay · truyền 230 tấn lực vào giàn thử"],
    ["oxygen turbopump · spun by oxygen-rich gas", "bơm tuabin oxy · quay nhờ khí giàu oxy"],
    ["oxygen-rich preburner · all the oxygen", "buồng đốt sơ cấp giàu oxy · nhận toàn bộ oxy"],
    ["oxygen duct · pump to preburner", "ống oxy · nối bơm với buồng đốt sơ cấp"],
    ["main chamber · 300 bar · no igniter", "buồng đốt chính · 300 bar · không có bộ đánh lửa"],
    ["nozzle · 1.3 m exit · methane cooled", "loa phụt · miệng 1,3 m · làm mát bằng metan"],
    ["methane turbopump · spun by fuel-rich gas", "bơm tuabin metan · quay nhờ khí giàu nhiên liệu"],
    ["hot-gas manifold · fuel-rich gas to the injector", "ống góp khí nóng · đưa khí giàu nhiên liệu tới bộ phun"],
    ["downcomer · methane to the cooling jacket", "ống dẫn xuống · đưa metan tới áo làm mát"],
    ["plumbing · 7 sense lines into a block · 9 feed, purge and igniter lines", "đường ống · 7 đường tín hiệu · 9 đường cấp, xả và đánh lửa"],
    ["engine controller · 7 cables", "bộ điều khiển động cơ · 7 dây cáp"],
    ["1,630 kg · cold", "1.630 kg · chưa hoạt động"], ["Assembled, cold", "Đã lắp, chưa hoạt động"],
    ["apart · 11 assemblies", "đã tách · 11 cụm"], ["taking apart", "đang tháo"], ["closing up", "đang lắp lại"],
    ["firing", "đang hoạt động"], ["closing up · arming", "đang lắp lại · chuẩn bị khởi động"],
    ["shutdown · purging", "tắt máy · đang xả"], ["chill-down · venting", "làm lạnh · đang xả"],

    ["Plate I", "Tấm I"], ["Plate II", "Tấm II"], ["Plate III", "Tấm III"], ["Plate IV", "Tấm IV"],
    ["Pl. I", "Tấm I"], ["Pl. II", "Tấm II"], ["Pl. III", "Tấm III"], ["Pl. IV", "Tấm IV"],
    ["View", "Chế độ xem"], ["Tools", "Công cụ"], ["Loupe", "Kính lúp"], ["Whole bench", "Toàn cảnh"],
    ["Previous part", "Bộ phận trước"], ["Next part", "Bộ phận tiếp theo"],
    ["Not available in this browser", "Không khả dụng trên trình duyệt này"],
    ["The double pump", "Máy bơm kép"], ["From water to lamp", "Từ nước tới ánh đèn"],
    ["The sorting office", "Bưu cục phân loại"], ["The assay of a query", "Phân tích một truy vấn"],
    ["Click a numbered pin to look closer · drag in 3D", "Chọn điểm đánh số để xem gần hơn · kéo trong chế độ 3D"],
    ["Click a numbered pin to look closer · drag all the way round in 3D", "Chọn điểm đánh số để xem gần hơn · kéo xoay trong chế độ 3D"],
    ["Click the card file or a bin · drag all the way round in 3D", "Chọn ngăn thẻ hoặc ô chứa · kéo xoay trong chế độ 3D"],
    ["Click a column or a numbered pin · drag in 3D", "Chọn một cột hoặc điểm đánh số · kéo trong chế độ 3D"],
    ["Drag to turn the bench · double-click to reset · Shift + arrows to turn", "Kéo để xoay · nhấp đúp để đặt lại · Shift + mũi tên để xoay"],
    ["Drag to turn the grid all the way round · double-click to reset · Shift + arrows to turn", "Kéo để xoay lưới điện · nhấp đúp để đặt lại · Shift + mũi tên để xoay"],
    ["Drag to turn the office all the way round · double-click to reset · Shift + arrows to turn", "Kéo để xoay bưu cục · nhấp đúp để đặt lại · Shift + mũi tên để xoay"],
    ["Plate I: attention as an assay bench", "Tấm I: cơ chế chú ý như một bàn thí nghiệm"],
    ["Plate II: the human heart as a double pump", "Tấm II: trái tim người như một máy bơm kép"],
    ["Plate III: a power grid in miniature", "Tấm III: lưới điện thu nhỏ"],
    ["Plate IV: a hash map as a sorting office", "Tấm IV: bảng băm như một bưu cục phân loại"],
    ["FOLIO · PLATE I · SCALED DOT-PRODUCT ATTENTION", "FOLIO · TẤM I · CƠ CHẾ CHÚ Ý TÍCH VÔ HƯỚNG CÓ TỈ LỆ"],
    ["ONE HEAD · d_model 11 · d_k 8 · EIGHT TOKENS", "MỘT ĐẦU CHÚ Ý · d_model 11 · d_k 8 · TÁM TOKEN"],
    ["FOLIO · PLATE II · THE HUMAN HEART", "FOLIO · TẤM II · TRÁI TIM NGƯỜI"],
    ["A DOUBLE PUMP · FOUR CHAMBERS · FOUR VALVES · TWO CIRCUITS", "BƠM KÉP · BỐN BUỒNG · BỐN VAN · HAI VÒNG TUẦN HOÀN"],
    ["FOLIO · PLATE III · A POWER GRID IN MINIATURE", "FOLIO · TẤM III · LƯỚI ĐIỆN THU NHỎ"],
    ["ONE GENERATOR · TWO TRANSFORMERS · ONE LINE · ONE TOWN · 50 Hz", "MỘT MÁY PHÁT · HAI MÁY BIẾN ÁP · MỘT ĐƯỜNG DÂY · MỘT THỊ TRẤN · 50 Hz"],
    ["FOLIO · PLATE IV · HOW A HASH MAP RESOLVES COLLISIONS", "FOLIO · TẤM IV · CÁCH BẢNG BĂM XỬ LÝ VA CHẠM"],
    ["BEATS / MIN", "NHỊP / PHÚT"], ["CONTRACTILITY", "SỨC CO BÓP"], ["VALVES", "VAN"],
    ["FREQUENCY · Hz", "TẦN SỐ · Hz"], ["STEP-UP · 11 kV TO LINE", "TĂNG ÁP · 11 kV LÊN ĐƯỜNG DÂY"],
    ["GENERATOR · MW", "MÁY PHÁT · MW"], ["LINE · A", "ĐƯỜNG DÂY · A"], ["LINE LOSS · MW", "TỔN HAO ĐƯỜNG DÂY · MW"],
    ["STEP-DOWN · LINE TO 11 kV", "HẠ ÁP · ĐƯỜNG DÂY XUỐNG 11 kV"], ["TOWN DEMAND", "NHU CẦU THỊ TRẤN"],
    ["LINE kV", "ĐƯỜNG DÂY kV"], ["BREAKER", "CẦU DAO"], ["HASH PRESS", "MÁY BĂM"],
    ["KEYS", "KHÓA"], ["PROBES", "LẦN DÒ"], ["KEYS n · SLOTS m", "KHÓA n · Ô m"], ["LOAD α = n/m", "TẢI α = n/m"],
    ["CHAIN", "CHUỖI"], ["LINEAR", "TUYẾN TÍNH"], ["QUAD", "BẬC HAI"],
    ["AUTO", "TỰ ĐỘNG"], ["FIXED", "CỐ ĐỊNH"], ["RESIZE AT .75", "ĐỔI CỠ Ở 0,75"], ["PARK", "DỪNG"],
    ["HEAD", "ĐẦU"], ["MASK", "MẶT NẠ"], ["OPEN", "MỞ"],

    // Text shown by Folio's numbered-part inspector.
    ["Venous reservoir", "Khoang chứa tĩnh mạch"],
    ["The great veins. Blood comes home from the body here, low in pressure and low in oxygen.", "Các tĩnh mạch lớn đưa máu từ cơ thể trở về đây với áp suất thấp và ít oxy."],
    ["Right atrium", "Tâm nhĩ phải"], ["A small primer pump. It fills while the ventricle squeezes, then tops the ventricle up with a short kick.", "Một bơm mồi nhỏ. Tâm nhĩ đầy lên khi tâm thất co, rồi co nhẹ để đưa thêm máu xuống thất."],
    ["Tricuspid valve", "Van ba lá"], ["Lets blood fall into the right ventricle and seals when the ventricle squeezes.", "Cho máu xuống tâm thất phải và đóng kín khi thất co."],
    ["Right ventricle", "Tâm thất phải"], ["The pump for the lungs. It needs only about 25 mmHg; the lung circuit is short and soft.", "Bơm máu tới phổi. Áp suất chỉ cần khoảng 25 mmHg vì vòng tuần hoàn phổi ngắn và ít cản trở."],
    ["Pulmonary valve", "Van động mạch phổi"], ["Opens while the right ventricle ejects, then seals the pulmonary artery.", "Mở khi tâm thất phải đẩy máu ra, sau đó đóng kín động mạch phổi."],
    ["Lungs", "Phổi"], ["Bellows breathing 14 times a minute. Blood goes in dark and leaves bright with oxygen.", "Ống bễ thở 14 lần mỗi phút. Máu sẫm đi vào và trở nên đỏ sáng khi nhận oxy."],
    ["Left atrium", "Tâm nhĩ trái"], ["Collects oxygenated blood from the pulmonary veins and primes the left ventricle.", "Nhận máu giàu oxy từ tĩnh mạch phổi và đưa xuống tâm thất trái."],
    ["Mitral valve", "Van hai lá"], ["The left inflow valve. Set the valves to Leak and it lets blood back into the atrium.", "Van đưa máu vào thất trái. Chọn chế độ hở van để thấy máu chảy ngược lên nhĩ."],
    ["Left ventricle", "Tâm thất trái"], ["The pump for the whole body. It reaches about 115 mmHg and moves about 70 mL a beat.", "Bơm máu đi khắp cơ thể, đạt khoảng 115 mmHg và đẩy khoảng 70 mL mỗi nhịp."],
    ["Aortic valve", "Van động mạch chủ"], ["Opens once the ventricle out-pushes the aorta. Set the valves to Stenosis and it narrows.", "Mở khi áp suất thất vượt áp suất động mạch chủ. Chọn chế độ hẹp van để quan sát van thu hẹp."],
    ["Air chamber", "Buồng khí"], ["The elastic aorta. A cushion of air stores each surge and keeps pressure up between beats.", "Mô phỏng động mạch chủ đàn hồi. Đệm khí tích trữ mỗi đợt máu và duy trì áp suất giữa các nhịp."],
    ["Capillary bed", "Mạng mao mạch"], ["The body. Seventeen fine tubes where blood gives up its oxygen and turns dark again.", "Mô phỏng cơ thể với 17 ống nhỏ, nơi máu nhả oxy và trở nên sẫm màu."],

    ["Water wheel", "Bánh xe nước"], ["Water falls from the tank through the nozzle onto the buckets. The jet's strength is the turbine's mechanical power.", "Nước từ bể đi qua vòi phun vào các gầu. Sức của tia nước tạo công suất cơ học cho tuabin."],
    ["Flyball governor", "Bộ điều tốc quả văng"], ["Two weights spun by the shaft. Faster spin throws them out; the linkage then closes the water valve. This is droop control.", "Hai quả nặng quay theo trục. Khi quay nhanh hơn, chúng văng ra và cơ cấu liên kết đóng bớt van nước. Đây là điều khiển độ dốc."],
    ["Rotor", "Rôto"], ["An electromagnet with a north and a south pole, turned by the shaft. Its field sweeps through the coils around it, drawn at a hundredth of its real speed.", "Nam châm điện có cực bắc và nam quay theo trục. Từ trường quét qua các cuộn dây xung quanh; hình minh họa chạy bằng một phần trăm tốc độ thật."],
    ["Stator coils", "Cuộn dây stato"], ["Copper bars fixed around the rotor. The moving field induces a voltage in them: e = N·B·A·ω·sin(ωt).", "Các thanh đồng cố định quanh rôto. Từ trường chuyển động cảm ứng điện áp: e = N·B·A·ω·sin(ωt)."],
    ["Step-up transformer", "Máy biến áp tăng áp"], ["Few turns on the left, many on the right, sharing one iron core. Voltage rises by the turns ratio and current falls by the same ratio.", "Cuộn bên trái ít vòng, bên phải nhiều vòng, dùng chung lõi sắt. Điện áp tăng theo tỉ số vòng dây, còn dòng điện giảm theo tỉ số đó."],
    ["Line conductors", "Dây dẫn đường dây"], ["Three aluminium conductors, one per phase. They heat by I²R, so losses fall with the square of the voltage.", "Ba dây nhôm, mỗi dây cho một pha. Chúng tỏa nhiệt theo I²R, nên tổn hao giảm theo bình phương điện áp."],
    ["Pylon and insulators", "Cột điện và sứ cách điện"], ["A lattice tower holds the conductors high and apart. Strings of glass discs keep the high voltage away from the steel.", "Cột thép giữ các dây dẫn ở cao và cách xa nhau. Chuỗi đĩa thủy tinh cách điện cao áp với cột thép."],
    ["Step-down transformer", "Máy biến áp hạ áp"], ["The same machine reversed: many turns in, few out. It brings the line back down to the town's 11 kV.", "Nguyên lý ngược lại: nhiều vòng ở đầu vào, ít vòng ở đầu ra, hạ điện áp đường dây xuống 11 kV cho thị trấn."],
    ["The town", "Thị trấn"], ["Three streets of houses and a works. Their lights dim when the voltage sags and go out when the breaker opens.", "Ba con phố và một xưởng. Đèn mờ khi điện áp giảm và tắt khi cầu dao mở."],
    ["Frequency meter", "Đồng hồ tần số"], ["Every generator on a grid spins in step. If demand runs ahead of supply the machine slows, and the frequency falls with it.", "Các máy phát trên lưới quay đồng bộ. Nếu nhu cầu vượt nguồn cung, máy phát quay chậm lại và tần số giảm."],
    ["Loss meter", "Đồng hồ tổn hao"], ["The power the line turns into heat. Change the line voltage and watch this needle.", "Công suất đường dây biến thành nhiệt. Thay đổi điện áp và quan sát kim đồng hồ."],
    ["Breaker", "Cầu dao"], ["Disconnects the town. The generator suddenly has nothing to push against, speeds up, and the governor closes the valve.", "Ngắt điện thị trấn. Máy phát đột ngột mất tải, quay nhanh hơn và bộ điều tốc đóng bớt van."],

    ["Card file", "Ngăn thẻ"], ["The keys waiting to be filed, the next one at the front. Press it to file the next key.", "Các khóa chờ được xếp, khóa tiếp theo nằm phía trước. Nhấn để xếp khóa kế tiếp."],
    ["Hash press", "Máy băm"], ["Reads the key's hashCode, h = s[0]·31ⁿ⁻¹ + … + s[n−1], mixes the high half into the low (h ^ h>>>16), and shows the last four bits in its windows.", "Đọc hashCode của khóa, h = s[0]·31ⁿ⁻¹ + … + s[n−1], trộn nửa bit cao vào nửa thấp (h ^ h>>>16), rồi hiển thị bốn bit cuối."],
    ["Fold dial", "Đồng hồ chọn ô"], ["Keeps only the low bits the table can use: slot = h & (m − 1), the same as h mod m when m is a power of two.", "Chỉ giữ các bit thấp mà bảng dùng được: slot = h & (m − 1), tương đương h mod m khi m là lũy thừa của hai."],
    ["Carriage", "Xe trượt"], ["Carries the card along the rail to its home bin, and on to other bins when open addressing has to look further.", "Đưa thẻ theo ray tới ô gốc, rồi tới các ô khác khi phương pháp địa chỉ mở phải dò tiếp."],
    ["Bins", "Các ô chứa"], ["The table: one bin per slot. Each card shows its key and, below, its home slot. A red edge means it did not get its first choice.", "Bảng có một ô cho mỗi vị trí. Mỗi thẻ ghi khóa và ô gốc bên dưới. Viền đỏ cho biết thẻ không được đặt vào ô đầu tiên."],
    ["Chains", "Các chuỗi"], ["Separate chaining: a bin holds a list, and a new key is hung at the end of its bin's chain. Finding a key means walking the chain.", "Phương pháp chuỗi riêng: mỗi ô giữ một danh sách, khóa mới được nối vào cuối chuỗi. Tìm khóa bằng cách duyệt chuỗi."],
    ["Probe trails", "Đường dò"], ["Open addressing: when a bin is taken, the carriage tries the next in the probe sequence. Each arc is one extra probe; the red one is the card in hand.", "Địa chỉ mở: khi ô đã có thẻ, xe thử ô tiếp theo trong chuỗi dò. Mỗi cung là một lần dò thêm; cung đỏ là thẻ đang được xử lý."],
    ["Shutters", "Cửa chắn"], ["Four more bins stay shut until the load passes 0.75. Then the shutters lift, m doubles, and every card is filed again by one more bit.", "Bốn ô tiếp theo đóng cho tới khi hệ số tải vượt 0,75. Sau đó cửa mở, m tăng gấp đôi và mọi thẻ được xếp lại bằng thêm một bit."],
    ["Load gauge", "Đồng hồ tải"], ["α = n / m, keys per bin. Every cost on this bench grows with it; the red mark at 0.75 is where the table doubles.", "α = n / m là số khóa trên mỗi ô. Chi phí xử lý tăng theo hệ số này; vạch đỏ 0,75 là ngưỡng tăng gấp đôi bảng."],
    ["Probe counter", "Bộ đếm lần dò"], ["How many bins or chain cards the last search had to look at. One means no collision.", "Số ô hoặc thẻ trong chuỗi được xét ở lần tìm gần nhất. Một nghĩa là không có va chạm."],
    ["Method knob", "Núm chọn phương pháp"], ["Chaining, linear probing or quadratic probing. Turning it files every card again by the new rule.", "Chọn tạo chuỗi, dò tuyến tính hoặc dò bậc hai. Khi xoay núm, mọi thẻ được xếp lại theo quy tắc mới."],
    ["Resize lever", "Cần đổi kích thước"], ["Automatic doubling at α > 0.75, as in Java's HashMap, or a fixed four bins. Fixed and open addressing: the fifth key has nowhere to go.", "Tự động tăng gấp đôi khi α > 0,75 như HashMap của Java, hoặc giữ cố định bốn ô. Với địa chỉ mở và bốn ô cố định, khóa thứ năm không còn chỗ."],
    ["Separate chaining", "Tạo chuỗi riêng"], ["Linear probing", "Dò tuyến tính"], ["Quadratic probing", "Dò bậc hai"],

    ["Query carriage", "Xe truy vấn"], ["Rides the rail to the word doing the looking. It carries that word's query, q = x·W_Q.", "Chạy tới từ đang tìm kiếm và mang truy vấn của từ đó, q = x·W_Q."],
    ["Key dials", "Đồng hồ khóa"], ["One per word. Each needle reads how well that word's key lines up with the query, scaled by √d_k.", "Mỗi từ có một đồng hồ. Kim chỉ mức độ khóa của từ khớp với truy vấn, được chia tỉ lệ theo √d_k."],
    ["Glass columns", "Các cột thủy tinh"], ["The share of attention each word receives. Fluid height is the weight, graduated in tenths.", "Phần chú ý mỗi từ nhận được. Chiều cao chất lỏng biểu thị trọng số, chia theo phần mười."],
    ["Unit reservoir", "Bình chứa một đơn vị"], ["Holds exactly one unit and is sealed. Softmax can only divide it, so the columns always sum to one.", "Bình kín chứa đúng một đơn vị. Softmax chỉ phân chia lượng này nên tổng các cột luôn bằng một."],
    ["Stopcocks and shutters", "Van khóa và cửa chắn"], ["The causal mask. A word may only look back, so every later word's stopcock is shut and its column capped.", "Mặt nạ nhân quả: một từ chỉ được nhìn về trước đó, nên van và cột của các từ xuất hiện sau bị đóng."],
    ["Core-sample tray", "Khay mẫu lõi"], ["The output: a blend of every word's value, laid down in order. Each stratum's length is that word's weight.", "Đầu ra là sự kết hợp giá trị của mọi từ theo thứ tự. Chiều dài mỗi lớp biểu thị trọng số của từ đó."],
    ["Head selector", "Bộ chọn đầu chú ý"], ["Four heads read the same words with different learned projections, so each pours attention differently.", "Bốn đầu đọc cùng các từ với những phép chiếu đã học khác nhau, vì vậy phân bổ sự chú ý khác nhau."],
    ["Temperature knob", "Núm nhiệt độ"], ["Divides every score before softmax. Turn it down and one column takes everything; turn it up and the fluid spreads.", "Chia mỗi điểm trước softmax. Giảm nhiệt độ để một cột chiếm ưu thế; tăng nhiệt độ để phân bố đều hơn."],
    ["Mask lever", "Cần chọn mặt nạ"], ["Causal attention, as in a decoder, or open attention, as in an encoder where every word sees every other.", "Chọn chú ý nhân quả như bộ giải mã, hoặc chú ý mở như bộ mã hóa, nơi mỗi từ thấy mọi từ khác."],
    ["Coreference", "Đồng tham chiếu"], ["Previous token", "Token trước"], ["Attention sink", "Điểm hút chú ý"], ["Verb lookup", "Tìm động từ"]
  ];
  const vietnamese = new Map(pairs);
  const sourceText = new WeakMap();
  const sourceAttributes = new WeakMap();
  const dynamicText = new Map();
  const dynamicAttributes = new Map();
  const attributes = ["aria-label", "aria-description", "aria-roledescription", "title", "alt", "placeholder"];
  const excluded = 'script, style, noscript, textarea, [translate="no"], [data-i18n-ignore], [contenteditable="true"], [data-part="text"], [data-readout]';
  const folio = document.querySelector('meta[name="game9k-folio"]')?.content;
  let language = "en";

  // Folio produces live HTML in small text fragments around bold values. These
  // substitutions apply only to its readout/inspector, never to example keys or
  // words (which are marked translate="no") or to the simulations themselves.
  const folioLivePatterns = {
    heart: [
      [/\bisovolumic contraction\b/g, "co đẳng tích"], [/\bisovolumic relaxation\b/g, "giãn đẳng tích"],
      [/\batrial kick\b/g, "tâm nhĩ co"], [/\bejection\b/g, "tống máu"], [/\bfilling\b/g, "đổ đầy"],
      [/\bleaking back\b/g, "rò ngược"], [/\bopen\b/g, "mở"], [/\bshut\b/g, "đóng"],
      [/\bpressure\b/g, "áp suất"], [/\bholds\b/g, "chứa"], [/\bvolume\b/g, "thể tích"],
      [/\bflow\b/g, "lưu lượng"], [/\bartery\b/g, "động mạch"], [/\bveins\b/g, "tĩnh mạch"],
      [/\bLV peak\b/g, "đỉnh thất trái"], [/\blast beat\b/g, "nhịp trước"],
      [/\bleaks\b/g, "rò"], [/\ba beat\b/g, "mỗi nhịp"], [/\bbpm\b/g, "nhịp/phút"], [/\bL\/min\b/g, "L/phút"]
    ],
    grid: [
      [/\bmechanical power\b/g, "công suất cơ học"], [/\bvalve\b/g, "van"],
      [/\barms at\b/g, "góc tay đòn"], [/\brpm\b/g, "vòng/phút"],
      [/\bfield turning with the shaft\b/g, "từ trường quay theo trục"],
      [/\bemf now\b/g, "suất điện động hiện tại"], [/\bof peak\b/g, "cực đại"], [/\bratio\b/g, "tỉ số"],
      [/\bloss\b/g, "tổn hao"], [/\blost\b/g, "thất thoát"], [/\bphase to phase\b/g, "giữa các pha"],
      [/\btown voltage\b/g, "điện áp thị trấn"], [/\bdrawing\b/g, "tiêu thụ"], [/\bat the socket\b/g, "tại ổ cắm"],
      [/\bthe town is cut off below\b/g, "cắt điện thị trấn dưới"], [/\bdelivered\b/g, "được truyền tải"],
      [/\btripped by under-frequency\b/g, "ngắt do tần số thấp"], [/\bbreaker\b/g, "cầu dao"],
      [/\bdark\b/g, "mất điện"], [/\bclosed\b/g, "đóng"], [/\bopen\b/g, "mở"]
    ],
    hashmap: [
      [/^Chaining(?=\s*·)/g, "Tạo chuỗi"], [/^Linear(?=\s*·)/g, "Tuyến tính"], [/^Quadratic(?=\s*·)/g, "Bậc hai"],
      [/\bwaiting for a card\b/g, "đang chờ thẻ"], [/\bnext\b/g, "tiếp theo"],
      [/\b(\d+) waiting\b/g, "$1 đang chờ"], [/\bevery key is filed\b/g, "mọi khóa đã được xếp"], [/\bempty\b/g, "trống"],
      [/\blow bits\b/g, "bit thấp"], [/\bhome slot\b/g, "ô gốc"], [/\bof (?=\d)/g, "trong "],
      [/\b(\d+) slots\b/g, "$1 ô"], [/\bcarrying\b/g, "đang chuyển"], [/\bparked over the press\b/g, "đỗ phía trên máy"],
      [/\b(\d+) keys in (\d+) bins\b/g, "$1 khóa trong $2 ô"], [/\bcollided\b/g, "va chạm"],
      [/\blongest chain\b/g, "chuỗi dài nhất"], [/\b(\d+) bins share\b/g, "$1 ô có nhiều thẻ"],
      [/\bunused while probing\b/g, "không dùng khi dò"], [/\bunused while chaining\b/g, "không dùng khi tạo chuỗi"],
      [/\blongest search\b/g, "lần tìm dài nhất"], [/\bprobes?\b/g, "lần dò"],
      [/\ball eight bins open\b/g, "cả tám ô đều mở"], [/\bfour bins shut\b/g, "bốn ô đã đóng"],
      [/\blast search\b/g, "lần tìm gần nhất"], [/\baverage\b/g, "trung bình"], [/\bfor keys present\b/g, "với khóa hiện có"],
      [/\bdoubles past 0\.75, up to eight bins\b/g, "tăng gấp đôi sau 0,75, tối đa tám ô"],
      [/\bat four bins\b/g, "ở bốn ô"], [/\bauto\b/g, "tự động"], [/\bfixed\b/g, "cố định"],
      [/\bfound in\b/g, "tìm thấy sau"], [/\babsent in\b/g, "không tìm thấy sau"], [/→ bin\b/g, "→ ô"]
    ],
    attention: [
      [/^query\b/g, "truy vấn"], [/^scaled score\b/g, "điểm đã chia tỉ lệ"], [/^weight\b/g, "trọng số"],
      [/\bshared by (\d+) open columns\b/g, "chia cho $1 cột mở"], [/^(\d+) open(?=\s*·)/g, "$1 mở"],
      [/\bmask causal\b/g, "mặt nạ nhân quả"], [/\bmask open\b/g, "mặt nạ mở"],
      [/\bshut\b/g, "đóng"], [/\bcausal\b/g, "nhân quả"], [/\bopen\b/g, "mở"],
      [/^output(?=\s*=)/g, "đầu ra"], [/\bhead\b/g, "đầu"],
      [/\bCoreference\b/g, "Đồng tham chiếu"], [/\bPrevious token\b/g, "Token trước"],
      [/\bAttention sink\b/g, "Điểm hút chú ý"], [/\bVerb lookup\b/g, "Tìm động từ"],
      [/\bcan see (\d+) of (\d+) words\b/g, "thấy $1 / $2 từ"]
    ]
  };

  function format(value) {
    if (language !== "vi") return value;
    const key = value.replace(/\s+/g, " ").trim();
    let result = vietnamese.get(key);
    if (result === undefined) {
      const patterns = [
        [/^Part (\d+) of (\d+)$/, (_, a, b) => `Bộ phận ${a} / ${b}`],
        [/^Attract mode, (\d+) credits?\.$/, (_, n) => `Màn hình giới thiệu, ${n} lượt chơi.`],
        [/^f (.+) · (\d+) nodal lines$/, (_, values, n) => `f ${values} · ${n} đường nút`],
        [/^block (\d+) · reads ([\d.]+) px$/, (_, n, value) => `khối ${n} · đo ${value} px`],
        [/^between blocks · reads ([\d.]+) px$/, (_, value) => `giữa các khối · đo ${value} px`],
        [/^on · (\d+) chars(?: · key (.*))?$/, (_, n, key) => `bật · ${n} ký tự${key ? ` · phím ${key}` : ""}`],
        [/^off$/, () => "tắt"],
        [/^closed · (.+)$/, (_, value) => `đóng · ${value}`],
        [/^open · 0 A$/, () => "mở · 0 A"],
        [/^pressing · ([\d.]+) px to contact$/, (_, value) => `đang nhấn · cách tiếp điểm ${value} px`],
        [/^coin · 24\.26 mm quarter$/, () => "đồng xu · 25 cent, 24,26 mm"],
        [/^coin · into the slot$/, () => "đồng xu · vào khe"],
        [/^mech · checking the coin$/, () => "bộ kiểm tra · đang kiểm tra xu"],
        [/^coin switch · meter (\d+)$/, (_, value) => `công tắc xu · bộ đếm ${value}`],
        [/^coin · rolling down the chute$/, () => "đồng xu · đang lăn xuống máng"],
        [/^off · picture folds to a line$/, () => "tắt · hình ảnh thu thành vạch"],
        [/^off · insert (another )?coin$/, (_, another) => `tắt · bỏ ${another ? "thêm " : ""}xu`],
        [/^self-test( · RAM OK)?( · ROM OK)?$/, (_, ram, rom) => `tự kiểm tra${ram || ""}${rom || ""}`],
        [/^warming · heater ([\d.]+) s$/, (_, value) => `làm nóng · bộ sưởi ${value} s`],
        [/^credit (\d+) · (.+) kHz( · stick [←→]| · fire)?$/, (_, n, hz, action) => `${n} lượt · ${hz} kHz${action ? action.replace("stick", "cần").replace("fire", "bắn") : ""}`],
        [/^shutdown · (.+) bar$/, (_, value) => `tắt máy · ${value} bar`],
        [/^spin-up · preburners lit · (.+) bar$/, (_, value) => `tăng tốc · buồng đốt sơ cấp cháy · ${value} bar`]
      ];
      for (const [pattern, replacement] of patterns) {
        if (pattern.test(key)) { result = key.replace(pattern, replacement); break; }
      }
    }
    if (result === undefined) return value;
    return (value.match(/^\s*/)?.[0] || "") + result + (value.match(/\s*$/)?.[0] || "");
  }

  function applyText(node) {
    const parent = node.parentElement;
    if (!parent || parent.closest(excluded)) return;
    let state = sourceText.get(node);
    if (!state || state.rendered !== node.data) {
      state = { source: node.data, rendered: node.data };
      sourceText.set(node, state);
    }
    let value = state.source;
    if (language === "vi" && folio && parent.closest("#readout, .inspect-live")) {
      for (const [pattern, replacement] of folioLivePatterns[folio] || []) value = value.replace(pattern, replacement);
    }
    const next = format(value);
    state.rendered = next;
    if (next !== node.data) node.data = next;
  }

  function applyAttribute(element, name) {
    if (!element.hasAttribute(name) || element.closest(excluded)) return;
    const current = element.getAttribute(name) || "";
    let entries = sourceAttributes.get(element);
    if (!entries) { entries = new Map(); sourceAttributes.set(element, entries); }
    let state = entries.get(name);
    if (!state || state.rendered !== current) {
      state = { source: current, rendered: current };
      entries.set(name, state);
    }
    const next = format(state.source);
    state.rendered = next;
    if (next !== current) element.setAttribute(name, next);
  }

  function apply(root) {
    if (root.nodeType === Node.TEXT_NODE) { applyText(root); return; }
    if (root instanceof Element && root.closest(excluded)) return;
    const element = (node) => { for (const name of attributes) applyAttribute(node, name); };
    if (root instanceof Element) element(root);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        return node instanceof Element && node.matches(excluded) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });
    let node;
    while ((node = walker.nextNode())) {
      if (node.nodeType === Node.TEXT_NODE) applyText(node);
      else element(node);
    }
  }

  // Frequently animated readouts use this helper instead of an observer fighting
  // the simulation's textContent comparisons on every frame.
  function setDynamicText(element, source) {
    if (!element) return;
    dynamicText.set(element, source);
    const next = format(source);
    if (element.textContent !== next) element.textContent = next;
  }
  function setDynamicAttribute(element, name, source) {
    if (!element) return;
    let entries = dynamicAttributes.get(element);
    if (!entries) { entries = new Map(); dynamicAttributes.set(element, entries); }
    entries.set(name, source);
    const next = format(source);
    if (element.getAttribute(name) !== next) element.setAttribute(name, next);
  }
  window.game9kIllustration = { setText: setDynamicText, setAttribute: setDynamicAttribute };

  const observer = new MutationObserver((records) => {
    for (const record of records) {
      // Folio redraws SVG paths every animation frame. Static SVG labels are
      // translated on language/view changes, not on every graphics mutation.
      const target = record.target.nodeType === Node.ELEMENT_NODE ? record.target : record.target.parentElement;
      if (target && (target instanceof SVGElement || target.closest("svg"))) continue;
      if (record.type === "characterData") applyText(record.target);
      else if (record.type === "attributes") applyAttribute(record.target, record.attributeName);
      else for (const node of record.addedNodes) apply(node);
    }
  });

  function changeLanguage(next) {
    observer.disconnect();
    language = next;
    document.documentElement.lang = next;
    apply(document.head);
    apply(document.body);
    for (const [element, source] of dynamicText) setDynamicText(element, source);
    for (const [element, entries] of dynamicAttributes) {
      for (const [name, source] of entries) setDynamicAttribute(element, name, source);
    }
    if (next === "vi") {
      const options = { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: attributes };
      observer.observe(document.head, options);
      observer.observe(document.body, options);
    }
  }

  window.addEventListener("message", (event) => {
    if (window.parent === window || event.source !== window.parent) return;
    const data = event.data;
    if (data && data.type === "game9k:language" && (data.language === "vi" || data.language === "en")) changeLanguage(data.language);
  });

  // Folio recreates its SVG when a view is changed or its 3D view is rotated.
  const refreshSvg = () => {
    if (language === "vi") requestAnimationFrame(() => document.querySelectorAll("svg").forEach(apply));
  };
  const is3d = () => Boolean(document.querySelector('#views [data-v="3d"][aria-pressed="true"]'));
  document.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("#views")) refreshSvg();
  });
  document.addEventListener("pointerup", () => { if (is3d()) refreshSvg(); });
  document.addEventListener("keyup", (event) => { if (is3d() && event.shiftKey && event.key.startsWith("Arrow")) refreshSvg(); });

  // Embedded pages share the portal's Vietnamese default before React hydrates.
  // A standalone illustration retains its original English until a parent selects otherwise.
  if (window.parent !== window) changeLanguage("vi");
})();
