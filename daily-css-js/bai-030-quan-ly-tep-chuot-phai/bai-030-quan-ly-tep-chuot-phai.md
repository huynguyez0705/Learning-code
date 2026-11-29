# Bài 030: Quản lý tệp với menu chuột phải, contextmenu và bẫy lớp xếp chồng

Ngày học 11, bài 2/3, cấp 2, chủ đề CSS: Định vị và quản lý layer (ứng dụng quản lý tệp), độ khó ★★★★, thời gian ước tính 45 phút.

> Chạy `npm run dev` trong `D:\VSCODE\Learning-code\daily-css-js` rồi mở `starter/index.html` bằng server như các bài trước. Bạn làm bằng **Tailwind CSS v4**; `starter/script.js` đang rỗng. Lời giải trong `solution/` dùng CSS thuần với `style.css`, mở thẳng file là chạy.
>
> **Lưu dữ liệu:** danh sách tệp (tên, dung lượng, ngày sửa, trạng thái ghim, tệp đã nhân đôi hoặc đã xoá) được lưu bằng `localStorage` (khoá `bai-030-tep`). Muốn trở lại dữ liệu mẫu thì xoá khoá đó ở Application, Local Storage rồi tải lại. Tệp đang chọn và menu đang mở **không** được lưu.

## Mục tiêu

- Bấm **chuột phải** vào một tệp thì hiện menu riêng (Ghim lên đầu / Nhân đôi / Xoá) đúng chỗ con trỏ, thay cho menu mặc định của trình duyệt; chuột phải ra ngoài thì menu mặc định hiện như thường.
- Menu không bao giờ tràn ra ngoài màn hình: mở sát mép phải hoặc mép dưới thì menu bị đẩy vào trong.
- Menu nổi **trên cả thanh trạng thái cố định ở đáy**, kể cả khi mở sát đáy (đây là cái bẫy lớp xếp chồng của bài).
- Dùng được bằng bàn phím: phím `ContextMenu` hoặc `Shift + F10` mở menu, `ArrowUp`/`ArrowDown` đi qua các mục, `Escape` đóng và trả focus về đúng tệp.
- Ghim, nhân đôi, xoá cập nhật danh sách và lưu vào `localStorage`; tệp ghim luôn nằm đầu danh sách.

## Kết quả mong đợi

Nền xanh xám đậm. Thanh tiêu đề dính trên cùng (kính mờ) có tên ứng dụng và dòng "14 tệp, 0 đã ghim". Dưới là một khung bo góc chứa danh sách tệp, mỗi dòng có tên và dòng phụ "dung lượng KB, ngày sửa"; dòng đang chọn có nền xanh trời nhạt, tệp đã ghim có biểu tượng 📌. Dưới đáy màn hình có thanh trạng thái cố định ghi hướng dẫn. Chuột phải vào tệp: menu tối bo góc, mờ dần hiện ra, mục đầu được focus.

## Tư duy

**Một menu dùng chung, không phải mười bốn menu.** Mỗi dòng tệp không cần menu riêng. Chỉ có **một** phần tử `data-menu`; mỗi lần chuột phải, JS ghi vị trí vào hai biến CSS `--x`, `--y` và bật `data-open`. CSS đặt menu bằng `position: fixed` (Tailwind: `fixed left-(--x) top-(--y)`). `fixed` tính toạ độ theo khung nhìn, đúng loại số mà `event.clientX/clientY` trả về, nên không cần cộng trừ độ cuộn trang.

**Muốn đo thì phần tử phải còn "có hình".** Để biết menu rộng cao bao nhiêu mà đẩy vào trong màn hình, JS đọc `offsetWidth`/`offsetHeight`. Nếu ẩn menu bằng `display: none` (class `hidden` hoặc thuộc tính `hidden`) thì hai giá trị này luôn là **0** và phép "đẩy vào trong" sai âm thầm. Vì vậy menu ẩn bằng `visibility: hidden` (`invisible`) và `opacity: 0`: vẫn chiếm chỗ, đo được, nhưng không thấy và không bấm được. Nhớ quy tắc cũ: `visibility` không được có transition lúc mở, chỉ chuyển động `opacity` (`transition-opacity`), nếu không `focus()` ngay khi mở sẽ thất bại.

