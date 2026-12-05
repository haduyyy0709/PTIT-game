# Thiết kế game

> Chỉ những mục trong phần **Đã chốt** là quyết định của người dùng. Mục **Đề xuất** là gợi ý trong kế hoạch, chưa được duyệt. Mục **Câu hỏi mở** đang chờ người dùng trả lời.

## Đã chốt

- **Vòng chơi chính:** đi dạo, giao lưu; một số khu vực có minigame đơn giản.
- **Không** xây/phá khối, **không** trang trí phòng.
- **Bối cảnh:** tái hiện campus PTIT cơ sở Hà Đông theo bố cục thật.
- **Người chơi 16+.**
- **Chat:** từ cấm được thay bằng dấu `*`. Danh sách từ cấm phải cấu hình được; người dùng sẽ cung cấp sau.
- **Chơi trên trình duyệt**, không tải về; hỗ trợ điện thoại và máy tính.
- **Phong cách:** **Stylized 3D Low-poly kết hợp Cartoon / Chibi** (thay cho Voxel / khối hộp). Chi tiết ở mục "Phong cách hình ảnh".
- **Quy mô:** hơn 100 người đồng thời mỗi thế giới.
- **Tài khoản:** có chơi khách (chỉ nhập tên) và tài khoản tùy chọn để lưu tiến trình.
  - Đăng nhập bằng tên đăng nhập + mật khẩu, Google, hoặc Outlook (Microsoft). Chi tiết ở mục "Luồng đăng nhập / đăng ký".
  - Dữ liệu khách là tạm thời và được chuyển sang tài khoản khi đăng ký.
  - Tài khoản lưu tên hiển thị, ngoại hình avatar, thông tin sinh viên (mã SV, khoa, lớp). Tạm thời không lưu vị trí cuối, điểm minigame, bạn bè (chi tiết trong `DATABASE.md`).
  - Tên hiển thị tách riêng với tên đăng nhập, tối đa 24 ký tự, không cần duy nhất (được trùng).
  - Tên hiện trên đầu của sinh viên = **tên hiển thị + mã SV**: giới hạn 24 ký tự chỉ tính phần tên, mã SV nối thêm phía sau (ví dụ "Hà Duy - B21DCCN123"); **mã SV chỉ sinh viên khác nhìn thấy**, khách và người ngoài chỉ thấy tên.
  - *Thay đổi so với trước:* thêm đăng nhập Outlook (Microsoft); "email + mật khẩu" được thay bằng "tên đăng nhập + mật khẩu" (có còn cần email cá nhân không: chưa chốt).
