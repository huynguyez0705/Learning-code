# Bài 038: Danh mục khoá học, địa chỉ URL làm nguồn sự thật

Ngày học 19, bài 1/1, cấp 3, chủ đề CSS: Định vị & quản lý layer (ứng dụng danh mục khoá học), độ khó ★★★★, thời gian ước tính 45 phút.

> **Bài này phải chạy qua server** vì dùng `fetch` đọc file JSON: trong `daily-css-js` chạy `python -m http.server`, rồi mở `http://localhost:8000/bai-038-danh-muc-khoa-hoc/starter/index.html` (mở bằng `file://` thì `fetch` bị chặn). Chạy `npm run dev` trong `daily-css-js` để Tailwind sinh `build/tailwind.css`. Bạn làm bằng Tailwind, lời giải trong `solution/` viết bằng CSS thuần.
>
> **Lưu dữ liệu:** bài này **không** dùng `localStorage`. Trạng thái bộ lọc nằm ngay trên **thanh địa chỉ** (`?q=css&cap=co-ban&cap=nang-cao&khoa=3`): tải lại trang hay gửi đường dẫn cho người khác là họ thấy đúng bộ lọc đó. Danh sách khoá học nằm trong `khoa-hoc.json` (đã có sẵn trong cả `starter/` lẫn `solution/`).

## Mục tiêu

- Đọc trạng thái từ địa chỉ trang bằng `new URLSearchParams(location.search)`, kể cả tham số **lặp nhiều lần** (`?cap=a&cap=b`) bằng `getAll`, và tự sửa giá trị lạ về mặc định.
- Ghi trạng thái ngược lại lên địa chỉ: lọc cấp độ dùng `history.pushState` (thêm một mục lịch sử), gõ tìm kiếm dùng `history.replaceState` (ghi đè mục hiện tại, không làm đầy lịch sử).
- Bấm nút Back/Forward của trình duyệt thì danh sách **và cả ô lọc** (ô tìm, các chip) phải quay về đúng trạng thái cũ, nhờ sự kiện `popstate`.
- Làm menu "Chia sẻ" bằng `absolute top-full right-0` mà **không bị cắt** bởi thẻ cha `overflow-hidden`.
- Làm ngăn kéo chi tiết trượt từ phải vào (`fixed` + `translate-x-full`), mở được bằng chính địa chỉ `?khoa=3`, đóng bằng Esc, trả focus về nút đã mở.

## Kết quả mong đợi

Nền sáng, thanh trên cùng dính ở đầu trang (kính mờ): tiêu đề "Danh mục khoá học", dòng trạng thái "8 / 8 khoá học", ô tìm kiếm và ba chip Cơ bản, Trung cấp, Nâng cao (chọn được nhiều chip). Phía dưới là lưới thẻ khoá học, mỗi thẻ có dải gradient (xanh ngọc, xanh dương, hồng cam theo cấp), tên khoá, giảng viên, học phí, nút "Chi tiết" và nút "Chia sẻ". Bấm "Chia sẻ" thì một hộp nhỏ nổi ngay dưới nút, **tràn ra ngoài đáy thẻ** nhưng vẫn thấy đủ, hiện đường dẫn riêng của khoá. Bấm "Chi tiết" thì ngăn kéo trượt vào từ bên phải, nền phía sau tối đi và không bấm được. Mọi thao tác đổi địa chỉ trên thanh URL; bấm Back thì mọi thứ quay lại.

## Tư duy

**Địa chỉ trang là một cái "state" mà người dùng nhìn thấy và mang đi được.** Bài 034 bạn đã ghi số trang vào URL. Bài này làm cả bộ lọc: thay vì giữ `state` trong biến rồi vẽ, hãy coi URL là nguồn sự thật. Quy trình luôn là hai chiều: **URL → `state` → giao diện** (khi mở trang và khi bấm Back) và **thao tác của người dùng → `state` → URL** (khi lọc). Viết thành hai hàm tách bạch (`docUrl` và `ghiUrl`) thì không bị rối.

**`getAll` và `append`: một khoá, nhiều giá trị.** Chip cấp độ là ô tích (`checkbox`), chọn được nhiều. Địa chỉ biểu diễn nó là `?cap=co-ban&cap=nang-cao`. `params.get('cap')` chỉ trả về cái đầu tiên; muốn lấy đủ phải dùng `getAll('cap')` (trả mảng, rỗng nếu không có). Khi ghi thì dùng `append` (thêm tiếp), còn `set` sẽ **ghi đè** mọi giá trị cũ của khoá đó.

**Bẫy 1: `pushState` không bắn `popstate`, và `popstate` không tự sửa ô lọc.** `popstate` chỉ xảy ra khi người dùng bấm Back/Forward. Lúc đó địa chỉ đã đổi nhưng **các ô trên trang còn nguyên** như cũ: chip vẫn tích, ô tìm vẫn có chữ. Nếu bạn chỉ vẽ lại danh sách, danh sách đúng nhưng ô lọc nói dối. Phải có thêm bước đưa `state` ngược về ô lọc (`dongBoForm`). Bước 6 cố tình để bạn gặp lỗi này trước.

**Bẫy 2: gõ chữ mà `pushState` mỗi phím.** Gõ "javascript" 10 chữ là 10 mục lịch sử, bấm Back phải bấm 10 lần. Với ô tìm kiếm dùng `replaceState` (sửa mục hiện tại). Với bấm chip, mỗi lần chọn là một "quyết định", dùng `pushState`. Thêm một chốt: nếu địa chỉ mới giống hệt địa chỉ hiện tại thì **không ghi gì** (sự kiện `change` của ô tìm bắn thêm khi rời ô, sẽ sinh mục trùng).

**Bẫy 3 (CSS): `overflow-hidden` cắt luôn cả con "chui ra ngoài".** Thẻ khoá học có `overflow-hidden` để dải gradient ở đầu thẻ bo góc theo thẻ. Nhưng `overflow-hidden` cắt **mọi thứ** vượt khung, kể cả menu `absolute` bạn muốn thò ra dưới đáy thẻ. Bạn sẽ thấy menu chỉ hiện nửa hộp. Tưởng tượng một khung ảnh có kính: cái gì nhô ra khỏi khung đều bị che. Cách chữa không phải là `z-index` (vô dụng, đây là cắt chứ không phải che): bỏ `overflow-hidden` ở thẻ cha và tự bo góc trên cho dải gradient bằng `rounded-t-2xl`. Chỗ cần cắt chỉ là dải ảnh, không phải cả thẻ.

**`top-full` nghĩa là gì?** `top-full` là `top: 100%`: mép **trên** của menu đặt đúng vào mép **dưới** của phần tử cha có `relative` (ở đây là `div` bọc nút Chia sẻ). Kết hợp `right-0` thì mép phải của menu trùng mép phải của cha. `mt-2` chừa một khe nhỏ.