**Cái bẫy: `z-index` của phần tử cha giam phần tử con.** Menu nằm **bên trong** khung danh sách. Phản xạ quen thuộc là thêm `relative z-10` cho khung danh sách "cho chắc nó nằm trên nền". Nhưng `position: relative` cùng `z-index` khác `auto` biến khung đó thành một **stacking context** (hộp xếp chồng riêng): mọi thứ bên trong, kể cả menu `z-50`, chỉ được so thứ tự với nhau trong hộp ấy; còn ra ngoài, cả hộp được tính như **một** lớp có `z-10`. Thanh trạng thái có `z-30` lớn hơn, nên khi menu mở sát đáy, phần chồng lên thanh trạng thái bị thanh che mất, dù menu ghi `z-50`. Giống như một tập hồ sơ (cha) bỏ trong ngăn kéo tầng 10: dù tờ giấy trong tập ghi "ưu tiên 50", cả tập vẫn nằm dưới ngăn tầng 30. Cách chữa: bỏ `z-10` khỏi khung cha (chỉ giữ `relative`, hoặc bỏ luôn) để cha không tạo hộp xếp chồng, menu `z-50` khi đó cạnh tranh trực tiếp với thanh trạng thái ở cấp trang và thắng.

**Bàn phím cũng phải mở được menu.** Người không dùng chuột có hai phím: `ContextMenu` (phím có hình menu bên phải thanh cách) và `Shift + F10`. Khi đó không có toạ độ con trỏ, ta lấy `getBoundingClientRect()` của dòng đang focus rồi đặt menu ngay dưới dòng.

## Phân chia trách nhiệm CSS và JS

| Tailwind (CSS) | JS |
|---|---|
| `fixed left-(--x) top-(--y) z-50` đặt menu theo biến CSS | `style.setProperty('--x', ...)` và `--y` sau khi đã đẩy vào trong màn hình |
| `invisible opacity-0 data-open:visible data-open:opacity-100` | `toggleAttribute('data-open', true/false)` |
| `data-selected:bg-sky-500/20`, `group-data-pinned:inline` | Bật tắt `data-selected`, `data-pinned`, `aria-selected` |
| `relative` cho khung danh sách (bỏ `z-10`) | Lắng nghe `contextmenu`, `keydown`, `click`, `scroll`, `resize` |
| `motion-reduce:transition-none` | Sắp xếp, ghim, nhân đôi, xoá, `localStorage` |

JS không đặt `style.left`/`style.top` trực tiếp, không thêm hoặc gỡ class, không đặt `z-index`, không tìm phần tử bằng class.

## Ôn lại

- Bài 002 (`bai-002-menu-ba-cham`): stacking context do thuộc tính của thẻ cha, `group-data-*`.
- Bài 003 (`bai-003-hop-thoai-xac-nhan`): `fixed`, `visibility` không transition để `focus()` hoạt động, trả focus khi đóng.
- Bài 004 (`bai-004-bang-diem-cot-dinh`): `sticky` và thứ tự `z-index` nhiều tầng.
- Bài 027 (`bai-027-vong-quay-thuc-don`): phép chia dư để đi vòng quanh danh sách.
- Bài 022 (`bai-022-so-cong-thuc`) và bài 025 (`bai-025-vi-chi-tieu-kinh-mo`): `localStorage`, `template`, uỷ quyền sự kiện với `closest`, trả focus sau khi vẽ lại.

## Gợi ý từng bước

> Starter đã điền sẵn: nền, thanh tiêu đề `sticky top-0 z-30`, thanh trạng thái `fixed inset-x-0 bottom-0 z-30`, khung danh sách (bo góc, `overflow-clip`), danh sách `divide-y`, ba nút menu, và trong `<template>` dòng tệp (`group flex ... data-selected:bg-sky-500/20`, dấu ghim `hidden group-data-pinned:inline`). Menu đã có sẵn kích thước, nền, bóng và hiệu ứng `invisible opacity-0 data-open:visible data-open:opacity-100 transition-opacity`. Bạn tự thêm hai nhóm class: **định vị menu** (`fixed left-(--x) top-(--y) z-50`) và **khung danh sách** (`relative z-10`, rồi sửa).

1. **Làm quen HTML.** **Bạn làm:** không có, bước này đã điền sẵn hết. Đọc `data-count`, `data-app`, `data-list`, `data-menu` (nằm **trong** khung `<section>`), ba nút `data-action="pin" | "duplicate" | "delete"` có `role="menuitem"`, và `<template data-row-template>` với `data-file`, `data-name`, `data-meta`. Kiểm tra: mở trang thấy thanh tiêu đề, khung trống, thanh trạng thái ở đáy; menu không thấy (đang `invisible`).

2. **JS: dữ liệu mẫu và lưu trữ.** **Bạn làm:** toàn bộ JS. Mảng 14 tệp mẫu `{ id, name, size, modified, pinned }` (hàm `sampleFiles()`), `loadFiles()` đọc `localStorage` (`null` lần đầu thì dùng mẫu, `JSON.parse` trong `try`/`catch`), `saveFiles()`. Object `state = { files, selected, menuId }`. Kiểm tra: `state.files.length` ở Console là 14.

