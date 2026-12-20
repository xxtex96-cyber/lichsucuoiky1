// 40 câu hỏi trắc nghiệm Lịch Sử (trích xuất chính xác từ đề ôn tập, đáp án đúng là phương án màu đỏ)
const QUESTIONS_DATA = [
  {
    id: 1,
    question: "Cách mạng tháng Tám năm 1945 ở Việt Nam diễn ra theo hình thái nào sau đây?",
    options: [
      "Tổng công kích giành chính quyền.",
      "Bãi công giành chính quyền.",
      "Tổng khởi nghĩa giành chính quyền.",
      "Chiến tranh cách mạng."
    ],
    answer: 2 // C
  },
  {
    id: 2,
    question: "Tiến trình khởi nghĩa giành chính quyền ở Việt Nam trong Cách mạng tháng Tám năm 1945 là",
    options: [
      "giành chính quyền bộ phận tiến lên giành chính quyền trên toàn quốc.",
      "giành chính quyền đồng thời ở cả hai địa bàn - nông thôn và thành thị.",
      "giành chính quyền ở nông thôn thắng lợi, sau đó tiến về bao vây đô thị.",
      "giành chính quyền ở các đô thị rồi tỏa về bao vây nông thôn và miền núi."
    ],
    answer: 0 // A
  },
  {
    id: 3,
    question: "Nội dung nào sau đây phản ánh đúng một trong những nguyên nhân khách quan dẫn đến thắng lợi của Cách mạng tháng Tám năm 1945 ở Việt Nam?",
    options: [
      "Sự ủng hộ, giúp đỡ vật chất và tinh thần của phe xã hội chủ nghĩa.",
      "Thắng lợi của phe Đồng minh trong cuộc chiến chống chủ nghĩa phát xít.",
      "Vai trò lãnh đạo sáng suốt, sáng tạo của Đảng Cộng sản Đông Dương.",
      "Tinh thần yêu nước, đoàn kết trong đấu tranh của nhân dân Việt Nam."
    ],
    answer: 1 // B
  },
  {
    id: 4,
    question: "Nội dung nào sau đây <strong>không</strong> phải lí do Trung ương Đảng Cộng sản Đông Dương phát động tổng khởi nghĩa vào tháng 8/1945 ở Việt Nam?",
    options: [
      "Quá trình chuẩn bị về đường lối và lực lượng cách mạng đã chu đáo.",
      "Quân phiệt Nhật Bản đầu hàng quân Đồng minh không điều kiện.",
      "Phong trào giải phóng dân tộc trên thế giới đang phát triển mạnh mẽ.",
      "Phe xã hội chủ nghĩa viện trợ vũ khí, kinh tế cho Việt Nam khởi nghĩa."
    ],
    answer: 3 // D
  },
  {
    id: 5,
    question: "Nội dung nào sau đây phản ánh đúng một trong những nguyên nhân thắng lợi của Cách mạng tháng Tám năm 1945 ở Việt Nam?",
    options: [
      "Sự giúp đỡ, ủng hộ về vật chất và tinh thần của Liên Xô và Đông Âu.",
      "Sự trưởng thành trong chiến đấu của lực lượng vũ trang ba thứ quân.",
      "Quá trình chuẩn bị chu đáo, đầy đủ của Đảng Cộng sản Đông Dương.",
      "Có sự kết hợp sáng tạo giữa cuộc tổng khởi nghĩa và tổng công kích."
    ],
    answer: 2 // C
  },
  {
    id: 6,
    question: "Nội dung nào sau đây là một trong những nguyên nhân dẫn đến thắng lợi của cuộc Cách mạng tháng Tám năm 1945 ở Việt Nam?",
    options: [
      "Xây dựng được thế trận toàn dân, phát triển lực lượng ở cả nông thôn và thành thị.",
      "Xây dựng lực lượng vũ trang ba thứ quân, kết hợp sức mạnh của lực lượng chính trị.",
      "Xây dựng khối đại đoàn kết quốc tế, phát huy sự giúp đỡ của phe xã hội chủ nghĩa.",
      "Xây dựng nền quốc phòng toàn dân, lấy lực lượng vũ trang ba thứ quân làm nòng cốt."
    ],
    answer: 0 // A
  },
  {
    id: 7,
    question: "Thời cơ “ngàn năm có một” trong Cách mạng tháng Tám năm 1945 ở Việt Nam tồn tại trong khoảng thời gian nào sau đây?",
    options: [
      "Tính từ khi Mỹ ném bom nguyên tử xuống Nhật Bản đến khi Nhật Bản đầu hàng.",
      "Tính từ khi phát xít Đức đầu hàng đến khi Chiến tranh thế giới kết thúc ở châu Á.",
      "Tính từ khi Nhật Bản đầu hàng đến khi quân Đồng minh tiến vào Đông Dương.",
      "Tính từ khi phát xít Đức đầu hàng đến khi Hồng quân Liên Xô tấn công quân Nhật."
    ],
    answer: 2 // C
  },
  {
    id: 8,
    question: "Một trong những nguyên nhân khách quan đưa đến thắng lợi của Cách mạng tháng Tám năm 1945 là",
    options: [
      "sự đoàn kết, giúp đỡ lẫn nhau của nhân dân các nước Đông Nam Á sau Chiến tranh thế giới thứ hai.",
      "thắng lợi của Hồng quân Liên Xô và quân Đồng minh trong cuộc chiến tranh chống chủ nghĩa phát xít.",
      "sự giúp đỡ, ủng hộ của nhân dân tiến bộ trên thế giới, trong đó có nhân dân Pháp.",
      "sự giúp đỡ của Hồng quân Liên Xô và quân Đồng minh đối với Việt Nam."
    ],
    answer: 1 // B
  },
  {
    id: 9,
    question: "Trong (tháng 12 - 1944), Chỉ thị thành lập Đội Việt Nam Tuyên truyền Giải phóng quân Hồ Chí Minh viết: <em>“Vì cuộc kháng chiến của ta là kháng chiến của toàn dân cần phải động viên toàn dân, vũ trang toàn dân...”</em>. (Hồ Chí Minh: Toàn tập, tập 3, NXB. Chính trị quốc gia, Hà Nội, 2011, tr. 3). Trong bối cảnh lịch sử cụ thể của Việt Nam lúc đó, câu trích trên thể hiện tư tưởng Hồ Chí Minh về",
    options: [
      "tuyên truyền toàn dân.",
      "quân đội nhân dân.",
      "khởi nghĩa toàn dân.",
      "quốc phòng toàn dân."
    ],
    answer: 2 // C
  },
  {
    id: 10,
    question: "Bài học kinh nghiệm nào của Tổng khởi nghĩa tháng Tám năm 1945 được Đảng ta tiếp tục vận dụng trong công cuộc công nghiệp hóa, hiện đại hóa đất nước nhằm phát huy sức mạnh của dân tộc?",
    options: [
      "Phải linh hoạt kết hợp các hình thức đấu tranh.",
      "Xây dựng thế trận vũ trang toàn dân.",
      "Tập hợp, tổ chức các lực lượng yêu nước.",
      "Có đường lối đúng đắn, phù hợp."
    ],
    answer: 3 // D
  },
  {
    id: 11,
    question: "Đâu là tính chất của Cách mạng tháng Tám năm 1945?",
    options: [
      "Cách mạng vô sản.",
      "Cách mạng dân tộc dân chủ nhân dân.",
      "Cách mạng dân chủ nhân dân.",
      "Cách mạng dân tộc dân chủ."
    ],
    answer: 1 // B
  },
  {
    id: 12,
    question: "Sự kiện nào dưới đây đã mở kỷ nguyên mới trong lịch sử cách mạng Việt Nam?",
    options: [
      "Thắng lợi trong phong trào 1930-1931.",
      "Thắng lợi trong phong trào dân chủ 1936-1939.",
      "Thắng lợi Cách mạng tháng Tám năm 1945.",
      "Thắng lợi của khởi nghĩa ở Hà Nội."
    ],
    answer: 2 // C
  },
  {
    id: 13,
    question: "Nguyên nhân nào sau đây dẫn đến thắng lợi của Cách mạng tháng Tám năm 1945 ở Việt Nam?",
    options: [
      "Có liên minh chiến đấu của ba nước Đông Dương.",
      "Sự giúp đỡ trực tiếp của các nước Đồng minh.",
      "Sự ủng hộ trực tiếp của các nước xã hội chủ nghĩa.",
      "Truyền thống yêu nước của dân tộc được phát huy."
    ],
    answer: 3 // D
  },
  {
    id: 14,
    question: "Cách mạng tháng Tám năm 1945 ở Việt Nam là một cuộc cách mạng",
    options: [
      "không mang tính bạo lực.",
      "có tính dân chủ điển hình.",
      "không mang tính cải lương.",
      "chỉ mang tính chất dân tộc."
    ],
    answer: 2 // C
  },
  {
    id: 15,
    question: "Cách mạng tháng Tám năm 1945 ở Việt Nam thắng lợi từ nguyên nhân khách quan nào dưới đây?",
    options: [
      "Hồng quân Liên Xô tiêu diệt đội quân Quan Đông của Nhật.",
      "Nhật bị Mĩ ném hai quả bom nguyên tử xuống hai thành phố.",
      "Quân Nhật và tay sai ở Đông Dương hoang mang, suy sụp.",
      "Hồng quân Liên Xô và Đồng minh đánh thắng phát xít Đức, Nhật."
    ],
    answer: 2 // C
  },
  {
    id: 16,
    question: "Trong năm đầu sau Cách mạng tháng Tám năm 1945, nước Việt Nam Dân chủ Cộng hòa đứng trước khó khăn nào?",
    options: [
      "Quân Pháp trở lại Đông Dương theo quy định của Hội nghị Pốtxđam.",
      "Các đảng phái trong nước đều câu kết với quân Trung Hoa Dân quốc.",
      "Nạn đói, nạn dốt, khó khăn về tài chính, giặc ngoại xâm và nội phản.",
      "Khối đoàn kết dân tộc bị chia rẽ sâu sắc, lực lượng chính trị suy yếu."
    ],
    answer: 2 // C
  },
  {
    id: 17,
    question: "Một trong những thuận lợi của nước Việt Nam Dân chủ Cộng hòa khi mới thành lập là",
    options: [
      "được Trung Quốc và Liên Xô giúp đỡ.",
      "được các nước xã hội chủ nghĩa công nhận.",
      "nhân dân đã giành được quyền làm chủ đất nước.",
      "Phát xít Nhật đã được giải giáp khỏi nước ta."
    ],
    answer: 2 // C
  },
  {
    id: 18,
    question: "Quân đội các nước với danh nghĩa Đồng minh vào nước ta sau Cách mạng tháng Tám năm 1945 là",
    options: [
      "Anh, Trung Hoa Dân quốc.",
      "Pháp, Anh.",
      "Trung Hoa Dân Quốc, Mĩ.",
      "Mĩ, Anh."
    ],
    answer: 0 // A
  },
  {
    id: 19,
    question: "Sự kiện đánh dấu việc thực dân Pháp chính thức mở đầu cuộc chiến tranh xâm lược Việt Nam lần thứ hai là",
    options: [
      "Pháp gây hấn ở Sài Gòn – Chợ Lớn khi nhân dân mít tinh.",
      "quân Pháp chiếm đóng những nơi quan trọng ở Sài Gòn.",
      "quân Pháp đánh úp trụ sở Ủy ban Nhân dân Nam Bộ.",
      "Pháp gửi tối hậu thư đòi quyền giữ gìn trật tự ở Hà Nội."
    ],
    answer: 2 // C
  },
  {
    id: 20,
    question: "Sau Cách mạng tháng Tám năm 1945, thực dân đế quốc nào sau đây đã quay trở lại xâm lược Việt Nam?",
    options: [
      "Anh.",
      "Pháp.",
      "Mỹ.",
      "Nhật."
    ],
    answer: 1 // B
  },
  {
    id: 21,
    question: "Sự kiện nào trực tiếp dẫn đến cuộc kháng chiến toàn quốc chống thực dân Pháp của nhân dân Việt Nam bùng nổ vào ngày 19 – 12 – 1946?",
    options: [
      "Quân Pháp đánh úp trụ sở Ủy ban nhân dân Nam Bộ.",
      "Pháp gửi tối hậu thư cho Chính phủ Việt Nam Dân chủ Cộng hòa.",
      "Chủ tịch Hồ Chí Minh ra “Lời kêu gọi Toàn quốc kháng chiến”.",
      "Quân Pháp mở chiến dịch tấn công quy mô lớn lên Việt Bắc."
    ],
    answer: 1 // B
  },
  {
    id: 22,
    question: "Ngày 18 và 19/12/1946, Hội nghị Ban thường vụ Trung ương Đảng mở rộng đã quyết định",
    options: [
      "kí hiệp định Sơ bộ với Pháp.",
      "phát động toàn quốc kháng chiến.",
      "phản công quân Pháp tại Việt Bắc.",
      "ra chỉ thị Toàn dân kháng chiến."
    ],
    answer: 1 // B
  },
  {
    id: 23,
    question: "Âm mưu “đánh nhanh, thắng nhanh” của Pháp bị thất bại hoàn toàn bởi chiến thắng nào của ta?",
    options: [
      "Chiến dịch Việt Bắc thu - đông 1947.",
      "Chiến dịch biên giới thu - đông 1950.",
      "Cuộc Tiến công chiến lược đông – xuân 1953-1954.",
      "Chiến dịch Điện Biên Phủ 1954."
    ],
    answer: 0 // A
  },
  {
    id: 24,
    question: "Đại hội đại biểu toàn quốc lần thứ 2 của Đảng (2/1951) quyết định đưa Đảng ra hoạt động công khai với tên gọi mới là",
    options: [
      "Đảng Cộng Sản Đông Dương.",
      "Đảng Lao động Việt Nam.",
      "Đảng Cộng Sản Việt Nam.",
      "Đảng Lao động Đông Dương."
    ],
    answer: 1 // B
  },
  {
    id: 25,
    question: "Thắng lợi quân sự của quân dân ta trong thu đông năm 1947 đã buộc thực dân Pháp rút đại bộ phận quân khỏi",
    options: [
      "Tây Nguyên.",
      "Việt Bắc.",
      "Bắc Bộ.",
      "Tây Bắc."
    ],
    answer: 1 // B
  },
  {
    id: 26,
    question: "Đại hội đại biểu nào của Đảng được coi là “Đại hội Kháng chiến thắng lợi”?",
    options: [
      "Đại hội đại biểu lần thứ I (1935).",
      "Đại hội đại biểu lần thứ II (1951).",
      "Đại hội đại biểu lần thứ III (1960).",
      "Đại hội đại biểu lần thứ IV (1976)."
    ],
    answer: 1 // B
  },
  {
    id: 27,
    question: "Nhiệm vụ tập hợp, xây dựng lực lượng khối đoàn kết dân tộc ở Việt Nam từ năm 1951 đến năm 1954 do mặt trận nào đảm nhiệm?",
    options: [
      "Mặt trận Việt Minh.",
      "Hội Liên Việt.",
      "Liên minh nhân dân Việt - Miên - Lào.",
      "Mặt trận Liên Việt."
    ],
    answer: 3 // D
  },
  {
    id: 28,
    question: "Năm 1953, thực dân Pháp đề ra kế hoạch Nava nhằm mục đích",
    options: [
      "khóa chặt biên giới Việt - Trung.",
      "cô lập căn cứ địa Việt Bắc.",
      "kết thúc chiến tranh trong danh dự.",
      "quốc tế hóa chiến tranh Đông Dương."
    ],
    answer: 2 // C
  },
  {
    id: 29,
    question: "Trong những năm 1953 - 1954, để can thiệp sâu vào chiến tranh Đông Dương, Mỹ đã",
    options: [
      "ký với Pháp Hiệp định phòng thủ chung Đông Dương.",
      "ồ ạt đưa quân Mỹ và quân Đồng minh vào miền Nam.",
      "dựng chính quyền tay sai Ngô Đình Diệm ở miền Nam.",
      "tăng cường viện trợ cho Pháp thực hiện kế hoạch Nava."
    ],
    answer: 3 // D
  },
  {
    id: 30,
    question: "Chủ trương, kế hoạch của Bộ Chính trị Ban chấp hành Trung ương Đảng đề ra trong Đông - xuân 1953 - 1954 thể hiện kế sách nào sau đây?",
    options: [
      "Tránh chỗ yếu, đánh chỗ mạnh.",
      "Kết hợp tiến công với nổi dậy.",
      "Điều địch để đánh địch.",
      "Lấy yếu thắng mạnh, lấy ít địch nhiều."
    ],
    answer: 2 // C
  },
  {
    id: 31,
    question: "Cách mạng tháng Tám năm 1945 và cuộc Tổng tiến công và nổi dậy mùa Xuân năm 1975 ở Việt Nam có điểm giống nhau nào sau đây?",
    options: [
      "Diễn ra khi so sánh tiềm lực quân sự thay đổi có lợi cho cách mạng.",
      "Diễn ra thần tốc, bất ngờ, thành công nhanh chóng, tương đối ôn hòa.",
      "Nghệ thuật phân hóa cao độ kẻ thù, tập trung chống đế quốc xâm lược.",
      "Tư tưởng chủ động tạo thời cơ trong đấu tranh cách mạng của Đảng."
    ],
    answer: 3 // D
  },
  {
    id: 32,
    question: "Bài học kinh nghiệm về nghệ thuật quân sự nào trong cuộc kháng chiến chống Pháp (1945-1954) được Đảng Lao động Việt Nam vận dụng trong cuộc kháng chiến chống Mĩ (1954-1975) đã tạo nên thế trận bảo đảm cho kháng chiến thắng lợi?",
    options: [
      "Chiến tranh tổng lực.",
      "Chiến tranh du kích.",
      "Chiến tranh chớp nhoáng.",
      "Chiến tranh nhân dân."
    ],
    answer: 3 // D
  },
  {
    id: 33,
    question: "Hình thức phát triển của cách mạng miền Nam trong cuộc kháng chiến chống Mĩ, cứu nước (1954-1975) là",
    options: [
      "chủ động tiến công bao vây địch rồi tiến hành phản công và tiến công chiến lược.",
      "từ đấu tranh chính trị của quần chúng nhân dân đến nổi dậy của lực lượng vũ trang.",
      "từ đấu tranh chính trị phát triển lên khởi nghĩa từng phần rồi chiến tranh cách mạng.",
      "kết hợp khởi nghĩa từng phần và chiến tranh du kích cục bộ đến tổng khởi nghĩa."
    ],
    answer: 2 // C
  },
  {
    id: 34,
    question: "Nhận xét nào sau đây chính xác về biểu hiện của cuộc chiến tranh nhân dân được thể hiện qua hai cuộc kháng chiến chống thực dân Pháp và đế quốc Mĩ (1945-1975)?",
    options: [
      "Sử dụng phương châm đánh lâu dài, hạn chế thiệt hại về người và của.",
      "Có chiến tuyến rõ rệt, hậu phương có sự phân biệt rạch ròi với tiền tuyến.",
      "Lực lượng ba thứ quân làm nòng cốt, hậu phương chỉ ở phía sau lưng ta.",
      "Sử dụng lực lượng của toàn dân, trong đó chỉ bộ đội chủ lực làm nòng cốt."
    ],
    answer: 0 // A
  },
  {
    id: 35,
    question: "Cuộc kháng chiến chống Mĩ, cứu nước của quân dân Việt Nam (1954 – 1975) diễn ra trong bối cảnh",
    options: [
      "Chiến tranh thế giới thứ hai phát triển mạnh.",
      "xu thế toàn cầu hóa lan rộng ra toàn thế giới.",
      "thế giới và trong nước có những biến đổi lớn.",
      "chủ nghĩa xã hội đã sụp đổ trên toàn thế giới."
    ],
    answer: 2 // C
  },
  {
    id: 36,
    question: "Nội dung nào phản ánh <strong>không đúng</strong> nhiệm vụ của miền Nam Việt Nam sau Hiệp định Giơ-ne-vơ năm 1954 về Đông Dương được kí kết?",
    options: [
      "Tiếp tục cuộc cách mạng dân tộc dân chủ nhân dân.",
      "Đấu tranh đòi Mĩ thi hành Hiệp định Giơ-ne-vơ (1954).",
      "Đấu tranh chống đế quốc Mĩ và chính quyền tay sai.",
      "Xây dựng cơ sở vật chất – kĩ thuật cho chủ nghĩa xã hội."
    ],
    answer: 3 // D
  },
  {
    id: 37,
    question: "Thắng lợi nào của quân dân miền Nam Việt Nam buộc Mĩ phải ngồi vào bàn đàm phán ngoại giao ở Pari?",
    options: [
      "Cuộc Tổng tiến công và nổi dậy Xuân Mậu Thân năm 1968.",
      "Đánh bại cuộc chiến tranh phá hoại miền Bắc lần thứ hai của Mĩ.",
      "Đánh bại chiến lược Chiến tranh đặc biệt của Mĩ (1961-1965).",
      "Đánh bại chiến lược Việt Nam hóa chiến tranh của Mĩ (1969-1973)."
    ],
    answer: 0 // A
  },
  {
    id: 38,
    question: "Nội dung nào sau đây <strong>không phải</strong> là ý nghĩa của phong trào “Đồng khởi” (1959 - 1960) ở miền Nam Việt Nam?",
    options: [
      "Lung lay tận gốc chính quyền Ngô Đình Diệm.",
      "Đánh bại “Chiến tranh cục bộ” của đế quốc Mỹ.",
      "Bước phát triển mới của cách mạng miền Nam.",
      "Cách mạng miền Nam chuyển sang thế tiến công."
    ],
    answer: 1 // B
  },
  {
    id: 39,
    question: "Thắng lợi nào của quân dân miền Nam Việt Nam đã mở ra khả năng đánh thắng Mỹ trong chiến lược “Chiến tranh cục bộ” (1965-1968)?",
    options: [
      "Vạn Tường.",
      "Ấp Bắc.",
      "Núi Thành.",
      "Bình Giã."
    ],
    answer: 0 // A
  },
  {
    id: 40,
    question: "Chiến lược Chiến tranh đặc biệt (1961 - 1965), Chiến tranh cục bộ (1965 - 1968) và Việt Nam hóa chiến tranh (1969 - 1975) của Mỹ ở miền Nam Việt Nam có điểm khác nhau cơ bản về vấn đề nào?",
    options: [
      "Sử dụng vũ khí và khối lượng phương tiện chiến tranh.",
      "Vai trò của cố vấn Mỹ trong việc điều khiển cuộc chiến.",
      "Điều chỉnh vai trò của quân đội Mỹ và quân đội Sài Gòn.",
      "Vai trò của chính quyền Sài Gòn trong việc đàn áp nhân dân."
    ],
    answer: 2 // C
  }
];