**Ngăn kéo: trượt bằng `translate`, ẩn khỏi bàn phím bằng `inert`.** Ngăn kéo luôn có mặt trong trang, chỉ bị đẩy ra ngoài màn hình bằng `translate-x-full` (dịch sang phải đúng 100% bề rộng của nó). Khi mở, `data-open:translate-x-0` đưa nó về chỗ cũ. Nhưng "nằm ngoài màn hình" không có nghĩa là bàn phím không vào được: Tab vẫn nhảy tới nút trong ngăn kéo đang đóng. Giải pháp từ bài 003 và 018: thuộc tính `inert`. Ngược lại, khi ngăn kéo mở thì phần nội dung chính cũng đặt `inert` để Tab không chui ra sau nền tối.

## Phân chia trách nhiệm CSS và JS

| Tailwind (CSS) | JS |
|---|---|
| `translate-x-full` và `data-open:translate-x-0` làm ngăn kéo trượt | `drawer.toggleAttribute('data-open', mo)` |
| `data-open:visible data-open:opacity-100` cho nền tối (đã điền sẵn) | `backdrop.toggleAttribute('data-open', mo)` |
| `absolute top-full right-0 z-20 mt-2` định vị menu chia sẻ | `share.toggleAttribute('data-open', mo)` và `aria-expanded` |
| `group-data-open/share:visible` hiện menu (đã điền sẵn) | không làm gì |
| `has-[:checked]:bg-teal-600` đổi màu chip (đã điền sẵn) | `box.checked = ...` khi đồng bộ từ URL |
| `data-[cap=...]:from-*` màu gradient theo cấp | `thumb.dataset.cap = khoa.cap` |
| `rounded-t-2xl` bo góc trên dải gradient | không làm gì |
| `group-data-[state=error]/app:block` khung lỗi | `app.dataset.state = 'error'` |

JS không thêm hoặc gỡ class, không đặt `style.transform`, không tìm phần tử bằng class (chỉ `data-*` và tên `name`). JS chỉ ghi **trạng thái** (`data-open`, `data-state`, `data-cap`, `inert`, `hidden`) và chữ.

## Ôn lại

- Bài 034 (`bai-034-sach-anh-lat-trang`): `URLSearchParams`, `history.pushState`, `popstate`, `fetch` + `response.ok`, `async`/`await`.
- Bài 003 và bài 018 (`bai-003-hop-thoai-xac-nhan`, `bai-018-ket-sat-ma-pin`): `inert`, trả focus, `fixed inset-y-0` và lớp nền tối.
- Bài 030 (`bai-030-quan-ly-tep-chuot-phai`): `fixed`, `z-50`, bẫy `z-index` bị stacking context chặn; bài này `z-40` cho ngăn kéo, `z-30` cho nền tối, `z-10` cho thanh trên cùng.
- Bài 037 (`bai-037-ban-tin-may-chu-du-phong`): `has-[:checked]:`, `sr-only`, `group/app` + `group-data-[state=...]/app:`.
- Bài 026 và 022 (`bai-026-lat-the-ghep-cap`, `bai-022-so-cong-thuc`): `template` + `cloneNode(true)` + `replaceChildren(...)`, `data-[...]:`, `overflow-hidden`/`overflow-clip`.
- Bài 029 và bài 025 (`bai-029-dem-nguoc-su-kien`, `bai-025-vi-chi-tieu-kinh-mo`): `Intl.NumberFormat`, `toggleAttribute(tên, force)`.

## Gợi ý từng bước

> Starter đã điền sẵn: toàn bộ khung trang (nền, thanh trên cùng dính `sticky top-0 z-10 backdrop-blur-md`, ô tìm, ba chip với `has-[:checked]:...` và `sr-only` cho ô tích), khung lỗi, câu "không có kết quả", lưới `grid sm:grid-cols-2 md:grid-cols-3`, lớp nền tối (`fixed inset-0 z-30 ... data-open:visible data-open:opacity-100`), phần nội dung bên trong ngăn kéo và khung vị trí `fixed inset-y-0 right-0 z-40 w-full max-w-md`, toàn bộ `<template>` thẻ khoá học (dải gradient theo `data-cap`, nút Chi tiết, nút Chia sẻ, nội dung menu kèm `group-data-open/share:visible`). Phần bạn tự làm: trượt ngăn kéo, định vị menu chia sẻ, bo góc dải gradient, và toàn bộ JS. **Lưu ý:** cho tới bước 1, ngăn kéo hiện lù lù ở nửa phải màn hình vì chưa có `translate-x-full`; đó là bình thường.

1. **Ngăn kéo trượt ra ngoài.** **Bạn làm:** thẻ `<aside data-drawer>`: thêm `translate-x-full data-open:translate-x-0`. Kiểm tra: ngăn kéo biến mất khỏi màn hình; trong DevTools gắn tay `data-open` vào `aside` thì nó trượt vào trong 0,3 giây; bật giảm chuyển động (Rendering, Emulate CSS prefers-reduced-motion) thì hiện ngay không trượt.

2. **JS: nạp dữ liệu.** **Bạn làm:** toàn bộ JS. Mục tiêu: `async function layJson(url)` gọi `fetch`, ném lỗi nếu `!response.ok`, trả về `response.json()`; `async function taiDuLieu()` đặt `app.dataset.state = 'loading'`, `await layJson('khoa-hoc.json')` trong `try`/`catch`, gán `state.khoaHoc`, rồi đặt `ready` hoặc `error`. Kiểm tra: đổi tên file JSON thành sai thì khung đỏ hiện ra; đúng tên thì `console.log(state.khoaHoc.length)` ra 8.

3. **JS: dựng thẻ.** **Bạn làm:** toàn bộ JS. Mục tiêu: `veDanhSach()` nhân bản `template` (`cloneNode(true)`), gán chữ, `thumb.dataset.cap`, `detail.dataset.id`, giá bằng `Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' })`, đường dẫn riêng cho `[data-link]` bằng `new URLSearchParams({ khoa: id })`, rồi `grid.replaceChildren(...cards)`; bật `empty` bằng `toggleAttribute('hidden', ...)` khi không có kết quả; ghi số kết quả vào dòng trạng thái. API mới `new URLSearchParams({ khoa: id })` (truyền **object**) khác `new URLSearchParams(location.search)` (truyền chuỗi): cả hai tạo ra đối tượng tham số, `toString()` cho `khoa=3`. Kiểm tra: 8 thẻ hiện ra, dải màu đổi theo cấp, giá dạng `290.000 ₫`.

