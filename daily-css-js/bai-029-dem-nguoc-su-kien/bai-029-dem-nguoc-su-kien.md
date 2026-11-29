# Bài 029: Đếm ngược sự kiện, Date, setInterval và Intl.RelativeTimeFormat

Ngày học 11, bài 1/3, cấp 2, chủ đề CSS: Tổng ôn và mini project (ứng dụng đếm ngược sự kiện), độ khó ★★★, thời gian ước tính 40 phút.

> Chạy `npm run dev` trong `D:\VSCODE\Learning-code\daily-css-js` rồi mở `starter/index.html` bằng server như các bài trước. Bạn làm bằng **Tailwind CSS v4**; `starter/script.js` đang rỗng. Lời giải trong `solution/` dùng CSS thuần với `style.css`, mở thẳng file là chạy.
>
> **Lưu dữ liệu:** danh sách sự kiện được lưu bằng `localStorage` (khoá `bai-029-su-kien`). Lần đầu mở trang có sẵn một sự kiện mẫu "Năm mới 2027"; xoá hết thì trang trống, tải lại không tự mọc lại sự kiện mẫu (vì khoá đã tồn tại với giá trị `[]`).

## Mục tiêu

- Thêm sự kiện bằng form (tên + thời điểm `datetime-local`), kiểm tra dữ liệu rỗng và hiện lỗi trong vùng `aria-live`.
- Mỗi thẻ hiện đồng hồ đếm ngược `Còn N ngày hh:mm:ss`, cập nhật mỗi giây bằng `setInterval` mà **không dựng lại** danh sách.
- Dòng phụ dùng `Intl.RelativeTimeFormat` để ra câu tiếng Việt như "sau 32 ngày nữa" hoặc "27 ngày trước".
- Sự kiện đã qua tự chuyển sang trạng thái `data-past`: thẻ xám đi, tiêu đề gạch ngang (phần CSS mới của bài).
- Xoá được sự kiện; danh sách sắp theo thời gian và còn nguyên sau khi tải lại trang.

## Kết quả mong đợi

Nền đỏ rượu sang cam đất. Dưới tiêu đề là một form trong khung mờ: ô tên, ô ngày giờ, nút vàng "Thêm sự kiện". Bên dưới là các thẻ sự kiện, mỗi thẻ có tên, ngày giờ đầy đủ ("Thứ Sáu, 1 tháng 1, 2027 lúc 00:00"), số đếm ngược lớn và một dòng "sau 32 ngày nữa". Màn hình rộng từ 640px thì các thẻ chia hai cột. Thẻ đã qua có màu xám, tiêu đề gạch ngang, ghi "Đã diễn ra".

## Tư duy

**Đếm ngược là phép trừ hai mốc thời gian.** `Date.now()` trả số mili giây tính từ 1/1/1970 (UTC); `new Date(chuỗi).getTime()` cũng trả số mili giây. Hiệu của chúng là "còn bao nhiêu mili giây". Từ đó chia lấy phần nguyên cho ngày (86 400 000), lấy dư rồi chia cho giờ, phút, giây. Giống như đổi 100 phút thành "1 giờ 40 phút": chia, lấy dư, chia tiếp.

**Chuỗi `datetime-local` là giờ địa phương.** Ô `input type="datetime-local"` cho chuỗi dạng `2026-12-25T08:00` (không có múi giờ). `new Date('2026-12-25T08:00')` hiểu đó là **giờ máy bạn**, nên đúng ý người dùng. Cẩn thận: chuỗi chỉ có ngày `new Date('2026-12-25')` lại được hiểu là nửa đêm **UTC**, lệch 7 tiếng ở Việt Nam.

**Cập nhật thay vì vẽ lại.** Nếu mỗi giây `replaceChildren` dựng lại cả danh sách, nút "Xoá" đang được focus bằng bàn phím sẽ bị thay bằng nút mới và mất focus. Ta chia việc: `render()` dựng thẻ chỉ khi dữ liệu đổi (thêm, xoá), còn `tick()` mỗi giây chỉ ghi lại `textContent` của số đếm và bật tắt `data-past`.

