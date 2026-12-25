# StudyFlow

A React/Vite prototype for learning and experimenting with AI workflows.

## Local development

Run `npm ci`, then `npm run dev`. Run `npm run lint` and `npm run build` to verify changes.

## Kế hoạch học kỳ

1. Mở **Lịch cá nhân** để xem thời khóa biểu từ thứ Hai đến Chủ nhật. Lịch khởi tạo có các buổi CNXH, Triết học, CSDL và XSTK, cùng vài buổi bận buổi tối. Dùng **Chỉnh lịch** để đổi khung tự học hoặc thêm bớt giờ bận.
2. Chọn **Tạo kế hoạch mới**, nhập `CNXH, TRIET, CSDL`, GPA `3.40` và CPA `3.08`. `CNXH` và `TRIET` có học liệu sẵn. Với `CSDL`, chọn **Bổ sung tại kho học liệu**, thêm tài liệu của bạn rồi quay lại kế hoạch.
3. Nhập giờ tự học mỗi tuần, mốc giữa kỳ hoặc cuối kỳ và ngày thi cho từng môn. Nếu đã có điểm giữa kỳ, có thể dùng điểm đó để tính mức cần đạt ở cuối kỳ.
4. Chọn **Tính điểm và xếp lịch**. Sau khi lưu, xem các buổi trong **Lịch cá nhân** và theo dõi GPA/CPA ở **Tổng quan**.

Mặc định có hồ sơ điểm mẫu với 36 tín chỉ và CPA 3,00. Có thể sửa tại **Cập nhật bảng điểm**. Điểm đề xuất dùng thang 4 và trọng số giữa kỳ 40%, cuối kỳ 60%. Mã học phần dùng trong kịch bản lấy từ danh mục cục bộ. Tài liệu bổ sung lưu trong IndexedDB của trình duyệt, không gửi lên máy chủ.

Sau khi lưu kế hoạch, thời khóa biểu ghép các buổi tự học với lịch lên lớp. Ví dụ, khung tự học bắt đầu lúc 18:00 nhưng thực hành CSDL tối thứ Ba kết thúc lúc 19:30, nên lịch chỉ xếp buổi tự học sau 19:30 vào ngày đó.

## Soditec Hackathon demo

Từ trang Tổng quan, tìm **Chủ nghĩa xã hội khoa học** trong **Kế hoạch học tập của bạn** và chọn **Xem lộ trình**. Đường dẫn trực tiếp là [kế hoạch ôn thi CNXHKH](http://localhost:3000/plan/cnxh). Kịch bản chạy trên trình duyệt và không cần API key.

1. Duyệt kế hoạch ôn câu 3 theo đề cương kỳ 2026.1.
2. Chọn phương án có vai trò lãnh đạo của Đảng để trình diễn nhầm lẫn giữa điều kiện khách quan và nhân tố chủ quan. Sau khi kiểm tra, có thể mở nguồn đối chiếu và nghe bản trả lời câu 3.
3. Xem lịch ôn tiếp theo, rồi duyệt đề xuất dành 5 phút ôn lại ý bị nhầm hoặc giữ lịch cũ.

**Kho học liệu** dùng tệp gốc trong `Data/CNXH`: bài giảng, tài liệu ôn tập CLB kỳ 2025.1, đề cương kỳ 2026.1 và 10 bản thu (câu 1–4, 7–8, 11–14). Tải lại trang lộ trình để quay về bước đầu trước khi ghi hình lại.

## Security and feature status

The current login and account screens are browser-only mock behavior. They do not authenticate users or protect private data. The AI account/status screen uses demo information; live provider status and AI calls require a server-side integration. Do not place API keys in Vite client environment variables or use this prototype with private user data. See [SECURITY.md](SECURITY.md).

Other documentation under `docs/` describes the prototype and may include historical design notes.
