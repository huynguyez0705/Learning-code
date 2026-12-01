# Bài 032: Bảng đèn nhà thông minh, matchMedia, localStorage và bóng phát sáng

Ngày học 13, bài 1/1, cấp 2, chủ đề CSS: Đổ bóng (ứng dụng bảng điều khiển đèn nhà thông minh), độ khó ★★★★, thời gian ước tính 45 phút.

> Chạy `npm run dev` trong `D:\VSCODE\Learning-code\daily-css-js` rồi mở `starter/index.html` bằng server như các bài trước. Bạn làm bằng **Tailwind CSS v4**; `starter/script.js` đang rỗng. Lời giải trong `solution/` dùng CSS thuần với `style.css`, mở thẳng file là chạy.
>
> **Lưu dữ liệu:** bài này **có** lưu bằng `localStorage` (khoá `bai-032-den-nha`): đèn nào đang bật, độ sáng từng phòng và lựa chọn giao diện. Tải lại trang thì mọi thứ còn nguyên. Muốn về lại dữ liệu mẫu, xoá khoá đó trong DevTools, tab Application.

## Mục tiêu

- Có 4 thẻ phòng xếp thành một hàng cuộn ngang; mỗi thẻ có công tắc bật tắt (`role="switch"`) và thanh chỉnh độ sáng 10–100%. Phòng đang bật **phát sáng**: bóng đổ của thẻ chuyển sang màu hổ phách, đậm hay nhạt theo độ sáng.
- Bóng phát sáng dùng **opacity lấy từ biến CSS** (`shadow-amber-400/(--glow)`), JS chỉ ghi `--glow` bằng `style.setProperty`. Công tắc là rãnh lõm (`inset-shadow`) có nút tròn nổi (`shadow-md`).
- Tự gặp và tự chữa cái bẫy **vùng cuộn cắt mất bóng**: thêm `overflow-x-auto` thì bóng ở mép trên, dưới và hai đầu hàng bị xén; chữa bằng `p-6` kèm `-m-6`.
- Ba nút giao diện Sáng / Tối / Theo máy. Chọn "Theo máy" thì giao diện đổi **ngay** khi hệ điều hành đổi chế độ sáng tối (nghe sự kiện `change` của `matchMedia`); chọn Sáng hoặc Tối thì bỏ qua hệ điều hành.
- Tải lại trang giữ nguyên trạng thái; dữ liệu hỏng trong `localStorage` không làm trang chết mà quay về dữ liệu mẫu.

## Kết quả mong đợi

Nền xám xanh nhạt (hoặc xanh đen ở chế độ tối). Phía trên bên trái là tiêu đề "Đèn trong nhà" và dòng "Đang bật 1 / 4 đèn"; bên phải là cụm ba nút giao diện, nút đang chọn có nền vàng. Dưới là hàng thẻ trắng bo góc rộng 256 px, mỗi thẻ có tên phòng, trạng thái, công tắc và thanh độ sáng. Thẻ đang bật toả quầng sáng vàng bên dưới và hai bên. Dưới cùng là nút "Tắt tất cả", mờ đi khi không còn đèn nào bật.

## Tư duy

**Bóng đổ không phải là "một màu đen mờ", mà là một thành phần có màu và có nền để hiện lên.** Bóng đen 10% rất rõ trên nền sáng, nhưng trên nền xanh đen nó gần như vô hình, vì bóng chỉ làm tối thêm cái vốn đã tối. Vì vậy ở chế độ tối ta không cố "làm bóng đậm hơn" mà đổi sang **quầng sáng có màu** và viền mảnh (`ring`). Giống đèn pin: ban ngày ta thấy bóng của đồ vật, ban đêm ta thấy quầng sáng quanh nguồn sáng.

**Màu bóng đọc từ biến, kích thước giữ nguyên.** `shadow-lg` quyết định hình dạng (độ lệch, độ nhoè); `shadow-amber-400/(--glow)` chỉ thay **màu** và độ đậm. Phần `/(--glow)` là cách Tailwind v4 viết opacity lấy từ biến CSS; giá trị biến phải có đơn vị phần trăm, ví dụ `60%`, vì Tailwind dùng nó trong `color-mix`. JS không viết một chữ CSS nào ngoài con số này.

**Tên nhóm để hai trạng thái không nhầm lẫn.** Trang có hai "người cha" quan trọng: `<main>` giữ giao diện sáng/tối (`group`), mỗi thẻ phòng giữ trạng thái bật/tắt. Nếu cả hai đều là `group` trơn thì khó phân biệt. Đặt tên cho nhóm của thẻ: `group/room` ở cha, `group-data-on/room:` ở con, nghĩa là "khi tổ tiên tên `room` có `data-on`". Nhóm không tên (`group`) vẫn là của `<main>`.

