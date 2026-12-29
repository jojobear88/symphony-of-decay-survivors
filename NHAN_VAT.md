# Danh sách nhân vật và sprite

> **Đã đủ 64 ảnh** (38 ảnh trong danh sách, 3 loại địch ở mục 5 và 23 ảnh mới của 5 nhân vật cũ), nằm trong `survivors/art/`. Muốn thay ảnh nào, bỏ ảnh mới cùng tên vào đó rồi chạy `npm run assets who`. Chiều cao từng người chỉnh ở bảng `TALL` trong `tools/assets.mjs`.

Cần **38 ảnh** cho 17 nhân vật. Không phải làm hết một lần: chỉ cần ảnh `normal` của mỗi người (**17 ảnh**) là hết trùng mặt. Trạng thái nào chưa có, trò chơi tạm dùng ảnh `normal` mới của người đó.

An Thái, Lê Phi, Phương Linh, Chu Cường và Trí Ba cũng đã có ảnh mới cùng phong cách; mô tả ở `MO_TA_5_NHAN_VAT_CU.md`.

## 1. Quy cách ảnh

| Mục | Yêu cầu |
|---|---|
| Định dạng | PNG hoặc WebP, **nền trong suốt** (nền trắng sẽ bị báo lỗi) |
| Cỡ | Khung dọc, cao từ 1080 px. Khung to nhỏ hay lệch đều được, công cụ tự cắt và căn |
| Khung hình | Một người, toàn thân, thấy rõ cả hai bàn chân, không có bóng đổ dưới đất |
| Hướng | Đứng nghiêng 3/4, **mặt và mũi chân quay về bên trái ảnh** (như Thái, Phi, Trí Ba) |
| Tư thế | Đứng thẳng, hai chân hơi tách, tay buông gần người. Trò chơi cắt ở hông để làm động tác đi, nên tránh ngồi, vắt chân hay đồ vật dài che ngang hông |
| Nhạc cụ | Không cầm trên tay. Có thể thêm chi tiết nhỏ như cài áo, dây đeo |
| Giữa các trạng thái | Cùng người, cùng quần áo, cùng tư thế; chỉ đổi nét mặt, độ gầy, độ bẩn |
| Nét vẽ | Anime thú nhân, viền gọn, tô bóng mềm, như `game/images/states/az_normal.webp` |

**Nộp ảnh:** đặt tên đúng theo cột "Tên file", bỏ vào `survivors/art/`, rồi báo tôi (hoặc tự chạy `npm run assets who` trong `survivors/`).

## 2. Bốn trạng thái

| Đuôi tên | Khi nào hiện | Vẽ thế nào |
|---|---|---|
| `_normal` | Khỏe, tỉnh táo | Đồng phục sạch, đúng tính cách |
| `_tired` | Đói vừa, mệt, buồn; mọi người từ ngày 45 | Quầng mắt, vai xuống, áo nhàu, vài vết bẩn |
| `_starved` | Rất đói hoặc sắp chết | Má hóp, người gầy đi, áo rộng thùng thình, mắt trũng |
| `_mad` | Tinh thần sắp vỡ | Mắt mở to, đồng tử nhỏ, cười lệch hoặc vô hồn, lông rối, áo bẩn |

## 3. Nhân vật điều khiển được

Loài vật là gợi ý của tôi để mỗi người có một dáng riêng; cốt truyện không ràng buộc, bạn đổi thoải mái.

| Nhân vật | Tên file | Dáng | Gợi ý loài | Ngoại hình |
|---|---|---|---|---|
| **Mỹ Mỹ** · Violin | `mm_normal` `mm_tired` `mm_starved` `mm_mad` | Thiếu nữ mảnh, thấp hơn Linh một chút | Thỏ trắng tai cụp | Tóc nâu nhạt ngang vai, kẹp tóc hình nốt nhạc; áo khoác đồng phục xanh navy, váy dài xanh nhạt. Mắt to, hay nhìn ra cửa |
| **Tô Diệp** · Sáo | `td_normal` `td_tired` `td_starved` `td_mad` | Thấp, gầy, cỡ như Phi | Cừu non hoặc hươu nhỏ | Lông kem, tóc xoăn mềm; áo len xanh lá rộng hơn người, túi áo phồng vì giấu bánh quy. Cười hiền, hơi xin lỗi |
| **Hứa Kha** · Guitar | `hk_normal` `hk_tired` `hk_starved` `hk_mad` | Cao hơn Thái nửa đầu, người dây | Gấu mèo hoặc chồn đen | Lông xám đen, tóc che một mắt; sơ mi đỏ sẫm mở cúc cổ, dây đàn quấn cổ tay. Nhìn lảng đi, khóe miệng mỉa mai |
| **Chì** · Vẽ, 11 tuổi | `ch_normal` `ch_tired` `ch_starved` `ch_mad` | Trẻ em, thấp hơn Phi rõ rệt | Sóc nâu | Sơ mi trắng tay lem chì, quần xanh rêu, bút chì gài tai. Mặt nghiêm, cố ra vẻ người lớn |
| **Sáp** · Vẽ, 9 tuổi | `sa_normal` `sa_tired` `sa_starved` `sa_mad` | Nhỏ nhất, má tròn | Sóc vàng nhạt, em của Chì | Áo khoác vàng dài quá tay, vết sáp màu trên má. Mắt sáng, cười hở răng |
| **Hân** · lớp 11A | `ha_normal` `ha_tired` `ha_starved` `ha_mad` | Thiếu nữ cao, gầy | Chồn hoặc nai xám | Tóc xám xanh dài rối, áo khoác sờn, váy xanh rêu dài, bảng tên bị cào mất chữ. Môi hé như đang nhai, mắt nhìn xa |
| **Bảo Quân** · Khối C | `qn_normal` `qn_tired` `qn_starved` `qn_mad` | Cỡ như Thái, lưng hơi khom | Linh cẩu | Lông nâu cát có đốm, áo thể thao xanh dương, khăn vắt cổ. Cười to quá mức, mắt thì sợ |
| **Đại Hùng** · đội trưởng bóng rổ | `dh_normal` (chỉ một) | To nhất, vai rất rộng, hơn cả Trí Ba | Gấu nâu hoặc bò mộng | Áo khoác đỏ sẫm số 1, còi trọng tài đeo cổ, băng cổ tay. Đứng như làm chủ sân |