**Số âm và phép làm tròn.** Với sự kiện đã qua, `diff` là số âm. `Math.floor(-2.3)` ra `-3` (làm tròn xuống, tức xa 0), còn `Math.trunc(-2.3)` ra `-2` (bỏ phần lẻ). Để nói "2 ngày trước" ta cần `Math.trunc`. Số đếm `Còn ... ` chỉ hiện khi `diff > 0`, nên dùng `Math.floor` ở đó là an toàn.

## Phân chia trách nhiệm CSS và JS

| Tailwind (CSS) | JS |
|---|---|
| Form, thẻ, `tabular-nums` cho số không nhảy ngang | Dựng thẻ từ `<template>`, ghi `data-id`, `textContent` |
| `data-past:grayscale`, `group-data-past:line-through` | Tính `diff`, bật tắt `data-past` bằng `toggleAttribute(tên, force)` |
| `sm:grid-cols-2` chia cột theo độ rộng màn hình | Sắp xếp, lưu `localStorage`, `setInterval` |
| `motion-reduce:transition-none` | Kiểm tra form và hiện lỗi |

JS không thêm hoặc gỡ class, không đặt `style.filter`, không tìm thẻ bằng class.

## Ôn lại

- Bài 017 (`bai-017-dong-ho-bam-gio-kinh-mo`): `setInterval`, định dạng `padStart`.
- Bài 023 (`bai-023-lich-tap-luyen`): `Date`, `Intl.DateTimeFormat('vi-VN')`.
- Bài 021 (`bai-021-dang-ky-thanh-vien`): form `novalidate`, kiểm tra tự viết.
- Bài 025 (`bai-025-vi-chi-tieu-kinh-mo`): `localStorage` + `JSON`, `template`, trả focus.
- Bài 015 (`bai-015-theo-doi-uong-nuoc`): `toggleAttribute(tên, force)`, `data-*` điều khiển giao diện.

## Gợi ý từng bước

> Starter đã điền sẵn: nền gradient, form (hai ô nhập và nút vàng), dòng lỗi, dòng báo trống, danh sách `<ul>` với `mt-4 grid gap-3`, và trong `<template>` thẻ `<li>` với `group relative rounded-2xl ...`, tiêu đề, số đếm `tabular-nums`, nút "Xoá". Bạn tự thêm ba class mới: **`data-past:grayscale`**, **`group-data-past:line-through`**, **`sm:grid-cols-2`**.

1. **Làm quen HTML.** **Bạn làm:** không có, bước này đã điền sẵn hết. Đọc `data-form`, `data-error`, `data-empty`, `data-list`, và `<template data-item-template>` với `data-item`, `data-title`, `data-when`, `data-remaining`, `data-relative`, `data-remove`. Kiểm tra: mở trang thấy form, chưa có thẻ.

2. **JS: dữ liệu và lưu trữ.** **Bạn làm:** toàn bộ JS. Lấy các phần tử bằng `querySelector('[data-...]')`; object `state = { events }`. Viết `loadEvents()`: `getItem` trả `null` lần đầu thì trả mảng mẫu (một object `{ id, title, time }`, `time` là mili giây từ `new Date(2027, 0, 1).getTime()`), ngược lại `JSON.parse` trong `try`/`catch` (hỏng thì trả `[]`). Viết `saveEvents()`. Kiểm tra: `state.events` ở Console có một phần tử.

3. **JS: tách mili giây thành ngày, giờ, phút, giây.** **Bạn làm:** toàn bộ JS. Hằng `SECOND`, `MINUTE`, `HOUR`, `DAY` bằng mili giây. Hàm `formatRemaining(diff)` dùng `Math.floor` và `%` (phần dư), `pad` bằng `String(x).padStart(2, '0')`. Kiểm tra: `formatRemaining(90061000)` ra "Còn 1 ngày 01:01:01".