**Cái bẫy CSS: `overflow-x-auto` cắt cả bóng.** Khi một chiều của `overflow` khác `visible`, trình duyệt bắt chiều còn lại cũng thôi `visible` (thành `auto`). Mọi thứ vẽ ra ngoài khung đệm của vùng cuộn, kể cả bóng, đều bị xén. Giống một khung tranh đặt sát tường: phần bóng đổ ra ngoài mép khung bị cắt. Cách chữa: nới vùng cuộn ra bằng `padding` để bóng có chỗ vẽ, rồi bù bằng margin âm cùng cỡ để bố cục không dịch: `p-6 -m-6`.

**Cái bẫy JS: lưu "kết quả" thay vì "lựa chọn".** Nếu bấm "Theo máy" mà lưu luôn `"dark"` (kết quả đã tính), thì lần sau trang không bao giờ theo hệ điều hành nữa. Phải lưu **lựa chọn** (`light`, `dark` hoặc `system`) và tính kết quả mỗi lần vẽ. Cũng vì thế trình nghe `change` chỉ vẽ lại khi lựa chọn là `system`.

**Dữ liệu từ `localStorage` là dữ liệu không tin được.** Người dùng (hoặc phiên bản cũ của trang) có thể để lại chuỗi sai. `JSON.parse` ném lỗi với chuỗi hỏng, và trả `null` khi khoá chưa có. Ta bọc `try`/`catch`, kiểm tra hình dạng dữ liệu, ghép với dữ liệu mẫu theo `id` từng phòng thay vì tin cả mảng.

## Phân chia trách nhiệm CSS và JS

| Tailwind (CSS) | JS |
|---|---|
| `group/room`, `group-data-on/room:translate-x-6` nút công tắc trượt | `toggleAttribute('data-on', room.on)` trên thẻ `li` |
| `shadow-lg shadow-black/10`, `group-data-on/room:shadow-amber-400/(--glow)` quầng sáng | `style.setProperty('--glow', level + '%')` |
| `inset-shadow-sm inset-shadow-black/30` rãnh lõm, `aria-checked:bg-amber-400` | `setAttribute('aria-checked', String(on))` |
| `group-data-[theme=dark]:...` đổi màu theo giao diện | `app.dataset.theme = 'light' hoặc 'dark'` |
| `overflow-x-auto -m-6 p-6` hàng cuộn không xén bóng | không làm gì |
| `aria-pressed:bg-amber-400` nút giao diện đang chọn | `setAttribute('aria-pressed', ...)` |

JS không đặt `style.boxShadow`, không thêm hoặc gỡ class, không tìm phần tử bằng class (chỉ dùng `data-*`), không lưu kết quả giao diện đã tính.

## Ôn lại

- Bài 016 (`bai-016-bang-viec-the-dan`): `drop-shadow` và bẫy xén bóng của `clip-path`, ở đây là phiên bản `overflow`.
- Bài 024 (`bai-024-phong-thu-bong-do`): `shadow-(--shadow)` đọc biến CSS, `ring-1`, `input range` và `valueAsNumber`.
- Bài 020 (`bai-020-ghi-chu-kinh-mo`): object state + hàm render, `localStorage` với `JSON.stringify`/`JSON.parse`.
- Bài 026 (`bai-026-lat-the-ghep-cap`): dựng phần tử một lần rồi chỉ `toggleAttribute(tên, force)`, để transition không mất.
- Bài 013 (`bai-013-dat-ban-nha-hang`): `template` và `cloneNode(true)`; bài 003 (`bai-003-hop-thoai-xac-nhan`): trạng thái đọc bằng thuộc tính.
- Bài 019 (`bai-019-xuc-xac-3d`): `window.matchMedia(...).matches` cho `prefers-reduced-motion`, nay dùng cho `prefers-color-scheme`.

## Gợi ý từng bước

> Starter đã điền sẵn: giao diện sáng/tối (`group` + `data-[theme=dark]:` ở `<main>`, `group-data-[theme=dark]:` ở các phần tử con), bố cục tiêu đề, ba nút giao diện (`aria-pressed:bg-amber-400`), hàng `ul` (`flex gap-4`), nút "Tắt tất cả", và trong `<template>`: thẻ `article` (nền trắng, bo góc, `ring-1`, `transition-shadow`), rãnh công tắc (`inset-shadow-sm inset-shadow-black/30`, `aria-checked:bg-amber-400`), nút tròn (`shadow-md`), thanh độ sáng. Phần bạn tự làm: **đặt tên nhóm** `group/room` và cho nút tròn trượt, **bóng phát sáng** theo biến `--glow`, và **chữa cái bẫy cuộn xén bóng**.

1. **Làm quen HTML.** **Bạn làm:** không có, bước này đã điền sẵn hết. Đọc `data-app` (có `data-theme="light"`), `data-summary`, `data-theme-choice` (ba nút), `data-rooms` (rỗng), `data-all-off`, và `<template data-room-template>` có `data-room`, `data-name`, `data-status`, `data-switch` (`role="switch"`), `data-level`, `data-level-text`. Kiểm tra: mở trang thấy tiêu đề, ba nút giao diện, nút "Tắt tất cả", chưa có thẻ phòng.

