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
<!-- opensilk:value:end -->

<!-- [2026-12-08 12:03 AM Johnny Chu - Chu Hoàng Anh] README-STANDARD — mục 1: mở đầu nói với anh em dev, không chú thích cạnh khẩu hiệu -->
### Làm ERP cùng agent AI. Nhiều app nối trên một trục, không phải một khối khổng lồ do AI sinh ra.

**Bắt đầu với 90% đã hoàn tất, chỉ cần bổ sung thêm tài liệu nghiệp vụ.** Code của bạn. Dữ liệu của bạn.

ERP hỏng khi mỗi phân hệ tự nghĩ ra khách hàng, mặt hàng và chứng từ của riêng nó. OpenSilk ERP Kit đưa cho agent của anh em (Claude Code, Cursor, Codex, Gemini CLI) một bộ app đã ghim, dùng chung một trục: định danh bất biến, chứng từ, một sổ cái. Agent nối chúng lại và viết phần riêng của doanh nghiệp. Anh em làm chủ từng app và dữ liệu của nó, đỡ tốn thời gian và token dựng lại bán hàng, kho, kế toán, và đóng gói nhanh một bộ khởi đầu ERP nhiều công ty của chính mình.

<!-- [2026-12-08 12:03 AM Johnny Chu - Chu Hoàng Anh] README-STANDARD — mục 2: nỗi đau + Dual Trust, bảng hai trục, trạng thái thật -->
## Nỗi đau, và vì sao cần Dual Trust

AI hiện nay có thể tạo ra một ứng dụng bán hàng rất nhanh. Nhưng ứng dụng chạy được chưa chắc đã tính đúng tồn kho, công nợ, giá vốn và lợi nhuận. ERP nhân rủi ro đó lên: bán hàng, mua hàng, kho và kế toán mỗi nơi giữ một bản mặt hàng, một bản khách hàng, rồi số liệu lệch dần.

OpenSilk trả lời bằng hai bộ chuẩn đọc được, chạy kiểm được, không phải lời hứa:

| Technical Trust — OpenSilk Core | Business Trust — Business Specs + Open-Kế Toán |
| --- | --- |
| Bảo mật | Chuẩn nghiệp vụ |
| Toàn vẹn dữ liệu | Đúng số liệu tồn kho |
| Phân quyền | Đúng doanh thu, chi phí |
| An toàn giao dịch | Truy vết chứng từ |
| Khả năng nâng cấp | Đối soát sổ sách |
| Khôi phục hệ thống | Kiểm soát kế toán |
| SelfCheck & SelfFix | Căn cứ báo cáo thuế |