- **Ba cấp quyền: khách < người ngoài < sinh viên PTIT** (xem bảng quyền bên dưới).
- **Lịch sử chat:** lưu 1 ngày; có thể giảm còn 2 giờ nếu tải nặng (cấu hình được).
- **Vai trò admin/mod:** làm sau.
- **Thứ tự phát triển:** tư liệu campus làm trước; **nhiều người chơi và chat để gần cuối giai đoạn phát triển, làm cùng nhau**. Trong lúc đó game chạy một người chơi.
- **Chiều cao nhân vật:** **1,7 m**, cùng tỉ lệ người thật đứng cạnh công trình đúng kích thước thật. Tỷ lệ chibi (đầu to, tay chân ngắn) chỉ là hình dáng, không thu nhỏ cả người.
- **Khu chơi được đầu tiên (đã chốt cho khối thô):** cổng chính, Sân A2, tòa A1, tòa A2, Hội trường A2 và cầu kính nối A1 với mặt nam hội trường. Các tòa khác chưa dựng.
- **Đi trong khu này:** sân, lối đi, bậc thang ngoài trời và cầu kính đi được. Công trình là khối đặc, không đi xuyên tường. Hai đầu cầu có sảnh bậc để bước từ sân lên mặt cầu. Chưa vào được phòng bên trong.
- **Cao độ cầu kính:** A2 có tầng trệt và 10 tầng phía trên. A1 bắt đầu từ tầng 1. Cầu đi ngang từ tầng 2 của A2/Hội trường A2 sang tầng 3 của A1. Ở mỗi đầu, mặt cầu cao hơn sàn tòa nhà 0,5 m (hai bậc 0,25 m). Nhịp phía A1 bám Hội trường A2, không bám tháp A2. Mặt cầu rộng khoảng 3,4 m, đủ hai người đi ngang. Lan can khoảng 1,15 m (ngang eo đến ngực của người cao 1,7 m). Hình cầu là đường hầm vòm: mái tấm hổ phách, sườn xám, đỉnh vòm khoảng 3,4 m trên mặt cầu, lan can kính, sàn sáng. Cao độ mặt cầu không đổi.
- **Hội trường A2:** 3 tầng kể cả tầng trệt. Tầng trệt là hầm xe. Hai tầng trên có lối nối sang tháp A2; trên khối thô mới là dấu hiệu nhìn thấy, chưa đi được. Mặt nam lối vào là đá xám, bậc đá hồng tách đôi và rộng, cửa kính dưới mái kim loại xanh lơ dạng dàn. Khác với hiên tháp A2. P Coffee nằm ở góc trái chân hội trường, vẫn trong khối nhà. Quán có hai mặt và kính góc, nan gỗ tối, biển chữ "P.COFFEE". Mặt hướng về A1 là mặt nam. Không dựng bên trong. Không chép logo tròn.
- **Hành lang bắc A1:** không dựng. Không ảnh nào cho thấy hành lang trên cao chạy từ cầu dọc mặt bắc A1.
- **Cổng chính:** hình theo ảnh ngoại thất — biển rộng trên hai trụ màu be, nhà bảo vệ bên trái (nhìn từ đường vào), hàng rào bên phải. Cổng mở vào Sân A2. Kích thước mét vẫn là **ước lượng** (lỗ rộng 12 m).
- **Bố cục khu cổng (đã đối chiếu sơ đồ cơ sở Hà Nội, ảnh vệ tinh và sơ đồ Open Day 2026):** cổng chính ở phía nam, Sân A2 ở trước tháp A2, A1 là dải dài sát đường Trần Phú. Hội trường A2 dính sườn tây tháp. A3 là khối dài phía bắc tháp. Hội trường A1 ở phía tây, bắc A1. Nhà ăn là khối thấp phía tây bắc, trong khoảng cây, không dính hội trường. Sân bóng rổ nằm ngang phía trước chỗ KTX B5. Sân bóng đá nằm dọc phía trước sân bóng rổ. Sân bóng chuyền cùng chiều sân bóng rổ, trước nhà ăn và sau tòa A2. B9, B14, B16 và KTX B5 không dựng. Nhà xe sinh viên chưa thuộc PR này.
- **Mặt đứng A2:** tháp màu be, dải kính xanh ở giữa, chữ "PTIT" trên đầu hồi, đế xám, biển chữ "A2" trên cánh trái. Khối xám của đế A2 và khối xám Hội trường A2 cùng một cao độ. Mái khối xám là mái phẳng và phủ hết cầu thang dài từ sân lên sảnh. Sàn sảnh A2 và sàn tầng 1 hội trường cùng cao 4,5 m. Hai cột tròn đứng trên chiếu nghỉ, đúng ảnh mới nhất của mặt nam. Cửa kính ở sảnh và ở hai cánh tầng trệt. Tháp có mái hip đỏ phủ mặt bằng tháp, dừng trước đầu hồi chữ PTIT. Hội trường giữ tường xám cùng cao đế, mái hip nâu đỏ thấp hơn tháp. Sân trước không còn ô tô hộp. Khối xám lồi trước mặt A2 đã gỡ. Các phòng trong sơ đồ 2025 vẫn chưa dựng. Chữ là khối đơn giản, không chép logo. Quyền sử dụng tên và logo vẫn chưa chốt. Không dựng phòng bên trong.
- **Mặt sau A1:** mặt bắc nhìn ra có dải kính dài và mái hiên. Phía ngoài là vườn Thượng Uyển: lối gạch, cỏ, chậu gỗ, cây tán rộng. Trên cỏ có chữ đỏ I, trái tim, PTIT và sao vàng, chữ đơn giản, không chép logo. Biển gỗ ghi "CÔNG TRÌNH THANH NIÊN" và "Không gian xanh PTIT". Cầu kính vẫn đi qua khoảng trống giữa hội trường và A1.
- **Mặt trước A1:** nhìn từ cổng vào thấy vườn cỏ, bồn hoa, lối đi cong và cây thân trắng trước mặt kính. Biển xanh chữ "A1". Góc đông nam có lam ngang, chữ "A1" đỏ, dải xanh đứng, bậc hồng và một khối xám phụ. Cửa đông nhìn ra bãi bê tông, có bậc ngắn. Chữ I, trái tim, PTIT đứng trong vườn phía sau, không ở sân trước.
- **A3, Hội trường A1, nhà ăn và sân (đã chốt theo sơ đồ Open Day 2026, biển campus và ảnh vệ tinh 2026-12-06):** A3 là khối dài trơn phía bắc tháp, mái hip đỏ. Hội trường A1 là khối đơn giản phía tây, bắc A1 và tây Hội trường A2. Nhà ăn là khối thấp mái hip xám nhạt, phía tây bắc, trong khoảng cây. Sân bóng chuyền (nền xanh, viền xanh dương, vạch trắng, lưới và hai cột) nằm ngang, trước nhà ăn và sau tòa A2. Sân bóng rổ nằm ngang, phía trước chỗ KTX B5. Sân bóng đá nằm dọc, phía trước sân bóng rổ. Số mét là ước lượng vì ảnh vệ tinh không có thước. Không dựng nội thất. Không thêm B9, B14, B16, KTX B5 hay nhà xe. A1 có mái phẳng trắng.
- **Cổng, phía phải (2026):** chữ đỏ trên dầm, mái nhà bảo vệ xanh, hàng rào sắt trên bệ bê tông, cột đèn và cờ đơn giản. Không chép logo.
- **Cửa đông A1:** nhìn ra bãi bê tông, có bậc ngắn và cột. Chữ I, trái tim, PTIT không đặt ở sân trước.