2. **JS: dữ liệu, lưu trữ và dựng thẻ.** **Bạn làm:** toàn bộ JS. Mảng `ROOMS` 4 phần tử `{ id, name }`. Hàm `createDefaultState()` trả `{ theme: 'system', rooms: [...] }` (mỗi phòng `{ id, on, level }`, phòng đầu bật, độ sáng 60). Hàm `loadState()`: `JSON.parse(localStorage.getItem(khoá))` trong `try`/`catch`; dữ liệu `null`, sai giao diện (`THEMES.includes(...)`) hoặc không phải mảng (`Array.isArray`) thì trả dữ liệu mẫu; còn lại ghép theo `id` từng phòng, ép `on` bằng `=== true`, kẹp `level` trong 10–100 bằng `Math.min`/`Math.max` (`Number(...) || 60` cho chuỗi sai). Hàm `saveState()` ghi bằng `setItem(khoá, JSON.stringify(state))`, cũng trong `try`/`catch`. Dựng mỗi thẻ bằng `content.firstElementChild.cloneNode(true)`, ghi tên vào `[data-name]`, `aria-label` cho công tắc, rồi `replaceChildren(...rows)`. Kiểm tra: 4 thẻ hiện ra (nối tiếp nhau, chưa có nền cuộn); ở Console gõ `localStorage.setItem('bai-032-den-nha', '{hỏng')` rồi tải lại, trang vẫn chạy.

3. **JS: hàm `render()` và sự kiện.** **Bạn làm:** toàn bộ JS. `render()` ghi mọi thứ từ `state`: `app.dataset.theme = resolveTheme()`; `aria-pressed` cho ba nút giao diện (`String(...)`); mỗi phòng: `toggleAttribute('data-on', room.on)` trên `li`, `style.setProperty('--glow', room.level + '%')`, `aria-checked`, chữ trạng thái, `data-level-text`, `slider.valueAsNumber = room.level`, `slider.disabled = !room.on`; dòng tóm tắt "Đang bật X / 4 đèn"; nút "Tắt tất cả" `disabled` khi X bằng 0. Hàm `commit()` gọi `saveState()` rồi `render()`. Uỷ quyền `click` trên danh sách (`closest('[data-switch]')`, tìm phòng bằng `rows.indexOf(...)`), uỷ quyền `input` cho thanh độ sáng (`valueAsNumber` và `clampLevel`), `click` cho nút giao diện và nút tắt tất cả. Gọi `render()` một lần cuối file. Kiểm tra: bấm công tắc thì chữ trạng thái và dòng tóm tắt đổi; kéo thanh độ sáng thì phần trăm đổi; tải lại trang vẫn giữ.

4. **CSS: đặt tên nhóm và nút tròn trượt.** **Bạn làm:** thêm `group/room` vào `<li data-room>` trong `<template>` và `group-data-on/room:translate-x-6` vào `<span>` nút tròn (thẻ `span` trong `data-switch`). `group/room` đặt tên cho nhóm; `group-data-on/room:` nghĩa là "khi tổ tiên tên `room` có `data-on`"; `translate-x-6` đẩy nút sang phải 24 px. Kiểm tra: bấm công tắc thì nút tròn trượt sang phải và rãnh chuyển vàng; tắt thì trượt về. Ở DevTools xoá `group/room` thì nút tròn đứng yên, dù `data-on` vẫn có.

5. **CSS: bóng phát sáng theo biến `--glow`.** **Bạn làm:** thêm vào `<article>` trong `<template>` các class `shadow-lg`, `shadow-black/10` và `group-data-on/room:shadow-amber-400/(--glow)`. `shadow-lg` là hình dạng bóng; `shadow-black/10` là màu bóng khi tắt (đen 10%); `group-data-on/room:shadow-amber-400/(--glow)` đổi màu bóng sang hổ phách khi bật, độ đậm lấy từ biến `--glow` mà `render()` đã ghi. Kiểm tra: phòng bật có quầng vàng; kéo thanh độ sáng thì quầng đậm nhạt theo; phòng tắt chỉ có bóng đen mờ. Chuyển sang giao diện Tối: bóng đen của phòng tắt gần như biến mất (chỉ còn viền `ring`), còn quầng vàng vẫn rõ. Đó là lý do chế độ tối dùng quầng sáng.