3. **JS: vẽ danh sách.** **Bạn làm:** toàn bộ JS. `renderList()` sắp xếp bản sao của mảng (`slice()` rồi `sort`): tệp ghim lên đầu, còn lại theo tên bằng `localeCompare(tên, 'vi')`; tạo dòng từ template (`createRow`) rồi `replaceChildren`; ghi dòng đếm "N tệp, M đã ghim"; viết `markSelected()` để bật `data-selected` và `aria-selected` bằng `toggleAttribute(tên, force)`. Kiểm tra: 14 dòng xếp đúng thứ tự tên; gõ `state.files[0].pinned = true; renderList()` ở Console thì tệp đó lên đầu kèm 📌.

4. **JS: sự kiện `contextmenu` và vị trí menu.** **Bạn làm:** toàn bộ JS. Lắng nghe `contextmenu` trên `document`; `event.target.closest('[data-file]')` là `null` thì không làm gì (để menu mặc định hiện); ngược lại `event.preventDefault()` (chặn menu mặc định). `openMenu(id, x, y)`: đọc `menu.offsetWidth`/`offsetHeight`, tính `left` và `top` bằng `Math.min` để không tràn mép phải/dưới và `Math.max` để không tràn mép trái/trên (chừa lề 8px), ghi `--x`, `--y` bằng `setProperty`, bật `data-open`, rồi `focus()` mục menu đầu tiên. Kiểm tra: sau khi làm bước 7, chuột phải cuối cạnh phải thì menu nằm gọn trong màn hình.

5. **JS: ba hành động.** **Bạn làm:** toàn bộ JS. Uỷ quyền `click` trên `document`: `closest('[data-action]')` thì chạy `runAction(item.dataset.action)`; bấm chỗ khác thì đóng menu. `runAction`: `pin` đảo `pinned`; `duplicate` thêm bản sao với tên chèn " (bản sao)" trước phần đuôi (regex `/(\.[^.]+)$/` và `replace`); `delete` dùng `filter`. Sau đó `saveFiles()`, đóng menu, `renderList()`, trả focus cho dòng cũ (hoặc dòng đầu nếu đã xoá). Kiểm tra: ghim một tệp, tải lại trang, tệp vẫn ghim và nằm đầu.

6. **JS: bàn phím.** **Bạn làm:** toàn bộ JS. Trên `document`, `keydown`: khi menu đang mở thì `Escape`/`Tab` đóng và trả focus về dòng, `ArrowDown`/`ArrowUp` đổi focus theo công thức `(index + step + length) % length`; khi menu đóng mà focus ở một dòng thì `Enter` chọn dòng, `ContextMenu` hoặc `Shift` + `F10` mở menu ở `getBoundingClientRect()` của dòng đó (`rect.left + 24`, `rect.bottom`). Đóng menu khi `scroll` và `resize` của `window` (menu `fixed` không đi theo nội dung cuộn). Kiểm tra: Tab tới một dòng, `Shift + F10` mở menu dưới dòng, mũi tên đi vòng, `Escape` trả focus.

7. **CSS: định vị menu.** **Bạn làm:** thêm `fixed left-(--x) top-(--y) z-50` vào `<div data-menu>`. `fixed` đặt theo khung nhìn; `left-(--x)` và `top-(--y)` là dạng viết gọn của `left: var(--x)` và `top: var(--y)`; `z-50` đặt `z-index: 50`. Kiểm tra: chuột phải một tệp, menu hiện ngay tại con trỏ.

8. **CSS: cái bẫy `z-10`.** **Bạn làm:** thêm `relative z-10` vào `<section>` (khung danh sách) với ý định "đưa danh sách lên trên nền". Rồi cuộn trang xuống cuối, chuột phải vào tệp cuối cùng, sát đáy màn hình: phần dưới của menu **bị thanh trạng thái che**, dù menu có `z-50`. Mở DevTools, chọn `<section>`, tắt `z-index: 10` thì menu nổi lên. Sửa bằng cách **xoá `z-10`**, chỉ giữ `relative`. Kiểm tra: menu mở sát đáy nằm trên thanh trạng thái; thử thêm lại `z-10` để thấy bẫy quay lại.

9. **Hoàn thiện.** **Bạn làm:** không có class mới. Chạy phần Tự kiểm tra; thử thay `invisible` bằng `hidden` trong menu để thấy `offsetWidth` về 0 (menu không còn bị đẩy vào trong ở mép phải).