## Phong cách hình ảnh

> Người dùng đã chốt ngày 2026-12-05. **Thay thế** phong cách Voxel / khối hộp trước đây.

- **Phong cách:** Stylized 3D Low-poly kết hợp Cartoon / Chibi.
- **Ảnh tham khảo:** nằm ngoài repo, trong bộ lưu trữ của dự án (`internal/style/chibi-reference.png`). Ảnh là một nhân vật chibi:
  - đầu hình khối lớn, vát cạnh, chiếm khoảng một nửa chiều cao;
  - tóc nâu sẫm dạng khối, có mái và tóc mai;
  - mặt to, đơn giản: lông mày đậm, mắt nhỏ, miệng nhỏ;
  - thân hình hộp chắc, áo màu xám xanh, có chi tiết áo khoác/viền màu vàng ô liu;
  - tay chân ngắn, bàn tay màu da.
- **Tỷ lệ:** như ảnh: đầu khoảng một nửa tổng chiều cao, thân khối chắc, tay chân ngắn, mặt to và đơn giản.
- **Màu sắc:** tự nhiên, gần thực tế; **không** neon, **không** pastel. Bảng màu trong game được chỉnh **sáng và đậm hơn** so với bản đầu (cỏ, lối đi, đất, da, áo, tóc), kèm trời sáng hơn, đèn trời mạnh hơn, nắng hơi ấm và sương mờ bắt đầu xa hơn để cảnh không bị tối.
- **Ánh sáng và đường viền:** như ảnh: ánh sáng mềm, khối low-poly vát cạnh, **không** viền đen đậm.
- **Công trình, cảnh vật:** cùng phong cách low-poly (khối đơn giản, vát cạnh, màu tự nhiên), kích thước theo mét thật của campus, không theo lưới voxel. Quy tắc "1 khối voxel = 0,25 m" trước đây **không còn dùng**. Ánh sáng khối thô giữ cùng đèn với nhân vật chibi.
- **Chiều cao so với công trình (đã chốt 2026-12-05):** nhân vật cao **1,7 m**, cùng tỉ lệ người thật đứng cạnh công trình campus đúng kích thước thật.