6. **CSS: cho hàng cuộn ngang (cái bẫy).** **Bạn làm:** thêm `overflow-x-auto` vào `<ul data-rooms>`, rồi nhìn kỹ, sau đó thêm tiếp `-m-6` và `p-6`. Khung nội dung rộng tối đa 768 px còn bốn thẻ cần hơn 1000 px, nên hàng thẻ giờ cuộn ngang được thay vì tràn ra trang. **Hãy dừng lại và nhìn:** bóng và quầng sáng bị **cắt phẳng** ở mép trên, mép dưới và hai đầu hàng. Đó là vì vùng cuộn xén mọi thứ vẽ ngoài khung đệm của nó. Thêm `p-6` để chừa chỗ cho bóng: thẻ giờ lệch xuống và vào 24 px. Thêm `-m-6` để kéo bố cục về chỗ cũ (margin âm cùng cỡ với padding). Kiểm tra: quầng sáng hiện đủ ở mọi phía; khoảng cách giữa tiêu đề, hàng thẻ và nút "Tắt tất cả" y như trước khi thêm; trang không có thanh cuộn ngang ở khung 390 px (nếu có, nghĩa là margin âm vượt khỏi `p-6` của khung ngoài).

7. **JS: giao diện theo máy và hoàn thiện.** **Bạn làm:** toàn bộ JS. `const darkQuery = window.matchMedia('(prefers-color-scheme: dark)')`; hàm `resolveTheme()` trả `'dark'` hoặc `'light'` (dùng `darkQuery.matches` khi lựa chọn là `system`). Gắn `darkQuery.addEventListener('change', ...)`: chỉ `render()` khi `state.theme === 'system'` (không cần lưu, vì lựa chọn không đổi). Kiểm tra: chọn "Theo máy", mở DevTools, Rendering, đổi `prefers-color-scheme` giữa light và dark, trang đổi theo ngay. Chọn "Sáng" rồi đổi lại thì trang đứng yên. Tải lại: lựa chọn vẫn là "Sáng" hoặc "Theo máy" đúng như đã chọn (không bị đổi thành kết quả đã tính). Thử bỏ điều kiện `state.theme === 'system'` để thấy chế độ "Sáng" bị hệ điều hành kéo đi.

### Bảng tra nhanh Tailwind và CSS

| Tailwind | CSS tương đương |
|---|---|
| `group/room` + `group-data-on/room:translate-x-6` | `.room[data-on] .knob { translate: 24px 0 }` |
| `shadow-lg shadow-black/10` | `box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)` |
| `group-data-on/room:shadow-amber-400/(--glow)` | `.room[data-on] .card { box-shadow: ..., 0 10px 15px -3px color-mix(in srgb, #fbbf24 var(--glow), transparent), ... }` |
| `inset-shadow-sm inset-shadow-black/30` | `box-shadow: inset 0 2px 4px rgb(0 0 0 / 0.3)` |
| `overflow-x-auto` | `overflow-x: auto` (và `overflow-y` thành `auto`) |
| `-m-6 p-6` | `margin: -24px; padding: 24px` |
| `group-data-[theme=dark]:bg-slate-800` | `.app[data-theme="dark"] .card { background: #1e293b }` |
| `aria-checked:bg-amber-400` | `.switch[aria-checked="true"] { background: #fbbf24 }` |
| `ring-1 ring-black/5` | `box-shadow: 0 0 0 1px rgb(0 0 0 / 0.05)` |

## Tự kiểm tra

- [ ] Mở trang: 4 thẻ, phòng khách bật và toả quầng vàng, 3 phòng còn lại tắt; dòng tóm tắt "Đang bật 1 / 4 đèn". Bật thêm phòng ngủ rồi kéo độ sáng về 10% thì quầng gần như tắt, về 100% thì rực.
- [ ] Tải lại trang: trạng thái, độ sáng, lựa chọn giao diện còn nguyên. Ghi chuỗi hỏng vào khoá `bai-032-den-nha` rồi tải lại: về dữ liệu mẫu, Console không lỗi.
- [ ] DevTools: gỡ `p-6 -m-6` khỏi `<ul>` thì bóng bị xén (bẫy); gỡ `group/room` thì công tắc không trượt; đổi `/(--glow)` thành `/50` thì độ sáng không còn điều khiển được quầng; trong tab Elements xem `li` có `style="--glow: 60%"` và `data-on` khi bật.
- [ ] Giao diện Tối: nền xanh đen, thẻ xám xanh có viền sáng mảnh, phòng tắt gần như không có bóng, phòng bật vẫn có quầng vàng. Chọn "Theo máy" rồi đổi `prefers-color-scheme` trong Rendering: trang đổi ngay.
- [ ] Bàn phím: `Tab` tới công tắc thấy viền focus, `Space` bật tắt; mũi tên trên thanh độ sáng đổi từng 5%; thanh bị làm mờ và không chỉnh được khi phòng tắt; "Tắt tất cả" mờ khi không còn đèn nào.
- [ ] Bật `prefers-reduced-motion: reduce`: nút tròn, quầng sáng và nền đổi ngay, không chạy dần.
- [ ] Tự hỏi: vì sao lưu `system` thay cho `dark` khi người dùng chọn "Theo máy"? Vì sao nút tròn đọc `group-data-on/room:` mà không đọc `group-data-on:`? Vì sao `padding` đi kèm margin âm cùng cỡ?