4. **JS: `render` và `tick`.** **Bạn làm:** toàn bộ JS. `createItem(event)` nhân bản template, ghi `dataset.id`, tên, và ngày giờ bằng `new Intl.DateTimeFormat('vi-VN', { dateStyle: 'full', timeStyle: 'short' })`. `render()` sắp `state.events` bằng `sort` theo `time`, `replaceChildren`, bật tắt `hidden` của dòng báo trống, rồi gọi `tick()`. `tick()` duyệt thẻ, tính `diff = event.time - Date.now()`, `toggleAttribute('data-past', diff <= 0)` và ghi `data-remaining`, `data-relative`. Kiểm tra: số đếm trên thẻ mẫu hiện đúng.

5. **JS: dòng "sau N ngày".** **Bạn làm:** toàn bộ JS. `new Intl.RelativeTimeFormat('vi', { numeric: 'auto' })`; hàm `formatRelative(diff)` chọn đơn vị (`day` nếu `Math.abs(diff) >= DAY`, rồi `hour`, còn lại `minute`) và gọi `.format(Math.trunc(diff / đơn vị), 'day')`. Bẫy: đổi `Math.trunc` thành `Math.floor` rồi thêm sự kiện đã qua 2,3 ngày để thấy "3 ngày trước" thay vì "2 ngày trước". Kiểm tra: sự kiện tương lai ra "sau ... nữa", đã qua ra "... trước".

6. **JS: form, xoá, `setInterval`.** **Bạn làm:** toàn bộ JS. `submit` của form: `preventDefault`, `form.elements.title.value.trim()`, `new Date(form.elements.when.value).getTime()`; tên rỗng hoặc `Number.isNaN(time)` thì ghi lỗi vào `data-error` và `return`. Thành công: `push` object với `id: Date.now()`, lưu, `render()`, `form.reset()`, `focus()` về ô tên. Uỷ quyền `click` ở `data-list` cho `[data-remove]` (dùng `filter`). Cuối cùng `setInterval(tick, SECOND)`. Kiểm tra: đếm ngược chạy mỗi giây; Tab tới nút "Xoá" của một thẻ, đợi vài giây, focus vẫn ở đó.

7. **CSS: ba class mới.** **Bạn làm:** trong `<template>`, thêm `data-past:grayscale` vào `<li data-item>`; thêm `group-data-past:line-through` vào `<h2 data-title>`; thêm `sm:grid-cols-2` vào `<ul data-list>`. `data-past:` áp dụng khi **chính phần tử đó** có `data-past`; `group-data-past:` áp dụng khi **tổ tiên có class `group`** có `data-past` (thẻ `<li>` đã có `group`). `sm:` là điểm ngắt từ 640px. Kiểm tra: thêm sự kiện đã qua, thẻ xám và gạch tiêu đề; kéo hẹp cửa sổ dưới 640px thì về một cột.

8. **Hoàn thiện.** **Bạn làm:** không có class mới. Chạy phần Tự kiểm tra.

### Bảng tra nhanh Tailwind và CSS

| Tailwind | CSS tương đương |
|---|---|
| `data-past:grayscale` | `.item[data-past] { filter: grayscale(1) }` |
| `group-data-past:line-through` | `.item[data-past] .item-title { text-decoration-line: line-through }` |
| `sm:grid-cols-2` | `@media (min-width: 640px) { .list { grid-template-columns: repeat(2, minmax(0, 1fr)) } }` |
| `tabular-nums` | `font-variant-numeric: tabular-nums` |
| `inset-ring-1 inset-ring-white/20` | `box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.2)` |
| `min-h-5` | `min-height: 20px` |

## Tự kiểm tra

