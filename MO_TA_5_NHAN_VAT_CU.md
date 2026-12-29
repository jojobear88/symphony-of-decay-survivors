# Mô tả sprite 5 nhân vật cũ

An Thái, Lê Phi, Chu Cường, Phương Linh, Trí Ba. Mục đích: tạo lại ảnh mà không làm mất thiết kế gốc.

"Trái/phải" trong file này là trái/phải **của tấm ảnh**, không phải của nhân vật.

## 1. Ảnh gốc để đính kèm

Luôn đính kèm ảnh gốc làm ảnh tham chiếu. Chỉ dùng chữ thì AI sẽ vẽ lệch thiết kế.

| Nhân vật | Mã | Ảnh gốc | Các trạng thái cũ |
|---|---|---|---|
| An Thái | `az` | [AhZai.webp](../game/images/chara/AhZai.webp) | `../game/images/states/az_*.webp` |
| Lê Phi | `lp` | [LiPei.webp](../game/images/chara/LiPei.webp) | `../game/images/states/lp_*.webp` |
| Chu Cường | `cc` | [ChuCang.webp](../game/images/chara/ChuCang.webp) | `../game/images/states/cc_*.webp` |
| Phương Linh | `fl` | [FangLing.webp](../game/images/chara/FangLing.webp) | `../game/images/states/fl_*.webp` |
| Trí Ba | `zb` | [ZhiBa.webp](../game/images/chara/ZhiBa.webp) | `../game/images/states/zb_*.webp` |

## 2. Quy cách ảnh

| Mục | Yêu cầu |
|---|---|
| Định dạng | PNG hoặc WebP, **nền trong suốt** |
| Cỡ | Khung dọc, cao từ 1080 px |
| Khung hình | Một người, toàn thân, thấy rõ cả hai bàn chân, không có bóng đổ |
| Hướng | Nghiêng 3/4, **mặt và mũi chân quay về bên trái ảnh** (ảnh gốc của Cường quay phải, ảnh mới cần quay trái) |
| Tư thế | Đứng thẳng, hai chân hơi tách, không cầm đồ vật |
| Giữa các trạng thái | Cùng quần áo, cùng tư thế; chỉ đổi nét mặt, độ gầy, độ bẩn |

## 3. Câu lệnh chung

Dán phần này trước câu lệnh của từng nhân vật.

```
Redraw the character in the attached reference image. Keep the exact same design: species, fur colors and markings, hairstyle, eye color, outfit, badges, shoes, body proportions. Do not add or remove anything.
Full body anthropomorphic animal student, clean anime lineart, soft cel shading, standing straight, three-quarter view facing the left side of the image, legs slightly apart, both feet fully visible, empty hands, single character, fully clothed, transparent background, no shadow, no text.
```

## 4. Từng nhân vật

### 4.1. An Thái (`az`): chó Shiba

![An Thái](../game/images/chara/AhZai.webp)

- **Dáng:** thiếu niên nhỏ người, đầu hơi to.
- **Đầu:** lông vàng cam, má và mõm màu kem. Hai chấm lông mày kem, một sợi tóc cong trên đỉnh đầu.
- **Mặt:** mắt nâu hổ phách, kính tròn gọng rất mảnh, mũi đen, cười nhẹ.
- **Áo:** sơ mi trắng rộng, bỏ ngoài quần, mở cúc cổ, lộ áo trong xanh đen. Tay áo xắn tới khuỷu.
- **Huy hiệu:** khiên xanh lá ở túi ngực phải và trên tay áo phải.
- **Dưới:** quần tây xanh xám, giày lười da nâu. Đuôi cong lên, mặt dưới và chóp màu kem.
- **Tay:** buông hai bên, nắm hờ.

```
Small teenage shiba inu boy, orange-tan fur, cream muzzle and cheeks, two cream eyebrow dots, one curved ahoge, amber-brown eyes, thin round wire glasses, gentle smile. Loose untucked white shirt, open collar over a dark navy undershirt, sleeves rolled to the elbows, green shield crest on the chest pocket and on the sleeve. Slate-navy trousers, brown leather loafers, curled fluffy tail with cream underside and tip. Arms at sides, relaxed fists.
```

### 4.2. Lê Phi (`lp`): mèo tam thể

![Lê Phi](../game/images/chara/LiPei.webp)