## Thử thách thêm

1. Thêm nút "Đèn ngủ": bật mọi đèn ở 10%. Cái khó là cập nhật `state` một lần rồi gọi `commit()` một lần (không gọi lần lượt từng phòng). Gợi ý class cho nút: `rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/40 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300`.
2. Nghe sự kiện `storage` trên `window` để hai tab cùng mở trang đồng bộ nhau: nhận `event.key`, nếu đúng khoá của bài thì `state` lấy lại từ `loadState()` rồi `render()`. Gợi ý class cho dòng báo "Đã đồng bộ": `text-xs text-amber-600 group-data-[theme=dark]:text-amber-300`.

## Mã hoàn chỉnh

Chỉ mở sau khi đã tự làm.

<details>
<summary>Xem lời giải</summary>

`solution/index.html`

```html
<!doctype html>
<html lang="vi">
	<head>
		<meta charset="utf-8" />
		<meta name="viewport" content="width=device-width, initial-scale=1" />
		<title>Bài 032 - Bảng đèn nhà thông minh</title>
		<link rel="stylesheet" href="style.css" />
	</head>
	<body>
		<main data-app data-theme="light" class="app">
			<div class="shell">
				<header class="top">
					<div>
						<h1 class="title">Đèn trong nhà</h1>
						<p data-summary aria-live="polite" class="summary">Đang bật 0 / 4 đèn</p>
					</div>
					<div role="group" aria-label="Giao diện" class="themes">
						<button type="button" data-theme-choice="light" aria-pressed="false" class="theme-button">Sáng</button>
						<button type="button" data-theme-choice="dark" aria-pressed="false" class="theme-button">Tối</button>
						<button type="button" data-theme-choice="system" aria-pressed="false" class="theme-button">Theo máy</button>
					</div>
				</header>
				<ul data-rooms aria-label="Danh sách phòng" class="rooms"></ul>
				<button type="button" data-all-off class="all-off">Tắt tất cả</button>
			</div>
			<template data-room-template>
				<li data-room class="room">
					<article class="card">
						<div>
							<h2 data-name class="room-name"></h2>
							<p data-status class="room-status"></p>
						</div>
						<button type="button" role="switch" aria-checked="false" data-switch class="switch"><span class="knob"></span></button>
						<label class="level">
							<span class="level-label">Độ sáng</span>
							<input type="range" data-level min="10" max="100" step="5" value="60" class="level-input" />
							<output data-level-text class="level-text"></output>
						</label>
					</article>
				</li>
			</template>
		</main>
		<script src="script.js"></script>
	</body>
</html>
```

`solution/style.css`