- [ ] Mở trang lần đầu: thẻ "Năm mới 2027" với đồng hồ chạy mỗi giây, số không nhảy ngang (nhờ `tabular-nums`).
- [ ] Bấm "Thêm sự kiện" khi để trống: dòng đỏ báo lỗi, không thêm thẻ. Nhập đủ: thẻ mới xuất hiện đúng thứ tự thời gian, ô tên được xoá và focus.
- [ ] Thêm sự kiện ở quá khứ: thẻ xám, tiêu đề gạch, "Đã diễn ra", dòng phụ "... ngày trước".
- [ ] Tải lại trang: danh sách còn nguyên (Application, Local Storage có `bai-029-su-kien`). Xoá hết rồi tải lại: dòng "Chưa có sự kiện nào".
- [ ] DevTools: gỡ `data-past` ở một thẻ đã qua thì thẻ hết xám ngay (cho đến lần `tick` kế tiếp); đổi `sm:grid-cols-2` thành `md:grid-cols-2` thấy ngưỡng đổi.
- [ ] Bàn phím: Tab qua hai ô, nút thêm, các nút "Xoá" (viền focus rõ); focus nút "Xoá" không bị mất khi đồng hồ chạy.
- [ ] Bật `prefers-reduced-motion: reduce`: nút thêm không còn nhấc lên khi hover.
- [ ] Tự hỏi: vì sao `tick` không gọi `render`? Vì sao `new Date('2026-12-25')` lệch giờ còn `new Date('2026-12-25T08:00')` thì không? Vì sao dùng `Math.trunc` cho `RelativeTimeFormat`?

## Thử thách thêm

1. Thêm ô chọn "lặp hàng năm": khi sự kiện đã qua, `setFullYear(năm + 1)` để chuyển sang năm sau. Class gợi ý: `data-repeat:` hoặc `group-data-repeat:` cho huy hiệu.
2. Dừng `setInterval` khi tab bị ẩn bằng sự kiện `visibilitychange` và `document.hidden`, chạy lại và gọi `tick()` ngay khi tab hiện lại.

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
		<title>Bài 029 - Đếm ngược sự kiện</title>
		<link rel="stylesheet" href="style.css" />
	</head>
	<body class="site">
		<main data-app class="app">
			<h1 class="title">Đếm ngược sự kiện</h1>
			<p class="intro">Thêm sự kiện, xem còn bao lâu nữa. Dữ liệu được lưu trong trình duyệt.</p>
			<form data-form novalidate class="form">
				<input type="text" name="title" maxlength="40" placeholder="Tên sự kiện" aria-label="Tên sự kiện" class="field" />
				<input type="datetime-local" name="when" aria-label="Thời điểm diễn ra" class="field" />
				<button type="submit" class="add">Thêm sự kiện</button>
			</form>
			<p data-error aria-live="polite" class="error"></p>
			<p data-empty hidden class="empty">Chưa có sự kiện nào. Hãy thêm một sự kiện ở trên.</p>
			<ul data-list class="list"></ul>
			<template data-item-template>
				<li data-item class="item">
					<h2 data-title class="item-title"></h2>
					<p data-when class="item-when"></p>
					<p data-remaining class="item-remaining"></p>
					<p data-relative class="item-relative"></p>
					<button type="button" data-remove class="remove">Xoá</button>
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

[hidden] {
	display: none;
}

h1,
h2 {
	font-size: inherit;
	font-weight: inherit;
}