// 12 câu hỏi Đúng / Sai (48 ý chuẩn SGK Lịch Sử 12 - Bộ Kết nối tri thức)
const TF_QUESTIONS_DATA = [
  {
    id: "tf1",
    num: 1,
    lead: "Đọc đoạn tư liệu sau:",
    passageHtml: `
      <p class="tf-quote">“Ngay bây giờ chúng ta đã thấy rõ mấy hiện tượng sau...</p>
      <ol class="tf-quote-list">
        <li>Hai quân cướp nước cắn xé nhau</li>
        <li>Chính quyền Pháp tan rã</li>
        <li>Chính quyền Nhật chưa ổn định</li>
        <li>Các tầng lớp đứng giữa hoang mang</li>
        <li>Quần chúng cách mạng muốn hành động”</li>
      </ol>
    `,
    source: "(Nguồn: Đảng CSVN (2001), Văn kiện Đảng toàn tập, tập 7, trang 365, NXB Chính trị Quốc gia Hà Nội)",
    statements: [
      {
        key: "a",
        text: "Kẻ thù của Cách mạng Đông Dương đã hoàn toàn gục ngã.",
        answer: false,
        explain: "Tháng 3/1945 mới chỉ có chính quyền Pháp tan rã; phát xít Nhật vẫn đang độc chiếm Đông Dương, chưa gục ngã."
      },
      {
        key: "b",
        text: "Thời cơ để nhân dân Việt Nam giành chính quyền đã chín muồi.",
        answer: false,
        explain: "Chỉ thị 12/3/1945 nhận định điều kiện tổng khởi nghĩa chưa thực sự chín muồi (chỉ chín muồi vào tháng 8/1945)."
      },
      {
        key: "c",
        text: "Quan hệ giữa Pháp và Nhật dần dần xấu đi.",
        answer: false,
        explain: "Lúc này Nhật đã đảo chính lật đổ Pháp (“cắn xé nhau”, “chính quyền Pháp tan rã”), không còn ở mức “dần dần xấu đi”."
      },
      {
        key: "d",
        text: "Cuộc khủng hoảng chính trị do cuộc đảo chính của Nhật gây ra.",
        answer: true,
        explain: "Cuộc đảo chính đêm 9/3/1945 của phát xít Nhật lật đổ Pháp đã gây ra cuộc khủng hoảng chính trị sâu sắc."
      }
    ]
  },
  {
    id: "tf2",
    num: 2,
    lead: "Cho bảng dữ liệu về một số thắng lợi tiêu biểu trong những năm 1946–1950:",
    passageHtml: `
      <table class="tf-table">
        <thead>
          <tr>
            <th>Những thắng lợi tiêu biểu</th>
            <th>Nội dung chính</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Cuộc chiến đấu ở các đô thị Bắc VT 16</strong></td>
            <td>Diễn ra từ ngày 19 – 12 – 1946 đến 17 – 2 – 1947 ở các đô thị như: Nam Định, Vinh,... Đặc biệt, ở Hà Nội, các trận đánh ác liệt đã diễn ra tại khu vực Bắc Bộ Phủ, Bưu điện Bờ Hồ, ga Hàng Cỏ, phố Khâm Thiên,...</td>
          </tr>
          <tr>
            <td><strong>Chiến dịch Việt Bắc 1947</strong></td>
            <td>Diễn ra từ tháng 10 đến tháng 12 – 1947 khi thực dân Pháp mở cuộc tấn công lên Việt Bắc. Quân đội Việt Nam chủ động bao vây, tiến công đẩy lùi quân Pháp khỏi một số vị trí quan trọng: Chợ Đồn, Chợ Rã, Đoan Hùng...</td>
          </tr>
          <tr>
            <td><strong>Chiến dịch Biên Giới 1950</strong></td>
            <td>Diễn ra từ tháng 9 đến tháng 10 – 1950 ở khu vực biên giới Việt – Trung. Quân đội Việt Nam tấn công cứ điểm Đông Khê, mai phục, chặn đánh quân Pháp ở nhiều nơi trên Đường số 4, buộc chúng phải rút chạy.</td>
          </tr>
        </tbody>
      </table>
    `,
    source: "",
    statements: [
      {
        key: "a",
        text: "Các chiến dịch của ta trong những năm 1946–1950 đều nhằm tiêu diệt một bộ phận sinh lực địch.",
        answer: true,
        explain: "Tiêu diệt một bộ phận sinh lực địch là mục tiêu chung xuyên suốt của các chiến dịch Việt Bắc 1947 và Biên Giới 1950."
      },
      {
        key: "b",
        text: "Cuộc chiến đấu ở các đô thị Bắc vĩ tuyến 16 làm kế hoạch “đánh nhanh, thắng nhanh” của thực dân Pháp bị thất bại hoàn toàn.",
        answer: false,
        explain: "Chỉ làm thất bại bước đầu; đến Chiến dịch Việt Bắc thu - đông 1947 mới làm thất bại hoàn toàn kế hoạch này."
      },
      {
        key: "c",
        text: "Chiến dịch Việt Bắc 1947 là chiến dịch phản công lớn đầu tiên của quân ta.",
        answer: true,
        explain: "Việt Bắc thu - đông 1947 là chiến dịch phản công lớn đầu tiên của lực lượng vũ trang cách mạng Việt Nam."
      },
      {
        key: "d",
        text: "Đông Khê là trận đánh diễn ra ác liệt giữa ta và Pháp và có ý nghĩa quyết định đến thắng lợi của quân dân ta trong chiến dịch Biên giới thu - đông năm 1950.",
        answer: true,
        explain: "Hạ cứ điểm Đông Khê làm cô lập Cao Bằng, uy hiếp Thất Khê, tạo thế quyết định thắng lợi toàn chiến dịch Biên giới 1950."
      }
    ]
  },
  {
    id: "tf3",
    num: 3,
    lead: "Đọc đoạn tư liệu sau đây:",
    passageHtml: `
      <p class="tf-quote">“...Chúng ta muốn hòa bình, chúng ta phải nhân nhượng. Nhưng chúng ta càng nhân nhượng, thực dân Pháp càng lấn tới, vì chúng quyết tâm cướp nước ta lần nữa... Không! Chúng ta thà hi sinh tất cả, chứ không chịu mất nước, nhất định không chịu làm nô lệ... Bất kỳ đàn ông, đàn bà, bất kỳ người già, người trẻ, không phân chia tôn giáo, đảng phái, dân tộc. Hễ là người Việt Nam thì phải đứng lên đánh Pháp để cứu Tổ Quốc...”.</p>
    `,
    source: "(Trích Lời kêu gọi toàn quốc kháng chiến trong Hồ Chí Minh: Toàn tập, Tập 4, NXB Chính trị quốc gia, 2011, tr. 534)",
    statements: [
      {
        key: "a",
        text: "Cuộc kháng chiến của dân tộc ta là cuộc kháng chiến toàn dân.",
        answer: true,
        explain: "Thể hiện rõ qua lời hiệu triệu mọi người Việt Nam không phân biệt tuổi tác, giới tính, tôn giáo, đảng phái cùng đứng lên đánh Pháp."
      },
      {
        key: "b",
        text: "Tinh thần quyết tâm chiến đấu bảo vệ độc lập tự do của nhân dân ta.",
        answer: true,
        explain: "Thể hiện qua ý chí sắt đá: “thà hi sinh tất cả, chứ không chịu mất nước, nhất định không chịu làm nô lệ”."
      },
      {
        key: "c",
        text: "Đường lối kháng chiến chống Pháp của Đảng là đúng đắn.",
        answer: true,
        explain: "Lời kêu gọi toàn quốc kháng chiến là văn kiện cốt lõi thể hiện đường lối kháng chiến chính nghĩa, toàn dân, đúng đắn của Đảng."
      },
      {
        key: "d",
        text: "Tội ác của thực dân Pháp.",
        answer: false,
        explain: "Đoạn trích chỉ nêu dã tâm xâm lược của Pháp (“quyết tâm cướp nước ta lần nữa”), không kể các tội ác cụ thể."
      }
    ]
  },
  {
    id: "tf4",
    num: 4,
    lead: "Đọc đoạn tư liệu sau đây:",
    passageHtml: `
      <p>Sau khi thực dân Pháp và chính phủ Trung Hoa Dân Quốc <em>kí Hiệp ước Hoa – Pháp</em> (28-2-1946), Chủ tịch Hồ Chí Minh thay mặt Chính phủ Việt Nam Dân chủ Cộng hòa kí với Pháp <em>Hiệp định Sơ bộ</em> (6-3-1946). Mặc dù Chính phủ Việt Nam luôn tỏ rõ thiện chí hòa bình, nhưng thực dân Pháp luôn tìm cách phá hoại những điều đã kí kết, đẩy mạnh xâm lược cả nước ta. Trước tình hình đó, ngày 19-12-1946, Chủ tịch Hồ Chí Minh ra <em>Lời kêu gọi toàn quốc kháng chiến</em>.</p>
    `,
    source: "(Trích SGK Lịch sử lớp 12, trang 39 – Bộ KNTT, NXB GDVN năm 2024)",
    statements: [
      {
        key: "a",
        text: "Hiệp định Sơ bộ (6-3-1946) thể hiện thiện chí hòa bình của hai chính phủ Việt Nam và Pháp.",
        answer: false,
        explain: "Chỉ thể hiện thiện chí hòa bình của Chính phủ Việt Nam; thực dân Pháp luôn tìm cách phá hoại và đẩy mạnh xâm lược."
      },
      {
        key: "b",
        text: "Đảng và Chính phủ chọn đúng thời cơ để phát động cuộc kháng chiến.",
        answer: true,
        explain: "Khi không thể nhân nhượng thêm nữa (Pháp gửi tối hậu thư 18/12/1946), ta kịp thời phát động toàn quốc kháng chiến 19/12/1946."
      },
      {
        key: "c",
        text: "Nhân dân Việt Nam quyết không nhượng bộ lợi ích tối cao của dân tộc.",
        answer: true,
        explain: "Ta nhân nhượng có nguyên tắc, kiên quyết bảo vệ độc lập, chủ quyền – lợi ích tối cao của dân tộc."
      },
      {
        key: "d",
        text: "Âm mưu cấu kết giữa thực dân Pháp và Trung Hoa Dân Quốc đã thất bại.",
        answer: true,
        explain: "Ký Hiệp định Sơ bộ 6/3/1946 giúp ta đẩy nhanh 20 vạn quân Trung Hoa Dân Quốc về nước, phá vỡ âm mưu câu kết Pháp – Tưởng."
      }
    ]
  },
  {
    id: "tf5",
    num: 5,
    lead: "Đọc đoạn tư liệu sau đây:",
    passageHtml: `
      <p class="tf-quote">“Chiến tranh đặc biệt”, là loại hình chiến tranh xâm lược thực dân mới được tiến hành bằng lực lượng quân đội Sài Gòn dưới sự chỉ huy của cố vấn Mỹ, dựa vào vũ khí, trang bị kĩ thuật, phương tiện chiến tranh của Mỹ nhằm chống lại các lực lượng cách mạng và nhân dân ta. Âm mưu cơ bản của chiến lược “chiến tranh đặc biệt” là dùng người Việt đánh người Việt. Mỹ đề ra kế hoạch Xta-lây–Tay-lo mà nội dung chủ yếu là bình định miền Nam trong 18 tháng. Mỹ tăng cường viện trợ cho chính quyền Ngô Đình Diệm, tiến hành dồn dân lập “ấp chiến lược”, sử dụng phổ biến các chiến thuật mới như “trực thăng vận”, “thiết xa vận”.</p>
    `,
    source: "(Trích SGK Lịch sử 12, trang 49 – Bộ sách Kết nối tri thức)",
    statements: [
      {
        key: "a",
        text: "Trong chiến tranh đặc biệt lực lượng cố vấn Mỹ xung kích đi đầu, lực lượng quân đội Sài Gòn hỗ trợ bằng phương tiện chiến tranh do Mỹ cung cấp.",
        answer: false,
        explain: "Sai vai trò lực lượng: quân đội Sài Gòn là lực lượng trực tiếp chiến đấu chủ yếu dưới sự chỉ huy của cố vấn Mỹ."
      },
      {
        key: "b",
        text: "Bình định miền Nam là “quốc sách” của chiến tranh đặc biệt.",
        answer: false,
        explain: "Dồn dân lập “ấp chiến lược” mới được Mỹ – Diệm coi là “quốc sách” (“xương sống”) của chiến tranh đặc biệt."
      },
      {
        key: "c",
        text: "Âm mưu của chiến tranh đặc biệt là dùng người Việt đánh người Việt nhằm giảm xương máu quân đội Mỹ trên chiến trường.",
        answer: true,
        explain: "Đúng bản chất âm mưu cơ bản của chiến lược “Chiến tranh đặc biệt” (1961–1965)."
      },
      {
        key: "d",
        text: "Với chiến lược chiến tranh đặc biệt, Mỹ và chính quyền Ngô Đình Diệm sử dụng chiến thuật “trực thăng vận, thiết xa vận” nhằm khai thác ưu thế lực lượng, phương tiện kĩ thuật mới trên chiến trường.",
        answer: true,
        explain: "Mỹ dựa vào ưu thế vũ khí, trang bị kỹ thuật hiện đại để triển khai phổ biến chiến thuật “trực thăng vận”, “thiết xa vận”."
      }
    ]
  },
  {
    id: "tf6",
    num: 6,
    lead: "Đọc đoạn tư liệu sau đây:",
    passageHtml: `
      <p class="tf-quote">Bước vào đầu năm 1968 (Xuân Mậu Thân), quân ta mở cuộc Tổng tiến công và nổi dậy trên toàn miền Nam, trọng tâm là ở các đô thị. Cuộc Tổng tiến công và nổi dậy đã mở ra bước ngoặt của cuộc kháng chiến chống Mỹ cứu nước: làm lung lay ý chí xâm lược của Mỹ, buộc Mỹ phải “phi Mỹ hóa” chiến tranh xâm lược tức là thừa nhận thất bại của “chiến tranh cục bộ”, chấm dứt không điều kiện chiến tranh phá hoại miền Bắc, chấp nhận đàm phán ở Pa-ri để bàn về chấm dứt chiến tranh.</p>
    `,
    source: "(Trích SGK Lịch sử 12, trang 49 – Bộ sách Kết nối tri thức)",
    statements: [
      {
        key: "a",
        text: "Xuân Mậu Thân 1968, quân ta mở cuộc tập kích bất ngờ vào các đô thị ở miền Nam.",
        answer: true,
        explain: "Quân ta mở cuộc Tổng tiến công và nổi dậy bất ngờ trên toàn miền Nam, trọng tâm là các đô thị."
      },
      {
        key: "b",
        text: "Phá sản chiến tranh cục bộ của Mỹ là mục tiêu của Bộ Chính trị ngay từ đầu cuộc Tổng tiến công và nổi dậy xuân Mậu Thân 1968.",
        answer: true,
        explain: "Mục tiêu chiến lược của ta là giáng đòn quyết định làm lung lay ý chí xâm lược, đánh bại chiến lược “Chiến tranh cục bộ”."
      },
      {
        key: "c",
        text: "Cuộc Tổng tiến công và nổi dậy xuân Mậu Thân 1968 là thắng lợi của việc kết hợp đấu tranh quân sự và ngoại giao.",
        answer: false,
        explain: "Mặt trận ngoại giao ở Hội nghị Pa-ri chỉ chính thức mở ra sau thắng lợi của Xuân Mậu Thân 1968."
      },
      {
        key: "d",
        text: "Cuộc Tổng tiến công và nổi dậy xuân Mậu Thân 1968 chứng tỏ bước xuống thang của Mỹ trong cuộc chiến tranh xâm lược Việt Nam.",
        answer: true,
        explain: "Buộc Mỹ “phi Mỹ hóa” chiến tranh, chấm dứt ném bom miền Bắc và ngồi vào bàn đàm phán Pa-ri — bước xuống thang rõ rệt."
      }
    ]
  },
  {
    id: "tf7",
    num: 7,
    lead: "Đọc đoạn tư liệu sau đây:",
    passageHtml: `
      <p>Ở Việt Nam, nhân dân đã giành quyền làm chủ, bước đầu được hưởng những quyền lợi do chế độ mới mang lại nên đồng lòng ủng hộ cách mạng. Tuy nhiên, cách mạng Việt Nam cũng đứng trước những thử thách to lớn như: Quân đội các nước đế quốc dưới danh nghĩa Đồng minh kéo vào Việt Nam, các thế lực phản động trong nước ra sức chống phá cách mạng, trên đất nước vẫn còn khoảng sáu vạn quân Nhật chờ giải giáp,... Trong khi đó, chính quyền và lực lượng vũ trang cách mạng còn non trẻ. Nền kinh tế nghèo nàn, lạc hậu, lại bị chiến tranh tàn phá, những tàn dư của chế độ cũ còn hết sức nặng nề.</p>
    `,
    source: "(Trích SGK Lịch sử lớp 12, trang 38 – Bộ KNTT, NXB GDVN năm 2024)",
    statements: [
      {
        key: "a",
        text: "Nước Việt Nam Dân chủ Cộng hòa sau Cách mạng tháng Tám ở vào tình thế “ngàn cân treo sợi tóc”.",
        answer: true,
        explain: "Nước ta cùng lúc đối mặt với giặc đói, giặc dốt, tài chính kiệt quệ, ngoại xâm và nội phản."
      },
      {
        key: "b",
        text: "Nhiệm vụ trước mắt của Nước Việt Nam Dân chủ Cộng hòa sau Cách mạng tháng Tám là chống ngoại xâm nội phản.",
        answer: true,
        explain: "Ngoại xâm và nội phản là nguy cơ trực tiếp đe dọa sự tồn vong của chính quyền non trẻ, là nhiệm vụ cấp bách hàng đầu."
      },
      {
        key: "c",
        text: "Thuận lợi lớn nhất của Nước Việt Nam Dân chủ Cộng hòa sau Cách mạng tháng Tám là nhân dân đã giành quyền làm chủ.",
        answer: true,
        explain: "Nhân dân đã giành quyền làm chủ, phấn khởi gắn bó và đồng lòng ủng hộ chế độ mới là thuận lợi cơ bản, lớn nhất."
      },
      {
        key: "d",
        text: "Núp dưới danh nghĩa giải giáp quân Nhật, quân đội các nước đế quốc ra sức chống phá cách mạng.",
        answer: true,
        explain: "Tư liệu nêu rõ quân đội các nước đế quốc dưới danh nghĩa Đồng minh kéo vào Việt Nam chống phá cách mạng."
      }
    ]
  },
  {
    id: "tf8",
    num: 8,
    lead: "Đọc đoạn tư liệu sau đây:",
    passageHtml: `
      <p><strong>TƯ LIỆU 3.</strong> <span class="tf-quote">“Lần đầu tiên trong lịch sử, một nước thuộc địa nhỏ yếu đã đánh thắng một nước thực dân hùng mạnh. Đó là một thắng lợi vẻ vang của nhân dân Việt Nam, đồng thời cũng là một thắng lợi của các lực lượng hòa bình, dân chủ và xã hội chủ nghĩa trên thế giới”.</span></p>
    `,
    source: "(Hồ Chí Minh: Toàn tập, Tập 12, NXB Chính trị quốc gia, 2011, tr. 410)",
    statements: [
      {
        key: "a",
        text: "Lần đầu tiên trong lịch sử nhân dân Việt Nam đã đánh bại thực dân Pháp.",
        answer: true,
        explain: "Kháng chiến chống Pháp 1945–1954 đánh dấu lần đầu tiên một nước thuộc địa nhỏ yếu đánh thắng một đế quốc thực dân hùng mạnh."
      },
      {
        key: "b",
        text: "Nhân dân Việt Nam đã bảo vệ và phát triển thành quả của Cách mạng tháng Tám.",
        answer: true,
        explain: "Là một trong những ý nghĩa lịch sử quan trọng nhất của cuộc kháng chiến chống Pháp (1945–1954)."
      },
      {
        key: "c",
        text: "Góp phần làm tan rã hệ thống thuộc địa của chủ nghĩa đế quốc.",
        answer: true,
        explain: "Chiến thắng của Việt Nam giáng đòn mạnh vào chủ nghĩa thực dân cũ, cổ vũ phong trào giải phóng dân tộc thế giới."
      },
      {
        key: "d",
        text: "Hoàn thành cuộc cách mạng dân tộc dân chủ nhân dân.",
        answer: false,
        explain: "Năm 1954 mới giải phóng miền Bắc; phải đến năm 1975 mới hoàn thành cuộc cách mạng dân tộc dân chủ nhân dân trong cả nước."
      }
    ]
  },
  {
    id: "tf9",
    num: 9,
    lead: "Đọc đoạn tư liệu sau đây:",
    passageHtml: `
      <p class="tf-quote">Cuối năm 1974, đầu năm 1975, quân dân miền Nam đã giành thắng lợi trong chiến dịch Đường 14 – Phước Long. Chiến thắng này cùng những phản ứng của Mỹ và chính quyền Sài Gòn sau đó đã cho thấy rõ về sự lớn mạnh, khả năng thắng lớn của quân ta, sự suy yếu và bất lực của quân đội Sài Gòn, về khả năng can thiệp bằng quân sự trở lại của Mỹ là rất hạn chế.</p>
    `,
    source: "(Trích SGK Lịch sử 12, trang 51 – Bộ sách Kết nối tri thức)",
    statements: [
      {
        key: "a",
        text: "Chiến dịch Đường 14 – Phước Long là thắng lợi mở đầu của ta trong năm 1975.",
        answer: true,
        explain: "Chiến thắng giải phóng hoàn toàn tỉnh Phước Long (6/1/1975) là thắng lợi mở đầu của ta trong năm 1975."
      },
      {
        key: "b",
        text: "Sau chiến thắng Phước Long quân ta đã đánh bại hoàn toàn lực lượng của quân Mỹ và quân đội Sài Gòn.",
        answer: false,
        explain: "Quân Mỹ đã rút năm 1973, còn quân đội Sài Gòn lúc này mới suy yếu và bất lực chứ chưa bị đánh bại hoàn toàn."
      },
      {
        key: "c",
        text: "Chiến thắng Phước Long là đỉnh cao về nghệ thuật quân sự của ta trong cuộc kháng chiến chống Mỹ.",
        answer: false,
        explain: "Đỉnh cao nghệ thuật quân sự trong kháng chiến chống Mỹ là Chiến dịch Hồ Chí Minh (4/1975)."
      },
      {
        key: "d",
        text: "Chiến thắng Phước Long có ý nghĩa là “đòn trinh sát chiến lược”, mở ra bước ngoặt mới của cuộc kháng chiến chống Mỹ cứu nước.",
        answer: true,
        explain: "Là “đòn trinh sát chiến lược” giúp Bộ Chính trị củng cố quyết tâm giải phóng hoàn toàn miền Nam trong năm 1975."
      }
    ]
  },
  {
    id: "tf10",
    num: 10,
    lead: "Cho sơ đồ diễn biến chiến dịch Điện Biên Phủ 1954:",
    passageHtml: `
      <div class="tf-timeline">
        <div class="tf-stage">
          <div class="tf-stage-badge">Đợt 1<br /><span>13/3 – 17/3</span></div>
          <div class="tf-stage-desc">Quân ta tiến công tiêu diệt cụm cứ điểm Him Lam và toàn bộ phân khu Bắc.</div>
        </div>
        <div class="tf-stage">
          <div class="tf-stage-badge">Đợt 2<br /><span>30/3 – 26/4</span></div>
          <div class="tf-stage-desc">Quân ta tấn công các cứ điểm phía đông phân khu Trung tâm; tấn công và kiểm soát sân bay Mường Thanh, hạn chế việc tiếp viện của quân Pháp.</div>
        </div>
        <div class="tf-stage">
          <div class="tf-stage-badge">Đợt 3<br /><span>1/5 – 7/5</span></div>
          <div class="tf-stage-desc">Quân ta đồng loạt tấn công phân khu Trung tâm và phân khu Nam. Đến 17 giờ 30 ngày 7-5, tướng Đờ Ca-xtơ-ri cùng toàn bộ Bộ Tham mưu của Pháp đầu hàng.</div>
        </div>
      </div>
    `,
    source: "(Trích SGK Lịch sử lớp 12, trang 42 – Bộ KNTT, NXB GDVN năm 2024)",
    statements: [
      {
        key: "a",
        text: "Điện Biên Phủ được Pháp–Mĩ coi là tập đoàn cứ điểm mạnh nhất Đông Dương, là pháo đài bất khả xâm phạm.",
        answer: true,
        explain: "Pháp – Mĩ xây dựng Điện Biên Phủ thành tập đoàn cứ điểm mạnh nhất Đông Dương, tự tin là “pháo đài bất khả xâm phạm”."
      },
      {
        key: "b",
        text: "Chiến dịch Điện Biên Phủ là thắng lợi quân sự quyết định, kết thúc cuộc kháng chiến chống thực dân Pháp xâm lược.",
        answer: true,
        explain: "Đập tan hoàn toàn Kế hoạch Na-va, trực tiếp quyết định buộc Pháp ký Hiệp định Giơ-ne-vơ kết thúc chiến tranh."
      },
      {
        key: "c",
        text: "Chiến thắng Điện Biên Phủ (1954) là thắng lợi quân sự lớn nhất của nhân dân ta trong kháng chiến chống Pháp (1945 – 1954).",
        answer: true,
        explain: "Là thắng lợi quân sự lớn nhất, đỉnh cao của cuộc kháng chiến chống thực dân Pháp."
      },
      {
        key: "d",
        text: "Trong chiến dịch Điện Biên Phủ (1954) quân và dân ta đã thể hiện quyết tâm tất cả cho tiền tuyến, tất cả để chiến thắng.",
        answer: true,
        explain: "Cả nước dốc sức người, sức của phục vụ chiến dịch với khẩu hiệu “Tất cả cho tiền tuyến, tất cả để chiến thắng”."
      }
    ]
  },
  {
    id: "tf11",
    num: 11,
    lead: "Đọc đoạn tư liệu sau đây:",
    passageHtml: `
      <p class="tf-quote">“Trong Cách mạng tháng Tám năm 1945, trước áp lực và hoạt động khôn khéo của lực lượng cách mạng, quân Nhật ở Hà Nội và các địa phương phải án binh bất động, không can thiệp vào tiến trình khởi nghĩa.”</p>
    `,
    source: "(SGK Lịch sử 12, trang 33 – Bộ KNTT, NXB GDVN)",
    statements: [
      {
        key: "a",
        text: "Nhờ đó khởi nghĩa diễn ra nhanh chóng và ít đổ máu.",
        answer: true,
        explain: "Quân Nhật án binh bất động giúp Tổng khởi nghĩa tháng Tám diễn ra mau lẹ và ít đổ máu."
      },
      {
        key: "b",
        text: "Sự bất lực của quân Nhật trước sức mạnh khởi nghĩa của nhân dân ta.",
        answer: true,
        explain: "Sau khi Nhật đầu hàng Đồng minh, trước khí thế và áp lực áp đảo của quần chúng, quân Nhật rơi vào thế bất lực."
      },
      {
        key: "c",
        text: "Cách mạng tháng Tám đã thắng lợi hoàn toàn.",
        answer: false,
        explain: "Tư liệu chỉ nêu yếu tố thuận lợi trong tiến trình khởi nghĩa; mốc đánh dấu thắng lợi hoàn toàn là ngày 2/9/1945."
      },
      {
        key: "d",
        text: "Các lực lượng cách mạng đã giành được thế chủ động.",
        answer: true,
        explain: "Lực lượng cách mạng chủ động gây áp lực và vận động khôn khéo buộc quân Nhật không can thiệp."
      }
    ]
  },
  {
    id: "tf12",
    num: 12,
    lead: "Đọc đoạn tư liệu sau đây:",
    passageHtml: `
      <p class="tf-quote">Ngay sau Hiệp định Giơ-ne-vơ, Mỹ lại thay chân Pháp, dựng lên chính quyền tay sai Ngô Đình Diệm (chính quyền Sài Gòn) ở miền Nam Việt Nam. Âm mưu của Mỹ là chia cắt Việt Nam, biến miền Nam Việt Nam thành thuộc địa kiểu mới và căn cứ quân sự của Mỹ ở Đông Nam Á, ngăn chặn chủ nghĩa cộng sản và phong trào giải phóng dân tộc đang dâng cao ở khu vực này.</p>
      <p class="tf-quote">Việt Nam tạm thời bị chia cắt làm hai miền: miền Bắc được hoàn toàn giải phóng, tiến lên xây dựng chủ nghĩa xã hội, miền Nam phải tiếp tục cuộc cách mạng dân tộc, dân chủ nhân dân, thực hiện hòa bình, thống nhất nước nhà.</p>
    `,
    source: "(SGK Lịch sử 12, trang 45 – Bộ sách Kết nối tri thức)",
    statements: [
      {
        key: "a",
        text: "Chia cắt Việt Nam, biến miền Nam thành thuộc địa kiểu mới là âm mưu của Mỹ và chính quyền tay sai Ngô Đình Diệm.",
        answer: true,
        explain: "Chính quyền Ngô Đình Diệm do Mỹ dựng lên làm công cụ thực hiện âm mưu chia cắt lâu dài Việt Nam."
      },
      {
        key: "b",
        text: "Ý đồ dựng lên chính quyền tay sai Ngô Đình Diệm của Mỹ ở miền Nam đã có từ trước khi kí Hiệp định Giơ-ne-vơ.",
        answer: true,
        explain: "Từ tháng 6/1954 (trước khi ký Hiệp định Giơ-ne-vơ 21/7/1954), Mỹ đã ép Pháp đưa Ngô Đình Diệm về làm Thủ tướng chính quyền Sài Gòn."
      },
      {
        key: "c",
        text: "Hòa bình, thống nhất nước nhà là nhiệm vụ riêng của cách mạng miền Nam thời kì 1954 – 1975.",
        answer: false,
        explain: "Hòa bình, thống nhất nước nhà là nhiệm vụ chung của cách mạng cả hai miền Nam – Bắc."
      },
      {
        key: "d",
        text: "Việt Nam tạm thời bị chia cắt làm hai miền là đặc điểm lớn nhất của cách mạng nước ta sau Hiệp định Giơ-ne-vơ.",
        answer: true,
        explain: "Đặc điểm lớn nhất, độc đáo nhất giai đoạn 1954–1975 là một Đảng lãnh đạo tiến hành đồng thời hai nhiệm vụ chiến lược ở hai miền bị chia cắt."
      }
    ]
  }
];