```css
*,
*::before,
*::after {
	box-sizing: border-box;
	margin: 0;
	padding: 0;
}

button,
input {
	font: inherit;
	color: inherit;
}

button {
	background: none;
	border: 0;
	cursor: pointer;
}

ul {
	list-style: none;
}

h1,
h2 {
	font-size: inherit;
	font-weight: inherit;
}

.app {
	min-height: 100vh;
	font-family: ui-sans-serif, system-ui, sans-serif;
	line-height: 1.5;
	background: #f1f5f9;
	color: #0f172a;
	transition: background-color 150ms, color 150ms;
}

.app[data-theme="dark"] {
	background: #0f172a;
	color: #f1f5f9;
}

.shell {
	margin: 0 auto;
	max-width: 768px;
	padding: 24px;
}

.top {
	margin-bottom: 32px;
	display: flex;
	flex-wrap: wrap;
	align-items: flex-start;
	justify-content: space-between;
	gap: 16px;
}

.title {
	font-size: 24px;
	line-height: 32px;
	font-weight: 700;
}

.summary {
	margin-top: 4px;
	font-size: 14px;
	line-height: 20px;
	color: #64748b;
	font-variant-numeric: tabular-nums;
}

.app[data-theme="dark"] .summary,
.app[data-theme="dark"] .room-status {
	color: #94a3b8;
}

.themes {
	display: flex;
	gap: 4px;
	border-radius: 12px;
	background: #e2e8f0;
	padding: 4px;
}

.app[data-theme="dark"] .themes {
	background: #1e293b;
}

.theme-button {
	border-radius: 8px;
	padding: 6px 12px;
	font-size: 14px;
	line-height: 20px;
	font-weight: 500;
	opacity: 0.7;
}

.theme-button[aria-pressed="true"] {
	background: #fbbf24;
	color: #451a03;
	opacity: 1;
}

.theme-button:focus-visible,
.switch:focus-visible,
.all-off:focus-visible {
	outline: 2px solid #f59e0b;
	outline-offset: 2px;
}

.rooms {
	margin: -24px;
	padding: 24px;
	display: flex;
	gap: 16px;
	overflow-x: auto;
}

.room {
	width: 256px;
	flex-shrink: 0;
}

.card {
	display: flex;
	flex-direction: column;
	gap: 16px;
	border-radius: 16px;
	background: #ffffff;
	padding: 20px;
	box-shadow: 0 0 0 1px rgb(0 0 0 / 0.05), 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);
	transition: box-shadow 300ms;
}

.app[data-theme="dark"] .card {
	background: #1e293b;
	box-shadow: 0 0 0 1px rgb(255 255 255 / 0.1), 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);
}

.room[data-on] .card {
	box-shadow: 0 0 0 1px rgb(0 0 0 / 0.05), 0 10px 15px -3px color-mix(in srgb, #fbbf24 var(--glow), transparent), 0 4px 6px -4px color-mix(in srgb, #fbbf24 var(--glow), transparent);
}

.app[data-theme="dark"] .room[data-on] .card {
	box-shadow: 0 0 0 1px rgb(255 255 255 / 0.1), 0 10px 15px -3px color-mix(in srgb, #fbbf24 var(--glow), transparent), 0 4px 6px -4px color-mix(in srgb, #fbbf24 var(--glow), transparent);
}

.room-name {
	font-size: 18px;
	line-height: 28px;
	font-weight: 600;
}

.room-status {
	font-size: 14px;
	line-height: 20px;
	color: #64748b;
}

.switch {
	position: relative;
	height: 32px;
	width: 56px;
	flex-shrink: 0;
	border-radius: 9999px;
	background: #cbd5e1;
	box-shadow: inset 0 2px 4px rgb(0 0 0 / 0.3);
	transition: background-color 150ms;
}

.switch[aria-checked="true"] {
	background: #fbbf24;
}

.knob {
	position: absolute;
	top: 4px;
	left: 4px;
	width: 24px;
	height: 24px;
	border-radius: 9999px;
	background: #ffffff;
	box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
	transition: translate 150ms;
}

.room[data-on] .knob {
	translate: 24px 0;
}

.level {
	display: flex;
	align-items: center;
	gap: 12px;
	font-size: 14px;
	line-height: 20px;
}

.level-label {
	width: 56px;
	flex-shrink: 0;
}

.level-input {
	min-width: 0;
	flex: 1 1 0%;
	accent-color: #f59e0b;
}

.level-input:disabled {
	opacity: 0.4;
}

.level-text {
	width: 40px;
	text-align: right;
	font-variant-numeric: tabular-nums;
}

.all-off {
	margin-top: 32px;
	border-radius: 8px;
	background: #0f172a;
	padding: 8px 16px;
	font-size: 14px;
	line-height: 20px;
	font-weight: 600;
	color: #ffffff;
}

.app[data-theme="dark"] .all-off {
	background: #f1f5f9;
	color: #0f172a;
}

.all-off:disabled {
	cursor: not-allowed;
	opacity: 0.4;
}

@media (prefers-reduced-motion: reduce) {
	.app,
	.card,
	.switch,
	.knob {
		transition: none;
	}
}
```

`solution/script.js`

