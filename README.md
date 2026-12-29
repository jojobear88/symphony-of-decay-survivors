# Symphony of Decay Survivors

Trò chơi sinh tồn kiểu This War of Mine, dựa trên cốt truyện *Symphony of Decay*. Toàn bộ diễn ra trong 60 ngày bị nhốt trong trường. React 19, TypeScript, Vite, canvas 2D. Không cần máy chủ, tự lưu trong trình duyệt.

Chơi ngay: https://buiquangduy.itch.io/symphony-of-decay-survivors

Visual novel gốc: https://buiquangduy.itch.io/symphony-of-decay (mã nguồn: https://github.com/jojobear88/symphony-of-decay)

```
npm install
npm run dev        # http://localhost:5199
npm run build      # ra thư mục dist/, chạy được ở đường dẫn con (itch.io)
npm run check      # kiểm tra kiểu, mở mọi sự kiện, bấm mọi lựa chọn, đối chiếu ảnh và tiếng
npm run sim 20 music         # bot chơi 20 ván để đo độ khó: music | art | blockc, thêm "late" để bắt đầu từ ngày 31
npm run assets     # tạo lại public/ từ ảnh và âm thanh của game gốc (../game)
```

- `src/game/` luật chơi, không đụng tới giao diện. `data.ts` là các con số, `maps.ts` là bản đồ, `events/` là cốt truyện, `endings.ts` là kết cục.
- `src/render/` vẽ thế giới bằng canvas. `src/ui/` giao diện React. `src/store.ts` nối hai phần.
- `npm run assets` cần thư mục `game/` của repo visual novel gốc nằm ngay cạnh thư mục này (`../game`). Chạy và build trò chơi thì không cần.
- `promo/` ảnh bìa và ảnh chụp cho trang itch.io.
- `art/` ảnh nhân vật vẽ mới, đặt tên theo `NHAN_VAT.md`, rồi chạy `npm run assets who`. Ảnh ở đây được ưu tiên hơn ảnh tô lại từ game gốc.