### Bảng tra nhanh Tailwind và CSS

| Tailwind | CSS tương đương |
|---|---|
| `fixed` | `position: fixed` |
| `left-(--x) top-(--y)` | `left: var(--x); top: var(--y)` |
| `z-50` | `z-index: 50` |
| `relative` | `position: relative` |
| `relative z-10` | `position: relative; z-index: 10` (tạo stacking context, nguyên nhân của bẫy) |
| `invisible data-open:visible` | `visibility: hidden` và `.menu[data-open] { visibility: visible }` |
| `opacity-0 data-open:opacity-100 transition-opacity duration-150` | `opacity: 0; transition: opacity 150ms` và `.menu[data-open] { opacity: 1 }` |
| `sticky top-0 z-30` | `position: sticky; top: 0; z-index: 30` |
| `fixed inset-x-0 bottom-0 z-30` | `position: fixed; left: 0; right: 0; bottom: 0; z-index: 30` |

## Tự kiểm tra

- [ ] Chuột phải vào tệp: menu riêng hiện ngay tại con trỏ, mục "Ghim lên đầu" được focus. Chuột phải vào khoảng trống ngoài danh sách: menu mặc định của trình duyệt hiện, menu riêng đóng.
- [ ] Chuột phải sát mép phải màn hình: menu bị đẩy vào trong, không tràn. Cuộn xuống cuối rồi chuột phải tệp cuối: menu nằm **trên** thanh trạng thái.
- [ ] Ghim: tệp lên đầu, có 📌, đếm "1 đã ghim"; mở menu lần nữa thấy chữ "Bỏ ghim". Nhân đôi ra "Tên (bản sao).đuôi". Xoá làm giảm số tệp. Tải lại trang: dữ liệu còn (Application, Local Storage có `bai-030-tep`).
- [ ] DevTools: thêm `z-10` vào `<section>` thì bẫy quay lại; đổi `invisible` của menu thành `hidden` thì mở menu ở mép phải không còn được đẩy vào (kiểm tra `menu.offsetWidth` ở Console).
- [ ] Bàn phím: Tab tới dòng (viền focus rõ), `Shift + F10` mở menu dưới dòng, `ArrowDown`/`ArrowUp` đi vòng, `Escape` đóng và focus quay về dòng, Enter trên mục thực hiện hành động.
- [ ] Bật `prefers-reduced-motion: reduce`: menu hiện ngay, không mờ dần (`motion-reduce:transition-none`).
- [ ] Tự hỏi: vì sao menu `z-50` vẫn bị thanh `z-30` che khi cha có `z-10`? Vì sao dùng `invisible` thay vì `hidden`? Vì sao dùng `fixed` thì toạ độ `clientX/clientY` đặt thẳng vào được?

## Thử thách thêm

1. Thêm mục "Đổi tên" mở ô nhập ngay trên dòng (thay chữ bằng `input`), `Enter` lưu, `Escape` huỷ. Gợi ý class: `group-data-renaming:hidden` cho tên cũ và `hidden group-data-renaming:block` cho ô nhập.
2. Thêm menu con "Sắp xếp theo" mở sang bên phải; nếu không đủ chỗ thì mở sang trái bằng `data-side="left"` và class `data-[side=left]:right-full`. Gợi ý: so `rect.right + chiều rộng menu con` với `window.innerWidth`.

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
		<title>Bài 030 - Quản lý tệp chuột phải</title>
		<link rel="stylesheet" href="style.css" />
	</head>
	<body class="site">
		<header class="topbar">
			<h1 class="title">Quản lý tệp</h1>
			<p data-count aria-live="polite" class="count"></p>
		</header>
		<main data-app class="app">
			<section class="files">
				<ul data-list role="listbox" aria-label="Danh sách tệp" class="list"></ul>
				<div data-menu role="menu" aria-label="Thao tác với tệp" class="menu">
					<button type="button" role="menuitem" data-action="pin" class="menu-item">Ghim lên đầu</button>
					<button type="button" role="menuitem" data-action="duplicate" class="menu-item">Nhân đôi</button>
					<button type="button" role="menuitem" data-action="delete" class="menu-item danger">Xoá</button>
				</div>
			</section>
			<template data-row-template>
				<li data-file role="option" aria-selected="false" tabindex="0" class="row">
					<span aria-hidden="true" class="pin-mark">📌</span>
					<span class="row-text">
						<span data-name class="row-name"></span>
						<span data-meta class="row-meta"></span>
					</span>
				</li>
			</template>
		</main>
		<footer class="statusbar">Chuột phải vào một tệp, hoặc chọn tệp rồi nhấn Shift + F10.</footer>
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