4. **JS: địa chỉ → state.** **Bạn làm:** toàn bộ JS. Mục tiêu: `docUrl()` đọc `q` (`get` trả `null` khi vắng, nên dùng `|| ''`), `cap` (`getAll` rồi `filter` bằng `includes` giữ giá trị hợp lệ), `khoa` (`Number(...)` rồi `Number.isInteger`; chú ý `Number(null)` ra `0`). Thêm `layDanhSach()` lọc theo `state.cap` (rỗng nghĩa là lấy hết) và `state.q` (không phân biệt hoa thường bằng `toLocaleLowerCase('vi')`). Gọi `docUrl()` trước `taiDuLieu()`. Kiểm tra: mở `?cap=nang-cao` thấy 2 khoá; `?cap=abc` thấy cả 8; `?q=css` thấy khoá có chữ css.

5. **JS: state → địa chỉ.** **Bạn làm:** toàn bộ JS. Mục tiêu: `ghiUrl(cheDo)` dựng `URLSearchParams` rỗng, `set('q')`, `append('cap')` cho từng giá trị, `set('khoa')`; ghép `location.pathname + '?' + chuoi` (bỏ dấu `?` khi rỗng); nếu trùng địa chỉ hiện tại thì `return`; `'thay'` gọi `history.replaceState(null, '', url)`, ngược lại `history.pushState(null, '', url)`. Nối sự kiện `input` (ô tìm, `'thay'`) và `change` (chip, `'day'`) ở `form`, nhớ bỏ qua đúng `event.target.name`. Cũng gắn `submit` với `preventDefault` để Enter không tải lại trang. Kiểm tra: gõ 5 chữ vào ô tìm, `history.length` trong Console chỉ tăng nhiều nhất 1; tích chip thì địa chỉ có `cap=...` và tăng 1 mục.

6. **JS: Back/Forward, và cái bẫy ô lọc.** **Bạn làm:** toàn bộ JS. Trước hết chỉ viết `window.addEventListener('popstate', ...)` gọi `docUrl()` rồi `veDanhSach()`. Thử: tích chip "Cơ bản", rồi bấm Back: danh sách trở về đủ 8 khoá **nhưng chip "Cơ bản" vẫn sáng**. Sau đó viết `dongBoForm()` (gán `form.elements.q.value`, và `box.checked = state.cap.includes(box.value)` cho từng ô) và gọi nó trong `popstate` cùng ở lần khởi động. Kiểm tra: Back/Forward qua ba trạng thái, chip và ô tìm luôn khớp với danh sách.

7. **Menu chia sẻ và cái bẫy cắt.** **Bạn làm:** (a) thẻ `<div data-share-menu>` trong `<template>`: thêm `absolute top-full right-0 z-20 mt-2`; (b) thẻ `<div data-thumb>`: thêm `rounded-t-2xl`; (c) **gỡ** `overflow-hidden` ở thẻ `<li data-card>` (làm sau khi đã thấy bẫy). Trình tự: làm (a) và dùng DevTools gắn tay `data-open` vào `div[data-share]`: menu hiện nhưng **bị cắt ở đáy thẻ**. Thử tăng `z-index` lên `z-50`: vẫn cắt. Rồi làm (c) thì menu hiện đủ nhưng dải gradient không còn bo góc ở đỉnh; làm (b) để bo lại. Phần JS: `datChiaSe(share, mo)` (`toggleAttribute` + `setAttribute('aria-expanded', String(mo))`), `dongChiaSe()` trả về menu đang mở, uỷ quyền `click` trên `document` (bấm nút Chia sẻ thì đóng cái cũ rồi đảo cái này; bấm ra ngoài thì đóng) và `keydown` Esc đóng menu rồi trả focus về nút Chia sẻ. Kiểm tra: mở menu ở thẻ cuối hàng, bấm sang thẻ khác thì menu cũ tự đóng.

8. **JS: ngăn kéo theo địa chỉ.** **Bạn làm:** toàn bộ JS. Mục tiêu: `apDungNgan()` tìm khoá theo `state.khoa` bằng `find`; có thì điền nội dung ngăn kéo, đặt `app.inert`, `drawer.inert`, `data-open` cho ngăn kéo và nền tối rồi `focus()` nút đóng; không có thì ngược lại và `focus()` về đúng nút `[data-detail][data-id="..."]` đã mở (nhớ `state.nutMo`, vì thẻ bị dựng lại mỗi lần lọc nên không giữ tham chiếu nút). Bấm Chi tiết → `state.khoa`, `ghiUrl('day')`, `apDungNgan()`; nút đóng, nền tối và Esc → `dongNgan()`. Gọi `apDungNgan()` cả trong `popstate` và sau khi nạp xong dữ liệu để `?khoa=3` mở sẵn ngăn kéo. Giá trị lạ như `?khoa=99` phải tự bị xoá khỏi địa chỉ bằng `ghiUrl('thay')`. Kiểm tra: mở Chi tiết → Back thì ngăn kéo đóng, Forward thì mở lại; Tab không ra sau nền tối.

### Bảng tra nhanh Tailwind và CSS

| Tailwind | CSS tương ứng |
|---|---|
| `translate-x-full` | `transform: translateX(100%)` (đi theo bề rộng của chính phần tử) |
| `data-open:translate-x-0` | `.drawer[data-open] { transform: translateX(0) }` |
| `top-full` | `top: 100%` |
| `right-0` | `right: 0` |
| `absolute top-full right-0 z-20 mt-2` | `position: absolute; top: 100%; right: 0; z-index: 20; margin-top: 0.5rem` |
| `rounded-t-2xl` | `border-radius: 1rem 1rem 0 0` |
| `overflow-hidden` | `overflow: hidden` (cắt cả con `absolute` chui ra ngoài) |
| `inset-y-0` | `top: 0; bottom: 0` |
| `group-data-open/share:visible` | `.share[data-open] .share-menu { visibility: visible }` |
| `has-[:checked]:bg-teal-600` | `.chip:has(.chip-input:checked) { background-color: #0d9488 }` |

## Tự kiểm tra

- [ ] Mở trang: 8 thẻ, dòng trạng thái "8 / 8 khoá học".
- [ ] Mở `?cap=nang-cao&cap=co-ban`: hai chip tương ứng đã sáng, chỉ còn 5 khoá. Bỏ tích một chip thì địa chỉ đổi ngay.
- [ ] Gõ vào ô tìm 6 chữ rồi mở Console gõ `history.length`: chỉ tăng nhiều nhất 1 so với trước khi gõ. Bấm Back một lần thì ra khỏi trang hoặc về trạng thái trước, không phải lùi từng chữ.
- [ ] Tích chip, đổi ô tìm, rồi bấm Back/Forward vài lần: chip, ô tìm, danh sách luôn khớp nhau.
- [ ] Menu Chia sẻ ở thẻ hàng cuối hiện đủ hộp, không bị cắt đáy; bấm ngoài hoặc Esc thì đóng, `aria-expanded` đổi theo.
- [ ] Bấm Chi tiết: ngăn kéo trượt vào, focus ở nút đóng; Tab chỉ xoay trong ngăn kéo; Esc đóng và focus về đúng nút Chi tiết vừa bấm, kể cả khi bạn vừa đổi bộ lọc.
- [ ] Mở `?khoa=3` trực tiếp: ngăn kéo mở sẵn đúng khoá. Mở `?khoa=99`: không mở, địa chỉ tự sạch `khoa`.
- [ ] DevTools: đổi `top-full` thành `top-0` thì menu che luôn nút; xoá `translate-x-full` thì ngăn kéo hiện cố định nửa phải trang.
- [ ] Bật `prefers-reduced-motion`: ngăn kéo và nền tối hiện ngay, không chuyển động.
- [ ] Tự hỏi: vì sao `pushState` không làm `popstate` chạy? Vì sao không cần `z-index` để chữa menu bị cắt? Nếu chỉ vẽ lại danh sách trong `popstate` mà không `dongBoForm` thì người dùng thấy gì?

