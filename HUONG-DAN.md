# Hướng dẫn đưa website SAGEN Elearning lên mạng

Bộ mã gồm:
- `index.html`: giao diện trang tra cứu (đã có sẵn bản lưu dữ liệu ngày 17/12/2026 để dự phòng)
- `api/data.js`: phần chạy trên máy chủ Vercel, đọc 2 Database trong Notion và trả dữ liệu cho trang

Sau khi cài xong, bạn chỉ cần sửa trong Notion. Website tự cập nhật trong khoảng 5 phút.

---

## Bước 1: Tạo mã kết nối Notion (Integration)
1. Mở https://www.notion.so/profile/integrations (hoặc trong Notion: Settings → Connections → Develop or manage integrations).
2. Bấm **New integration**:
   - Name: `SAGEN Website`
   - Associated workspace: chọn workspace có trang ELEARNING
   - Type: **Internal**
3. Bấm Save. Trong tab **Capabilities**, chỉ để **Read content** (bỏ tick Update/Insert content để website chỉ được đọc).
4. Ở tab **Configuration**, bấm **Show** để hiện **Internal Integration Secret** (chuỗi bắt đầu bằng `ntn_` hoặc `secret_`) rồi copy lại. **Không gửi mã này cho ai, kể cả qua chat.**

## Bước 2: Cho mã kết nối quyền đọc trang ELEARNING
1. Trong Notion, mở trang **ELEARNING SYSTERM SAGEN GROUP**.
2. Bấm **•••** góc trên phải → **Connections** → **Add connection** → chọn **SAGEN Website** → Confirm.
   (Quyền này áp dụng luôn cho 2 Database BRANDS và THƯ VIỆN KIẾN THỨC nằm bên trong.)

## Bước 3: Đưa mã nguồn lên GitHub
1. Tạo tài khoản miễn phí tại https://github.com (nếu chưa có).
2. Bấm **+ → New repository**, đặt tên `sagen-elearning`, chọn **Private**, bấm **Create repository**.
3. Bấm link **uploading an existing file**, kéo thả **toàn bộ nội dung** thư mục đã giải nén (file `index.html`, file `HUONG-DAN.md` và **cả thư mục `api`**) vào, rồi bấm **Commit changes**.
   - Kiểm tra: trong repository phải thấy thư mục `api` chứa file `data.js`.

## Bước 4: Đưa website lên Vercel
1. Vào https://vercel.com, chọn **Sign up → Continue with GitHub** (gói Hobby miễn phí).
2. Bấm **Add New… → Project**, chọn repository `sagen-elearning` → **Import**.
3. Mở mục **Environment Variables**, thêm:
   - Key: `NOTION_TOKEN`
   - Value: dán mã đã copy ở Bước 1
4. Bấm **Deploy**. Khoảng 1 phút sau bạn sẽ có link dạng `sagen-elearning.vercel.app`.
5. Kiểm tra: mở link, dòng trạng thái dưới ô tìm kiếm phải hiện **“Dữ liệu cập nhật lúc …”**. Nếu hiện “Không tải được dữ liệu mới”, mở `https://<link-của-bạn>/api/data` để xem lỗi:
   - `Chưa cài NOTION_TOKEN`: làm lại Bước 4.3, rồi vào tab Deployments → Redeploy.
   - `Notion 404` / `object_not_found`: chưa làm Bước 2.
   - `Notion 401`: mã ở Bước 1 bị sai, hãy copy lại.

## Bước 5: Gắn tên miền SAGEN
1. Trong Vercel: vào project → **Settings → Domains** → nhập tên miền con, ví dụ `kienthuc.sagen.vn` → **Add**.
2. Vercel sẽ hiện một bản ghi cần thêm (thường là **CNAME** `kienthuc` → `cname.vercel-dns.com`, hoặc giá trị Vercel đưa ra).
3. Đăng nhập trang quản lý tên miền của công ty (nơi mua tên miền: PA Vietnam, Mắt Bão, Tenten, Cloudflare…), vào phần **DNS**, thêm đúng bản ghi đó.
4. Chờ 5–30 phút. Khi Vercel báo **Valid Configuration**, website chạy tại tên miền mới và có https tự động.

---

## Cập nhật nội dung hằng ngày
- Thêm hoặc sửa sản phẩm, bài viết: sửa trong Database **THƯ VIỆN KIẾN THỨC**.
- Thêm brand: thêm một dòng trong **BRANDS**, rồi gắn các sản phẩm vào brand đó qua cột **Brand**.
- Ẩn một mục khỏi website: bỏ tick **Hiển thị trên web**.
- Thay đổi hiện trên website sau tối đa khoảng 5 phút.

## Lưu ý
- Website công khai: ai có link đều xem được. Các link “Trang Notion”, “Tài liệu Drive” cũng mở được với mọi người nếu trang Notion/Drive đang để công khai.
- Không đổi tên các cột trong 2 Database (Tên, Brand, Loại, Vấn đề / Công dụng, Tóm tắt, Thành phần chính, Trang nội dung, Link tài liệu, Video, Trạng thái, Hiển thị trên web, Thứ tự; và bên BRANDS: Tên brand, Nhóm, Giới thiệu ngắn, Website hãng, Link sàn TMĐT). Đổi tên cột thì website sẽ không đọc được cột đó.
- Có thể thêm lựa chọn mới vào cột **Loại** hoặc **Vấn đề / Công dụng**: website tự hiện thêm trong bộ lọc.