button {
	font: inherit;
	color: inherit;
	background: none;
	border: 0;
	cursor: pointer;
}

ul {
	list-style: none;
}

h1 {
	font-size: 18px;
	line-height: 28px;
	font-weight: 700;
}

.site {
	min-height: 100vh;
	padding-bottom: 56px;
	font-family: ui-sans-serif, system-ui, sans-serif;
	line-height: 1.5;
	color: #f1f5f9;
	background: #1e293b;
}

.topbar {
	position: sticky;
	top: 0;
	z-index: 30;
	padding: 12px 16px;
	background: rgb(15 23 42 / 0.9);
	backdrop-filter: blur(12px);
}

.count {
	font-size: 12px;
	line-height: 16px;
	color: #94a3b8;
}

.app {
	margin: 0 auto;
	max-width: 672px;
	padding: 16px;
}

.files {
	position: relative;
	overflow: clip;
	border-radius: 16px;
	background: rgb(15 23 42 / 0.6);
}

.list > * + * {
	border-top: 1px solid rgb(255 255 255 / 0.1);
}

.row {
	display: flex;
	align-items: center;
	gap: 12px;
	padding: 12px 16px;
	cursor: pointer;
	outline: none;
	user-select: none;
}

.row:hover {
	background: rgb(255 255 255 / 0.05);
}

.row:focus-visible {
	background: rgb(255 255 255 / 0.1);
	box-shadow: inset 0 0 0 2px #7dd3fc;
}

.row[data-selected] {
	background: rgb(14 165 233 / 0.2);
}

.pin-mark {
	display: none;
}

.row[data-pinned] .pin-mark {
	display: inline;
}

.row-text {
	display: grid;
	min-width: 0;
}

.row-name {
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	font-size: 14px;
	line-height: 20px;
}

.row-meta {
	font-size: 12px;
	line-height: 16px;
	color: #94a3b8;
}

.menu {
	position: fixed;
	left: var(--x, 0px);
	top: var(--y, 0px);
	z-index: 50;
	width: 192px;
	border-radius: 12px;
	background: #0f172a;
	padding: 4px;
	font-size: 14px;
	line-height: 20px;
	box-shadow:
		inset 0 0 0 1px rgb(255 255 255 / 0.15),
		0 20px 25px -5px rgb(0 0 0 / 0.1),
		0 8px 10px -6px rgb(0 0 0 / 0.1);
	visibility: hidden;
	opacity: 0;
	transition: opacity 150ms;
}

.menu[data-open] {
	visibility: visible;
	opacity: 1;
}

.menu-item {
	display: block;
	width: 100%;
	border-radius: 8px;
	padding: 8px 12px;
	text-align: left;
}

.menu-item:hover {
	background: rgb(255 255 255 / 0.1);
}

.menu-item:focus-visible {
	outline: 2px solid #7dd3fc;
	outline-offset: -2px;
}

.danger {
	color: #fda4af;
}

.statusbar {
	position: fixed;
	left: 0;
	right: 0;
	bottom: 0;
	z-index: 30;
	border-top: 1px solid rgb(255 255 255 / 0.1);
	background: #0f172a;
	padding: 12px 16px;
	font-size: 12px;
	line-height: 16px;
	color: #cbd5e1;
}

@media (prefers-reduced-motion: reduce) {
	.menu {
		transition: none;
	}
}
```

`solution/script.js`

```js
const STORAGE_KEY = 'bai-030-tep';
const MARGIN = 8;

const app = document.querySelector('[data-app]');
const list = app.querySelector('[data-list]');
const menu = app.querySelector('[data-menu]');
const rowTemplate = app.querySelector('[data-row-template]');
const countText = document.querySelector('[data-count]');

const dateFormat = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium' });

const state = { files: loadFiles(), selected: null, menuId: null };

function sampleFiles() {
	const names = ['Báo cáo quý 3.docx', 'Ảnh chụp màn hình.png', 'Danh sách khách mời.xlsx', 'Bản nhạc nền.mp3', 'Hợp đồng thuê nhà.pdf', 'Kế hoạch năm 2027.md', 'Ảnh gia đình.jpg', 'Hoá đơn điện tháng 10.pdf', 'Bài thuyết trình.pptx', 'Ghi chú họp nhóm.txt', 'Video hướng dẫn.mp4', 'Sao lưu dữ liệu.zip', 'Sơ đồ căn nhà.dwg', 'Ảnh cưới.raw'];
	return names.map(function (name, index) {
		return { id: index + 1, name: name, size: (index + 3) * 53000, modified: new Date(2026, 10, 28 - index).getTime(), pinned: false };
	});
}