## Thử thách thêm

1. **Sắp xếp trên URL.** Thêm ô chọn `Mới nhất / Giá tăng / Giá giảm` ghi vào `?sap-xep=...`, kiểm giá trị bằng `includes`. Gợi ý: `form.elements['sap-xep'].value`, `Array.sort` với `a.gia - b.gia`, và đừng quên thêm vào `dongBoForm`.
2. **Hộp đảo hướng.** Nếu thẻ nằm sát mép dưới màn hình thì menu mở lên trên (`bottom-full`) thay vì xuống. Gợi ý: đo `getBoundingClientRect()` của nút, đặt `data-up` rồi dùng `data-up:bottom-full data-up:top-auto` hoặc biến `group-data-up/share:`.

## Mã hoàn chỉnh

Chỉ mở sau khi đã tự làm.

<details>
<summary>Xem lời giải</summary>

**solution/index.html**

```html
<!doctype html>
<html lang="vi">
<head>
	<meta charset="utf-8" />
	<meta name="viewport" content="width=device-width, initial-scale=1" />
	<title>Bài 038: Danh mục khoá học</title>
	<link rel="stylesheet" href="style.css" />
</head>
<body>
	<main class="app" data-app data-state="loading">
		<header class="topbar">
			<h1>Danh mục khoá học</h1>
			<p class="status" data-status role="status" aria-live="polite">Đang tải danh mục...</p>
			<form class="controls" data-controls novalidate>
				<input class="search" type="search" name="q" placeholder="Tìm khoá học..." aria-label="Tìm khoá học" autocomplete="off" />
				<fieldset class="chips">
					<legend class="visually-hidden">Cấp độ</legend>
					<label class="chip"><input class="chip-input" type="checkbox" name="cap" value="co-ban" /><span>Cơ bản</span></label>
					<label class="chip"><input class="chip-input" type="checkbox" name="cap" value="trung-cap" /><span>Trung cấp</span></label>
					<label class="chip"><input class="chip-input" type="checkbox" name="cap" value="nang-cao" /><span>Nâng cao</span></label>
				</fieldset>
			</form>
		</header>
		<section class="error" data-error role="alert">Không tải được danh mục khoá học. Hãy chạy qua máy chủ cục bộ rồi tải lại trang.</section>
		<p class="empty" data-empty hidden>Không có khoá nào khớp bộ lọc.</p>
		<ul class="grid" data-grid></ul>
	</main>
	<div class="backdrop" data-backdrop></div>
	<aside class="drawer" data-drawer role="dialog" aria-modal="true" aria-labelledby="drawer-title" inert>
		<button class="close" type="button" data-close aria-label="Đóng chi tiết">×</button>
		<p class="tag" data-drawer-tag></p>
		<h2 id="drawer-title" data-drawer-title></h2>
		<p class="teacher" data-drawer-teacher></p>
		<p class="desc" data-drawer-desc></p>
		<dl class="facts">
			<div><dt>Học phí</dt><dd data-drawer-price></dd></div>
			<div><dt>Thời lượng</dt><dd data-drawer-hours></dd></div>
		</dl>
	</aside>
	<template data-card-template>
		<li class="card" data-card>
			<div class="thumb" data-thumb></div>
			<div class="card-body">
				<h2 data-title></h2>
				<p class="teacher" data-teacher></p>
				<p class="price" data-price></p>
			</div>
			<div class="card-actions">
				<button class="button" type="button" data-detail>Chi tiết</button>
				<div class="share" data-share>
					<button class="button ghost" type="button" data-share-toggle aria-expanded="false">Chia sẻ</button>
					<div class="share-menu" data-share-menu>
						<p class="share-label">Liên kết dẫn thẳng tới khoá này</p>
						<a class="share-link" href="." data-link></a>
					</div>
				</div>
			</div>
		</li>
	</template>
	<script src="script.js"></script>
</body>
</html>
```

**solution/style.css**