.site {
	min-height: 100vh;
	padding: 16px;
	font-family: ui-sans-serif, system-ui, sans-serif;
	line-height: 1.5;
	color: #ffffff;
	background: linear-gradient(to bottom right, #4c0519, #7c2d12);
}

.app {
	margin: 0 auto;
	max-width: 672px;
}

.title {
	font-size: 20px;
	line-height: 28px;
	font-weight: 700;
}

.intro {
	margin-top: 4px;
	font-size: 14px;
	line-height: 20px;
	color: #ffedd5;
}

.form {
	margin-top: 16px;
	display: grid;
	gap: 12px;
	border-radius: 16px;
	background: rgb(255 255 255 / 0.1);
	padding: 16px;
}

.field {
	width: 100%;
	border: 0;
	border-radius: 8px;
	background: rgb(255 255 255 / 0.9);
	padding: 8px 12px;
	font-size: 14px;
	line-height: 20px;
	color: #0f172a;
}

.add {
	border-radius: 8px;
	background: #fbbf24;
	padding: 8px 16px;
	font-size: 14px;
	line-height: 20px;
	font-weight: 600;
	color: #451a03;
	transition: transform 150ms;
}

.add:hover {
	transform: translateY(-2px);
}

.field:focus-visible,
.add:focus-visible,
.remove:focus-visible {
	outline: 2px solid #ffffff;
	outline-offset: 2px;
}

.error {
	min-height: 20px;
	margin-top: 8px;
	font-size: 14px;
	line-height: 20px;
	color: #fecdd3;
}

.empty {
	margin-top: 16px;
	font-size: 14px;
	line-height: 20px;
	color: #ffedd5;
}

.list {
	margin-top: 16px;
	display: grid;
	gap: 12px;
}

@media (min-width: 640px) {
	.list {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
}

.item {
	position: relative;
	border-radius: 16px;
	background: rgb(255 255 255 / 0.1);
	padding: 16px;
	box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.2);
}

.item[data-past] {
	filter: grayscale(1);
}

.item-title {
	padding-right: 64px;
	font-size: 18px;
	line-height: 28px;
	font-weight: 600;
}

.item[data-past] .item-title {
	text-decoration-line: line-through;
}

.item-when,
.item-relative {
	font-size: 12px;
	line-height: 16px;
	color: #ffedd5;
}

.item-relative {
	font-size: 14px;
	line-height: 20px;
}

.item-remaining {
	margin-top: 8px;
	font-size: 24px;
	line-height: 32px;
	font-weight: 700;
	font-variant-numeric: tabular-nums;
}

.remove {
	position: absolute;
	top: 12px;
	right: 12px;
	border-radius: 6px;
	padding: 4px 8px;
	font-size: 12px;
	line-height: 16px;
	color: #ffedd5;
}

.remove:hover {
	background: rgb(255 255 255 / 0.1);
}

@media (prefers-reduced-motion: reduce) {
	.add {
		transition: none;
	}
}
```

`solution/script.js`

```js
const STORAGE_KEY = 'bai-029-su-kien';
const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const app = document.querySelector('[data-app]');
const form = app.querySelector('[data-form]');
const errorText = app.querySelector('[data-error]');
const emptyText = app.querySelector('[data-empty]');
const list = app.querySelector('[data-list]');
const itemTemplate = app.querySelector('[data-item-template]');

const dateFormat = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'full', timeStyle: 'short' });
const relativeFormat = new Intl.RelativeTimeFormat('vi', { numeric: 'auto' });

const state = { events: loadEvents() };

function loadEvents() {
	const raw = localStorage.getItem(STORAGE_KEY);
	if (raw === null) {
		return [{ id: 1, title: 'Năm mới 2027', time: new Date(2027, 0, 1).getTime() }];
	}
	try {
		return JSON.parse(raw);
	} catch (error) {
		return [];
	}
}

function saveEvents() {
	localStorage.setItem(STORAGE_KEY, JSON.stringify(state.events));
}

function pad(value) {
	return String(value).padStart(2, '0');
}

function formatRemaining(diff) {
	const days = Math.floor(diff / DAY);
	const hours = Math.floor((diff % DAY) / HOUR);
	const minutes = Math.floor((diff % HOUR) / MINUTE);
	const seconds = Math.floor((diff % MINUTE) / SECOND);
	return 'Còn ' + days + ' ngày ' + pad(hours) + ':' + pad(minutes) + ':' + pad(seconds);
}

function formatRelative(diff) {
	const size = Math.abs(diff);
	if (size >= DAY) {
		return relativeFormat.format(Math.trunc(diff / DAY), 'day');
	}
	if (size >= HOUR) {
		return relativeFormat.format(Math.trunc(diff / HOUR), 'hour');
	}
	return relativeFormat.format(Math.trunc(diff / MINUTE), 'minute');
}