function loadFiles() {
	const raw = localStorage.getItem(STORAGE_KEY);
	if (raw === null) {
		return sampleFiles();
	}
	try {
		return JSON.parse(raw);
	} catch (error) {
		return sampleFiles();
	}
}

function saveFiles() {
	localStorage.setItem(STORAGE_KEY, JSON.stringify(state.files));
}

function findFile(id) {
	return state.files.find(function (file) {
		return file.id === id;
	});
}

function findRow(id) {
	return list.querySelector('[data-id="' + id + '"]');
}

function createRow(file) {
	const row = rowTemplate.content.firstElementChild.cloneNode(true);
	row.dataset.id = file.id;
	row.toggleAttribute('data-pinned', file.pinned);
	row.querySelector('[data-name]').textContent = file.name;
	row.querySelector('[data-meta]').textContent = Math.round(file.size / 1024) + ' KB, ' + dateFormat.format(new Date(file.modified));
	return row;
}

function markSelected() {
	list.querySelectorAll('[data-file]').forEach(function (row) {
		const on = Number(row.dataset.id) === state.selected;
		row.toggleAttribute('data-selected', on);
		row.setAttribute('aria-selected', String(on));
	});
}

function renderList() {
	const sorted = state.files.slice().sort(function (a, b) {
		if (a.pinned !== b.pinned) {
			return a.pinned ? -1 : 1;
		}
		return a.name.localeCompare(b.name, 'vi');
	});
	list.replaceChildren(...sorted.map(createRow));
	const pinned = state.files.filter(function (file) {
		return file.pinned;
	}).length;
	countText.textContent = state.files.length + ' tệp, ' + pinned + ' đã ghim';
	markSelected();
}

function openMenu(id, x, y) {
	state.menuId = id;
	menu.querySelector('[data-action="pin"]').textContent = findFile(id).pinned ? 'Bỏ ghim' : 'Ghim lên đầu';
	const left = Math.max(MARGIN, Math.min(x, window.innerWidth - menu.offsetWidth - MARGIN));
	const top = Math.max(MARGIN, Math.min(y, window.innerHeight - menu.offsetHeight - MARGIN));
	menu.style.setProperty('--x', left + 'px');
	menu.style.setProperty('--y', top + 'px');
	menu.toggleAttribute('data-open', true);
	menu.querySelector('[role="menuitem"]').focus();
}

function closeMenu(returnFocus) {
	if (!menu.hasAttribute('data-open')) {
		return;
	}
	const row = findRow(state.menuId);
	menu.toggleAttribute('data-open', false);
	state.menuId = null;
	if (returnFocus && row !== null) {
		row.focus();
	}
}

function runAction(action) {
	const id = state.menuId;
	const file = findFile(id);
	if (action === 'pin') {
		file.pinned = !file.pinned;
	} else if (action === 'duplicate') {
		const name = file.name.replace(/(\.[^.]+)$/, ' (bản sao)$1');
		state.files.push({ id: Date.now(), name: name, size: file.size, modified: Date.now(), pinned: false });
	} else {
		state.files = state.files.filter(function (entry) {
			return entry.id !== id;
		});
		state.selected = null;
	}
	saveFiles();
	closeMenu(false);
	renderList();
	const target = findRow(id) || list.querySelector('[data-file]');
	if (target !== null) {
		target.focus();
	}
}

function selectRow(row) {
	state.selected = Number(row.dataset.id);
	markSelected();
}

function handleContextMenu(event) {
	const row = event.target.closest('[data-file]');
	if (event.target.closest('[data-menu]') !== null) {
		event.preventDefault();
		return;
	}
	if (row === null) {
		closeMenu(false);
		return;
	}
	event.preventDefault();
	selectRow(row);
	openMenu(state.selected, event.clientX, event.clientY);
}

function handleMenuKey(event) {
	const items = Array.from(menu.querySelectorAll('[role="menuitem"]'));
	if (event.key === 'Escape' || event.key === 'Tab') {
		event.preventDefault();
		closeMenu(true);
	} else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
		event.preventDefault();
		const step = event.key === 'ArrowDown' ? 1 : -1;
		const index = items.indexOf(document.activeElement);
		items[(index + step + items.length) % items.length].focus();
	}
}

function handleKeydown(event) {
	if (menu.hasAttribute('data-open')) {
		handleMenuKey(event);
		return;
	}
	const row = event.target.closest('[data-file]');
	if (row === null) {
		return;
	}
	if (event.key === 'Enter') {
		selectRow(row);
	} else if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) {
		event.preventDefault();
		selectRow(row);
		const rect = row.getBoundingClientRect();
		openMenu(state.selected, rect.left + 24, rect.bottom);
	}
}