## 4. Người gặp trong trường

Mỗi người một ảnh.

| Nhân vật | Tên file | Gặp ở đâu | Dáng | Gợi ý loài | Ngoại hình |
|---|---|---|---|---|---|
| **Hạ Vy** · hội trưởng | `vy_normal` | Phòng Hội học sinh, từ ngày 8 | Thiếu nữ cao, lưng thẳng | Mèo Xiêm | Tóc đen búi gọn, đồng phục phẳng phiu nhất trường, băng tay Hội, bút mực đỏ cài túi. Lạnh, lịch sự |
| **Trực ban** | `sec_normal` | Cạnh Hạ Vy | Nam cao, vạm vỡ | Chó Doberman | Đồng phục cài kín cổ, băng tay đỏ. Không biểu cảm |
| **Anh Khải** · lớp 12 | `sen_normal` | Căng tin, ngày 1–30 | Nam lớn, chắc người | Lợn rừng | Áo khoác khoác hờ, tay áo sém lửa, tăm trên miệng. Mệt mà vẫn đùa |
| **Mai** · lớp trưởng 9C | `mai_normal` | Khối B, ngày 1–40 | Thiếu nữ nhỏ nhắn | Cáo đỏ | Tóc thắt bím, kính tròn, ôm sổ điểm danh trước ngực. Nghiêm túc |
| **Bé Na**, 8 tuổi | `na_normal` | Phòng Nữ công, ngày 2–44 | Trẻ em, thấp hơn Sáp | Chuột hamster | Tạp dề quá khổ, nơ lệch, búp bê vải trong tay. Lễ phép, má lem bột |
| **Vinh** · trực thư viện | `vinh_normal` | Thư viện, ngày 5–46 | Nam gầy, cỡ như Thái | Nhím | Áo gile len, bao tay hở ngón, khăn quàng. Dịu, thiếu ngủ |
| **Người bệnh** | `pat_normal` | Phòng y tế, từ ngày 4 | Gầy, cỡ như Phi | Thỏ xám | Áo bệnh nhân dài kín, chăn choàng vai, má đỏ vì sốt |
| **Học sinh lạ** | `stu_normal` | Các cảnh gõ cửa ban ngày | Cỡ như Thái | Chó lông xù | Đồng phục rách tay, mũ trùm che nửa mặt |
| **Thầy Bành** · chỉ huy dàn nhạc | `banh_normal` | Cảnh mở đầu | Trung niên, đầy đặn | Dê núi | Vest nâu cũ, nơ cổ, tóc hoa râm, kính. Ấm áp |

## 5. Không bắt buộc

Ba loại địch, bản gốc chỉ là bóng đen: `npc_guard` (kẻ đeo mặt nạ mặt trời đỏ), `npc_mob` (bọn Khối C), `npc_soldier` (lính cứu hộ).

## 6. Câu lệnh mẫu nếu dùng AI tạo ảnh

Dán phần chung, rồi thêm mô tả nhân vật và trạng thái.

```
full body character sprite, anthropomorphic animal student, clean anime lineart, soft cel shading, muted colors,
standing straight, three-quarter view facing left, legs slightly apart, arms relaxed at sides, both feet fully visible,
fully clothed school uniform, single character, transparent background, no shadow, no text
```

Ví dụ Bảo Quân: `slightly hunched teenage spotted hyena boy, sandy brown fur, blue sports jacket, towel around neck, forced wide grin, nervous eyes`

| Trạng thái | Thêm vào |
|---|---|
| `_tired` | `same character and outfit, dark circles under eyes, drooping shoulders, wrinkled dusty clothes` |
| `_starved` | `same character and outfit, hollow cheeks, very thin, clothes hanging loose, sunken eyes` |
| `_mad` | `same character and outfit, wide eyes with tiny pupils, unsettling crooked smile, messy fur, stained clothes` |

Để các trạng thái giống nhau, hãy làm `normal` trước rồi dùng chính ảnh đó làm ảnh tham chiếu.