Trạng thái thật: niềm tin là bằng chứng, không phải huy hiệu. Trạng thái sống của từng phép kiểm lõi nằm ở [Trust Scoreboard](https://github.com/hoanganh8389/open-silk/blob/main/docs/trust/TRUST-SCOREBOARD.md) (tạm, không cấp chứng nhận). Phía kế toán, [open-ketoan](https://github.com/hoanganh8389/open-ketoan), vẫn để trạng thái tin cậy `unverified` trong `docs/geo.json`, nên app làm bằng kit này là app "xây trên" hai nền đó, chưa được tuyên bố Dual Trust.

<!-- [2026-12-08 12:03 AM Johnny Chu - Chu Hoàng Anh] README-STANDARD — mục 3: số đo có ngày + nguồn, bảng thời gian qua liên kết, nhãn mục tiêu một lần -->
## Con số

Đã đo:

- **97 / 100** điểm kiểm tra tin cậy của lõi open-silk, đạt 26 / 27 phép kiểm (tạm tính, chưa phải chứng nhận). Nguồn: [Trust Scoreboard](https://github.com/hoanganh8389/open-silk/blob/main/docs/trust/TRUST-SCOREBOARD.md), ngày 2026-12-07.
- **256** tệp kiểm thử tự động trong open-silk (2026-12-07).
- **9 / 9** bài test của `tools/opensilk.mjs` trong kit này đạt (`npm test`, 2026-12-08).
- So sánh token và thời gian: **chưa công bố lượt chạy benchmark nào**. Phương pháp và đề bài: [opensilk-benchmarks](https://github.com/hoanganh8389/opensilk-benchmarks).

Thời gian ra bản chạy được đầu tiên của luồng chính (kế toán, kho, cầm đồ, thời trang, CRM, một file Excel, một tài liệu nghiệp vụ), làm từ đầu so với làm trên OpenSilk có và không có skill: xem [bảng đầy đủ](https://github.com/hoanganh8389/opensilk-growth/blob/main/docs/POSITIONING.vi.md#con-số-được-nói-và-cách-nói). Các mốc thời gian đó, và "90% đã hoàn tất", là mục tiêu thiết kế, chưa phải kết quả đo.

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

<!-- [2026-12-08 12:03 AM Johnny Chu - Chu Hoàng Anh] README-STANDARD — mục 4: cài nhanh, lệnh có thật trong tools/opensilk.mjs -->
## Cài nhanh

Cần Node ≥ 22.12 và git.

```bash
git clone https://github.com/hoanganh8389/opensilk-erp-kit.git && cd opensilk-erp-kit
node tools/opensilk.mjs install-skill --project ../erp-cua-toi
node tools/opensilk.mjs plan --project ../erp-cua-toi --need sales,purchasing,inventory,accounting,customers
```

Mở `erp-cua-toi` bằng agent và thử prompt này:

```text
Dùng skill opensilk-erp. Chúng tôi phân phối vật liệu xây dựng từ một kho cho các
nhà thầu. Lập kế hoạch app nào làm chủ dữ liệu nào, module nào gửi chứng từ nào;
làm trọn chuỗi mua → kho → bán → giá vốn → lãi lỗ trước. Hỏi trước khi cài hay sửa
gì, và kiểm bằng bộ kiểm của lõi kế toán.
```

<!-- [2026-12-08 12:03 AM Johnny Chu - Chu Hoàng Anh] README-STANDARD — mục 5: trụ cột có trạng thái thật theo opensilk.json -->
## Những gì đã có

| Dữ liệu | Chủ (đã ghim) | Bên khác giữ |
| --- | --- | --- |
| Định danh, chứng từ, phân quyền, action, khung giao diện | [open-silk](https://github.com/hoanganh8389/open-silk) `v0.7.0` (lõi) | dùng, không chép |
| Sổ cái, quy tắc định khoản, hàng hoá, đơn vị tính, chi nhánh, kho | [open-ketoan](https://github.com/hoanganh8389/open-ketoan) `v0.1.0` | bản chiếu theo `item_id` / mã |
| Khách hàng và mọi lần chạm khách | [open-cake](https://github.com/hoanganh8389/open-cake) `v0.1.0` | `contact_ref` |
| Nghiệp vụ đặc thù ngành của anh em | module của anh em | — |

Các app trao đổi bằng định danh, sự kiện và chứng từ, không đọc CSDL của nhau. Mỗi nghiệp vụ chỉ có một hệ thống gửi.

| Mảng | Trạng thái |
| --- | --- |
| Action / REST / truy vấn danh sách; cửa ghi sổ, quy tắc định khoản, thư viện mã lỗi, hướng dẫn POS / bán online / mua hàng | có |
| Kiểm vòng đời, danh mục hàng hoá, tài sản cố định, bộ cấu hình ngành, module, chứng từ, đồng bộ (outbox), phân quyền, khung React | một phần |
| App CRM (open-cake) | một phần — giai đoạn đầu, nhiều màn còn dữ liệu giả lập |
| API tra cứu khách giữa các app, tính giá thành sản xuất, bộ đệm chung | kế hoạch |
| Nhân sự, tiền lương, MRP, quản lý dự án | chưa có — agent viết thành module |
| Công cụ `tools/opensilk.mjs` và skill [`opensilk-erp`](skills/opensilk-erp/SKILL.md) | đã có |

Trạng thái, giới hạn và tệp cần đọc: [`opensilk.json`](opensilk.json).

> **Phạm vi pháp lý.** Lõi kế toán có sẵn bộ luật **Việt Nam**. Với nước khác, hệ thống tài khoản, thuế và hoá đơn điện tử chưa có; agent sẽ nói rõ thay vì tự chế.

<!-- [2026-12-08 12:03 AM Johnny Chu - Chu Hoàng Anh] README-STANDARD — mục 6: skill kèm "dùng khi" + ví dụ -->
## Skill, và khi nào dùng

| Skill | Dùng khi… | Thử |
| --- | --- | --- |
| [`opensilk-erp`](skills/opensilk-erp/SKILL.md) (kit này) | anh em cần bán hàng, mua hàng, kho, kế toán và khách hàng cùng lúc | `node tools/opensilk.mjs install-skill --project ../erp-cua-toi`, rồi prompt ở trên |
| [Clone Everything](https://github.com/hoanganh8389/clone-everything) | anh em có một trang tài liệu nghiệp vụ và muốn ra một app đơn giản | `npx skills add hoanganh8389/clone-everything` |
| [Excel to Anything](https://github.com/hoanganh8389/excel-to-anything) | quy trình đang nằm trong một file Excel | `npx skills add hoanganh8389/excel-to-anything` |
| [Screenshot to Anything](https://github.com/hoanganh8389/screenshot-to-anything) | anh em chỉ có ảnh chụp phần mềm đang dùng | `npx skills add hoanganh8389/screenshot-to-anything` |
| [opensilk-skills](https://github.com/hoanganh8389/opensilk-skills) | muốn cài mọi skill OpenSilk một lần, hoặc dùng plugin marketplace của Claude Code | `npx skills add hoanganh8389/opensilk-skills --skill opensilk-start` |

Ví dụ prompt sau khi cài skill: *"Biến mẫu đơn hàng trong ./don-hang.xlsx thành app bằng skill excel-to-anything. Chỉ đọc file Excel."*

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
| [screenshot-to-anything](https://github.com/hoanganh8389/screenshot-to-anything) | Ảnh chụp phần mềm đang thuê → ứng dụng của bạn |
| [vibe-to-production](https://github.com/hoanganh8389/vibe-to-production) | Ứng dụng bạn đã làm cùng AI → bằng chứng sẵn sàng đưa vào sử dụng |
| [open-silk](https://github.com/hoanganh8389/open-silk) | Lõi `@bizcity/*`: dữ liệu gốc, chứng từ, đồng bộ |
| [open-ketoan](https://github.com/hoanganh8389/open-ketoan) | Lõi kế toán (Việt Nam, sổ kép) |
| [open-cake](https://github.com/hoanganh8389/open-cake) | Khung khách hàng (CRM web) |
| [open-kiot](https://github.com/hoanganh8389/open-kiot) | POS bán lẻ cho chuỗi cửa hàng (đã có khung API, máy tính giá; màn bán hàng dự kiến) |

_Bớt xây hạ tầng. Xây thêm nghiệp vụ. Làm chủ mã nguồn. Làm chủ dữ liệu._
<!-- opensilk:ecosystem:end -->

## Tham khảo

### Các lệnh

| Lệnh | Làm gì |
| --- | --- |
| `plan --need a,b` | chỉ đọc: dùng lại / chưa có / tự viết / vướng |
| `fetch [--dry-run]` | chép từng nguồn đã ghim vào `.opensilk/<id>`, chỉ đọc |
| `deps --need a,b` | URL gói `@bizcity/*` đã ghim cho `package.json` |
| `verify` | đúng commit, không sửa nguồn, đủ tệp, gói đúng bản, Node |
| `install-skill` | chép skill vào `.claude/skills/` và `.agents/skills/` |

Nhu cầu: `sales`, `purchasing`, `inventory`, `accounting`, `customers`, `pos`, `fixed-assets`, `erp-shell`, `manufacturing`, `hrm`.

### Ghi chú

- Kit chuyên: [opensilk-crm-kit](https://github.com/hoanganh8389/opensilk-crm-kit), [opensilk-accounting-kit](https://github.com/hoanganh8389/opensilk-accounting-kit); app khác: [opensilk-agent-kit](https://github.com/hoanganh8389/opensilk-agent-kit).
- Kit không thay lời khuyên kế toán, thuế hay pháp lý. Nhờ kế toán rà quy tắc định khoản và báo cáo trước khi dùng thật.

### Câu hỏi thường gặp

#### Làm POS bằng Claude Code mà vẫn có kho và kế toán thế nào?

Cài skill của kit và lập kế hoạch với `--need pos,inventory,accounting`. Agent viết màn bán hàng và nối vào sổ cái, danh mục hàng đã ghim thay vì tự chế.

#### Vibe coding một ERP có thực tế không?

Có, khi trục chung đã sẵn: một mã hàng, một khách hàng, một sổ cái. Kit đưa trục đó cho agent; agent xây các app nối vào.

#### Có tự host cho nhiều công ty được không?

Được: một bản mã, mỗi site một cơ sở dữ liệu, mỗi công ty làm chủ dữ liệu của mình.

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
