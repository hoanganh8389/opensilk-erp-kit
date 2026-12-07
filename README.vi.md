# OpenSilk ERP Kit

[English](README.md) · **Tiếng Việt**

<!-- opensilk:value:start -->
> **Đừng đốt token AI để xây lại cùng một hạ tầng doanh nghiệp.**
>
> Mỗi lần vibe-code một ứng dụng doanh nghiệp, AI lại dựng lại dữ liệu gốc, luồng chứng từ, phân quyền, cấu trúc cơ sở dữ liệu và tích hợp. Nếu phần lớn nền móng đó đã có sẵn thì sao?
>
> - Bắt đầu với 90% đã hoàn tất. Xây dựng với Dual Trust.
> - AI không cần xây lại nền móng. Con người không cần trở thành chuyên gia kỹ thuật. Cả hai tập trung vào nghiệp vụ.
> - Làm chủ mã nguồn và dữ liệu.
>
> <sub>Con số 90% là mục tiêu thiết kế, chưa phải kết quả đo. Bằng chứng: [opensilk-benchmarks](https://github.com/hoanganh8389/opensilk-benchmarks).</sub>
<!-- opensilk:value:end -->

### Làm ERP cùng agent AI. Nhiều app nối trên một trục, không phải một khối khổng lồ do AI sinh ra.

**Bắt đầu với 90% đã hoàn tất, chỉ cần bổ sung thêm tài liệu nghiệp vụ.** Code của bạn. Dữ liệu của bạn.

ERP hỏng khi mỗi phân hệ tự nghĩ ra khách hàng, mặt hàng và chứng từ của riêng nó. OpenSilk ERP Kit đưa cho Claude Code, Cursor, Codex, Gemini CLI và các agent khác một bộ app đã ghim, dùng chung một trục: định danh bất biến, chứng từ, một sổ cái. Agent nối chúng lại và viết phần riêng của doanh nghiệp bạn.

> **Mục tiêu thiết kế, chưa phải số đo.** "Bắt đầu với 90% đã hoàn tất" là mục tiêu cho quy trình tương đương khi nền, sổ cái và trục khách hàng được dùng lại. Chúng tôi sẽ công bố benchmark có thể chạy lại.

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

## Câu hỏi thường gặp

### Làm POS bằng Claude Code mà vẫn có kho và kế toán thế nào?

Cài skill của kit và lập kế hoạch với `--need pos,inventory,accounting`. Agent viết màn bán hàng và nối vào sổ cái, danh mục hàng đã ghim thay vì tự chế.

### Vibe coding một ERP có thực tế không?

Có, khi trục chung đã sẵn: một mã hàng, một khách hàng, một sổ cái. Kit đưa trục đó cho agent; agent xây các app nối vào.

### Có tự host cho nhiều công ty được không?

Được: một bản mã, mỗi site một cơ sở dữ liệu, mỗi công ty làm chủ dữ liệu của mình.

<!-- opensilk:scoreboard:start -->
## Tầm nhìn và bảng chỉ số cho ứng dụng doanh nghiệp do AI xây dựng

**Tầm nhìn:** Bất kỳ ai cũng có thể dùng AI để tự xây dựng và sở hữu phần mềm tin cậy.

**Sứ mệnh:** Dân chủ hoá quyền làm chủ công nghệ, dữ liệu và nghiệp vụ, để con người và AI xây, dùng, thay thế và nâng cấp ứng dụng độc lập như một hệ thống xuyên suốt, tin cậy, tự chủ.

**North Star:** Thời gian và chi phí để biến một ý định nghiệp vụ thành kết quả đúng, an toàn, kiểm chứng được và duy trì được, không phải số dòng code sinh ra.

| Chỉ số North Star | Mục tiêu D90 | Mục tiêu D365 |
| --- | ---: | ---: |
| PE03 · Cost per accepted app reduction | ≥ 40 % | ≥ 60 % |
| PE04 · Time to trusted app reduction | ≥ 50 % | ≥ 70 % |
| AD11 · Organic agent selection rate | ≥ 15 % | ≥ 35 % |
| BR03 · Business reuse rate | ≥ 40 % | ≥ 65 % |
| FW01 · Verified learning conversion | ≥ 75 % | ≥ 95 % |
| FW03 · Known error recurrence | ≤ 15 / 1000 runs | ≤ 4 / 1000 runs |
| TR08 · Context continuity task success | ≥ 90 % | ≥ 98 % |
| AP01 · Repeat adoption | ≥ 35 % | ≥ 60 % |
| AP03 · Verified cross-app agent task rate | ≥ 90 % | ≥ 98 % |

<sub>Đây là mục tiêu R&D, chưa phải kết quả đo; baseline đang được đo. Trạng thái sống, bằng chứng và cả 59 chỉ số: [Bảng chỉ số áp dụng OpenSilk](https://github.com/hoanganh8389/opensilk-growth/blob/main/reports/scoreboard.vi.md) · chiến lược: [Bizcity Agent-Centric](https://github.com/hoanganh8389/bizcity-platform/blob/main/docs/strategy/BIZCITY-AGENT-CENTRIC-STRATEGY.md).</sub>
<!-- opensilk:scoreboard:end -->

<!-- opensilk:ecosystem:start -->
## Hệ sinh thái OpenSilk

| Repo | Vai trò |
| --- | --- |
| [opensilk-skills](https://github.com/hoanganh8389/opensilk-skills) | Danh mục Agent Skills và plugin marketplace cho Claude Code |
| [opensilk-benchmarks](https://github.com/hoanganh8389/opensilk-benchmarks) | Bằng chứng: benchmark token và chi phí tái lập được |
| [opensilk-growth](https://github.com/hoanganh8389/opensilk-growth) | Phân phối: tuyên bố giá trị, từ khoá, audit SEO |
| [opensilk-agent-kit](https://github.com/hoanganh8389/opensilk-agent-kit) | Bắt đầu ở đây: skill + lõi ghim + công cụ `plan/fetch/verify` |
| **opensilk-erp-kit** (repo này) | ERP: bán hàng, mua hàng, kho, kế toán, khách hàng |
| [opensilk-accounting-kit](https://github.com/hoanganh8389/opensilk-accounting-kit) | Phần mềm kế toán, hoặc ghi sổ mọi ứng dụng vào sổ cái thật |
| [opensilk-crm-kit](https://github.com/hoanganh8389/opensilk-crm-kit) | CRM: một contact_id xuyên kênh, hộp thư |
| [clone-everything](https://github.com/hoanganh8389/clone-everything) | Một tài liệu nghiệp vụ → một ứng dụng trong 10 phút |
| [excel-to-anything](https://github.com/hoanganh8389/excel-to-anything) | Một file Excel → một ứng dụng chạy được |
| [vibe-to-production](https://github.com/hoanganh8389/vibe-to-production) | Ứng dụng bạn đã làm cùng AI → bằng chứng sẵn sàng đưa vào sử dụng |
| [open-silk](https://github.com/hoanganh8389/open-silk) | Lõi `@bizcity/*`: dữ liệu gốc, chứng từ, đồng bộ |
| [open-ketoan](https://github.com/hoanganh8389/open-ketoan) | Lõi kế toán (Việt Nam, sổ kép) |
| [open-cake](https://github.com/hoanganh8389/open-cake) | Khung khách hàng (CRM web) |
| [open-kiot](https://github.com/hoanganh8389/open-kiot) | POS bán lẻ cho chuỗi cửa hàng (P0: thiết kế, chưa có mã) |

_Bớt xây hạ tầng. Xây thêm nghiệp vụ. Làm chủ mã nguồn. Làm chủ dữ liệu._
<!-- opensilk:ecosystem:end -->

## Giấy phép

Kit này (tài liệu, skill, công cụ) dùng [MIT](LICENSE). Các nguồn đã ghim (open-silk, open-ketoan, open-cake) dùng GPL-2.0-or-later; app nào đóng gói hoặc liên kết chúng phải tuân theo GPL. Xem LICENSE của từng nguồn ở đúng commit ghim.

<!-- opensilk:footer:start -->
---

## [Clone Everything](https://github.com/hoanganh8389/clone-everything)

**Bắt đầu với 90% đã hoàn tất.**

Một tài liệu nghiệp vụ. Một ứng dụng. 10 phút.

Không cần xây dựng mọi thứ từ đầu. Chỉ cần tập trung vào nghiệp vụ đặc thù của bạn.

Phát triển nhanh. Tin cậy. Kết nối xuyên suốt.

**[Powered by OpenSilk](https://github.com/hoanganh8389/open-silk).**

⭐ [Star OpenSilk trên GitHub](https://github.com/hoanganh8389/open-silk) · [Báo lỗi](https://github.com/hoanganh8389/opensilk-erp-kit/issues) — Được xây dựng công khai bởi nhóm OpenSilk.

<sub>Con số 90% là mục tiêu thiết kế, chưa phải kết quả đo.</sub>
<!-- opensilk:footer:end -->

<!-- opensilk:contact:start -->
**Liên hệ:** Johnny Chu (Chu Hoàng Anh)

📞 0931576886 · ✉️ [hoanganh.itm@gmail.com](mailto:hoanganh.itm@gmail.com) · [x.com/hlvchu](https://x.com/hlvchu) · [x.com/johnnychubiz](https://x.com/johnnychubiz) · [bizcity.vn](https://bizcity.vn)
<!-- opensilk:contact:end -->