```css
*, *::before, *::after {
	box-sizing: border-box;
	margin: 0;
	padding: 0;
}

[hidden] {
	display: none !important;
}

button, input, select {
	font: inherit;
	color: inherit;
}

button {
	border: 0;
	cursor: pointer;
	background: none;
}

ul {
	list-style: none;
}

fieldset {
	border: 0;
	min-width: 0;
}

h1, h2 {
	font-size: inherit;
	font-weight: inherit;
}

body {
	min-height: 100vh;
	font-family: system-ui, sans-serif;
	color: #1e293b;
	background-color: #f8fafc;
}

.visually-hidden,
.chip-input {
	position: absolute;
	width: 1px;
	height: 1px;
	margin: -1px;
	padding: 0;
	overflow: hidden;
	clip: rect(0, 0, 0, 0);
	white-space: nowrap;
	border: 0;
}

.app {
	max-width: 64rem;
	margin: 0 auto;
	padding: 2rem 1rem;
}

.topbar {
	position: sticky;
	top: 0;
	z-index: 10;
	margin: 0 -1rem 1.5rem;
	padding: 1rem;
	border-radius: 0 0 1rem 1rem;
	background-color: rgba(255, 255, 255, 0.8);
	backdrop-filter: blur(12px);
	box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1), 0 0 0 1px #e2e8f0;
}

.topbar h1 {
	font-size: 1.875rem;
	line-height: 2.25rem;
	font-weight: 700;
	color: #0f172a;
}

.status {
	margin-top: 0.25rem;
	font-size: 0.875rem;
	line-height: 1.25rem;
	color: #64748b;
}

.controls {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 0.75rem;
	margin-top: 1rem;
}

.search {
	width: 100%;
	min-width: 0;
	padding: 0.5rem 1rem;
	border-radius: 9999px;
	font-size: 0.875rem;
	line-height: 1.25rem;
	background-color: #ffffff;
	box-shadow: 0 0 0 1px #cbd5e1;
}

.search::placeholder {
	color: #94a3b8;
}

.search:focus-visible,
.button:focus-visible,
.share-link:focus-visible,
.close:focus-visible {
	outline: 2px solid #14b8a6;
	outline-offset: 2px;
}

.chips {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 0.5rem;
}

.chip {
	cursor: pointer;
	padding: 0.375rem 1rem;
	border-radius: 9999px;
	font-size: 0.875rem;
	line-height: 1.25rem;
	font-weight: 600;
	color: #334155;
	background-color: #ffffff;
	box-shadow: 0 0 0 1px #cbd5e1;
	transition: background-color 0.15s, color 0.15s, box-shadow 0.15s;
}

.chip:hover {
	box-shadow: 0 0 0 1px #2dd4bf;
}

.chip:has(.chip-input:checked) {
	background-color: #0d9488;
	color: #ffffff;
	box-shadow: 0 0 0 1px #0d9488;
}

.chip:has(.chip-input:focus-visible) {
	outline: 2px solid #14b8a6;
	outline-offset: 2px;
}

.error {
	display: none;
	padding: 1.25rem;
	border-radius: 1rem;
	color: #be123c;
	background-color: #fff1f2;
	box-shadow: 0 0 0 1px #fecdd3;
}

.app[data-state="error"] .error {
	display: block;
}

.empty {
	padding: 1.5rem;
	border-radius: 1rem;
	text-align: center;
	color: #64748b;
	background-color: #ffffff;
	box-shadow: 0 0 0 1px #e2e8f0;
}

.grid {
	display: grid;
	gap: 1rem;
}

@media (min-width: 640px) {
	.grid {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
}

@media (min-width: 768px) {
	.grid {
		grid-template-columns: repeat(3, minmax(0, 1fr));
	}
}

.card {
	position: relative;
	display: flex;
	flex-direction: column;
	border-radius: 1rem;
	background-color: #ffffff;
	box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1), 0 0 0 1px #e2e8f0;
}

.thumb {
	height: 6rem;
	border-radius: 1rem 1rem 0 0;
	background-image: linear-gradient(to bottom right, #2dd4bf, #059669);
}

.thumb[data-cap="trung-cap"] {
	background-image: linear-gradient(to bottom right, #38bdf8, #4f46e5);
}

.thumb[data-cap="nang-cao"] {
	background-image: linear-gradient(to bottom right, #fb7185, #f97316);
}

.card-body {
	display: flex;
	flex: 1;
	flex-direction: column;
	gap: 0.25rem;
	padding: 1rem;
}

.card-body h2 {
	font-size: 1.125rem;
	line-height: 1.75rem;
	font-weight: 600;
	color: #0f172a;
}

.teacher {
	font-size: 0.875rem;
	line-height: 1.25rem;
	color: #64748b;
}

.price {
	margin-top: 0.5rem;
	font-weight: 600;
	color: #0f766e;
	font-variant-numeric: tabular-nums;
}

.card-actions {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 0.5rem;
	padding: 1rem;
}

.button {
	padding: 0.375rem 1rem;
	border-radius: 9999px;
	font-size: 0.875rem;
	line-height: 1.25rem;
	font-weight: 600;
	color: #ffffff;
	background-color: #0d9488;
	transition: background-color 0.15s;
}

.button:hover {
	background-color: #14b8a6;
}

.button.ghost {
	color: #334155;
	background-color: transparent;
	box-shadow: 0 0 0 1px #cbd5e1;
}

.button.ghost:hover {
	background-color: transparent;
	box-shadow: 0 0 0 1px #2dd4bf;
}

.share {
	position: relative;
}

.share-menu {
	position: absolute;
	top: 100%;
	right: 0;
	z-index: 20;
	margin-top: 0.5rem;
	width: 14rem;
	padding: 0.75rem;
	border-radius: 0.75rem;
	font-size: 0.875rem;
	line-height: 1.25rem;
	background-color: #ffffff;
	box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1), 0 0 0 1px #e2e8f0;
	visibility: hidden;
	opacity: 0;
	transition: opacity 0.15s;
}

.share[data-open] .share-menu {
	visibility: visible;
	opacity: 1;
}

.share-label {
	font-size: 0.75rem;
	line-height: 1rem;
	color: #64748b;
}

.share-link {
	display: block;
	margin-top: 0.25rem;
	font-weight: 600;
	color: #0f766e;
	word-break: break-all;
}

.backdrop {
	position: fixed;
	inset: 0;
	z-index: 30;
	background-color: rgba(15, 23, 42, 0.4);
	visibility: hidden;
	opacity: 0;
	transition: opacity 0.15s;
}

.backdrop[data-open] {
	visibility: visible;
	opacity: 1;
}

.drawer {
	position: fixed;
	top: 0;
	bottom: 0;
	right: 0;
	z-index: 40;
	width: 100%;
	max-width: 28rem;
	overflow-y: auto;
	padding: 1.5rem;
	background-color: #ffffff;
	box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
	transform: translateX(100%);
	transition: transform 0.3s;
}

.drawer[data-open] {
	transform: translateX(0);
}

.close {
	position: absolute;
	top: 1rem;
	right: 1rem;
	padding: 0.25rem 0.75rem;
	border-radius: 9999px;
	font-size: 1.125rem;
	line-height: 1.75rem;
	background-color: #f1f5f9;
}

.tag {
	display: inline;
	padding: 0.125rem 0.625rem;
	border-radius: 9999px;
	font-size: 0.75rem;
	line-height: 1rem;
	font-weight: 600;
	letter-spacing: 0.025em;
	text-transform: uppercase;
	color: #115e59;
	background-color: #ccfbf1;
}

.drawer h2 {
	margin-top: 0.75rem;
	font-size: 1.5rem;
	line-height: 2rem;
	font-weight: 700;
	color: #0f172a;
}

.drawer .teacher {
	margin-top: 0.25rem;
}

.desc {
	margin-top: 1rem;
	color: #334155;
}

.facts {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 0.75rem;
	margin-top: 1.5rem;
}

.facts div {
	padding: 0.75rem;
	border-radius: 0.75rem;
	background-color: #f8fafc;
	box-shadow: 0 0 0 1px #e2e8f0;
}

.facts dt {
	font-size: 0.75rem;
	line-height: 1rem;
	color: #64748b;
}

.facts dd {
	font-weight: 600;
	color: #0f172a;
	font-variant-numeric: tabular-nums;
}

@media (prefers-reduced-motion: reduce) {
	.chip,
	.button,
	.share-menu,
	.backdrop,
	.drawer {
		transition: none;
	}
}
```

**solution/script.js**

