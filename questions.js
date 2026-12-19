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
    answer: 3 // D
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