- **Dáng:** nhỏ, mảnh, chân gầy.
- **Đầu:** tóc cam bên trái, trắng ở giữa. Tai trái cam, tai phải đen, lòng tai hồng, một sợi tóc đen cong trên đỉnh.
- **Mặt:** mắt xanh lá to, **mảng đen dưới mắt phải**, mũi hồng, miệng mèo.
- **Áo:** áo khoác xanh navy cúc vàng, có mũ trùm xám nhạt và dây rút trắng, huy hiệu khiên đen viền vàng. Bên trong là áo len xám nhạt cổ chữ V viền sọc, sơ mi trắng, cà vạt xanh lá sọc.
- **Dưới:** quần short navy tới gối, chân trắng đốm cam và đen, giày da đen buộc dây. Đuôi dài khoang cam, đen, trắng.
- **Tay:** đút túi áo khoác.

```
Small slim calico cat boy, messy hair orange on the image-left and white in the center, orange left ear, black right ear, pink inner ears, black ahoge, large green eyes, black patch under the image-right eye, pink nose, small cat smile. Navy jacket with gold buttons, light grey hood with white drawstrings, black and gold shield crest, light grey V-neck sweater with striped trim, white shirt, striped green tie. Navy knee-length shorts, white legs with orange and black patches, black lace-up leather shoes, long calico tail. Both hands in jacket pockets.
```

### 4.3. Chu Cường (`cc`): hổ trắng

![Chu Cường](../game/images/chara/ChuCang.webp)

- **Dáng:** thanh niên cao lớn, vai và ngực rất rộng, bắp tay to, đầu nhỏ so với thân.
- **Đầu:** lông trắng vằn xám đen, tóc trắng ngắn dựng, tai tròn, lông mày đen dày, chòm râu đen ở cằm.
- **Mặt:** **mắt nhắm**, mũi hồng, miệng hơi mím, vẻ nhẫn nhịn.
- **Áo:** sơ mi trắng ngà ngắn tay, bó ngực, bỏ ngoài quần, logo nhỏ xanh đen trên ngực phải.
- **Dưới:** quần xanh navy dây rút trắng, giày thể thao xám đen sọc trắng. Đuôi dài khoang trắng đen, chóp xám đậm.
- **Tay:** buông hai bên, nắm hờ.
- **Chi tiết dễ mất:** vết thương đỏ sẫm ở bàn tay phải.

```
Tall heavily muscular young adult white tiger man, white fur with charcoal stripes, short spiky white hair, round ears, thick black eyebrows, small black chin beard, eyes closed, pink nose, tense quiet mouth. Off-white short-sleeve button shirt, untucked, tight over the chest, tiny dark blue logo on the chest. Navy trousers with white drawstring, dark grey sneakers with a white stripe, long ringed tail with dark grey tip. Arms at sides, loose fists, small dark red wound on the image-right hand.
```

### 4.4. Phương Linh (`fl`): dáng mèo rừng lông vàng cam

![Phương Linh](../game/images/chara/FangLing.webp)

- **Dáng:** thiếu nữ cao, mảnh, lưng rất thẳng.
- **Đầu:** tóc đen bóng dài qua vai, mái thưa rẽ giữa, **hai bím tóc nhỏ phía trước**, tai to lòng trắng.
- **Mặt:** lông vàng cam, mõm trắng, mắt đen, lông mi dài, nét điềm tĩnh.
- **Áo:** vest ngắn xanh xám cúc vàng, huy hiệu vàng bên phải. Sơ mi trắng cổ tròn có nơ bèo.
- **Dưới:** váy dài cạp cao màu hồng san hô, qua gối. Giày búp bê đen quai ngang, đuôi mảnh chóp nâu.
- **Tay:** chắp sau lưng.
- **Lưu ý:** ảnh cũ hai chân gần chụm, ảnh mới nên tách nhẹ để bước đi đẹp hơn.

```
Tall slender teenage wildcat girl, golden-orange fur, white muzzle, large ears with white inner fur, long glossy black hair, parted bangs, two thin front braids, black eyes, long lashes, calm face, very upright posture. Cropped slate-navy blazer with gold buttons and gold crest, white round-collar blouse with ruffled jabot. High-waisted long coral pink skirt below the knee, black mary jane shoes, slim tail with brown tip. Hands behind her back.
```

### 4.5. Trí Ba (`zb`): sói xám

![Trí Ba](../game/images/chara/ZhiBa.webp)