function handleClick(event) {
	const item = event.target.closest('[data-action]');
	if (item !== null) {
		runAction(item.dataset.action);
		return;
	}
	closeMenu(false);
	const row = event.target.closest('[data-file]');
	if (row !== null) {
		selectRow(row);
	}
}

document.addEventListener('contextmenu', handleContextMenu);
document.addEventListener('keydown', handleKeydown);
document.addEventListener('click', handleClick);
window.addEventListener('scroll', function () {
	closeMenu(false);
});
window.addEventListener('resize', function () {
	closeMenu(false);
});
renderList();
```

</details>

### Giải thích từng hàm

- `sampleFiles()`: trả mảng 14 tệp mẫu. `names.map(function (name, index) {...})` biến mỗi tên thành object (hàm nhận phần tử và chỉ số); `new Date(2026, 10, 28 - index).getTime()` tạo ngày theo giờ địa phương (tháng 10 nghĩa là tháng 11 vì tháng đếm từ 0) rồi lấy mili giây.
- `loadFiles()`: `localStorage.getItem(khoá)` trả chuỗi hoặc `null`; `JSON.parse` đổi chuỗi thành mảng và ném lỗi nếu hỏng, nên bọc trong `try`/`catch` để quay về dữ liệu mẫu.
- `saveFiles()`: `JSON.stringify(mảng)` đổi mảng thành chuỗi, `setItem(khoá, chuỗi)` lưu.
- `findFile(id)`: `state.files.find(hàm)` trả phần tử đầu tiên mà hàm trả `true` (hoặc `undefined`); `===` so sánh chặt.
- `findRow(id)`: `list.querySelector('[data-id="' + id + '"]')` ghép chuỗi thành bộ chọn thuộc tính, trả dòng hoặc `null`.
- `createRow(file)`: nhân bản template bằng `content.firstElementChild.cloneNode(true)` (`true` là chép cả con); `row.dataset.id = file.id` ghi `data-id`; `toggleAttribute('data-pinned', file.pinned)` có tham số thứ hai `force`: `true` luôn bật, `false` luôn tắt (khác `toggleAttribute(tên)` một tham số là đảo trạng thái); `Math.round` làm tròn; `Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium' }).format(date)` trả chuỗi ngày ngắn gọn.
- `markSelected()`: `querySelectorAll` + `forEach` duyệt dòng; `Number(row.dataset.id)` đổi chuỗi dataset sang số để so với `state.selected`; `setAttribute('aria-selected', String(on))` ghi `"true"`/`"false"` cho trình đọc màn hình.
- `renderList()`: `state.files.slice()` sao chép mảng để không sửa mảng gốc; `sort(function (a, b) {...})` sắp theo số trả về (âm thì `a` đứng trước); `a.pinned ? -1 : 1` là toán tử ba ngôi; `a.name.localeCompare(b.name, 'vi')` so sánh chuỗi theo quy tắc tiếng Việt, trả số âm/0/dương; `replaceChildren(...mảng)` thay toàn bộ con (dấu `...` trải mảng thành các tham số); `filter(hàm).length` đếm số tệp ghim.
- `openMenu(id, x, y)`: `menu.offsetWidth`/`offsetHeight` là kích thước thực (px, số nguyên) và bằng 0 nếu phần tử `display: none`; `window.innerWidth`/`innerHeight` là kích thước khung nhìn; `Math.min(a, b)` lấy số nhỏ hơn (không cho vượt mép), `Math.max(a, b)` lấy số lớn hơn (không cho nhỏ hơn lề); `menu.style.setProperty('--x', giá trị)` ghi biến CSS; `focus()` đưa con trỏ bàn phím vào mục đầu. Menu phải còn `visibility: hidden` (không phải `display: none`) để đo được và `focus()` được.
- `closeMenu(returnFocus)`: `menu.hasAttribute('data-open')` trả `true`/`false`; `!` đảo giá trị; `return` sớm thoát hàm khi menu đã đóng; `&&` là "và", chỉ trả focus khi tham số `true` và dòng còn tồn tại (`row !== null`).
- `runAction(action)`: `!file.pinned` đảo `true`/`false`; `file.name.replace(/(\.[^.]+)$/, ' (bản sao)$1')`: regex bắt phần đuôi (dấu chấm cuối cùng và các ký tự sau, `$` là cuối chuỗi) vào nhóm 1, chuỗi thay thế chèn " (bản sao)" rồi dán lại nhóm đó bằng `$1`; `push` thêm vào cuối mảng; `Date.now()` trả mili giây hiện tại dùng làm `id` mới; `filter` giữ lại tệp có `id` khác (`!==`); `findRow(id) || list.querySelector('[data-file]')` dùng `||` lấy vế đầu nếu có (không `null`), nếu không thì lấy dòng đầu tiên.
- `selectRow(row)`: ghi `state.selected` rồi gọi `markSelected()`.
- `handleContextMenu(event)`: sự kiện `contextmenu` nổ khi bấm chuột phải (hoặc phím menu); `event.preventDefault()` chặn menu mặc định; `event.clientX`/`clientY` là toạ độ con trỏ trong khung nhìn; `closest('[data-menu]') !== null` chặn menu mặc định khi chuột phải ngay trên menu riêng.
- `handleMenuKey(event)`: `Array.from(NodeList)` đổi danh sách nút thành mảng thật; `event.key` là tên phím; `||` cho `Escape` hoặc `Tab`; `items.indexOf(document.activeElement)` trả chỉ số phần tử đang focus; `(index + step + items.length) % items.length` đi vòng (cộng thêm `items.length` để số âm không còn âm trước khi chia dư).
- `handleKeydown(event)`: `event.shiftKey` là `true` khi đang giữ Shift; `event.key === 'ContextMenu'` là phím menu; `(a && b)` trong ngoặc gom điều kiện; `row.getBoundingClientRect()` trả hình chữ nhật (`left`, `bottom`...) theo khung nhìn; `else if` nối nhánh.
- `handleClick(event)`: `event.target.closest(selector)` đi ngược lên tìm phần tử khớp (trả `null` nếu không có); `item.dataset.action` đọc `data-action`.
- `document.addEventListener(tên, hàm)` truyền **tên hàm** không có `()`; `window.addEventListener('scroll', function () {...})` truyền một hàm không tên bọc lời gọi `closeMenu(false)` (vì cần truyền tham số); `scroll` nổ khi cuộn trang, `resize` nổ khi đổi cỡ cửa sổ.