function createItem(event) {
	const item = itemTemplate.content.firstElementChild.cloneNode(true);
	item.dataset.id = event.id;
	item.querySelector('[data-title]').textContent = event.title;
	item.querySelector('[data-when]').textContent = dateFormat.format(new Date(event.time));
	return item;
}

function tick() {
	const now = Date.now();
	list.querySelectorAll('[data-item]').forEach(function (item) {
		const event = state.events.find(function (entry) {
			return entry.id === Number(item.dataset.id);
		});
		const diff = event.time - now;
		const past = diff <= 0;
		item.toggleAttribute('data-past', past);
		item.querySelector('[data-remaining]').textContent = past ? 'Đã diễn ra' : formatRemaining(diff);
		item.querySelector('[data-relative]').textContent = formatRelative(diff);
	});
}

function render() {
	state.events.sort(function (a, b) {
		return a.time - b.time;
	});
	list.replaceChildren(...state.events.map(createItem));
	emptyText.toggleAttribute('hidden', state.events.length > 0);
	tick();
}

function handleSubmit(event) {
	event.preventDefault();
	const title = form.elements.title.value.trim();
	const time = new Date(form.elements.when.value).getTime();
	if (title === '' || Number.isNaN(time)) {
		errorText.textContent = 'Hãy nhập tên sự kiện và chọn thời điểm.';
		return;
	}
	errorText.textContent = '';
	state.events.push({ id: Date.now(), title: title, time: time });
	saveEvents();
	render();
	form.reset();
	form.elements.title.focus();
}

function handleClick(event) {
	const button = event.target.closest('[data-remove]');
	if (button === null) {
		return;
	}
	const id = Number(button.closest('[data-item]').dataset.id);
	state.events = state.events.filter(function (entry) {
		return entry.id !== id;
	});
	saveEvents();
	render();
}