## Cấp quyền người chơi

> **Mô tả ban đầu, có thể chỉnh sửa.** Người dùng đã chốt hướng đi; chi tiết sẽ còn điều chỉnh. Ô ghi **"chưa chốt"** là chưa có quyết định.

| Cấp | Ai | Cách có |
|---|---|---|
| **Khách** | Người chơi chưa đăng ký | Bấm "Chơi với tư cách khách"; dữ liệu tạm thời |
| **Người ngoài** | Có tài khoản, chưa xác minh sinh viên | Mọi tài khoản mới đăng ký (trừ Outlook `@stu.ptit.edu.vn`) |
| **Sinh viên PTIT** | Có email `@stu.ptit.edu.vn` đã xác minh | Đăng nhập Outlook bằng tài khoản `@stu.ptit.edu.vn`, hoặc bấm "Xác minh sinh viên" trong hồ sơ và xác minh email trường bằng mã; sau đó nhập mã SV, khoa, lớp |

| Quyền | Khách | Người ngoài | Sinh viên PTIT |
|---|---|---|---|
| Đi dạo khu vực công cộng | Có | Có | Có |
| Chat công khai | Có (có thời gian chờ) | Có (có thời gian chờ) | Có |
| Lưu dữ liệu lâu dài | Không (tạm thời, chuyển sang tài khoản khi đăng ký) | Có | Có |
| Vào một số khu bị hạn chế | Không¹ | **Không** | Có |
| Vào khu riêng dành cho sinh viên | Không¹ | Không | **Có** |
| Trang phục đặc biệt | Không¹ | Không | **Có** |
| Thời gian chờ giữa hai tin chat | **Khoảng 45 giây** (cấu hình được) | **Khoảng 30 giây** (cấu hình được) | Chưa chốt |
| Hạn chế riêng của khách (ngoài các mục trên) | Chưa chốt | — | — |
| Minigame | Mô tả sau, khi làm minigame | Mô tả sau | Mô tả sau |
| Quyền thêm khác của sinh viên | — | — | Sẽ bổ sung sau |

¹ Suy ra từ thứ tự "khách < người ngoài": khách không có quyền nào mà người ngoài không có. Danh sách hạn chế riêng của khách vẫn chưa chốt.

Khu nào bị hạn chế, khu nào là khu riêng của sinh viên: **chưa chốt** (phụ thuộc bố cục campus).

## Luồng đăng nhập / đăng ký

> **Mô tả ban đầu, có thể chỉnh sửa.**

### Màn hình đầu tiên khi mở trang

Cửa sổ đăng nhập gồm:

- Ô **tên đăng nhập** và ô **mật khẩu**, nút đăng nhập
- Ô tích **"Ghi nhớ đăng nhập"**
- **Đăng nhập bằng Google**
- **Đăng nhập bằng Outlook (Microsoft)**
- **Chơi với tư cách khách**
- **Tạo tài khoản**
- **Quên mật khẩu**

### Đăng ký

- Đăng ký **không hỏi** người chơi có phải sinh viên hay không. Chỉ cần một trong các cách:
  - **Tạo tài khoản** bằng tên đăng nhập + mật khẩu (chi tiết bên dưới);
  - **Đăng nhập bằng Google**;
  - **Đăng nhập bằng Outlook (Microsoft)**.
- Khi đăng ký bằng Google hoặc Outlook, hệ thống tự gửi email xác minh.
- Khi đăng ký phải **xác nhận đủ 16 tuổi**.
- Sau khi đăng ký, người chơi mặc định là **người ngoài**, trừ hai trường hợp là **sinh viên PTIT ngay**:
  - đăng nhập Outlook bằng tài khoản có đuôi `@stu.ptit.edu.vn` (không cần xác minh thêm);
  - tạo tài khoản bằng tên đăng nhập với email `@stu.ptit.edu.vn` và xác minh mã thành công (xem dưới).

#### Tạo tài khoản bằng tên đăng nhập + mật khẩu

