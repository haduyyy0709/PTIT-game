# Tình trạng phát triển

> **Tài liệu phải được cập nhật liên tục.** Mọi PR thay đổi code, quyết định, dữ liệu hoặc phạm vi phải cập nhật file này (và các tài liệu bị ảnh hưởng) **trong cùng PR**. Quyết định mới của người dùng được ghi lại ngay. PR thiếu cập nhật tài liệu là **chưa hoàn thành** (xem `AGENTS.md`, mục 6).

Cập nhật lần cuối: 2026-12-06

## Đã xong

- **Kế hoạch kỹ thuật** và đề xuất công nghệ (lưu ngoài repo, đang chờ duyệt chính thức).
- **Khung dự án client cơ bản** ([PR #1](https://github.com/haduyyy0709/PTIT-game/pull/1), **đã merge**):
  - Three.js + TypeScript + Vite trong thư mục `client/`.
  - Mặt đất voxel phẳng 48×48 ô, ánh sáng cơ bản, camera xoay quanh (chuột/cảm ứng), tự co giãn theo màn hình.
  - README tiếng Việt hướng dẫn cài đặt và chạy.

- **Bộ tài liệu dự án** ([PR #2](https://github.com/haduyyy0709/PTIT-game/pull/2), **đã merge**): `AGENTS.md`, `PROJECT_OVERVIEW.md`, `ARCHITECTURE.md`, `GAME_DESIGN.md`, `DATABASE.md`, `DEVELOPMENT_STATUS.md` và mẫu PR `.github/pull_request_template.md` có checklist "Đã cập nhật tài liệu".
  - Quy tắc bắt buộc: tài liệu được cập nhật liên tục; PR thiếu cập nhật tài liệu là chưa hoàn thành.
  - Đã ghi các quyết định về dữ liệu (2026-12-05):
    - Tài khoản lưu tên, ngoại hình, mã SV/khoa/lớp.
    - Đăng nhập: tên đăng nhập + mật khẩu, Google, Outlook (Microsoft) (mô tả ban đầu; thay cho "email + mật khẩu" trước đây).
    - Luồng đăng nhập / đăng ký và màn hình đăng nhập đầu tiên (mô tả ban đầu, trong `GAME_DESIGN.md`).
    - Đăng ký không hỏi tư cách sinh viên; ai cũng bắt đầu là người ngoài. Xác minh sinh viên bằng nút "Xác minh sinh viên" trong hồ sơ (dùng bất cứ lúc nào). Ngoại lệ: Outlook `@stu.ptit.edu.vn` là sinh viên ngay.
    - Tạo tài khoản bằng tên đăng nhập: bắt buộc email, xác minh bằng mã (email `@stu.ptit.edu.vn` → sinh viên ngay); tên đăng nhập ≤ 24 ký tự, mật khẩu ≥ 6 ký tự.
    - Tên hiển thị tách riêng, ≤ 24 ký tự, được trùng. Xác nhận 16+ khi đăng ký và khi chơi khách. Một email sinh viên một tài khoản. Có ô "Ghi nhớ đăng nhập".
    - Email đăng ký: nhà cung cấp nào cũng được, mã gửi tự động. Xác nhận 16+ chỉ là ô tích.
    - Quy tắc tên: có dấu tiếng Việt và dấu cách, không trống, không ký tự đặc biệt, lọc từ cấm.
    - Sinh viên nhập mã SV/khoa/lớp ở lần đầu vào game; tên hiện = tên hiển thị + mã SV (vd. "Hà Duy - B21DCCN123"; 24 ký tự chỉ tính phần tên; mã SV chỉ sinh viên khác thấy).
    - Dữ liệu khách tạm thời, chuyển sang tài khoản khi đăng ký.
    - Chat lưu 1 ngày, cấu hình được (có thể giảm còn 2 giờ).
    - Admin/mod làm sau.
    - Ba cấp quyền: khách < người ngoài < sinh viên PTIT (mô tả ban đầu, có thể chỉnh sửa).
      - Sinh viên xác minh email `@stu.ptit.edu.vn` bằng mã gửi về hộp thư trường.
      - Người ngoài có thời gian chờ chat khoảng 30 giây và không vào được một số khu.
      - Khách có thời gian chờ chat khoảng 45 giây.
      - Sinh viên có khu riêng và trang phục đặc biệt.
    - Ghi chú "Dự định tương lai" (ngoài phạm vi hiện tại):
      - Ví tiền ảo: nạp bằng tiền thật, không rút được; nhận một lần khi đăng ký (người ngoài 10k, sinh viên 20k); xác minh sinh viên sau được +10k.
      - Minigame: người dùng sẽ mô tả khi bắt đầu làm.

- **Nhân vật đi lại** ([PR #3](https://github.com/haduyyy0709/PTIT-game/pull/3), **đã merge**):
  - Một avatar khối hộp trên mặt đất; quay mặt theo hướng đi, vung tay chân khi đi.
  - Máy tính: WASD hoặc phím mũi tên. Thiết bị cảm ứng: joystick ảo góc dưới bên trái.
  - Camera góc thứ ba đi theo sau, vẫn kéo để xoay và lăn/chụm để phóng to; tự xoay về sau lưng khi đi tới.
  - Không đi ra ngoài mép mặt đất.
  - Không thêm thư viện mới.

- **Bảng tên trên đầu nhân vật** ([PR #4](https://github.com/haduyyy0709/PTIT-game/pull/4), **đã merge**):
  - Nhãn tên luôn quay về phía camera, to dần khi camera ở xa để vẫn đọc được; vẽ bằng một sprite và một texture nhỏ nên nhẹ trên điện thoại.
  - Tạm hiện "Người chơi" vì chưa có đăng nhập.
  - Đã chuẩn bị định dạng "Tên - MSV" (mã SV chỉ sinh viên khác thấy) để dùng khi có đăng nhập.
  - Không thêm thư viện mới.

- **Chạy và nhảy** ([PR #5](https://github.com/haduyyy0709/PTIT-game/pull/5), **đã merge**):
  - Máy tính: giữ Shift để chạy, Space để nhảy. Cảm ứng: đẩy joystick sát mép để chạy, nút "Nhảy" góc dưới bên phải.
  - Đi 3,5 m/s, chạy 7 m/s; nhảy cao khoảng 1 m theo trọng lực; tay chân vung nhanh hơn khi chạy; nhún nhẹ khi chạm đất; camera theo độ cao mượt.
  - Sửa lỗi người dùng báo: giữ Shift (chạy) thì kéo chuột không xoay được camera (OrbitControls coi Shift + kéo là "pan", mà pan đang tắt). Giờ vừa chạy vừa xoay camera được.
  - Chưa có va chạm (chưa có vật thể). Không thêm thư viện mới.

- **Cập nhật lộ trình** ([PR #6](https://github.com/haduyyy0709/PTIT-game/pull/6), **đã merge**): tư liệu campus là bước tiếp theo; multiplayer và chat để gần cuối.

- **Đổi phong cách hình ảnh** ([PR #7](https://github.com/haduyyy0709/PTIT-game/pull/7), **đã merge**): Stylized 3D Low-poly + Cartoon / Chibi thay cho Voxel. Ghi vào `PROJECT_OVERVIEW.md`, `GAME_DESIGN.md` (mục "Phong cách hình ảnh"), `ARCHITECTURE.md` (Blender → glTF, bỏ MagicaVoxel và quy tắc 0,25 m). Code đổi theo phong cách mới ở PR #8.

- **Nhân vật chibi và mặt đất low-poly** ([PR #8](https://github.com/haduyyy0709/PTIT-game/pull/8), **đã merge**):
  - Thay nhân vật khối hộp bằng nhân vật chibi low-poly theo ảnh tham khảo (khối vát cạnh, đổ bóng phẳng, không viền), tạo bằng code Three.js (`RoundedBoxGeometry` có sẵn trong Three.js, không thêm thư viện).
  - Thay mặt đất voxel bằng mặt đất low-poly màu tự nhiên (một mesh, các mặt tam giác hơi gồ ghề).
  - Đi, chạy, nhảy, bảng tên vẫn hoạt động.
  - Người dùng đã duyệt màu sáng hơn: tăng độ sáng và độ đậm của bảng màu nhân vật và mặt đất, tăng đèn trời, nắng hơi ấm hơn, sương mờ ít làm tối cảnh hơn; vẫn giữ màu tự nhiên (không neon, không pastel).
  - Người dùng đã chốt và đã duyệt (2026-12-05): chiều cao nhân vật giữ **1,7 m**, cùng tỉ lệ người thật đứng cạnh công trình đúng kích thước thật. Đã ghi vào `GAME_DESIGN.md` (mục Đã chốt và Phong cách hình ảnh) và gỡ câu hỏi mở về tỷ lệ nhân vật.

- **Khối thô khu cổng chính** ([PR #9](https://github.com/haduyyy0709/PTIT-game/pull/9)):
  - Phạm vi: cổng chính, Sân A2, tòa A1, tòa A2, Hội trường A2, Hội trường A1, cầu kính, A3, nhà ăn, sân bóng chuyền, sân bóng rổ và sân bóng đá. Nhân vật 1,7 m đi được trên sân, lối đi, bậc thang và mặt cầu. Không có multiplayer, chat, đăng nhập. Nhà xe, KTX B5, B9, B14, B16 chưa thuộc PR này.
  - Kích thước theo mét thật, low-poly, màu tự nhiên, cùng đèn với client chibi (PR #8). Không dùng voxel. Không thêm thư viện.
  - Dấu chân lấy khung chữ nhật từ OpenStreetMap sau khi xoay trục dài A1 theo +X (khoảng 43° so với hướng đông). +X là đông trên sơ đồ, +Z là nam về phía cổng, +Y hướng lên. Dữ liệu bản đồ: © OpenStreetMap contributors, ODbL 1.0. Không chép ảnh hay tài sản của trường.
  - A1 khoảng 66×18 m, 5 tầng bắt đầu từ tầng 1, mái khoảng 18,9 m. Tháp A2 khoảng 28×30 m: tầng trệt cao khoảng 4,5 m cộng 10 tầng khoảng 3,6 m, tường đến khoảng 40,5 m. Hội trường khoảng 45,5×35 m (chữ nhật ước lượng; đa giác OSM gộp với tháp), 3 tầng kể cả G; G là hầm xe, có cửa hầm mặt bắc. Hai tầng trên có dấu lối nối sang tháp A2, chỉ là hình, chưa đi được.
  - Cầu kính đi ngang: tầng 2 của A2/hội trường trùng tầng 3 của A1 (sàn khoảng 8,1 m). Mặt cầu cao hơn sàn 0,5 m (hai bậc 0,25 m mỗi đầu), ở cao 8,6 m. Nhịp phía A1 bám mặt nam Hội trường A2, không bám tháp A2; khoảng trống khoảng 14,5 m. Hai sảnh bậc (30 bậc, mỗi bậc cao 0,27 m) đưa nhân vật từ sân lên sàn rồi ra cầu.
  - Sân A2 khoảng 42×39 m, có vạch đỗ. Các ô tô hộp đã gỡ. Nhân vật xuất hiện ngay trong cổng, nhìn vào campus.
  - **Ảnh ngoại thất (2026-12-05), cùng PR:** cổng và mặt ngoài A2 dựng lại theo ảnh, vẫn low-poly. Cổng là biển rộng trên hai trụ be, nhà bảo vệ bên trái khi nhìn từ đường vào, hàng rào bên phải; không còn là một cổng vòm đơn. A2 là tháp be, dải kính xanh giữa mặt nam, chữ "PTIT" trên đầu hồi, đế xám. A1 và Sân A2 giữ khối từ trước. Không dựng nội thất.
  - **Ảnh A2 mới hơn (2026-12-05):** mặt nam theo ảnh mới nhất. Vẫn tháp be, kính xanh giữa, chữ "PTIT" trên đầu hồi, đế xám, biển chữ "A2" trên cánh trái. Chữ không chép logo.
  - **Ba ảnh lối vào (2026-12-05):** hiên tháp A2 lúc đó là mái đua sâu. Ảnh mới hơn của cùng mặt nam cho thấy mái phẳng, hai cột và bậc ngắn, xem mục đối chiếu từng mặt. Hội trường A2 là mặt đá xám, bậc đá hồng tách đôi và rộng, cửa kính dưới mái kim loại xanh lơ dạng dàn. Cầu kính giữ cao độ cũ (tầng 2 A2/hội trường sang tầng 3 A1, mặt cầu cao hơn sàn 0,5 m, hai bậc 0,25 m) và thành đường hầm vòm: mái hổ phách, sườn xám, lan can kính, sàn sáng. Mặt cầu rộng khoảng 3,4 m cho hai người đi ngang, lan can khoảng 1,15 m, đỉnh vòm khoảng 3,4 m trên mặt cầu. Không đổi cách đi hay camera.
  - **Gỡ phần thêm nhầm (2026-12-06):** khối xám lồi trước mặt A2 (ki-ốt bên trái chữ) và các ô tô hộp trên sân trước. Chữ đỏ I / trái tim / PTIT không còn ở sân trước. Giữ P Coffee, tháp A2 và bậc. Không đổi cách đi hay camera.
  - **Sơ đồ văn phòng một cửa 2025 (chưa dựng nội thất):** để làm bên trong sau. Các phòng trên sơ đồ: Các đơn vị khác, Phòng CT & CTSV, Phòng Đào tạo, Trung tâm Khảo thí, hai Phòng Giáo vụ, hai Phòng Tài chính kế toán, và bàn quầy. PR này không dựng các phòng đó.
  - **P Coffee (2026-12-06):** vẫn ở góc trái chân hội trường. Hai mặt, nan gỗ tối, kính góc, biển "P.COFFEE". Mặt nam hướng về A1. Không chép logo tròn. Không dựng nội thất.
  - **Mặt sau A1 (2026-12-06):** mặt bắc có kính dài và mái hiên. Công viên phía sau, theo Street View vườn Thượng Uyển: lối gạch, cỏ, chậu gỗ, cây tán rộng. Trên cỏ là chữ đỏ I, trái tim, PTIT và sao vàng, chữ đơn giản, không chép logo. Biển gỗ "CÔNG TRÌNH THANH NIÊN / Không gian xanh PTIT" vẫn ở lối gạch. Không đổi cầu kính.
  - **Cửa đông A1 (2026-12-06):** nhìn ra bãi bê tông, có bậc ngắn. Chữ I / trái tim / PTIT ở sân trước đã gỡ.
  - **Sảnh tầng 1 A2 (chưa dựng):** ảnh để dành khi thiết kế bên trong. Đàn ở bên trái cửa chính vào. Không dựng nội thất trong PR này.
  - **Đế xám A2 (2026-12-06):** mái phẳng phủ cả cầu thang dài lên tầng 1. Hai cột tròn trên chiếu nghỉ. Cửa kính hai bên hiên. Tháp be, dải kính xanh, mái đỏ. Biển "A2" cánh trái. Ki-ốt trước mặt đã gỡ. Không đổi cách đi hay camera.
  - **Sàn tầng 1 (đã chốt, 2026-12-06):** sàn tầng 1 của Hội trường A2 và sàn sảnh A2 cùng cao 4,5 m, một tầng dưới sàn tầng 2 (8,1 m). Hai khối xám vẫn cùng cao. Cầu thang A2 dài, từ Sân A2 lên đúng cao độ đó, mái đế xám phủ hết bậc. Cầu thang hồng tách đôi của hội trường cũng lên đúng 4,5 m, không cao hơn bậc A2. Không đổi cách đi hay camera.
  - **Ba sân (đã chốt, 2026-12-06):** sân bóng rổ nằm ngang so với cổng, phía trước chỗ KTX B5. Sân bóng đá nằm dọc, phía trước sân bóng rổ và phía tây A1. Sân bóng chuyền cùng chiều sân bóng rổ, phía trước nhà ăn và phía sau tòa A2. KTX B5 không dựng. Số mét là ước lượng. Không đổi bậc, mái hay cách đi.
  - **Mái và khối theo ảnh vệ tinh (đã chốt, 2026-12-06):** A1 là dải dài mái phẳng trắng, sát đường. Tháp A2 mái hip đỏ phủ mặt bằng tháp, dừng trước đầu hồi chữ PTIT. Hội trường giữ tường xám cùng cao đế, thêm mái hip nâu đỏ thấp hơn tháp. A3 là khối dài trơn phía bắc tháp, mái hip đỏ; chưa có ảnh mặt đứng nên không có cửa sổ. Nhà ăn là khối thấp mái hip xám nhạt, phía tây bắc trong khoảng cây, không dính hội trường. Số mét là ước lượng. Sàn tầng 1 vẫn 4,5 m. Không đổi cách đi hay camera.
  - **P Coffee (đã chốt vị trí, 2026-12-05; mặt, 2026-12-06):** không còn là ki-ốt riêng phía tây. Nằm trong góc trái chân Hội trường A2. Hai mặt và kính góc; mặt nam hướng về A1.
  - **Sơ đồ lễ tốt nghiệp 2026:** dùng để đối chiếu vị trí. Cổng mở vào Sân A2. Sân nằm trước tháp A2. A1 ở phía tây hội trường. Hội trường dính tháp. Nhà xe sinh viên vẫn chưa dựng.
  - **Ảnh ngoại thất còn lại (2026-12-06), cùng PR, số đo là ước lượng:**
    - Cổng, phía phải: chữ đỏ trên dầm, mái nhà bảo vệ xanh, hàng rào trên bệ bê tông, cột đèn, cờ đơn giản. Không chép logo.
    - Mặt trước A1 khi đứng ở cổng: vườn, lối đi cong, cây thân trắng, biển xanh. Góc phải A1: lam ngang, chữ "A1" đỏ, dải xanh, bậc hồng, khối xám phụ. Cửa đông nhìn ra bãi bê tông, bậc ngắn. Chữ I / trái tim / PTIT ở sân trước đã gỡ.
    - Sân bóng đá cũ phía tây A1 đã gỡ, rồi đặt lại theo ảnh vệ tinh: nằm dọc, phía trước sân bóng rổ. Nhà xe chưa thuộc PR này.
    - **Sơ đồ cơ sở Hà Nội, ảnh vệ tinh và sơ đồ Open Day 2026 (2026-12-06):** hai sơ đồ khớp nhau về hướng. Cổng chính phía nam. Sân A2 nằm trước tháp A2. A1 ở tây nam. Hội trường A2 dính sườn tây tháp A2. A3 sát mặt bắc tháp. Hội trường A1 là khối đơn giản phía tây, bắc A1 và tây Hội trường A2. Nhà ăn ở phía tây bắc, trong khoảng cây, không dính hội trường và không nằm sau tháp. Sân bóng rổ nằm ngang phía trước chỗ KTX B5. Sân bóng đá nằm dọc phía trước sân bóng rổ. Sân bóng chuyền cùng chiều sân bóng rổ, trước nhà ăn và sau tòa A2. Lối hẹp và cửa cuốn từng dựng ở phía đông đế xám đã gỡ vì đặt A3 sai chỗ. B9, B14, B16 và KTX B5 không dựng. Nhà xe chưa thuộc PR này. Hai sơ đồ không có thước, nên mét của Hội trường A1, A3, nhà ăn và hai sân là ước lượng. Không dựng nội thất.
    - Cửa hội trường, P Coffee hai mặt, công viên sau A1, cầu thang và mái phẳng phần xám A2: xem các mục cùng ngày ở trên. Ki-ốt trước mặt A2 đã gỡ.
    - Sảnh tầng 1 A2 chỉ ghi chú, không dựng.
  - **Ước lượng:** ảnh không có số đo. Lỗ cổng vẫn rộng 12 m, trụ cao khoảng 4,9 m. Chữ "PTIT" trên biển và đầu hồi là chữ khối đơn giản, không chép file logo. Quyền dùng tên và logo vẫn chưa chốt.
  - **Đi đủ hướng (2026-12-05):** WASD và joystick đi được tám hướng, kể cả W+A, W+D, S+A, S+D; hướng chéo không nhanh hơn đi thẳng. Cả người quay về hướng đang đi, tay chân vẫn gắn vào thân, vòng dưới chân nằm trên mặt đất. Camera không xoay và không kéo về sau lưng khi bấm WASD; góc chỉ đổi khi người chơi kéo.
  - **Nhịp bước (2026-12-05):** tay và chân đối nhau, vung vừa đủ thấy khi đi, chạy và nhảy, vào nhịp mượt, không vung hết vòng. Chân trụ chạm đất khi đi. Thân vẫn một khối. Không đổi camera hay quy tắc hướng WASD.
  - **Đối chiếu từng mặt (2026-12-06):** ảnh mới hơn thắng ảnh cũ trên cùng một mặt. Sơ đồ Open Day 2026 và biển campus quyết định vị trí. Không thêm khối không có trong ảnh.
    - Cổng, ảnh 2026: chữ đỏ, cờ, hai trụ be, mái nhà bảo vệ xanh, hàng rào trên bệ bê tông. Không chép logo.
    - Mặt nam A2: tháp be, kính xanh giữa, chữ PTIT, mái đỏ, đế xám phẳng, hai cột, cửa kính hai cánh, biển "A2" cánh trái. Cầu thang lên sảnh dài và nằm dưới mái đế. Không có ki-ốt lồi, không có ô tô hộp.
    - Mặt bắc tháp, ảnh sân bóng chuyền: chữ PTIT trên đế xám và lưới cửa. A3 vẫn sát phía bắc theo sơ đồ, nên mặt này bị khối A3 che.
    - Cửa Hội trường A2: bậc hồng tách đôi lên đúng sàn tầng 1 (4,5 m, cùng sảnh A2), cửa kính, mái dàn xanh lơ. Cửa cuốn tối nằm bên trái bậc.
    - P Coffee: hai mặt nan gỗ, kính góc, chữ "P.COFFEE". Không chép logo tròn. Không dựng bên trong.
    - Mặt nam A1: vườn, lối đi, cây thân trắng, biển xanh. Không có ô tô.
    - Góc đông A1: lam, chữ "A1" đỏ, dải xanh, bậc ngắn, bãi bê tông.
    - Mặt bắc A1: kính và mái hiên. Vườn Thượng Uyển có lối gạch, cỏ, chậu, cây, biển gỗ và chữ I / trái tim / PTIT. Hành lang trên cao phía đông cầu không có trong ảnh nên đã gỡ.
    - Cầu kính: cao độ cũ, vòm hổ phách, lan can kính suốt nhịp.
    - Sân bóng chuyền: nền xanh, viền xanh dương, vạch trắng, lưới và hai cột. Nằm ngang, trước nhà ăn và sau tòa A2.
    - A3 và nhà ăn lấy hình mái từ ảnh vệ tinh; tường vẫn trơn vì chưa có ảnh mặt đứng. Hội trường A1 chỉ là khối trơn và nhãn. Sân bóng rổ nằm ngang phía trước chỗ KTX B5. Sân bóng đá nằm dọc phía trước sân rổ. Nhà xe, KTX B5, B9, B14, B16 không dựng. Sảnh tầng 1 A2 chỉ ghi chú.
  - Sương mù bắt đầu từ 150 m (trước là 60 m trên sân 48 m) và camera kéo xa tới 90 m để cả khu khoảng 150 m vẫn đọc được. Va chạm: không xuyên tường; bậc cao tối đa 0,3 m thì bước lên.

- **Màn hình đăng nhập** ([PR #10](https://github.com/haduyyy0709/PTIT-game/pull/10), chưa merge):
  - Cửa sổ hiện khi mở trang, đủ các mục đã chốt trong `GAME_DESIGN.md`: tên đăng nhập, mật khẩu, ô "Ghi nhớ đăng nhập", Google, Outlook, chơi khách, tạo tài khoản, quên mật khẩu, xác nhận 16+.
  - Người dùng chốt cho bước này: phiên chỉ lưu trên trình duyệt. Khóa `localStorage` là `ptit-campus-session`. Chỉ lưu tên hiển thị, vai trò khách, đã xác nhận 16+ và cờ ghi nhớ. Không lưu mật khẩu.
  - **Chơi khách** là đường vào game: nhập tên hiển thị, tích "Tôi đủ 16 tuổi". Bảng tên trên đầu đổi thành tên vừa nhập. Tích "Ghi nhớ đăng nhập" thì lần mở sau vào thẳng; không tích thì lần mở sau hỏi lại. Nút "Đăng xuất" (góc trên bên phải) xóa phiên và hiện lại cửa sổ.
  - **Dừng vì cần máy chủ hoặc dịch vụ email** (không giả lập là đã gửi, không bịa backend):
    - Đăng nhập tên + mật khẩu: có kiểm tra quy tắc tên và mật khẩu ít nhất 6 ký tự trên máy, rồi dừng. Không kiểm tra mật khẩu, không tạo phiên.
    - Google và Outlook: chỉ là màn hình. Chưa nối nhà cung cấp xác thực. Chưa nhận `@stu.ptit.edu.vn` thành sinh viên.
    - Tạo tài khoản: form đúng tài liệu (tên đăng nhập, mật khẩu, email, 16+). Bấm tiếp tục thì tới ô nhập mã, nhưng **không gửi email** và không tạo tài khoản. Bấm xác nhận mã không cho vào game.
    - Quên mật khẩu: form email, **không gửi thư**, mật khẩu không đổi.
  - Quy tắc tên trên form: tối đa 24 ký tự; chữ (kể cả tiếng Việt có dấu), số và dấu cách; không trống; không ký tự đặc biệt. Số được nhận vì không phải ký tự đặc biệt. Danh sách từ cấm đang trống (người dùng cung cấp sau). Dự kiến: tên chứa từ cấm thì bị từ chối, không đổi thành `*`. Trùng tên đăng nhập chưa kiểm tra được vì chưa có máy chủ.
  - Chưa có màn nhập mã SV, khoa, lớp: chưa có đường nào thành sinh viên khi chưa có máy chủ.
  - Không đổi cách đi, camera, khối campus. Không thêm thư viện, không thêm Colyseus hay Supabase.

## Đang làm

- Màn hình đăng nhập nằm trong [PR #10](https://github.com/haduyyy0709/PTIT-game/pull/10) (chưa merge). Khối thô khu cổng chính đã xong trong [PR #9](https://github.com/haduyyy0709/PTIT-game/pull/9).

## Bước tiếp theo đề xuất (chờ người dùng duyệt từng bước)

Người dùng đã chốt (2026-12-05):
- Tư liệu campus PTIT Hà Đông làm trước, nghiên cứu tạm **ngoài repo**. Bản nháp đó đã đủ để dựng khối thô khu cổng chính trong [PR #9](https://github.com/haduyyy0709/PTIT-game/pull/9). Phần campus còn lại vẫn ở ngoài repo cho đến khi được duyệt.
- **Nhiều người chơi (multiplayer) và chat để gần cuối giai đoạn phát triển**, làm cùng nhau (chat cần server).

Bước 1 và bước 5 (vị trí cuối của multiplayer + chat) đã chốt; bước 2 của khu cổng chính xong trong [PR #9](https://github.com/haduyyy0709/PTIT-game/pull/9). Bước 3 là màn hình đăng nhập, đang ở [PR #10](https://github.com/haduyyy0709/PTIT-game/pull/10). Bước 4 và các tòa còn lại chỉ là gợi ý. Mỗi bước là một PR nhỏ và chỉ làm khi người dùng đồng ý.

1. **Tư liệu campus PTIT và sơ đồ mặt bằng** — bản nháp ngoài repo đã đủ để dựng khu cổng chính. Phần campus còn lại chưa đưa vào game.
2. **Khối thô khu cổng chính** — xong trong [PR #9](https://github.com/haduyyy0709/PTIT-game/pull/9) (cổng, Sân A2, A1, A2, hội trường, cầu kính). Các tòa khác chờ duyệt riêng, không gộp vào bước này.
3. **Màn hình đăng nhập** — đang làm trong [PR #10](https://github.com/haduyyy0709/PTIT-game/pull/10). Phiên khách lưu trên trình duyệt và bảng tên hiện tên vừa nhập. Google, Outlook, gửi mã email và khôi phục mật khẩu dừng vì chưa có máy chủ.
4. Lint, test và CI cơ bản (cần thêm thư viện như ESLint, Vitest: chờ người dùng duyệt).
5. **Gần cuối (đã chốt):** server Colyseus + nhiều người chơi thấy nhau di chuyển; chat công khai + lọc từ cấm thay bằng `*` trên server.

## Câu hỏi mở

- Gameplay: xem phần "Câu hỏi mở" trong `GAME_DESIGN.md`.
- Dữ liệu: xem phần "Câu hỏi mở về dữ liệu" trong `DATABASE.md` (còn mở: mã SV tự khai hay có kiểm tra, hạn chế cụ thể của khách, khu nào bị hạn chế, thời hạn mã xác minh, thời hạn dữ liệu khách, lưu chat bản gốc hay đã lọc, ai sửa từ cấm, quyền riêng tư).
- Công nghệ: duyệt chính thức stack server (Colyseus), Supabase và nơi đặt hosting (Việt Nam hay Singapore).
- Hạ tầng: số người chơi dự kiến lúc ra mắt và ngân sách hosting hàng tháng.
- Tư liệu campus cho phần còn lại, ngoài khu cổng chính đã dựng: danh sách tòa, ảnh, số đo. Kích thước cổng trong khối thô là ước lượng. A3 và nhà ăn đã có hình mái trên ảnh vệ tinh, chưa có ảnh mặt đứng. Hội trường A1 chưa có ảnh mặt đứng. P Coffee đã chốt ở góc trái tầng trệt hội trường.
