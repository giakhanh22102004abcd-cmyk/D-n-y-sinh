# Đặng Gia Khánh · Kiểm chứng kết quả dự án

[Portfolio](https://giakhanh22102004abcd-cmyk.github.io/) · [CV PDF](https://giakhanh22102004abcd-cmyk.github.io/assets/Dang-Gia-Khanh-CV.pdf?v=11) · [Nguồn nghiên cứu đột quỵ](https://github.com/giakhanh22102004abcd-cmyk/stroke-risk-explainer/blob/main/NGUON.md) · [Liên hệ](https://giakhanh22102004abcd-cmyk.github.io/#lien-he)

Tài liệu này chỉ ra cách kiểm tra các con số trong hồ sơ ứng tuyển. Mỗi liên kết GitHub mở đúng phiên bản đã đối chiếu, kể cả khi nhánh chính thay đổi. Các kết quả dưới đây dựa trên báo cáo, bảng số liệu và mã nguồn đã lưu. Lần rà soát ngày 15/12/2026 kiểm tra lại phép tính và phạm vi đo, chưa huấn luyện lại mô hình hay chạy lại toàn bộ kiểm thử.

| Câu hỏi khi đọc hồ sơ | Nên xem |
| --- | --- |
| Mô hình còn hiệu quả khi đổi nguồn dữ liệu? | [Sầu riêng](#1-phân-loại-bệnh-trên-cây-sầu-riêng) · [Nghe Tổ](#3-nghe-tổ) |
| Mức cải thiện được tính so với phương án nào? | [Dự báo doanh thu](#2-dự-báo-doanh-thu-bán-lẻ) · [TTS Manager](#6-tts-manager) |
| Chức năng nào đã được kiểm thử? | [AttendSift AI](#4-attendsift-ai) · [AI-bproduction](#5-ai-bproduction) |
| Khi nào kết quả dễ bị hiểu sai? | [Khánh AI Notebook](#7-khánh-ai-notebook) · [Stroke Risk Explainer](#8-stroke-risk-explainer) |
| Vì sao hai nhịp ép có tổng lực gần nhau lại dồn lực về hai phía? | [M1 trên nộm](#10-m1-đo-lực-ép-bụng-trên-nộm) |

## 1. Phân loại bệnh trên cây sầu riêng

[Dự án trên website](https://giakhanh22102004abcd-cmyk.github.io/#du-an-leaf) · [Nhật ký dự án](https://app.notion.com/p/Ph-n-lo-i-b-nh-l-s-u-ri-ng-1a99a2d450698315b3a981f905a10451) · [Phiên bản mã nguồn `e19fb34d`](https://github.com/giakhanh22102004abcd-cmyk/durian-leaf-disease-classification/tree/e19fb34d4eb142bbc8fa6307c7c0791ecd44e26f)

**Bản 3 phân loại đúng 2.569/2.637 ảnh kiểm thử, tương đương 97,4%.** Nhóm tinh chỉnh ConvNeXt-Tiny cho 16 lớp trên bốn bộ dữ liệu với tổng cộng 13.133 ảnh sau làm sạch. Macro-F1 đạt 0,977 khi mỗi lớp có trọng số như nhau.

| Nguồn | Số ảnh đúng / số ảnh kiểm thử | Độ chính xác |
| --- | ---: | ---: |
| Mendeley v5 | 503 / 523 | 96,2% |
| Vĩnh Long | 928 / 949 | 97,8% |
| DurianLDD | 879 / 892 | 98,5% |
| VNDurLeaf | 259 / 273 | 94,9% |

**Cách kiểm tra.** Cộng tử số và mẫu số của bốn hàng rồi chia hai tổng. Đối chiếu mục `headline` trong [thông số bản 3](https://github.com/giakhanh22102004abcd-cmyk/durian-leaf-disease-classification/blob/e19fb34d4eb142bbc8fa6307c7c0791ecd44e26f/models/durian_v3.json). Với ngưỡng tin cậy 0,76, ứng dụng giữ lại 2.585 ảnh và dự đoán đúng 2.544 ảnh trong số đó. Mức 98,4% chỉ áp dụng cho phần được giữ lại, sau khi loại 52 ảnh.

**Giới hạn.** Cả bốn nguồn đều có ảnh trong tập huấn luyện. Cần thử thêm ở vườn hoặc nguồn ảnh mới. Con số 98,0% của bản 2 được đo trên 1.472 ảnh cũ. Để so sánh công bằng, xem [kết quả trên cùng tập ảnh](https://github.com/giakhanh22102004abcd-cmyk/durian-leaf-disease-classification/blob/e19fb34d4eb142bbc8fa6307c7c0791ecd44e26f/reports/more_data.json) và [phân tích dữ liệu mới](https://github.com/giakhanh22102004abcd-cmyk/durian-leaf-disease-classification/blob/e19fb34d4eb142bbc8fa6307c7c0791ecd44e26f/reports/phan-tich-du-lieu-moi.md). Trên 709 ảnh DurianLDD có nhãn chung, số dự đoán đúng tăng từ 301 lên 698.

## 2. Dự báo doanh thu bán lẻ

[Dự án trên website](https://giakhanh22102004abcd-cmyk.github.io/#du-an-retail) · [Nhật ký dự án](https://app.notion.com/p/D-b-o-doanh-thu-b-n-l-3639a2d4506982d99a64018418438f0f) · [Phiên bản mã nguồn `77129149`](https://github.com/giakhanh22102004abcd-cmyk/Retail-Analytics-Forecasting-main/tree/77129149c0d561ecad8f582ffc13b87a3442ca88)

Nhóm phân tích 646.945 đơn hàng. **Sai số tuyệt đối trung bình theo ngày (MAE) giảm 23,0–24,4%** khi so mô hình kết hợp với cách dùng doanh thu cùng ngày năm trước. Bảng giữ đơn vị tiền tệ của dữ liệu gốc.

| Giai đoạn kiểm định | MAE cùng ngày năm trước | MAE mô hình | Mức giảm |
| --- | ---: | ---: | ---: |
| A · Năm 2022 | 837.704 | 643.700 | 23,2% |
| B · Năm 2021 | 704.202 | 542.232 | 23,0% |
| C · 07/2021–06/2022 | 799.740 | 604.593 | 24,4% |

**Cách kiểm tra.** Lọc [bảng kiểm định](https://github.com/giakhanh22102004abcd-cmyk/Retail-Analytics-Forecasting-main/blob/77129149c0d561ecad8f582ffc13b87a3442ca88/outputs/backtest/backtest_metrics.csv) theo `target = Revenue`. Trong từng kỳ, lấy MAE của `ensemble_calibrated` chia cho MAE của `seasonal_naive`. Mức giảm bằng `100 × (1 − tỉ số)`. Dùng số chưa làm tròn trong CSV. Xem thêm [cách chọn trọng số](https://github.com/giakhanh22102004abcd-cmyk/Retail-Analytics-Forecasting-main/blob/77129149c0d561ecad8f582ffc13b87a3442ca88/outputs/backtest/blend_by_fold.csv) và [phương pháp dự báo](https://github.com/giakhanh22102004abcd-cmyk/Retail-Analytics-Forecasting-main/blob/77129149c0d561ecad8f582ffc13b87a3442ca88/docs/04-phuong-phap-du-bao.md).

**Giới hạn.** Mỗi kỳ dài 365 ngày. Kỳ C trùng sáu tháng với mỗi kỳ A và B, trong khi trọng số của một kỳ được chọn từ hai kỳ còn lại. Vì vậy ba phép đo có dữ liệu chồng lấn. Năm 2022, tổng doanh thu dự báo vẫn thấp hơn thực tế 12,3%. [Báo cáo dự án](https://github.com/giakhanh22102004abcd-cmyk/Retail-Analytics-Forecasting-main/blob/77129149c0d561ecad8f582ffc13b87a3442ca88/docs/05-ket-qua.md) có dự báo 548 ngày, chưa đánh giá trọn khoảng đó. [Danh mục dữ liệu](https://github.com/giakhanh22102004abcd-cmyk/Retail-Analytics-Forecasting-main/blob/77129149c0d561ecad8f582ffc13b87a3442ca88/data/README.md) nêu phạm vi dữ liệu có thể tải để đối chiếu.

## 3. Nghe Tổ

[Dự án trên website](https://giakhanh22102004abcd-cmyk.github.io/#du-an-hive) · [Nhật ký dự án](https://app.notion.com/p/Ph-n-lo-i-m-thanh-t-ong-71f9a2d45069831b8726812e0b46d84c) · [Phiên bản mã nguồn `4711ecf9`](https://github.com/giakhanh22102004abcd-cmyk/beehive-audio-classification/tree/4711ecf91bba69c08fac63520215ba71c43f4db8)

**Khi giữ riêng từng tổ để kiểm tra, AUROC đạt 0,81. Khi giữ riêng cả đợt ghi, chỉ số còn 0,59.** Bản 2.0.0 dùng 118 giờ âm thanh từ 4 tổ trong 2 đợt lấy ong chúa. Trong 1.184 bản ghi theo giờ, 417 bản ghi thuộc giai đoạn mất chúa hoặc chúa mới chưa được đàn chấp nhận.

| Phần được giữ riêng | AUROC sau khi gộp 24 giờ | Khoảng ước lượng theo ngày |
| --- | ---: | ---: |
| Từng tổ | 0,81 | 0,70–0,91 |
| Từng loại máy ghi | 0,69 | 0,56–0,82 |
| Cả đợt ghi | 0,59 | 0,45–0,73 |

**Cách kiểm tra.** Trong [kết quả mô hình](https://github.com/giakhanh22102004abcd-cmyk/beehive-audio-classification/blob/4711ecf91bba69c08fac63520215ba71c43f4db8/reports/final.json), mở `protocols`, đọc trường `own_mark_day` của `hive`, `device` và `cohort`. So sánh `auroc`, `ci_low`, `ci_high`, `n` và `n_alarm`. [Nhật ký huấn luyện](https://github.com/giakhanh22102004abcd-cmyk/beehive-audio-classification/blob/4711ecf91bba69c08fac63520215ba71c43f4db8/reports/nhat_ky_huan_luyen.md) mô tả cách thiết lập mốc âm thanh của từng tổ và gộp điểm theo thời gian.

**Giới hạn.** AUROC đo khả năng xếp giờ có vấn đề cao hơn giờ ổn định. Khi giữ riêng một tổ, dữ liệu huấn luyện vẫn có thể chứa tổ cùng đợt ghi. Khoảng ước lượng khi giữ riêng cả đợt chứa mức ngẫu nhiên 0,50. Cần thêm đợt ghi độc lập trước khi đánh giá khả năng áp dụng tại trại mới.

## 4. AttendSift AI

[Dự án trên website](https://giakhanh22102004abcd-cmyk.github.io/#du-an-attend) · [Nhật ký dự án](https://app.notion.com/p/AttendSift-AI-c0a9a2d450698389949d014128fe06c3) · [Phiên bản mã nguồn `8e283a26`](https://github.com/giakhanh22102004abcd-cmyk/AttendSift-AI/tree/8e283a26d2b0e8a7f78453306e3547b2d151356e)

**Bản ngày 21/10/2026 có 542 kiểm thử đạt và 1 bỏ qua.** Ở chế độ có danh sách nhân sự, Excel có 5 trang tính gồm tin gốc, chấm công, tổng kết, các dòng cần kiểm tra và phần riêng cho cộng tác viên.

**Cách kiểm tra.** Đọc `source_tests_passed` và `source_tests_skipped` trong [bản ghi ngày 21/10](https://github.com/giakhanh22102004abcd-cmyk/AttendSift-AI/blob/8e283a26d2b0e8a7f78453306e3547b2d151356e/docs/verification/chamcongmautrang-2026-10-21-phan-loai.json#L6-L7). [Ca kiểm thử hồi quy](https://github.com/giakhanh22102004abcd-cmyk/AttendSift-AI/blob/8e283a26d2b0e8a7f78453306e3547b2d151356e/tests/test_public_regressions.py#L26-L65) minh họa cách xử lý hai nhân viên trùng tên và kiểm tra tên từng trang tính. [Trình xuất Excel](https://github.com/giakhanh22102004abcd-cmyk/AttendSift-AI/blob/8e283a26d2b0e8a7f78453306e3547b2d151356e/src/utils/excel_export.py#L282-L284) gọi [hàm tạo trang CTV](https://github.com/giakhanh22102004abcd-cmyk/AttendSift-AI/blob/8e283a26d2b0e8a7f78453306e3547b2d151356e/src/utils/personnel_excel.py#L52) khi bật chế độ nhân sự.

**Giới hạn.** [Hướng dẫn kiểm thử](https://github.com/giakhanh22102004abcd-cmyk/AttendSift-AI/blob/8e283a26d2b0e8a7f78453306e3547b2d151356e/docs/TESTING.md#L5) còn ghi 429/429 cho ngày 18/10, một lần chạy khác. Các con số kiểm thử phần mềm chưa cho biết tỉ lệ trích xuất đúng tin nhắn hay số giờ tiết kiệm. Dòng chưa rõ người nhận công cần được nhân sự xác minh.

## 5. AI-bproduction

[Dự án trên website](https://giakhanh22102004abcd-cmyk.github.io/#du-an-video) · [Nhật ký dự án](https://app.notion.com/p/AI-bproduction-6369a2d4506982c6b500813897f9d177) · [Phiên bản mã nguồn `1c731174`](https://github.com/giakhanh22102004abcd-cmyk/AI-bproduction/tree/1c731174b21e6edbafdd672b9ce66dd4ae856861)

**Phiếu yêu cầu hỗ trợ 9 loại video bằng tiếng Việt, Nhật và Anh.** Phiên bản ngày 04/12/2026 có 60 câu hỏi dùng chung. Mỗi loại được gán 24–28 câu trước khi áp dụng điều kiện hiển thị.

| Nội dung | Cách kiểm tra |
| --- | --- |
| Biểu mẫu | Đếm các phần tử `loai`, `cau_hoi` trong [bộ câu hỏi](https://github.com/giakhanh22102004abcd-cmyk/AI-bproduction/blob/1c731174b21e6edbafdd672b9ce66dd4ae856861/web-b-productions/cau_hoi.json) và đọc [danh sách ngôn ngữ](https://github.com/giakhanh22102004abcd-cmyk/AI-bproduction/blob/1c731174b21e6edbafdd672b9ce66dd4ae856861/web-b-productions/web/ngon-ngu.js#L10) |
| 32 loại lỗi | Trong [mã rà soát](https://github.com/giakhanh22102004abcd-cmyk/AI-bproduction/blob/1c731174b21e6edbafdd672b9ce66dd4ae856861/OpenMontage/workshop/control.py), có 28 mã trực tiếp và [4 mã dùng chung một vòng lặp](https://github.com/giakhanh22102004abcd-cmyk/AI-bproduction/blob/1c731174b21e6edbafdd672b9ce66dd4ae856861/OpenMontage/workshop/control.py#L234-L239). Kiểm tra hai mức `block` và `warn` |
| 5 tiêu chí duyệt cảnh | Xem `CRITERIA` trong [mã kiểm định](https://github.com/giakhanh22102004abcd-cmyk/AI-bproduction/blob/1c731174b21e6edbafdd672b9ce66dd4ae856861/OpenMontage/workshop/quality.py) để đối chiếu sản phẩm, chuyển động, chữ, tính nhất quán và yêu cầu của cảnh |
| 182 kiểm thử web đạt, 3 bỏ qua | [Kết quả ngày 05/12/2026](https://github.com/giakhanh22102004abcd-cmyk/AI-bproduction/blob/1c731174b21e6edbafdd672b9ce66dd4ae856861/README.md#L381-L384) ghi lần chạy trên SQLite tạm. Ba ca đọc mã QR cần OpenCV theo [hướng dẫn của web](https://github.com/giakhanh22102004abcd-cmyk/AI-bproduction/blob/1c731174b21e6edbafdd672b9ce66dd4ae856861/web-b-productions/README.md#L415) |

**Giới hạn.** [Báo cáo rà soát](https://github.com/giakhanh22102004abcd-cmyk/AI-bproduction/blob/1c731174b21e6edbafdd672b9ce66dd4ae856861/docs/DANH_GIA.md#L32-L48) dùng mô phỏng cuộc gọi Vertex AI. Những phép thử này chưa đo chất lượng phim, chi phí mỗi lần dựng hay số vòng chỉnh sửa với khách hàng.

## 6. TTS Manager

[Dự án trên website](https://giakhanh22102004abcd-cmyk.github.io/#du-an-intern) · [Nhật ký dự án](https://app.notion.com/p/TTS-Manager-Qu-n-l-th-c-t-p-sinh-3d09a2d450698201a56681a1526034eb) · [Phiên bản mã nguồn `5ffd3593`](https://github.com/giakhanh22102004abcd-cmyk/D-n-HR-Hoanh-/tree/5ffd35931f748595f1c2be519a29f9c43e0cb39d)

**379 ca mô phỏng cho thấy lỗi đếm thừa buổi ở người dừng thực tập sớm.** Sau khi giới hạn phép đếm tại ngày dừng, cả ba trường kết quả khớp với bộ tính độc lập trên cùng 20.000 ca.

| Trường đối chiếu | Trước sửa | Sau sửa |
| --- | ---: | ---: |
| Ngày kết thúc | 20.000/20.000 | 20.000/20.000 |
| Số buổi cần hoàn thành | 20.000/20.000 | 20.000/20.000 |
| Số buổi đã làm | 19.621/20.000 | 20.000/20.000 |

**Cách kiểm tra.** [Báo cáo tháng 12/2026](https://github.com/giakhanh22102004abcd-cmyk/D-n-HR-Hoanh-/blob/5ffd35931f748595f1c2be519a29f9c43e0cb39d/kiem-chung/KET-QUA.md#L5-L35) ghi cách chạy lại trên bản web, bản máy tính và Apps Script. [Trình sinh ca](https://github.com/giakhanh22102004abcd-cmyk/D-n-HR-Hoanh-/blob/5ffd35931f748595f1c2be519a29f9c43e0cb39d/kiem-chung/tao-ca.py#L6) dùng hạt giống `20261207`. So sánh [mốc ngày dừng trong Code.gs](https://github.com/giakhanh22102004abcd-cmyk/D-n-HR-Hoanh-/blob/5ffd35931f748595f1c2be519a29f9c43e0cb39d/apps-script/Code.gs#L366-L376) với [bộ tính viết riêng bằng Python](https://github.com/giakhanh22102004abcd-cmyk/D-n-HR-Hoanh-/blob/5ffd35931f748595f1c2be519a29f9c43e0cb39d/kiem-chung/bo-tinh-doc-lap.py#L64-L84).

**Giới hạn.** Các bản dùng chung 20.000 ca giả lập và cùng đầu vào ngày nghỉ. Cần thử Code.gs 1.14.1 trên bảng tính thật. [Dự báo nhân sự 12 tuần](https://github.com/giakhanh22102004abcd-cmyk/D-n-HR-Hoanh-/blob/5ffd35931f748595f1c2be519a29f9c43e0cb39d/web/app.js#L401-L402) tính số người theo lịch vào và kết thúc đã nhập, nên phụ thuộc vào mức độ cập nhật của hồ sơ.

## 7. Khánh AI Notebook

[Dự án trên website](https://giakhanh22102004abcd-cmyk.github.io/#du-an-pdf) · [Nhật ký dự án](https://app.notion.com/p/Kh-nh-AI-Notebook-2759a2d4506982cca336811d545effdb) · [Phiên bản mã nguồn `19892d57`](https://github.com/giakhanh22102004abcd-cmyk/aio-main-/tree/19892d57ececb566a8671412f6ca800921bee2a5)

**Tìm trong PDF mẫu 200 trang mất 1.226 ms ở lần đầu và 4,04 ms khi dùng lại chỉ mục.** Đây là trung vị của 7 lượt đo trên Windows 11, Python 3.11.9, PyMuPDF 1.24.0, Streamlit 1.35.0. Lần đầu bao gồm cả phân tích tệp và lập chỉ mục cho 840 đoạn văn.

| Loại câu hỏi | Số câu | Kết quả |
| --- | ---: | --- |
| Theo tên mục | 26 | Mở đúng mục ở vị trí đầu với 25/26 câu |
| Theo nội dung | 27 | Recall@5 đạt 0,660 và MRR đạt 0,796 |
| Câu tự nhiên | 20 | 12/20 câu có đoạn liên quan trong 5 kết quả đầu |
| Tài liệu không có đáp án | 10 | 6/10 câu được xử lý đúng, 4 câu còn trả về đoạn trùng từ |

**Cách kiểm tra.** Đối chiếu [bảng thời gian ngày 05/12](https://github.com/giakhanh22102004abcd-cmyk/aio-main-/blob/19892d57ececb566a8671412f6ca800921bee2a5/docs/BENCHMARK.md#L5-L31) với [mã đo tốc độ](https://github.com/giakhanh22102004abcd-cmyk/aio-main-/blob/19892d57ececb566a8671412f6ca800921bee2a5/scripts/benchmark.py). [Bộ 83 câu hỏi](https://github.com/giakhanh22102004abcd-cmyk/aio-main-/blob/19892d57ececb566a8671412f6ca800921bee2a5/scripts/evaluate_questions.json) và [kết quả ngày 07/12](https://github.com/giakhanh22102004abcd-cmyk/aio-main-/blob/19892d57ececb566a8671412f6ca800921bee2a5/docs/BENCHMARK.md#L39-L51) dùng các PDF mẫu do dự án tự dựng. Recall@5 đo phần đoạn liên quan xuất hiện trong năm kết quả đầu. MRR đo thứ hạng nghịch đảo trung bình của kết quả đúng đầu tiên.

**Giới hạn.** Mỗi lượt hỏi áp dụng cho tệp đang chọn và cần PDF có lớp chữ. [Nhật ký kiểm thử](https://github.com/giakhanh22102004abcd-cmyk/aio-main-/blob/19892d57ececb566a8671412f6ca800921bee2a5/CHANGELOG.md#L90-L92) ghi 506 ca đạt, 1 bỏ qua và độ phủ dòng mã 96,6%. Độ phủ mô tả phần mã được chạy trong kiểm thử, còn chất lượng tra cứu được đánh giá bằng các câu hỏi có nhãn.

## 8. Stroke Risk Explainer

[Dự án trên website](https://giakhanh22102004abcd-cmyk.github.io/#du-an-health) · [Nhật ký dự án](https://app.notion.com/p/Stroke-Risk-Explainer-f539a2d45069836bbbc0014ea7b398a5) · [Phiên bản mã nguồn `3ee4736c`](https://github.com/giakhanh22102004abcd-cmyk/stroke-risk-explainer/tree/3ee4736c0221f10983fa7397618dc5d52da14116)

**Bài toán nghiên cứu là xếp hạng hồ sơ theo tiền sử đột quỵ tự khai trong khảo sát Hoa Kỳ.** Nhóm dùng 647.463 hồ sơ các năm 2019, 2021 và 2023 để phát triển mô hình, sau đó phân tích 162.637 hồ sơ đủ điều kiện của năm 2025. Kết quả dưới đây dùng cùng ngưỡng điểm 3,5% và chưa áp trọng số khảo sát.

| Nhóm | Hồ sơ đạt ngưỡng | Có tiền sử tự khai trong nhóm đạt ngưỡng / tổng có tiền sử | Độ nhạy | Tỉ lệ có tiền sử trong nhóm đạt ngưỡng |
| --- | ---: | ---: | ---: | ---: |
| Toàn bộ 162.637 người | 56.803 | 5.125 / 6.396 | 80,1% | 9,0% |
| 83.382 người đang đi làm | 12.715 | 676 / 1.224 | 55,2% | 5,3% |

**Cách kiểm tra.** Trong [bảng theo tình trạng việc làm](https://github.com/giakhanh22102004abcd-cmyk/stroke-risk-explainer/blob/3ee4736c0221f10983fa7397618dc5d52da14116/reports/tables/test_2025_by_employment.csv), so sánh hai mẫu số. Với toàn bộ mẫu, độ nhạy bằng `5.125 / 6.396`. Tỉ lệ có tiền sử trong nhóm đạt ngưỡng bằng `5.125 / 56.803`. [Kết quả có trọng số khảo sát](https://github.com/giakhanh22102004abcd-cmyk/stroke-risk-explainer/blob/3ee4736c0221f10983fa7397618dc5d52da14116/reports/tables/test_2025_weighted.csv) cho độ nhạy 77,4% trên toàn mẫu. Xem thêm [quy trình kiểm định](https://github.com/giakhanh22102004abcd-cmyk/stroke-risk-explainer/blob/3ee4736c0221f10983fa7397618dc5d52da14116/docs/02_huan_luyen_va_kiem_dinh.md) và [mô tả mô hình](https://github.com/giakhanh22102004abcd-cmyk/stroke-risk-explainer/blob/3ee4736c0221f10983fa7397618dc5d52da14116/reports/model_card.md).

**Giới hạn.** Nhóm đã xem kết quả năm 2025 trước lần điều chỉnh quy tắc cuối. Mẫu khảo sát tại Hoa Kỳ chưa đủ để suy rộng sang người lao động Việt Nam. Dự án chỉ minh họa phân tích dữ liệu và giải thích điểm mô hình, không dùng để dự báo đột quỵ tương lai, chẩn đoán hoặc ra quyết định y khoa.

## 9. YOLO11 phát hiện người và vùng đầu

[Dự án trên website](https://giakhanh22102004abcd-cmyk.github.io/#du-an-yolo) · [Bài thực hành trên Notion](https://app.notion.com/p/YOLO11-ph-t-hi-n-ng-i-v-u-9229a2d45069824bb3a48124e712a372)

Dự án thứ chín là bài thực hành thị giác máy tính về phát hiện người, vùng đầu và ước lượng khoảng cách tương đối. Hiện chỉ có bài trên Notion. Hồ sơ chưa công bố kho mã, tập đánh giá hay bảng kết quả có thể đối chiếu, nên chưa nêu độ chính xác, tốc độ hoặc sai số khoảng cách.

## 10. M1 đo lực ép bụng trên nộm

[Hồ sơ dự án](https://giakhanh22102004abcd-cmyk.github.io/#du-an-m1) · [Mô hình 3D](https://giakhanh22102004abcd-cmyk.github.io/tn03/#cau-tao) · [So sánh các nhịp](https://giakhanh22102004abcd-cmyk.github.io/tn03/#du-lieu) · [Mã nguồn website](https://github.com/giakhanh22102004abcd-cmyk/giakhanh22102004abcd-cmyk.github.io/tree/main/tn03)

**Nguồn số liệu.** Nhóm học sinh TN03 ghi 17 nhịp ép trên nộm ngày 21/12/2026, sau đợt rà soát ngày 15/12 nêu ở đầu tài liệu. Tôi hỗ trợ kỹ thuật cho nhóm học sinh TN03 về mô hình 3D, biểu đồ và giao diện đọc dữ liệu qua USB. Các số dưới đây lấy từ [Phụ lục IIIa, Bảng 6, trang 11 của tệp PDF](https://github.com/giakhanh22102004abcd-cmyk/giakhanh22102004abcd-cmyk.github.io/blob/b2c57852ba9adbcfd2ed085ef86156fcc4b61889/tn03/docs/bao-cao.pdf#page=11).

| Nhịp | Gối trái | Gối phải | Tổng lực tại đỉnh | Vị trí hợp lực ước tính so với tâm |
| --- | ---: | ---: | ---: | ---: |
| R03 | 19,48 N | 45,14 N | 64,62 N | +5,16 mm về bên phải |
| R10 | 51,62 N | 17,95 N | 69,56 N | −6,29 mm về bên trái |

**Cách kiểm tra.** Tìm R03 và R10 trong [bảng 17 đỉnh lực](https://github.com/giakhanh22102004abcd-cmyk/giakhanh22102004abcd-cmyk.github.io/blob/b2c57852ba9adbcfd2ed085ef86156fcc4b61889/tn03/data/bang-6.csv). Cột `total_N` cho thấy tổng lực chỉ chênh **69,56 − 64,62 = 4,94 N**. Ở R03, gối phải chịu lực lớn hơn. Ở R10, gối trái chịu lực lớn hơn. Theo cột `ex_mm`, hai vị trí hợp lực ước tính cách nhau **5,16 − (−6,29) = 11,45 mm**. Từng cột được làm tròn riêng nên tổng hai giá trị hiển thị ở R10 cao hơn tổng lực ghi trong báo cáo 0,01 N.

**Giới hạn.** Hai kênh lực chưa được hiệu chuẩn riêng. Khoảng cách 11,45 mm mô tả hai vị trí hợp lực ước tính trên tấm ép. Nhóm chưa đo chuyển động của bàn tay hay xác lập mức lực an toàn trên người. [Giao diện USB](https://giakhanh22102004abcd-cmyk.github.io/tn03/docs/ket-noi-m1.pdf#page=2) mới được kiểm thử bằng cổng mô phỏng.

---

[Đặng Gia Khánh](https://giakhanh22102004abcd-cmyk.github.io/) · [Liên hệ](https://giakhanh22102004abcd-cmyk.github.io/#lien-he) · [GitHub](https://github.com/giakhanh22102004abcd-cmyk)