1. Nhập **tên đăng nhập** (tối đa 24 ký tự, không được trùng) và **mật khẩu** (ít nhất 6 ký tự).
2. Nhập **email** (bắt buộc; **nhà cung cấp nào cũng được**). Email dùng để khôi phục mật khẩu ("Quên mật khẩu").
3. Hệ thống **tự động** gửi **mã xác minh** tới email đó; nhập mã để hoàn tất đăng ký.
4. Nếu email có đuôi `@stu.ptit.edu.vn`: mã được gửi về hộp thư Outlook của trường, và xác minh xong thì tài khoản là **sinh viên PTIT ngay**.
5. Xác nhận đủ 16 tuổi.

#### Quy tắc tên (tên đăng nhập và tên hiển thị)

- Tối đa 24 ký tự.
- Được dùng **chữ tiếng Việt có dấu** và **dấu cách**.
- **Không** được để trống hoặc chỉ toàn dấu cách.
- **Không** dùng ký tự đặc biệt.
- **Lọc từ cấm**: tên chứa từ cấm thì không được chấp nhận hoặc bị thay `*` (cách xử lý cụ thể sẽ đề xuất khi làm).

#### Xác nhận 16+

- Chỉ là **ô tích** "Tôi đủ 16 tuổi", không hỏi ngày sinh.
- Hiện khi đăng ký và khi bấm "Chơi với tư cách khách".

#### Nhập thông tin sinh viên

- Mọi sinh viên (là sinh viên ngay khi đăng ký, hoặc xác minh sau) nhập **mã SV, khoa, lớp** ở **lần đầu vào game** với vai trò sinh viên.

### Xác minh sinh viên (trong game)

Dành cho người chưa là sinh viên lúc đăng ký. Trong hồ sơ người chơi có nút **"Xác minh sinh viên"**, dùng được **bất cứ lúc nào**. Tài khoản tên đăng nhập và tài khoản Google dùng **chung một luồng**:

1. Bấm "Xác minh sinh viên".
2. Nhập email `@stu.ptit.edu.vn`.
3. Nhận **mã xác minh** gửi về hộp thư trường.
4. Nhập mã để xác nhận → vai trò thành **sinh viên PTIT**.
5. Ở lần vào game tiếp theo (lần đầu với vai trò sinh viên), nhập **mã SV, khoa, lớp**.

Một email sinh viên chỉ được liên kết với **một tài khoản**.

### Chơi với tư cách khách

- Bấm "Chơi với tư cách khách" → **xác nhận đủ 16 tuổi** → vào game với dữ liệu tạm thời; khi đăng ký thì dữ liệu được chuyển sang tài khoản.

### Trên client hiện tại

> Không đổi luồng đã chốt ở trên. Đây là giới hạn của bước màn hình đăng nhập, vì game chưa có máy chủ. Chi tiết ở `DEVELOPMENT_STATUS.md`.

- Cửa sổ đăng nhập đã có đủ các mục của màn hình đầu tiên, kể cả ô xác nhận 16+.
- Chỉ **chơi khách** tạo được phiên. Phiên nằm trên trình duyệt (`localStorage` khi có tích "Ghi nhớ đăng nhập"). Bảng tên hiện tên hiển thị vừa nhập. Có nút đăng xuất.
- Đăng nhập bằng mật khẩu, Google, Outlook, gửi mã email và quên mật khẩu **dừng**. Màn hình vẫn mở được. Không gửi thư và không giả lập là đã gửi. Chưa có đường thành sinh viên, nên chưa hiện mã SV.

## Nhân vật, điều khiển và camera

> Người dùng đã duyệt bước này (avatar đi lại). **Mô tả ban đầu, có thể chỉnh sửa.**