```js
const ROOMS = [
	{ id: 'khach', name: 'Phòng khách' },
	{ id: 'ngu', name: 'Phòng ngủ' },
	{ id: 'bep', name: 'Bếp' },
	{ id: 'ban-cong', name: 'Ban công' }
];
const THEMES = ['light', 'dark', 'system'];
const STORAGE_KEY = 'bai-032-den-nha';

const app = document.querySelector('[data-app]');
const list = app.querySelector('[data-rooms]');
const roomTemplate = app.querySelector('[data-room-template]');
const summary = app.querySelector('[data-summary]');
const allOffButton = app.querySelector('[data-all-off]');
const themeButtons = app.querySelectorAll('[data-theme-choice]');
const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

function clampLevel(value) {
	return Math.min(100, Math.max(10, Number(value) || 60));
}

function createDefaultState() {
	return {
		theme: 'system',
		rooms: ROOMS.map(function (room, index) {
			return { id: room.id, on: index === 0, level: 60 };
		})
	};
}

function loadState() {
	const state = createDefaultState();
	try {
		const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
		if (!saved || !THEMES.includes(saved.theme) || !Array.isArray(saved.rooms)) {
			return state;
		}
		state.theme = saved.theme;
		state.rooms.forEach(function (room) {
			const found = saved.rooms.find(function (item) {
				return item.id === room.id;
			});
			if (found) {
				room.on = found.on === true;
				room.level = clampLevel(found.level);
			}
		});
	} catch (error) {
		return createDefaultState();
	}
	return state;
}

function saveState() {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
	} catch (error) {
		return;
	}
}

function resolveTheme() {
	if (state.theme === 'system') {
		return darkQuery.matches ? 'dark' : 'light';
	}
	return state.theme;
}

const state = loadState();

const rows = ROOMS.map(function (room) {
	const row = roomTemplate.content.firstElementChild.cloneNode(true);
	row.dataset.id = room.id;
	row.querySelector('[data-name]').textContent = room.name;
	row.querySelector('[data-switch]').setAttribute('aria-label', 'Đèn ' + room.name);
	return row;
});
list.replaceChildren(...rows);

function render() {
	app.dataset.theme = resolveTheme();
	themeButtons.forEach(function (button) {
		button.setAttribute('aria-pressed', String(button.dataset.themeChoice === state.theme));
	});
	let onCount = 0;
	state.rooms.forEach(function (room, index) {
		const row = rows[index];
		const slider = row.querySelector('[data-level]');
		row.toggleAttribute('data-on', room.on);
		row.style.setProperty('--glow', room.level + '%');
		row.querySelector('[data-switch]').setAttribute('aria-checked', String(room.on));
		row.querySelector('[data-status]').textContent = room.on ? 'Đang bật' : 'Đang tắt';
		row.querySelector('[data-level-text]').textContent = room.level + '%';
		slider.valueAsNumber = room.level;
		slider.disabled = !room.on;
		if (room.on) {
			onCount += 1;
		}
	});
	summary.textContent = 'Đang bật ' + onCount + ' / ' + state.rooms.length + ' đèn';
	allOffButton.disabled = onCount === 0;
}

function commit() {
	saveState();
	render();
}

list.addEventListener('click', function (event) {
	const toggle = event.target.closest('[data-switch]');
	if (!toggle) {
		return;
	}
	const room = state.rooms[rows.indexOf(toggle.closest('[data-room]'))];
	room.on = !room.on;
	commit();
});

list.addEventListener('input', function (event) {
	const slider = event.target.closest('[data-level]');
	if (!slider) {
		return;
	}
	state.rooms[rows.indexOf(slider.closest('[data-room]'))].level = clampLevel(slider.valueAsNumber);
	commit();
});

app.addEventListener('click', function (event) {
	const choice = event.target.closest('[data-theme-choice]');
	if (!choice) {
		return;
	}
	state.theme = choice.dataset.themeChoice;
	commit();
});

allOffButton.addEventListener('click', function () {
	state.rooms.forEach(function (room) {
		room.on = false;
	});
	commit();
});

darkQuery.addEventListener('change', function () {
	if (state.theme === 'system') {
		render();
	}
});

render();
```

</details>

### Giải thích từng hàm