- **Dáng:** cao, vai rộng, săn chắc nhưng gọn hơn Cường.
- **Đầu:** lông xám đậm, mặt dưới và cổ trắng, bờm xù sau gáy, lông mày trắng xếch.
- **Mặt:** mắt xám nhạt sắc, mũi đen, **cười nhếch một bên**.
- **Áo:** áo khoác thể thao xanh dương mở khóa, cổ và bo tay xanh đen, hai sọc trắng dọc tay. Dấu chân trắng ở ngực trái, huy hiệu nâu cam ở ngực phải. Áo thun trắng bên trong.
- **Dưới:** quần thể thao xanh than sọc trắng bên hông, bốn đầu dây rút trắng, giày thể thao đen trắng, đuôi xù to.
- **Tay:** tay phải đút túi quần, tay trái buông.

```
Tall broad-shouldered athletic grey wolf man, dark grey fur, white lower face and neck, shaggy dark mane, slanted white eyebrows, sharp pale grey eyes, black nose, one-sided cocky smirk. Open blue track jacket, dark navy collar and cuffs, double white stripes down the sleeves, white paw print on the image-left chest, brown and orange crest on the image-right chest, plain white t-shirt. Dark navy track pants with white side stripes and long white drawstrings, black and white sneakers, big bushy grey and white tail. Image-right hand in pocket, other arm relaxed.
```

## 5. Trạng thái

Làm `normal` trước, rồi dùng chính ảnh `normal` mới làm tham chiếu cho các trạng thái sau.

| Đuôi tên | Ai cần | Khi nào hiện | Thêm vào câu lệnh |
|---|---|---|---|
| `_normal` | Cả năm | Khỏe, tỉnh táo | Không thêm gì |
| `_tired` | Thái, Phi, Cường, Linh | Đói vừa, mệt, buồn | `half-closed eyes, dark circles, light dirt stains` |
| `_starved` | Thái, Phi, Cường, Linh | Rất đói hoặc sắp chết | `hollow cheeks, thin, sunken eyes, dull greyish fur, heavy dirt` |
| `_mad` | Thái, Phi, Cường, Linh | Tinh thần sắp vỡ | `wide bloodshot eyes, tiny pupils, stiff toothy grin, dirt, dark red stains` |
| `_serum` | Thái, Phi, Cường, Linh | Đã tiêm huyết thanh tím | `glowing violet slit-pupil eyes, faint violet veins around the eyes, dirt` |
| `_cry` (không bắt buộc) | Thái, Phi, Cường, Linh | Hiện trò chơi chưa dùng, có thể bỏ qua | `tears, trembling frown, dark circles, dirt` |
| `_captive` | Trí Ba | Bị bắt giữ; hoặc rất đói, sắp vỡ tinh thần | `tired eyes, faded smirk, dirty clothes, bandage with a dark red spot around the upper thigh` |
| `_dying` | Trí Ba | Hấp hối | `same bandage, eyes almost closed, grey sickly fur, frozen faint smile` |

Cường bình thường nhắm mắt, nên với `_tired`, `_starved` và `_cry` hãy giữ mắt nhắm, chỉ thêm quầng thâm và nét mệt. Chỉ `_mad` và `_serum` mới mở mắt.

## 6. Danh sách file cần nộp

23 ảnh bắt buộc. 4 ảnh `_cry` hiện trò chơi chưa dùng, có thể bỏ qua.

| Nhân vật | Bắt buộc | Không bắt buộc |
|---|---|---|
| An Thái | `az_normal` `az_tired` `az_starved` `az_mad` `az_serum` | `az_cry` |
| Lê Phi | `lp_normal` `lp_tired` `lp_starved` `lp_mad` `lp_serum` | `lp_cry` |
| Chu Cường | `cc_normal` `cc_tired` `cc_starved` `cc_mad` `cc_serum` | `cc_cry` |
| Phương Linh | `fl_normal` `fl_tired` `fl_starved` `fl_mad` `fl_serum` | `fl_cry` |
| Trí Ba | `zb_normal` `zb_captive` `zb_dying` | |

- Nên làm đủ bộ của từng người. Trạng thái nào thiếu, trò chơi sẽ hiện ảnh `normal` mới, nên đang đói mà trông vẫn khỏe.
- Đã ghép đủ 23 ảnh vào `art/`. Muốn thay ảnh nào, bỏ ảnh mới (đã tách nền) cùng tên vào đó rồi chạy `npm run assets who`.
