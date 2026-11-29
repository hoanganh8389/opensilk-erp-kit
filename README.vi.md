# OpenSilk ERP Kit

[English](README.md) · **Tiếng Việt**

### Làm ERP cùng agent AI. Nhiều app nối trên một trục, không phải một khối khổng lồ do AI sinh ra.

**Hướng tới giảm tới 90% token AI so với để AI viết ERP từ đầu. Code của bạn. Dữ liệu của bạn.**

ERP hỏng khi mỗi phân hệ tự nghĩ ra khách hàng, mặt hàng và chứng từ của riêng nó. OpenSilk ERP Kit đưa cho Claude Code, Cursor, Codex, Gemini CLI và các agent khác một bộ app đã ghim, dùng chung một trục: định danh bất biến, chứng từ, một sổ cái. Agent nối chúng lại và viết phần riêng của doanh nghiệp bạn.

> **Mục tiêu thiết kế, chưa phải số đo.** "Tới 90%" là mục tiêu cho quy trình tương đương khi nền, sổ cái và trục khách hàng được dùng lại. Chúng tôi sẽ công bố benchmark có thể chạy lại.

## Hình dạng một ERP trên OpenSilk

| Dữ liệu | Chủ (đã ghim) | Bên khác giữ |
| --- | --- | --- |
| Định danh, chứng từ, phân quyền, action, khung giao diện | [open-silk](https://github.com/hoanganh8389/open-silk) `v0.7.0` (lõi) | dùng, không chép |
| Sổ cái, quy tắc định khoản, hàng hoá, đơn vị tính, chi nhánh, kho | [open-ketoan](https://github.com/hoanganh8389/open-ketoan) | bản chiếu theo `item_id` / mã |
| Khách hàng và mọi lần chạm khách | [open-cake](https://github.com/hoanganh8389/open-cake) | `contact_ref` |
| Nghiệp vụ đặc thù ngành của bạn | module của bạn | — |

Các app trao đổi bằng định danh, sự kiện và chứng từ, không đọc CSDL của nhau. Mỗi nghiệp vụ chỉ có một hệ thống gửi.

## Trạng thái, nói thật

| Mảng | Trạng thái |
| --- | --- |
| Cửa ghi sổ, quy tắc định khoản, thư viện mã lỗi, hướng dẫn POS / bán online / mua hàng | có |
| Kiểm vòng đời, danh mục hàng hoá, tài sản cố định, bộ cấu hình ngành, module, chứng từ, đồng bộ (outbox) | một phần |
| App CRM (open-cake) | một phần — giai đoạn đầu, nhiều màn còn dữ liệu giả lập |
| API tra cứu khách giữa các app, tính giá thành sản xuất, bộ đệm chung | kế hoạch |
| Nhân sự, tiền lương, MRP, quản lý dự án | chưa có — agent viết thành module |

Trạng thái, giới hạn và tệp cần đọc: [`opensilk.json`](opensilk.json).

> **Phạm vi pháp lý.** Lõi kế toán có sẵn bộ luật **Việt Nam**. Với nước khác, hệ thống tài khoản, thuế và hoá đơn điện tử chưa có; agent sẽ nói rõ thay vì tự chế.

## Bắt đầu nhanh

Cần Node ≥ 22.12 và git.

```bash
git clone https://github.com/hoanganh8389/opensilk-erp-kit.git
cd opensilk-erp-kit
node tools/opensilk.mjs install-skill --project ../erp-cua-toi
node tools/opensilk.mjs plan --project ../erp-cua-toi --need sales,purchasing,inventory,accounting,customers
```

Mở `erp-cua-toi` bằng agent và nói:

```text
Dùng skill opensilk-erp. Chúng tôi phân phối vật liệu xây dựng từ một kho cho các
nhà thầu. Lập kế hoạch app nào làm chủ dữ liệu nào, module nào gửi chứng từ nào;
làm trọn chuỗi mua → kho → bán → giá vốn → lãi lỗ trước. Hỏi trước khi cài hay sửa
gì, và kiểm bằng bộ kiểm của lõi kế toán.
```

| Lệnh | Làm gì |
| --- | --- |
| `plan --need a,b` | chỉ đọc: dùng lại / chưa có / tự viết / vướng |
| `fetch [--dry-run]` | chép từng nguồn đã ghim vào `.opensilk/<id>`, chỉ đọc |
| `deps --need a,b` | URL gói `@bizcity/*` đã ghim cho `package.json` |
| `verify` | đúng commit, không sửa nguồn, đủ tệp, gói đúng bản, Node |
| `install-skill` | chép skill vào `.claude/skills/` và `.agents/skills/` |

Nhu cầu: `sales`, `purchasing`, `inventory`, `accounting`, `customers`, `pos`, `fixed-assets`, `erp-shell`, `manufacturing`, `hrm`.

## Ghi chú

- Kit chuyên: [opensilk-crm-kit](https://github.com/hoanganh8389/opensilk-crm-kit), [opensilk-accounting-kit](https://github.com/hoanganh8389/opensilk-accounting-kit); app khác: [opensilk-agent-kit](https://github.com/hoanganh8389/opensilk-agent-kit).
- Kit không thay lời khuyên kế toán, thuế hay pháp lý. Nhờ kế toán rà quy tắc định khoản và báo cáo trước khi dùng thật.

## Giấy phép

Kit này (tài liệu, skill, công cụ) dùng [MIT](LICENSE). Các nguồn đã ghim (open-silk, open-ketoan, open-cake) dùng GPL-2.0-or-later; app nào đóng gói hoặc liên kết chúng phải tuân theo GPL. Xem LICENSE của từng nguồn ở đúng commit ghim.