- **Nhân vật:** một avatar **chibi low-poly** theo ảnh tham khảo (mục "Phong cách hình ảnh"), cao **1,7 m (đã chốt: cùng tỉ lệ người thật cạnh công trình đúng kích thước)**: đầu to vát cạnh gần bằng nửa chiều cao, tóc nâu sẫm có mái và tóc mai, mặt đơn giản (lông mày, mắt, miệng), áo xám xanh với áo khoác màu ô liu, tay chân ngắn gắn vào thân. Cả người quay mượt theo hướng đang đi, gồm thẳng, ngang và chéo (W+A, W+D, S+A, S+D), rồi bước về hướng đó. Khi đi và chạy, tay và chân đối nhau vung vừa phải, vào nhịp mượt; chân trụ vẫn chạm đất. Khi nhảy, gối và tay chỉ nhích nhẹ. Vòng dưới chân nằm trên mặt đất; thân không nhấc lên khỏi vòng khi không nhảy.
- **Điều khiển:**
  - Máy tính: **WASD** hoặc **phím mũi tên** để đi; giữ **Shift** để chạy; **Space** để nhảy.
  - Điện thoại/máy cảm ứng: **joystick ảo** ở góc dưới bên trái; đẩy joystick gần sát mép (từ 85% bán kính) thì **chạy** (joystick đổi màu vàng). Nút **"Nhảy"** ở góc dưới bên phải. Hai điều khiển này chỉ hiện trên thiết bị cảm ứng.
  - Hướng đi tính theo hướng camera ("lên" là đi ra xa camera).
- **Camera góc thứ ba:** đi theo sau nhân vật.
  - Kéo chuột / kéo một ngón ở vùng màn hình ngoài joystick để xoay camera; lăn chuột / chụm hai ngón để phóng to, thu nhỏ (khoảng cách camera khoảng 4–90 m, đủ để nhìn cả khu cổng chính). Vừa giữ Shift chạy vừa kéo chuột vẫn xoay được camera; trên cảm ứng, một ngón giữ joystick, ngón kia kéo để xoay.
  - Camera giữ nguyên chỗ người chơi đã đặt. WASD không xoay camera và không kéo camera về sau lưng. Nhân vật vẫn ở trong khung vì camera đi theo vị trí, không đổi góc. Góc chỉ đổi khi người chơi kéo.
- **Chạy và nhảy** (người dùng đã duyệt; mô tả ban đầu, có thể chỉnh sửa):
  - Tốc độ đi 3,5 m/s, chạy 7 m/s; khi chạy tay chân vung nhanh hơn và rộng hơn lúc đi, vẫn là bước ngắn của người chibi, không vung hết vòng. Chân trụ vẫn chạm đất khi không nhảy.
  - Nhảy theo trọng lực đơn giản, cao khoảng 1 m so với mặt sàn ngay dưới chân (sân, bậc hoặc mặt cầu); trên không vẫn điều khiển hướng được; chạm đất có hiệu ứng nhún nhẹ. Vòng dưới chân ở lại trên mặt sàn, không bay theo người.
  - Camera đi theo độ cao khi nhảy một cách mượt (theo một nửa độ cao).
  - Các tốc độ, độ cao nhảy, trọng lực là hằng số trong `client/src/movement.ts`.
- **Giới hạn và va chạm:** nhân vật không ra ngoài biên khu cổng chính. Không đi xuyên tường, cột, ô tô hay thân cầu. Bậc cao tối đa 0,3 m thì bước lên (bậc lên cầu cao 0,25 m); chỗ thấp hơn thì rơi. Nếu hướng đi bị chặn, nhân vật trượt dọc theo tường.
- **Bảng tên trên đầu** (người dùng đã duyệt; mô tả ban đầu, có thể chỉnh sửa):
  - Nhãn chữ trắng trên nền tối bo tròn, lơ lửng trên đầu nhân vật, luôn quay về phía camera.
  - Ở gần giữ kích thước cố định theo thế giới; khi camera ở xa thì nhãn to dần (tối đa khoảng 2,2 lần) để vẫn đọc được.
  - Chưa vào game thì bảng tên hiện **"Người chơi"**. Sau khi chơi khách, bảng tên hiện **tên hiển thị** vừa nhập (phiên trên trình duyệt).
  - Định dạng sau này: **"Tên - MSV"** (ví dụ "Hà Duy - B21DCCN123"); mã SV chỉ hiện khi người xem cũng là sinh viên, người khác chỉ thấy tên. Hàm định dạng đã sẵn sàng. Bước màn hình đăng nhập chưa tạo được vai trò sinh viên, nên mã SV chưa hiện.