### Đối chiếu Tailwind của bạn với CSS trong lời giải

| Tailwind trong starter | CSS trong `solution/style.css` |
|---|---|
| `sticky top-0 z-30 bg-slate-900/90 px-4 py-3 backdrop-blur-md` | `.topbar { position: sticky; top: 0; z-index: 30; background: rgb(15 23 42 / 0.9); padding: 12px 16px; backdrop-filter: blur(12px) }` |
| `fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-slate-900 ...` | `.statusbar { position: fixed; left: 0; right: 0; bottom: 0; z-index: 30; border-top: 1px solid rgb(255 255 255 / 0.1); ... }` |
| `relative overflow-clip rounded-2xl bg-slate-900/60` (khung, **không** `z-10`) | `.files { position: relative; overflow: clip; border-radius: 16px; background: rgb(15 23 42 / 0.6) }` |
| `fixed left-(--x) top-(--y) z-50` | `.menu { position: fixed; left: var(--x, 0px); top: var(--y, 0px); z-index: 50 }` |
| `invisible opacity-0 transition-opacity duration-150 data-open:visible data-open:opacity-100` | `.menu { visibility: hidden; opacity: 0; transition: opacity 150ms } .menu[data-open] { visibility: visible; opacity: 1 }` |
| `w-48 rounded-xl bg-slate-900 p-1 text-sm shadow-xl inset-ring-1 inset-ring-white/15` | `.menu { width: 192px; border-radius: 12px; background: #0f172a; padding: 4px; font-size: 14px; box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.15), 0 20px 25px -5px ..., 0 8px 10px -6px ... }` |
| `divide-y divide-white/10` | `.list > * + * { border-top: 1px solid rgb(255 255 255 / 0.1) }` |
| `hidden group-data-pinned:inline` | `.pin-mark { display: none } .row[data-pinned] .pin-mark { display: inline }` |
| `data-selected:bg-sky-500/20` | `.row[data-selected] { background: rgb(14 165 233 / 0.2) }` |
| `focus-visible:inset-ring-2 focus-visible:inset-ring-sky-300` | `.row:focus-visible { box-shadow: inset 0 0 0 2px #7dd3fc }` |
| `truncate` | `overflow: hidden; text-overflow: ellipsis; white-space: nowrap` |
| `motion-reduce:transition-none` | `@media (prefers-reduced-motion: reduce) { .menu { transition: none } }` |

Khác biệt nhỏ: Tailwind v4 viết `left-(--x)` thành `left: var(--x)` (không có giá trị dự phòng); bản thuần thêm `0px` làm giá trị dự phòng để menu có chỗ đứng trước khi JS ghi biến.