```js
const DS_CAP = ['co-ban', 'trung-cap', 'nang-cao'];
const NHAN_CAP = { 'co-ban': 'Cơ bản', 'trung-cap': 'Trung cấp', 'nang-cao': 'Nâng cao' };

const app = document.querySelector('[data-app]');
const statusLine = document.querySelector('[data-status]');
const form = document.querySelector('[data-controls]');
const grid = document.querySelector('[data-grid]');
const empty = document.querySelector('[data-empty]');
const drawer = document.querySelector('[data-drawer]');
const backdrop = document.querySelector('[data-backdrop]');
const cardTemplate = document.querySelector('[data-card-template]');
const tienTe = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });

const state = { khoaHoc: [], q: '', cap: [], khoa: 0, nutMo: 0 };

async function layJson(url) {
	const response = await fetch(url);
	if (!response.ok) {
		throw new Error(url + ' trả về mã ' + response.status);
	}
	return response.json();
}

function docUrl() {
	const params = new URLSearchParams(location.search);
	const khoa = Number(params.get('khoa'));
	state.q = params.get('q') || '';
	state.cap = params.getAll('cap').filter(function (cap) {
		return DS_CAP.includes(cap);
	});
	state.khoa = Number.isInteger(khoa) ? khoa : 0;
}

function ghiUrl(cheDo) {
	const params = new URLSearchParams();
	if (state.q) {
		params.set('q', state.q);
	}
	state.cap.forEach(function (cap) {
		params.append('cap', cap);
	});
	if (state.khoa) {
		params.set('khoa', state.khoa);
	}
	const chuoi = params.toString();
	const url = location.pathname + (chuoi ? '?' + chuoi : '');
	if (url === location.pathname + location.search) {
		return;
	}
	if (cheDo === 'thay') {
		history.replaceState(null, '', url);
	} else {
		history.pushState(null, '', url);
	}
}

function dongBoForm() {
	form.elements.q.value = state.q;
	form.querySelectorAll('[name="cap"]').forEach(function (box) {
		box.checked = state.cap.includes(box.value);
	});
}

function layDanhSach() {
	const tuKhoa = state.q.trim().toLocaleLowerCase('vi');
	const ketQua = state.khoaHoc.filter(function (khoa) {
		const khopCap = state.cap.length === 0 || state.cap.includes(khoa.cap);
		return khopCap && khoa.ten.toLocaleLowerCase('vi').includes(tuKhoa);
	});
	return ketQua.sort(function (a, b) {
		return b.ngayRa.localeCompare(a.ngayRa);
	});
}

function veDanhSach() {
	const danhSach = layDanhSach();
	const cards = danhSach.map(function (khoa) {
		const card = cardTemplate.content.firstElementChild.cloneNode(true);
		const detail = card.querySelector('[data-detail]');
		const link = card.querySelector('[data-link]');
		link.href = location.pathname + '?' + new URLSearchParams({ khoa: khoa.id });
		link.textContent = link.getAttribute('href');
		card.querySelector('[data-thumb]').dataset.cap = khoa.cap;
		card.querySelector('[data-title]').textContent = khoa.ten;
		card.querySelector('[data-teacher]').textContent = khoa.giangVien;
		card.querySelector('[data-price]').textContent = tienTe.format(khoa.gia);
		detail.dataset.id = khoa.id;
		detail.setAttribute('aria-label', 'Chi tiết khoá ' + khoa.ten);
		return card;
	});
	grid.replaceChildren(...cards);
	empty.toggleAttribute('hidden', danhSach.length > 0);
	statusLine.textContent = danhSach.length + ' / ' + state.khoaHoc.length + ' khoá học';
}

function ghiNgan(ten, chu) {
	drawer.querySelector('[data-drawer-' + ten + ']').textContent = chu;
}

function apDungNgan() {
	const khoa = state.khoaHoc.find(function (k) {
		return k.id === state.khoa;
	});
	const mo = Boolean(khoa);
	if (state.khoa && !khoa) {
		state.khoa = 0;
		ghiUrl('thay');
	}
	if (khoa) {
		ghiNgan('tag', NHAN_CAP[khoa.cap]);
		ghiNgan('title', khoa.ten);
		ghiNgan('teacher', khoa.giangVien);
		ghiNgan('desc', khoa.moTa);
		ghiNgan('price', tienTe.format(khoa.gia));
		ghiNgan('hours', khoa.gio + ' giờ');
	}
	app.inert = mo;
	drawer.inert = !mo;
	drawer.toggleAttribute('data-open', mo);
	backdrop.toggleAttribute('data-open', mo);
	if (mo) {
		drawer.querySelector('[data-close]').focus();
		return;
	}
	const nut = grid.querySelector('[data-detail][data-id="' + state.nutMo + '"]');
	if (nut) {
		nut.focus();
	}
	state.nutMo = 0;
}

function datChiaSe(share, mo) {
	share.toggleAttribute('data-open', mo);
	share.querySelector('[data-share-toggle]').setAttribute('aria-expanded', String(mo));
}

function dongChiaSe() {
	const dangMo = document.querySelector('[data-share][data-open]');
	if (dangMo) {
		datChiaSe(dangMo, false);
	}
	return dangMo;
}

function dongNgan() {
	state.khoa = 0;
	ghiUrl('day');
	apDungNgan();
}

async function taiDuLieu() {
	app.dataset.state = 'loading';
	statusLine.textContent = 'Đang tải danh mục...';
	try {
		const du = await layJson('khoa-hoc.json');
		state.khoaHoc = du.khoaHoc;
		app.dataset.state = 'ready';
		veDanhSach();
		apDungNgan();
	} catch (error) {
		app.dataset.state = 'error';
		statusLine.textContent = 'Không tải được: ' + error.message;
	}
}

form.addEventListener('submit', function (event) {
	event.preventDefault();
});

form.addEventListener('input', function (event) {
	if (event.target.name !== 'q') {
		return;
	}
	state.q = event.target.value;
	ghiUrl('thay');
	veDanhSach();
});

form.addEventListener('change', function (event) {
	if (event.target.name === 'q') {
		return;
	}
	state.cap = Array.from(form.querySelectorAll('[name="cap"]:checked')).map(function (box) {
		return box.value;
	});
	ghiUrl('day');
	veDanhSach();
});

document.addEventListener('click', function (event) {
	const detail = event.target.closest('[data-detail]');
	const toggle = event.target.closest('[data-share-toggle]');
	if (detail) {
		state.nutMo = Number(detail.dataset.id);
		state.khoa = state.nutMo;
		ghiUrl('day');
		apDungNgan();
	} else if (toggle) {
		const share = toggle.closest('[data-share]');
		const dangMo = share.hasAttribute('data-open');
		dongChiaSe();
		datChiaSe(share, !dangMo);
	} else if (event.target.closest('[data-close], [data-backdrop]')) {
		dongNgan();
	} else if (!event.target.closest('[data-share]')) {
		dongChiaSe();
	}
});

document.addEventListener('keydown', function (event) {
	if (event.key !== 'Escape') {
		return;
	}
	const dangMo = dongChiaSe();
	if (dangMo) {
		dangMo.querySelector('[data-share-toggle]').focus();
	} else if (state.khoa) {
		dongNgan();
	}
});

window.addEventListener('popstate', function () {
	docUrl();
	dongBoForm();
	veDanhSach();
	apDungNgan();
});

docUrl();
dongBoForm();
taiDuLieu();
```