- `clampLevel(value)`: ép độ sáng về khoảng 10–100. `Number(value) || 60` đổi giá trị sang số, nếu ra `NaN` hoặc 0 (chuỗi sai) thì dùng 60 (`||` trả vế phải khi vế trái là giá trị "sai"); `Math.max(10, ...)` chặn đáy, `Math.min(100, ...)` chặn đỉnh. Trả về số.
- `createDefaultState()`: trả object dữ liệu mẫu mới mỗi lần gọi (không dùng chung một object). `ROOMS.map(function (room, index) {...})` biến mỗi phòng thành `{ id, on, level }`; `on: index === 0` chỉ bật phòng đầu.
- `loadState()`: đọc và kiểm tra dữ liệu đã lưu, luôn trả về một `state` dùng được. Khối `try`/`catch` bắt lỗi của `JSON.parse` khi chuỗi hỏng (khối `catch` trả dữ liệu mẫu mới); `return state` sớm khi dữ liệu sai hình dạng; còn lại ghép từng phòng theo `id`.
- `saveState()`: ghi `state` vào `localStorage`. `try`/`catch` bắt lỗi khi trình duyệt chặn lưu trữ (chế độ riêng tư, đầy bộ nhớ); `catch` chỉ `return` để trang vẫn chạy.
- `resolveTheme()`: đổi lựa chọn (`light`, `dark`, `system`) thành kết quả `light` hoặc `dark`. Toán tử ba ngôi `darkQuery.matches ? 'dark' : 'light'` chọn theo hệ điều hành.
- `render()`: vẽ lại toàn bộ giao diện từ `state`, không nhớ "việc đã làm". Gọi được bao nhiêu lần cũng cho cùng kết quả.
- `commit()`: lưu rồi vẽ; gom hai việc để mọi thay đổi người dùng đều đi qua một cửa.
- Hàm nghe `click` trên `list`: `event.target.closest('[data-switch]')` đi ngược từ chỗ bấm lên tìm công tắc, trả `null` nếu không phải; `if (!toggle) { return; }` thoát sớm. `rows.indexOf(phần tử)` trả vị trí của thẻ trong mảng (hoặc -1) để tìm đúng phòng. `room.on = !room.on` đảo giá trị đúng sai (`!` là phủ định).
- Hàm nghe `input` trên `list`: sự kiện `input` nổi bọt lên `ul`, nên chỉ cần một trình nghe cho cả bốn thanh trượt. `slider.valueAsNumber` trả giá trị thanh trượt dưới dạng số (`.value` là chuỗi).
- Hàm nghe `click` trên `app`: bắt nút giao diện bằng `closest('[data-theme-choice]')`; `choice.dataset.themeChoice` đọc thuộc tính `data-theme-choice` (gạch ngang thành chữ hoa kế tiếp).
- Hàm nghe nút "Tắt tất cả": `state.rooms.forEach(function (room) {...})` chạy hàm cho từng phòng, ở đây đặt `on` về `false`, rồi `commit()` đúng một lần.
- Hàm nghe `change` của `darkQuery`: chạy mỗi khi hệ điều hành đổi chế độ; `state.theme === 'system'` (so sánh bằng nghiêm ngặt `===`) mới vẽ lại.
- `window.matchMedia(truy vấn)`: tạo đối tượng `MediaQueryList` cho một truy vấn CSS. `.matches` là `true` hoặc `false` tại thời điểm đọc. `addEventListener('change', hàm)` gọi hàm mỗi khi kết quả đổi; bài 019 chỉ đọc `.matches` một lần, ở đây nghe tiếp.
- `localStorage.getItem(khoá)`: trả chuỗi đã lưu, hoặc `null` nếu chưa có khoá. `localStorage.setItem(khoá, chuỗi)`: ghi chuỗi, không trả gì. Chỉ lưu được chuỗi nên cần `JSON.stringify`.
- `JSON.stringify(giá trị)`: đổi object thành chuỗi JSON. `JSON.parse(chuỗi)`: đổi ngược lại; ném lỗi khi chuỗi hỏng, trả `null` khi đưa vào `null`.
- `THEMES.includes(giá trị)`: trả `true` nếu mảng chứa phần tử đó. `Array.isArray(giá trị)`: trả `true` nếu là mảng. `saved.rooms.find(hàm)`: trả phần tử đầu tiên mà hàm trả `true`, hoặc `undefined`.
- `Array.map`, `Array.forEach`: `map` trả mảng mới từ kết quả hàm; `forEach` chỉ chạy hàm, không trả gì. Tham số thứ hai của hàm là chỉ số vị trí.
- `roomTemplate.content.firstElementChild.cloneNode(true)`: lấy phần tử con đầu của `template` rồi sao chép sâu (`true` là sao cả con cháu). `list.replaceChildren(...rows)`: thay mọi con của `ul` bằng các phần tử trong mảng; `...rows` trải mảng thành từng đối số.
- `toggleAttribute('data-on', room.on)`: tham số thứ hai `force`: `true` thì chắc chắn có thuộc tính, `false` thì chắc chắn không có (bản một tham số chỉ đảo qua lại). `style.setProperty('--glow', '60%')`: ghi biến CSS inline cho phần tử đó, con cháu thừa hưởng. `setAttribute(tên, chuỗi)`: ghi thuộc tính, giá trị luôn là chuỗi nên dùng `String(true)`.
- `slider.disabled`: thuộc tính DOM, `true` thì thanh bị khoá. `row.dataset.id = ...`: ghi `data-id`. `summary.textContent`: ghi chữ thuần.
- `document.querySelector`, `querySelectorAll`, `element.closest(selector)`: tìm phần tử (đầu tiên, tất cả, tổ tiên gần nhất). `Math.min`, `Math.max`, `Number`, `String`: lấy số nhỏ nhất, lớn nhất, ép sang số, ép sang chuỗi.

### Đối chiếu Tailwind của bạn với CSS trong lời giải

| Class Tailwind của bạn | Dòng CSS trong `style.css` |
|---|---|
| `group/room` trên `li`, `group-data-on/room:translate-x-6` trên nút tròn | `.room[data-on] .knob { translate: 24px 0; }` |
| `shadow-lg shadow-black/10` trên thẻ | `.card { box-shadow: 0 0 0 1px ..., 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1); }` |
| `group-data-on/room:shadow-amber-400/(--glow)` | `.room[data-on] .card { box-shadow: ..., color-mix(in srgb, #fbbf24 var(--glow), transparent) ... }` |
| `ring-1 ring-black/5` (sẵn) | phần `0 0 0 1px rgb(0 0 0 / 0.05)` đầu danh sách `box-shadow` |
| `inset-shadow-sm inset-shadow-black/30` (sẵn) | `.switch { box-shadow: inset 0 2px 4px rgb(0 0 0 / 0.3); }` |
| `overflow-x-auto -m-6 p-6` trên `ul` | `.rooms { margin: -24px; padding: 24px; overflow-x: auto; }` |
| `group-data-[theme=dark]:bg-slate-800 group-data-[theme=dark]:ring-white/10` (sẵn) | `.app[data-theme="dark"] .card { background: #1e293b; box-shadow: 0 0 0 1px rgb(255 255 255 / 0.1), ... }` |
| `motion-reduce:transition-none` | `@media (prefers-reduced-motion: reduce) { .app, .card, .switch, .knob { transition: none; } }` |