## Đề xuất (chưa duyệt)

- **Chat:** chat văn bản công khai, bong bóng chat trên đầu, chống spam (giới hạn tần suất), báo cáo/chặn người chơi.
- **Lọc từ cấm:** xử lý trên server; chuẩn hóa trước khi so khớp (hoa/thường, có/không dấu, ký tự thay thế như `0`→`o`, khoảng trắng chen giữa).
- **Emote** (vẫy tay, ngồi…).
- **Khu minigame:** đi vào vùng → hiện nút tham gia → hàng chờ → phiên chơi.

## Dự định tương lai (ngoài phạm vi hiện tại)

> Ghi lại ý tưởng của người dùng để không quên. **Chưa làm, chưa thiết kế chi tiết.**

### Ví (wallet)

- **Tiền ảo** trong game.
  - Nạp được bằng tiền thật.
  - **Không bao giờ rút ra** thành tiền thật.
- Nhận **một lần khi đăng ký**: **người ngoài 10k**, **sinh viên PTIT 20k**.
- Người ngoài sau đó xác minh sinh viên được **cộng thêm 10k** (tổng cộng 20k).
- Sau này có thể thêm **thưởng đăng nhập hằng ngày**.
- Dùng để mua đồng phục, trang phục, đồ ăn… trong game.
- Câu hỏi mở (trả lời sau, khi làm tính năng này):
  1. Nạp tiền bằng phương thức thanh toán nào?
  2. Tỷ giá quy đổi tiền thật sang tiền ảo là bao nhiêu?
  3. Khách có được nhận gì không?
  4. Thưởng đăng nhập hằng ngày: có làm không, thưởng bao nhiêu?

### Minigame

- Người dùng sẽ mô tả chi tiết (trò nào, ở khu nào, luật chơi, điểm, quyền theo cấp) **khi bắt đầu phát triển tính năng minigame**. Hiện chưa cần trả lời.

## Câu hỏi mở

1. **"Chính xác 100%":** có phải là đúng bố cục + tỷ lệ + hình dáng, còn chi tiết bề mặt cách điệu low-poly?
2. **Quyền sử dụng:** dự án có được PTIT cho phép/phối hợp không? Có được dùng tên, logo, biển hiệu và xin sơ đồ khuôn viên không?
3. **Tương tác với thế giới** nào quan trọng nhất (ngồi, mở cửa, chơi bóng, mua đồ căng tin…)?
4. **Tương tác giữa người chơi:** chỉ chat công khai + emote, hay cả nhắn riêng, lập nhóm, voice chat? (Danh sách bạn bè tạm thời không lưu.)
5. **Tùy biến avatar:** vài mẫu có sẵn hay tùy chỉnh chi tiết? Có đồng phục PTIT không?
6. **Ngôn ngữ giao diện:** chỉ tiếng Việt hay thêm tiếng Anh?
7. **Kiếm tiền:** ngoài nạp tiền vào ví (mục "Dự định tương lai"), còn hình thức kiếm tiền nào khác không?
8. **Thiết bị yếu nhất** cần hỗ trợ là gì?
9. **Cấp quyền:** những khu nào bị hạn chế với người ngoài, khu nào là khu riêng của sinh viên? Khách bị hạn chế thêm những gì so với người ngoài? Thời gian chờ chat của sinh viên là bao nhiêu (hay không có)?
10. Các mục trong phần **Đề xuất** ở trên (chat, emote…) có được duyệt không?
11. **Phần campus còn lại** (thư viện, căng tin, các tòa khác) dựng theo thứ tự nào? Vào phòng bên trong các tòa có làm không, và tòa nào trước?
12. **Hành lang bắc A1:** đã trả lời. Không ảnh nào cho thấy hành lang đó, nên không dựng. P Coffee đã chốt ở góc trái chân hội trường, mặt nam hướng về A1.
13. **Kích thước cổng chính** đo được là bao nhiêu? (Hình đã theo ảnh ngoại thất; lỗ rộng 12 m vẫn là ước lượng.)