**solution/khoa-hoc.json** (giống hệt `starter/khoa-hoc.json`)

```json
{
	"khoaHoc": [
		{ "id": 1, "ten": "HTML từ con số không", "cap": "co-ban", "gia": 290000, "gio": 6, "ngayRa": "2026-01-15", "giangVien": "Lê Minh Châu", "moTa": "Làm quen thẻ, thuộc tính, biểu mẫu và cách dựng một trang đủ cấu trúc, dễ đọc bằng trình đọc màn hình." },
		{ "id": 2, "ten": "CSS Flexbox và Grid", "cap": "co-ban", "gia": 390000, "gio": 8, "ngayRa": "2026-03-02", "giangVien": "Phạm Quốc Bảo", "moTa": "Bố cục một chiều và hai chiều, căn lề, khoảng cách, cùng những lỗi co giãn hay gặp nhất." },
		{ "id": 3, "ten": "JavaScript thuần cho người mới", "cap": "co-ban", "gia": 490000, "gio": 12, "ngayRa": "2026-05-20", "giangVien": "Nguyễn Thu Hà", "moTa": "Biến, hàm, mảng, DOM và sự kiện qua các bài tập nhỏ làm xong trong một buổi tối." },
		{ "id": 4, "ten": "Thiết kế giao diện bằng utility class", "cap": "trung-cap", "gia": 590000, "gio": 10, "ngayRa": "2026-08-11", "giangVien": "Phạm Quốc Bảo", "moTa": "Biến thể trạng thái, nhóm có tên, giá trị tuỳ ý và cách đọc CSS do công cụ sinh ra." },
		{ "id": 5, "ten": "DOM và sự kiện nâng cao", "cap": "trung-cap", "gia": 690000, "gio": 9, "ngayRa": "2026-09-04", "giangVien": "Nguyễn Thu Hà", "moTa": "Uỷ quyền sự kiện, template, quản lý focus và trạng thái giao diện bằng thuộc tính data." },
		{ "id": 6, "ten": "Fetch, Promise và async/await", "cap": "trung-cap", "gia": 750000, "gio": 11, "ngayRa": "2026-10-18", "giangVien": "Trần Đức Anh", "moTa": "Gọi dữ liệu, xử lý lỗi, chạy song song, huỷ yêu cầu và giữ giao diện không bị nháy sai." },
		{ "id": 7, "ten": "Hoạt ảnh 3D bằng CSS", "cap": "nang-cao", "gia": 890000, "gio": 14, "ngayRa": "2026-11-05", "giangVien": "Lê Minh Châu", "moTa": "Perspective, transform-3d, lật thẻ, khối hộp và các cái bẫy khiến cảnh 3D bị ép phẳng." },
		{ "id": 8, "ten": "Tối ưu hiệu năng giao diện", "cap": "nang-cao", "gia": 1190000, "gio": 16, "ngayRa": "2026-11-28", "giangVien": "Trần Đức Anh", "moTa": "Đo bằng DevTools, giảm layout thrashing, tải trì hoãn và giữ 60 khung hình mỗi giây." }
	]
}
```

</details>

### Giải thích từng hàm

**Hàm tự đặt**

- `layJson(url)`: `async`, gọi `fetch(url)`, ném `Error` nếu `!response.ok`, trả về lời hứa của `response.json()`. `fetch` không tự ném lỗi với mã 404 nên phải tự kiểm.
- `taiDuLieu()`: đặt trạng thái `loading`, chờ dữ liệu trong `try`, gán `state.khoaHoc`, vẽ danh sách và ngăn kéo; `catch` đặt trạng thái `error` và ghi lý do lên dòng trạng thái.
- `docUrl()`: **URL → state.** Tạo `URLSearchParams` từ `location.search`, đọc `q`, `cap`, `khoa`, tự sửa giá trị lạ về mặc định.
- `ghiUrl(cheDo)`: **state → URL.** Dựng chuỗi tham số từ `state`; nếu địa chỉ không đổi thì `return`; `'thay'` ghi đè mục lịch sử, còn lại thêm mục mới.
- `dongBoForm()`: **state → ô lọc.** Gán lại giá trị ô tìm và trạng thái `checked` của từng chip theo `state`. Dùng khi mở trang và khi `popstate`.
- `layDanhSach()`: trả mảng khoá đã lọc theo cấp và từ khoá, sắp xếp mới nhất lên đầu.
- `veDanhSach()`: biến mỗi khoá thành một thẻ nhân từ `template`, rồi thay toàn bộ nội dung lưới; bật khung "không có kết quả" và ghi số kết quả.
- `ghiNgan(ten, chu)`: ghi chữ vào phần tử `[data-drawer-<ten>]` của ngăn kéo; ghép chuỗi selector để khỏi viết sáu dòng `querySelector`.
- `apDungNgan()`: đồng bộ ngăn kéo với `state.khoa`: điền nội dung, đặt `inert` và `data-open`, chuyển focus vào hoặc ra. Nếu `state.khoa` không khớp khoá nào thì xoá khỏi địa chỉ.
- `datChiaSe(share, mo)`: mở hoặc đóng một menu chia sẻ, đồng bộ `aria-expanded`.
- `dongChiaSe()`: đóng menu đang mở (nếu có) và trả về phần tử `share` đã đóng, hoặc `null`; Esc dùng giá trị trả về để trả focus.
- `dongNgan()`: đặt `state.khoa = 0`, ghi địa chỉ (thêm mục lịch sử), đóng ngăn kéo.

**API trình duyệt và cú pháp**