form.addEventListener('submit', handleSubmit);
list.addEventListener('click', handleClick);
setInterval(tick, SECOND);
render();
```

</details>

### Giải thích từng hàm

- `loadEvents()`: không tham số. `localStorage.getItem(khoá)` trả chuỗi hoặc `null`; `new Date(2027, 0, 1)` tạo ngày 1/1/2027 giờ địa phương (tháng đếm từ 0); `.getTime()` trả số mili giây. `JSON.parse(raw)` đổi chuỗi JSON thành mảng và **ném lỗi** nếu chuỗi hỏng; `try { ... } catch (error) { ... }` bắt lỗi đó để trả `[]` thay vì làm sập trang.
- `saveEvents()`: `JSON.stringify(mảng)` đổi mảng thành chuỗi JSON; `localStorage.setItem(khoá, chuỗi)` lưu.
- `pad(value)`: `String(value)` đổi số thành chuỗi; `padStart(2, '0')` thêm `'0'` vào đầu cho đủ 2 ký tự ("5" thành "05").
- `formatRemaining(diff)`: nhận số mili giây còn lại. `Math.floor(x)` làm tròn xuống; `%` là phép chia lấy **dư** (`diff % DAY` là phần lẻ sau khi bỏ hết ngày); ghép chuỗi bằng `+`.
- `formatRelative(diff)`: `Math.abs` lấy giá trị tuyệt đối; `Math.trunc` bỏ phần lẻ (khác `Math.floor` ở số âm); `relativeFormat.format(giá trị, đơn vị)` trả câu như "sau 32 ngày nữa". Tham số `numeric: 'auto'` ở lúc tạo cho phép chữ như "ngày mai", "hôm qua" thay vì luôn "sau 1 ngày"; không có nó thì luôn ra số.
- `new Intl.DateTimeFormat('vi-VN', { dateStyle: 'full', timeStyle: 'short' })`: tạo bộ định dạng ngày giờ; `dateStyle: 'full'` ra thứ + ngày + tháng + năm đầy đủ, `timeStyle: 'short'` ra giờ:phút; `dateFormat.format(date)` trả chuỗi.
- `createItem(event)`: nhân bản template bằng `content.firstElementChild.cloneNode(true)`, ghi `dataset.id`, `textContent`; `new Date(event.time)` đổi mili giây thành đối tượng ngày.
- `tick()`: `Date.now()` trả mili giây hiện tại; `querySelectorAll` + `forEach` duyệt từng thẻ; `state.events.find(hàm)` trả phần tử đầu tiên cho hàm trả `true`; `entry.id === Number(item.dataset.id)` so sánh chặt (dataset luôn là chuỗi nên phải đổi sang số); `toggleAttribute('data-past', past)` có tham số thứ hai `force`: `true` luôn bật, `false` luôn tắt; `past ? 'Đã diễn ra' : formatRemaining(diff)` là toán tử ba ngôi.
- `render()`: `sort(function (a, b) { return a.time - b.time; })` sắp tăng dần (hàm trả số âm thì `a` đứng trước); `replaceChildren(...mảng)` thay toàn bộ con, dấu `...` trải mảng thành từng tham số; `toggleAttribute('hidden', điều kiện)` ẩn dòng báo trống khi đã có sự kiện.
- `handleSubmit(event)`: `event.preventDefault()` chặn trình duyệt gửi form và tải lại trang; `form.elements.title` lấy ô theo thuộc tính `name`; `.trim()` bỏ khoảng trắng hai đầu; `Number.isNaN(time)` đúng khi `new Date('')` không hợp lệ (`getTime()` trả `NaN`; không dùng `time === NaN` vì `NaN` không bằng chính nó); `||` là "hoặc"; `return` sớm thoát hàm; `push` thêm cuối mảng; `form.reset()` đưa ô về giá trị ban đầu; `focus()` đưa con trỏ vào ô tên.
- `handleClick(event)`: uỷ quyền ở `data-list`; `closest('[data-remove]')` trả `null` nếu không bấm vào nút xoá (return sớm); `filter(hàm)` trả mảng mới chỉ giữ phần tử cho hàm trả `true`; `!==` là so sánh chặt khác.
- `setInterval(tick, SECOND)`: gọi `tick` lặp lại mỗi 1000 ms; truyền **tên hàm** không có `()`. `form.addEventListener('submit', handleSubmit)` cũng truyền tên hàm.

### Đối chiếu Tailwind của bạn với CSS trong lời giải

| Tailwind trong starter | CSS trong `solution/style.css` |
|---|---|
| `min-h-screen bg-linear-to-br from-rose-950 to-orange-900 p-4 font-sans text-white` | `.site { min-height: 100vh; background: linear-gradient(to bottom right, #4c0519, #7c2d12); padding: 16px; color: #ffffff; ... }` |
| `mt-4 grid gap-3 rounded-2xl bg-white/10 p-4` (form) | `.form { margin-top: 16px; display: grid; gap: 12px; border-radius: 16px; background: rgb(255 255 255 / 0.1); padding: 16px }` |
| `w-full rounded-lg bg-white/90 px-3 py-2 text-sm text-slate-900` | `.field { width: 100%; border-radius: 8px; background: rgb(255 255 255 / 0.9); padding: 8px 12px; font-size: 14px; color: #0f172a }` |
| `transition-transform hover:-translate-y-0.5 motion-reduce:transition-none` | `.add { transition: transform 150ms } .add:hover { transform: translateY(-2px) }` và trong `@media (prefers-reduced-motion: reduce) { .add { transition: none } }` |
| `group relative rounded-2xl bg-white/10 p-4 inset-ring-1 inset-ring-white/20` | `.item { position: relative; border-radius: 16px; padding: 16px; box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.2) }` |
| `data-past:grayscale` | `.item[data-past] { filter: grayscale(1) }` |
| `group-data-past:line-through` | `.item[data-past] .item-title { text-decoration-line: line-through }` |
| `sm:grid-cols-2` | `@media (min-width: 640px) { .list { grid-template-columns: repeat(2, minmax(0, 1fr)) } }` |

Khác biệt nhỏ: Tailwind có `hidden` trong Preflight cho thuộc tính `hidden`; bản thuần thêm luật `[hidden] { display: none }` vào reset.