- `new URLSearchParams(location.search)`: tạo đối tượng đọc/ghi tham số từ chuỗi như `?q=css&cap=co-ban`. Truyền **object** `{ khoa: 3 }` thì tạo từ cặp khoá-giá trị; không truyền gì thì rỗng.
- `params.get('q')`: giá trị **đầu tiên** của khoá, hoặc `null` nếu vắng. `params.getAll('cap')`: **mảng mọi** giá trị của khoá, `[]` nếu vắng.
- `params.set('q', v)`: đặt giá trị, **ghi đè** mọi giá trị cũ cùng khoá. `params.append('cap', v)`: **thêm** một giá trị nữa, giữ các giá trị cũ. Giá trị số tự đổi thành chuỗi.
- `params.toString()`: biến thành chuỗi `q=css&cap=a&cap=b` (khoảng trắng thành `+`, ký tự đặc biệt được mã hoá). Cộng chuỗi với object `URLSearchParams` (`'?' + params`) cũng tự gọi `toString()`.
- `location.search`: phần `?...` của địa chỉ. `location.pathname`: phần đường dẫn, không gồm `?`.
- `history.pushState(state, '', url)`: đổi địa chỉ thành `url` mà **không tải lại trang** và **thêm** một mục lịch sử. Tham số đầu là dữ liệu đính kèm (bài này truyền `null`), tham số hai không dùng (để `''`). Không làm `popstate` chạy.
- `history.replaceState(state, '', url)`: giống `pushState` nhưng **thay** mục hiện tại, không thêm mục mới.
- `window.addEventListener('popstate', hàm)`: chạy khi người dùng bấm Back/Forward (không chạy khi bạn tự gọi `pushState`/`replaceState`). Lúc này `location` đã là địa chỉ mới.
- `new Error(thôngĐiệp)` và `throw`: tạo đối tượng lỗi rồi ném ra, nhảy thẳng tới `catch`; `error.message` là thông điệp đó.
- `fetch(url)`, `response.ok`, `response.json()`, `async`/`await`, `try`/`catch`: ôn từ bài 034; `await` đợi lời hứa xong, `throw` trong hàm `async` làm lời hứa bị từ chối.
- `Number(giáTrị)`: đổi sang số; `Number(null)` ra `0`, `Number('abc')` ra `NaN`. `Number.isInteger(x)`: `true` khi `x` là số nguyên (`NaN` thì `false`).
- `a || b`: lấy `a` nếu "có giá trị thật", không thì lấy `b`. `params.get('q') || ''` đổi `null` thành chuỗi rỗng.
- `array.filter(hàm)`, `array.find(hàm)`, `array.map(hàm)`, `array.includes(x)`, `array.forEach(hàm)`: lọc ra mảng con, tìm phần tử đầu tiên khớp (hoặc `undefined`), biến đổi thành mảng mới, kiểm có chứa, duyệt từng phần tử.
- `array.sort(hàm)`: sắp xếp **tại chỗ** (đổi luôn mảng gốc) theo hàm so sánh; trả về chính mảng đó. Ở đây mảng đã là bản sao do `filter` tạo nên, nên không làm hỏng `state.khoaHoc`.
- `a.localeCompare(b)`: so sánh hai chuỗi, trả số âm, 0, dương; ngày dạng `'2026-11-28'` so được theo thứ tự chữ cái. `b.ngayRa.localeCompare(a.ngayRa)` (đảo vế) cho thứ tự mới nhất trước.
- `chuoi.trim()`, `chuoi.toLocaleLowerCase('vi')`: cắt khoảng trắng hai đầu, đổi chữ thường theo quy tắc tiếng Việt (để "CSS" khớp "css").
- `Array.from(nodeList)`: đổi `NodeList` thành mảng để dùng `map`. `form.querySelectorAll('[name="cap"]:checked')`: selector `:checked` chỉ lấy ô đã tích.
- `form.elements.q`, `form.elements['sap-xep']`: truy cập ô theo thuộc tính `name`; tên có dấu gạch ngang phải dùng ngoặc vuông. `box.checked`: đọc/ghi trạng thái tích; `input.value`: đọc/ghi chữ.
- `event.target.name`: thuộc tính `name` của phần tử gây ra sự kiện, để phân biệt ô tìm với chip khi sự kiện nổi bọt lên `form`.
- `input` bắn mỗi lần chữ đổi; `change` bắn khi chọn xong (ô tích) hoặc khi rời ô chữ. `submit` + `event.preventDefault()` chặn việc gửi form tải lại trang.
- `new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(số)`: định dạng tiền tệ, `290000` thành `290.000 ₫`.
- `template.content.firstElementChild.cloneNode(true)`: lấy thẻ gốc trong `template` và nhân bản cả con (`false` chỉ nhân thẻ trơ trọi).
- `grid.replaceChildren(...cards)`: thay toàn bộ con bằng các nút truyền vào; `...cards` là cú pháp trải mảng thành nhiều tham số.
- `element.toggleAttribute('hidden', ép)`: `true` thì chắc chắn có thuộc tính, `false` thì chắc chắn không có; không có tham số thứ hai thì đảo trạng thái.
- `element.inert = true/false`: thuộc tính `inert` làm cả nhánh DOM không nhận bấm, không nhận focus, bị trình đọc màn hình bỏ qua.
- `element.focus()`: đưa focus vào phần tử. `grid.querySelector(...)` trả về `null` khi không tìm thấy nút, nên phải kiểm `if (nut)` trước khi gọi `nut.focus()`.
- `element.closest('selector')`: đi từ phần tử lên các cha, trả về phần tử đầu tiên khớp (kể cả chính nó) hoặc `null`. Selector `'[data-close], [data-backdrop]'` có dấu phẩy là "một trong hai". `element.hasAttribute('data-open')`: kiểm có thuộc tính.
- `element.dataset.id = giáTrị`, `element.setAttribute('aria-expanded', 'true')`, `element.getAttribute('href')`: ghi/đọc thuộc tính; `dataset` tự thêm tiền tố `data-`, giá trị luôn là chuỗi (nên `Number(detail.dataset.id)`). `String(mo)` đổi `true` thành `'true'`.
- `link.href = ...`: gán địa chỉ cho thẻ `a`; đọc lại `link.href` sẽ ra địa chỉ đầy đủ, còn `getAttribute('href')` ra đúng chuỗi đã gán.
- `selector '[data-share][data-open]'`: phần tử có **cả hai** thuộc tính. `selector '[data-detail][data-id="3"]'`: có `data-detail` và `data-id` bằng 3.
- `event.key === 'Escape'` trong `keydown`: phím Esc. `return` sớm thoát hàm khi không phải phím cần.
- `a ? b : c`: toán tử ba ngôi. `===`, `!==`: so sánh chặt. `&&`: "và", dừng sớm nếu vế trái sai. `!x`: đảo đúng/sai. `Boolean(x)`: đổi giá trị bất kỳ sang `true`/`false`.

### Đối chiếu Tailwind của bạn với CSS trong lời giải

| Class Tailwind bạn thêm | CSS trong lời giải |
|---|---|
| `translate-x-full` ở ngăn kéo | `.drawer { transform: translateX(100%); }` |
| `data-open:translate-x-0` | `.drawer[data-open] { transform: translateX(0); }` |
| `absolute top-full right-0 z-20 mt-2` ở menu chia sẻ | `.share-menu { position: absolute; top: 100%; right: 0; z-index: 20; margin-top: 0.5rem; }` |
| `rounded-t-2xl` ở dải gradient | `.thumb { border-radius: 1rem 1rem 0 0; }` |
| gỡ `overflow-hidden` ở thẻ `li` | `.card` không có `overflow` nào |
| `motion-reduce:transition-none` (đã điền sẵn) | `@media (prefers-reduced-motion: reduce) { .chip, .button, .share-menu, .backdrop, .drawer { transition: none; } }` |
