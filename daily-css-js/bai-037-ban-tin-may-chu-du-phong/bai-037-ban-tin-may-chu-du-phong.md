# Bài 037: Bản tin khu phố, Promise.any và AbortSignal

Ngày học 18, bài 1/1, cấp 3, chủ đề CSS: Tổng ôn và mini project (ứng dụng bản tin khu phố hỏi nhiều máy chủ dự phòng), độ khó ★★★★, thời gian ước tính 45 phút.

> **Bài này phải chạy qua server** vì dùng `fetch` đọc file JSON: trong `daily-css-js` chạy `python -m http.server`, rồi mở `http://localhost:8000/bai-037-ban-tin-may-chu-du-phong/starter/index.html` (mở bằng `file://` thì `fetch` bị chặn). Chạy `npm run dev` trong `daily-css-js` để Tailwind sinh `build/tailwind.css`. Bạn làm bằng Tailwind, lời giải trong `solution/` viết bằng CSS thuần.
>
> **Lưu dữ liệu:** bài này **có** lưu bằng `localStorage`, chỉ lưu hai lựa chọn: chuyên mục đang lọc và giới hạn chờ. Tin tức thì không lưu, mỗi lần tải lại trang là hỏi máy chủ lại từ đầu.
>
> **Về file dữ liệu:** `tin-a.json` **cố tình không tồn tại** (đóng vai máy chủ A đang bảo trì, trả 404). Chỉ có `tin-b.json` và `tin-c.json`. Trong DevTools bạn sẽ thấy một dòng 404 màu đỏ, đó là bình thường.

## Mục tiêu

- Hỏi **ba máy chủ cùng lúc** và lấy kết quả của máy chủ **thành công đầu tiên** bằng `Promise.any`, bỏ qua máy chủ lỗi.
- Đặt một **giới hạn chờ chung** bằng `AbortSignal.timeout(ms)`, ghép với nút huỷ của mình bằng `AbortSignal.any([...])`.
- Khi đã có người thắng, **huỷ các yêu cầu còn lại**: mở tab Network sẽ thấy `tin-c.json` không bao giờ được tải.
- Khi cả ba cùng thất bại, đọc đúng **từng lỗi riêng** từ `AggregateError.errors` và hiện "Máy chủ A trả về mã 404", "Máy chủ B: quá 1 giây chưa phản hồi"... thay vì câu chung chung của trình duyệt.
- Lọc tin theo chuyên mục bằng nút chọn (`radio`), giao diện chip đổi màu bằng `has-[:checked]:` và vẫn bấm được bằng bàn phím.

## Kết quả mong đợi

Nền tối chuyển màu, thanh trên cùng dính ở đầu trang (kính mờ): tiêu đề "Bản tin khu phố", dòng trạng thái, bốn chip chuyên mục (Tất cả, Giao thông, Thời tiết, Sự kiện), ô chọn "Giới hạn chờ" (1/2/4 giây) và nút "Tải lại". Lúc đầu hiện ba khối xám nhấp nháy (khung chờ). Sau khoảng 1,1 giây, khung chờ biến mất, sáu thẻ tin hiện ra hai cột, dòng trạng thái ghi "Nguồn: Máy chủ B sau 1,1 giây. Các yêu cầu còn lại đã huỷ." Chọn chip "Giao thông" thì chỉ còn các thẻ giao thông. Đặt giới hạn 1 giây thì ba máy chủ đều thất bại: hiện khung đỏ "Cả 3 máy chủ đều không trả lời" cùng ba dòng lý do và nút "Thử lại".

## Tư duy

**`Promise.all`, `Promise.allSettled`, `Promise.race`, `Promise.any`: bốn cách chờ.** Hình dung bạn nhắn ba bạn cùng hỏi giá một món hàng. `Promise.all`: chờ **cả ba** trả lời, chỉ một người báo lỗi là bỏ hết. `Promise.allSettled`: chờ cả ba, người lỗi người được đều ghi lại (bài 036). `Promise.race`: ai **xong trước** thì lấy, kể cả xong trước bằng một câu "không biết" (bài 036). `Promise.any`: ai **thành công đầu tiên** thì lấy, người báo lỗi thì bỏ qua và chờ người khác. Cái bạn cần cho máy chủ dự phòng đúng là `Promise.any`: máy chủ A sập thì không sao, miễn có ai trả lời được.

**Cái bẫy chính: khi tất cả đều lỗi.** `Promise.any` chỉ từ chối khi **mọi** lời hứa đều từ chối, và lỗi nó ném ra là một `AggregateError` có `message` luôn là chữ "All promises were rejected" (tiếng Anh, vô nghĩa với người dùng). Nếu bạn viết `catch (error) { dòngLỗi.textContent = error.message }` thì người dùng chỉ thấy câu đó. Lỗi thật nằm trong mảng `error.errors`, **theo đúng thứ tự** bạn đưa các lời hứa vào. Đó là lý do bài này dùng `MAY_CHU[index]` để ghép lỗi với tên máy chủ.

**Cái bẫy thứ hai: người thua vẫn chạy tiếp.** `Promise.any` trả kết quả ngay khi có người thắng, nhưng nó **không dừng** những yêu cầu còn lại. Chúng vẫn tải về, tốn mạng, rồi kết quả bị vứt. Cách chữa: cả ba dùng chung một `signal`, người thắng về thì gọi `controller.abort()` để huỷ nốt phần còn lại (bài 035 đã học `AbortController`).

**Giới hạn chờ chung.** `AbortSignal.timeout(2000)` cho bạn một tín hiệu tự "huỷ" sau 2 giây với lỗi tên `TimeoutError`. Nhưng bạn cũng muốn huỷ bằng tay (khi bấm "Tải lại" lúc đang tải). `AbortSignal.any([tínHiệuA, tínHiệuB])` gộp hai tín hiệu thành một: cái nào huỷ trước thì tín hiệu gộp huỷ theo, và lý do huỷ (`signal.reason`) là lý do của cái đó. Nhờ vậy `error.name` cho biết là `TimeoutError` (quá giờ) hay `AbortError` (bị huỷ).

**Bấm "Tải lại" khi đang tải.** Hai lượt tải chạy chồng nhau, lượt cũ có thể về sau và ghi đè lượt mới (cùng loại lỗi như bài 035). Mỗi lượt có `controller` riêng, lượt mới huỷ lượt cũ, và mọi chỗ ghi giao diện đều kiểm `state.dangTai !== controller` rồi `return` nếu mình không còn là lượt hiện tại.

**Chip chuyên mục.** Nút `radio` thật được ẩn bằng `sr-only` (vẫn nằm trong cây truy cập, vẫn nhận phím mũi tên), còn cái người dùng thấy là thẻ `label` bọc ngoài. Thẻ cha biết bên trong có gì được nhờ `:has(...)`: `has-[:checked]:bg-sky-400` đổi nền khi radio con được chọn, `has-[:focus-visible]:outline-2` hiện viền khi radio con nhận focus bằng bàn phím. Đừng dùng `hidden` (`display: none`) cho radio: phần tử không có khung hiển thị thì **không nhận focus**, bàn phím không đi vào được.

**Khung chờ nhấp nháy.** `animate-pulse` làm `opacity` của khối lên xuống đều đặn, báo hiệu "đang tải". Người dùng bật giảm chuyển động thì phải tắt hẳn bằng `motion-reduce:animate-none`.

## Phân chia trách nhiệm CSS và JS

| Tailwind (CSS) | JS |
|---|---|
| `group-data-[state=loading]/app:grid`, `group-data-[state=ready]/app:grid`, `group-data-[state=error]/app:block` quyết định khối nào hiện | `app.dataset.state = 'loading' / 'ready' / 'error'` |
| `animate-pulse motion-reduce:animate-none` khung chờ | không làm gì |
| `has-[:checked]:bg-sky-400`, `has-[:focus-visible]:outline-2` cho chip | đọc `event.target.value` của radio, gán `state.chuyenMuc` |
| `data-[tone=giao-thong]:bg-amber-300/30` màu nhãn chuyên mục | `tag.dataset.tone = item.chuyenMuc` |
| `[hidden]` của trình duyệt ẩn thẻ không khớp bộ lọc | `card.toggleAttribute('hidden', !hien)` |
| `backdrop-blur-md`, `shadow-lg`, `ring-1` làm kính | không làm gì |

JS không thêm hoặc gỡ class, không đặt `style.display`, không tìm phần tử bằng class (chỉ `data-*`). JS chỉ ghi **trạng thái** (`data-state`, `data-tone`, `data-category`, `hidden`) và chữ.

## Ôn lại

- Bài 035 (`bai-035-hop-san-pham-3d`): `AbortController`, `abort()`, `signal.reason`, bỏ qua `AbortError`, `new Promise` + `setTimeout`.
- Bài 036 (`bai-036-tram-thoi-tiet-kinh-mo`): `Promise.allSettled`, `Promise.race`, so với `Promise.all`; `group/card` và `group-data-[state=...]/card:` (bài này là `group/app`).
- Bài 034 (`bai-034-sach-anh-lat-trang`): `fetch` + `response.ok`, `async`/`await`, `try`/`catch`.
- Bài 033 (`bai-033-tao-mat-khau-kinh-mo`) và bài 036: kính mờ `backdrop-blur-md`, `ring-1 ring-white/15`, `sr-only`.
- Bài 032 và bài 029 (`bai-032-bang-den-nha-thong-minh`, `bai-029-dem-nguoc-su-kien`): `localStorage` + `JSON.parse` trong `try`/`catch`, `Intl`, `data-[...]:`.
- Bài 031 (`bai-031-karaoke-loi-bai-hat`): `performance.now()` đo thời gian trôi qua.
- Bài 030 (`bai-030-quan-ly-tep-menu-chuot-phai`): `sticky top-0 z-10`, `closest`.

## Gợi ý từng bước

> Starter đã điền sẵn: nền gradient, thanh trên cùng dính (`sticky top-0 z-10 backdrop-blur-md`), mọi nút, ô chọn, khung lỗi, hai khung `ul` (khung chờ và lưới tin) với các biến thể `group-data-[state=...]/app:`, toàn bộ `<template>` thẻ tin, và các class **nền** của bốn chip. Với chip, hai chip đầu (Tất cả, Giao thông) đã có đủ `has-[:checked]:...` và `has-[:focus-visible]:...`; hai chip cuối (Thời tiết, Sự kiện) còn trống phần đó. Với khung chờ, hai khối đầu đã có `animate-pulse motion-reduce:animate-none`, khối thứ ba còn trống. Bốn thẻ `<input type="radio">` chưa có class nào.

1. **Dựng khung chờ.** **Bạn làm:** thẻ `<li>` thứ ba trong `ul[data-skeleton]`: thêm `animate-pulse motion-reduce:animate-none`, chép theo hai khối đầu. Kiểm tra: tạm đặt `data-state="loading"` thì ba khối cùng nhấp nháy; bật giảm chuyển động trong DevTools (Rendering, Emulate CSS prefers-reduced-motion) thì đứng yên.

2. **Dựng chip chuyên mục.** **Bạn làm:** (a) cả 4 thẻ `<input type="radio">`: thêm `sr-only`; (b) 2 thẻ `<label>` cuối (Thời tiết, Sự kiện): thêm `has-[:checked]:bg-sky-400 has-[:checked]:text-slate-900 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-sky-300`, chép theo hai chip đầu. Kiểm tra: bấm một chip thì chip đó sáng màu xanh; nhấn Tab rồi mũi tên thì viền focus hiện ở chip. Thử thay `sr-only` bằng `hidden` rồi nhấn Tab: bàn phím không còn vào được nhóm chip. Đổi lại `sr-only`.

3. **JS: nạp một máy chủ.** **Bạn làm:** toàn bộ JS. Mục tiêu: mảng `MAY_CHU` gồm ba máy chủ `{ ten, url, doTre }` (A `tin-a.json` 300 ms, B `tin-b.json` 1100 ms, C `tin-c.json` 1800 ms); hàm `wait(ms)` trả về `new Promise` + `setTimeout` (bài 035); `async function taiTuMayChu(mayChu, signal)` chờ `doTre`, `fetch(url, { signal })`, ném lỗi nếu `!response.ok`, trả về `{ mayChu, tin }`. Thử gọi tạm riêng máy chủ B trong Console và xem kết quả.

4. **JS: dựng thẻ tin.** **Bạn làm:** toàn bộ JS. Mục tiêu: `renderTin(tin)` dùng `template` + `cloneNode(true)` + `replaceChildren` (đã học), gán `card.dataset.category`, `tag.dataset.tone`, chữ nhãn chuyên mục, tiêu đề, tóm tắt, giờ. `replaceChildren(...cards)` cần **dấu `...` trải mảng** (xem phần giải thích). Kiểm tra: gọi `renderTin` với dữ liệu B và đặt `data-state="ready"` thì sáu thẻ hiện ra.

5. **JS: hỏi cả ba bằng `Promise.any`.** **Bạn làm:** toàn bộ JS. Mục tiêu: `async function taiTin()` tạo `AbortController`, tạo `signal` gộp bằng `AbortSignal.any([AbortSignal.timeout(gioiHan), controller.signal])`, rồi `await Promise.any(MAY_CHU.map(...))`. Có kết quả thì `controller.abort()`, `renderTin`, đặt `data-state="ready"` và ghi dòng trạng thái kèm số giây đo bằng `performance.now()`. Kiểm tra bằng tab Network: `tin-a.json` (404), `tin-b.json` tải xong, `tin-c.json` **không xuất hiện**. Tạm bỏ dòng `controller.abort()` để thấy `tin-c.json` bị tải thừa, rồi đặt lại.

6. **JS: gặp cái bẫy `AggregateError`.** **Bạn làm:** toàn bộ JS. Trước hết viết `catch (error)` hiện thẳng `error.message` vào khung lỗi, chọn giới hạn "1 giây" và quan sát: chỉ thấy "All promises were rejected". Sau đó viết `renderLoi(error, gioiHan)`: nếu `error instanceof AggregateError` thì duyệt `error.errors`, ghép với `MAY_CHU[index]`, đổi `error.name` (`TimeoutError`, `AbortError`, lỗi khác) thành câu tiếng Việt, dựng mỗi dòng bằng `template[data-error-item-template]`. Đặt `data-state="error"`. Kiểm tra: giới hạn 1 giây hiện đủ ba dòng khác nhau.

7. **JS: tải lại, bộ lọc, lưu cài đặt.** **Bạn làm:** toàn bộ JS. Mục tiêu: (a) đầu `taiTin` huỷ lượt cũ nếu `state.dangTai` còn, và mọi chỗ ghi giao diện đều kiểm `state.dangTai !== controller` rồi `return`; (b) uỷ quyền `click` cho `[data-reload]` và `[data-retry]`, uỷ quyền `change` ở form: đổi radio thì gán `state.chuyenMuc` và gọi `apDungBoLoc()` (dùng `toggleAttribute('hidden', !hien)`), đổi ô chọn thì gán `state.gioiHan` và tải lại; (c) `luuCaiDat()` bằng `localStorage.setItem` + `JSON.stringify`, `docCaiDat()` đọc lại trong `try`/`catch` và kiểm giá trị hợp lệ bằng `includes`, rồi gán lại cho radio và ô chọn khi khởi động. Kiểm tra: chọn "Giao thông", tải lại trang thì chip vẫn được chọn; bấm "Tải lại" liên tục không làm lỗi hay nháy sai.

### Bảng tra nhanh Tailwind và CSS

| Tailwind | CSS tương ứng |
|---|---|
| `animate-pulse` | `animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite` với `@keyframes pulse { 50% { opacity: 0.5 } }` |
| `motion-reduce:animate-none` | `@media (prefers-reduced-motion: reduce) { animation: none }` |
| `has-[:checked]:bg-sky-400` | `.chip:has(.chip-input:checked) { background-color: #38bdf8 }` |
| `has-[:focus-visible]:outline-2` | `.chip:has(.chip-input:focus-visible) { outline: 2px solid ... }` |
| `sr-only` | ẩn bằng mắt nhưng giữ cho trình đọc màn hình và bàn phím: `position: absolute; width: 1px; height: 1px; clip: rect(0,0,0,0); overflow: hidden` |
| `group-data-[state=ready]/app:grid` | `.app[data-state="ready"] .news-grid { display: grid }` |
| `data-[tone=giao-thong]:bg-amber-300/30` | `.tag[data-tone="giao-thong"] { background-color: rgba(252, 211, 77, 0.3) }` |

## Tự kiểm tra

- [ ] Vừa mở trang: ba khối xám nhấp nháy, sau khoảng 1,1 giây hiện sáu thẻ tin, dòng trạng thái ghi "Nguồn: Máy chủ B".
- [ ] Tab Network: `tin-a.json` trả 404, `tin-b.json` thành công, `tin-c.json` không được yêu cầu.
- [ ] Đặt giới hạn "1 giây": hiện khung đỏ với ba dòng lý do khác nhau (404, quá 1 giây, quá 1 giây). Không có chữ "All promises were rejected".
- [ ] Đặt "4 giây" rồi "Tải lại": vẫn nhận từ máy chủ B.
- [ ] Chọn chip "Sự kiện" thì chỉ còn thẻ sự kiện; tải lại trang vẫn giữ chip đã chọn và giới hạn chờ.
- [ ] Bàn phím: Tab vào nhóm chip, mũi tên đổi chip, viền focus hiện rõ; Tab tới ô chọn, nút "Tải lại", nút "Thử lại".
- [ ] DevTools: đổi `sr-only` thành `hidden` ở một radio thì Tab không vào được chip đó. Xoá `has-[:checked]:bg-sky-400` ở một chip thì chip chọn không đổi màu.
- [ ] Bật `prefers-reduced-motion`: khung chờ đứng yên, chip không còn hiệu ứng chuyển.
- [ ] Bấm "Tải lại" ba lần liên tiếp: không có thẻ nhân đôi, dòng trạng thái cuối cùng đúng.
- [ ] Tự hỏi: khác biệt giữa `Promise.any` và `Promise.race` là gì? Vì sao `error.errors[1]` ứng với máy chủ B? Nếu không gọi `controller.abort()` sau khi có người thắng thì có gì thừa?

## Thử thách thêm

1. **Đếm ngược theo từng máy chủ.** Mỗi máy chủ hiện một hàng nhỏ ở khung chờ với trạng thái "đang chờ / lỗi / thắng / bị huỷ". Gợi ý: `Promise.allSettled` chạy song song để ghi trạng thái, `data-state` ở từng hàng, `group-data-[state=win]/row:text-emerald-300`.
2. **Tự thử lại với lùi dần.** Khi cả ba lỗi, tự tải lại sau 2 giây, rồi 4, rồi 8 (tối đa 3 lần), hiện "Thử lại sau 4 giây" và cho phép bấm "Dừng". Gợi ý: `setTimeout` + `clearTimeout`, `2 ** lanThu * 1000`, `AbortController` cho khoảng chờ.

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
	<title>Bài 037: Bản tin khu phố</title>
	<link rel="stylesheet" href="style.css" />
</head>
<body>
	<main class="app" data-app data-state="loading">
		<header class="topbar">
			<h1>Bản tin khu phố</h1>
			<p class="status" data-status role="status" aria-live="polite">Đang hỏi 3 máy chủ cùng lúc...</p>
			<form class="controls" data-controls>
				<fieldset class="chips">
					<legend class="visually-hidden">Chuyên mục</legend>
					<label class="chip"><input class="chip-input" type="radio" name="chuyen-muc" value="tat-ca" checked /><span>Tất cả</span></label>
					<label class="chip"><input class="chip-input" type="radio" name="chuyen-muc" value="giao-thong" /><span>Giao thông</span></label>
					<label class="chip"><input class="chip-input" type="radio" name="chuyen-muc" value="thoi-tiet" /><span>Thời tiết</span></label>
					<label class="chip"><input class="chip-input" type="radio" name="chuyen-muc" value="su-kien" /><span>Sự kiện</span></label>
				</fieldset>
				<div class="actions">
					<label class="limit">Giới hạn chờ
						<select class="select" name="gioi-han" data-limit>
							<option value="1000">1 giây</option>
							<option value="2000" selected>2 giây</option>
							<option value="4000">4 giây</option>
						</select>
					</label>
					<button class="button" type="button" data-reload>Tải lại</button>
				</div>
			</form>
		</header>
		<section class="error" data-error role="alert">
			<h2 class="error-title" data-error-title>Không tải được bản tin</h2>
			<ul class="error-list" data-error-list></ul>
			<button class="button danger" type="button" data-retry>Thử lại</button>
		</section>
		<ul class="grid skeleton-grid" data-skeleton aria-hidden="true">
			<li class="skeleton"></li>
			<li class="skeleton"></li>
			<li class="skeleton"></li>
		</ul>
		<ul class="grid news-grid" data-grid></ul>
	</main>
	<template data-card-template>
		<li class="card" data-card>
			<span class="tag" data-tag></span>
			<h2 class="card-title" data-title></h2>
			<p class="card-summary" data-summary></p>
			<p class="card-time"><time data-time></time></p>
		</li>
	</template>
	<template data-error-item-template>
		<li class="error-item"></li>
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

button, select {
	font: inherit;
	color: inherit;
}

button {
	border: 0;
	cursor: pointer;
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
	color: #f1f5f9;
	background-image: linear-gradient(to bottom right, #0f172a, #1e1b4b, #0f172a);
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
	max-width: 48rem;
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
	background-color: rgba(15, 23, 42, 0.6);
	backdrop-filter: blur(12px);
	box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.15);
}

.topbar h1 {
	font-size: 1.875rem;
	line-height: 2.25rem;
	font-weight: 700;
	color: #ffffff;
}

.status {
	margin-top: 0.25rem;
	font-size: 0.875rem;
	line-height: 1.25rem;
	color: #cbd5e1;
}

.controls {
	margin-top: 1rem;
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	justify-content: space-between;
	gap: 0.75rem;
}

.chips {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 0.5rem;
}

.chip {
	cursor: pointer;
	border-radius: 9999px;
	background-color: rgba(255, 255, 255, 0.1);
	padding: 0.375rem 1rem;
	font-size: 0.875rem;
	line-height: 1.25rem;
	font-weight: 600;
	color: #ffffff;
	box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.2);
	transition: box-shadow 150ms;
}

.chip:hover {
	box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.5);
}

.chip:has(.chip-input:checked) {
	background-color: #38bdf8;
	color: #0f172a;
}

.chip:has(.chip-input:focus-visible) {
	outline: 2px solid #7dd3fc;
	outline-offset: 2px;
}

.actions {
	display: flex;
	align-items: center;
	gap: 0.75rem;
}

.limit {
	display: flex;
	align-items: center;
	gap: 0.5rem;
	font-size: 0.875rem;
	line-height: 1.25rem;
	color: #cbd5e1;
}

.select {
	border-radius: 0.5rem;
	background-color: #1e293b;
	padding: 0.25rem 0.5rem;
	color: #ffffff;
	box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.2);
}

.select:focus-visible,
.button:focus-visible {
	outline: 2px solid #7dd3fc;
	outline-offset: 2px;
}

.button {
	border-radius: 9999px;
	background-color: #38bdf8;
	padding: 0.375rem 1rem;
	font-size: 0.875rem;
	line-height: 1.25rem;
	font-weight: 600;
	color: #0f172a;
	transition: background-color 150ms;
}

.button:hover {
	background-color: #7dd3fc;
}

.button.danger {
	background-color: #f43f5e;
	color: #ffffff;
}

.button.danger:hover {
	background-color: #fb7185;
}

.error {
	display: none;
	border-radius: 1rem;
	background-color: rgba(244, 63, 94, 0.15);
	padding: 1.25rem;
	box-shadow: 0 0 0 1px rgba(251, 113, 133, 0.4);
}

.app[data-state="error"] .error {
	display: block;
}

.error-title {
	font-size: 1.125rem;
	line-height: 1.75rem;
	font-weight: 600;
	color: #fecdd3;
}

.error-list {
	margin: 0.75rem 0 1rem;
	font-size: 0.875rem;
	line-height: 1.25rem;
	color: #ffe4e6;
}

.error-item + .error-item {
	margin-top: 0.25rem;
}

.grid {
	display: none;
	gap: 1rem;
}

.app[data-state="loading"] .skeleton-grid,
.app[data-state="ready"] .news-grid {
	display: grid;
}

.skeleton {
	height: 8rem;
	border-radius: 1rem;
	background-color: rgba(255, 255, 255, 0.1);
	box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.15);
	animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes pulse {
	50% {
		opacity: 0.5;
	}
}

.card {
	display: flex;
	flex-direction: column;
	gap: 0.5rem;
	border-radius: 1rem;
	background-color: rgba(255, 255, 255, 0.1);
	padding: 1.25rem;
	box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.15), 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1);
	backdrop-filter: blur(12px);
}

.tag {
	align-self: flex-start;
	border-radius: 9999px;
	background-color: rgba(255, 255, 255, 0.15);
	padding: 0.125rem 0.625rem;
	font-size: 0.75rem;
	line-height: 1rem;
	font-weight: 600;
	letter-spacing: 0.025em;
	text-transform: uppercase;
	color: #ffffff;
}

.tag[data-tone="giao-thong"] {
	background-color: rgba(252, 211, 77, 0.3);
}

.tag[data-tone="thoi-tiet"] {
	background-color: rgba(125, 211, 252, 0.3);
}

.tag[data-tone="su-kien"] {
	background-color: rgba(110, 231, 183, 0.3);
}

.card-title {
	font-size: 1.125rem;
	line-height: 1.75rem;
	font-weight: 600;
	color: #ffffff;
}

.card-summary {
	display: -webkit-box;
	-webkit-box-orient: vertical;
	-webkit-line-clamp: 2;
	line-clamp: 2;
	overflow: hidden;
	font-size: 0.875rem;
	line-height: 1.25rem;
	color: #cbd5e1;
}

.card-time {
	margin-top: auto;
	font-size: 0.75rem;
	line-height: 1rem;
	font-variant-numeric: tabular-nums;
	color: #94a3b8;
}

@media (min-width: 40rem) {
	.grid {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
}

@media (prefers-reduced-motion: reduce) {
	.skeleton {
		animation: none;
	}

	.chip,
	.button {
		transition: none;
	}
}
```

**solution/script.js**

```js
const MAY_CHU = [
	{ ten: 'Máy chủ A', url: 'tin-a.json', doTre: 300 },
	{ ten: 'Máy chủ B', url: 'tin-b.json', doTre: 1100 },
	{ ten: 'Máy chủ C', url: 'tin-c.json', doTre: 1800 }
];
const KHOA_LUU = 'ban-tin-cai-dat';
const CHUYEN_MUC = ['tat-ca', 'giao-thong', 'thoi-tiet', 'su-kien'];
const NHAN = { 'giao-thong': 'Giao thông', 'thoi-tiet': 'Thời tiết', 'su-kien': 'Sự kiện' };

const app = document.querySelector('[data-app]');
const statusLine = document.querySelector('[data-status]');
const form = document.querySelector('[data-controls]');
const limitSelect = document.querySelector('[data-limit]');
const grid = document.querySelector('[data-grid]');
const errorTitle = document.querySelector('[data-error-title]');
const errorList = document.querySelector('[data-error-list]');
const cardTemplate = document.querySelector('[data-card-template]');
const errorItemTemplate = document.querySelector('[data-error-item-template]');
const giayFormat = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 });

const state = { chuyenMuc: 'tat-ca', gioiHan: 2000, dangTai: null };

function docCaiDat() {
	try {
		const saved = JSON.parse(localStorage.getItem(KHOA_LUU));
		state.chuyenMuc = CHUYEN_MUC.includes(saved.chuyenMuc) ? saved.chuyenMuc : 'tat-ca';
		state.gioiHan = [1000, 2000, 4000].includes(saved.gioiHan) ? saved.gioiHan : 2000;
	} catch (error) {
		state.gioiHan = 2000;
	}
}

function luuCaiDat() {
	localStorage.setItem(KHOA_LUU, JSON.stringify({ chuyenMuc: state.chuyenMuc, gioiHan: state.gioiHan }));
}

function wait(ms) {
	return new Promise(function (resolve) {
		setTimeout(resolve, ms);
	});
}

async function taiTuMayChu(mayChu, signal) {
	await wait(mayChu.doTre);
	const response = await fetch(mayChu.url, { signal: signal });
	if (!response.ok) {
		throw new Error(mayChu.ten + ' trả về mã ' + response.status);
	}
	const data = await response.json();
	return { mayChu: mayChu, tin: data.tin };
}

function moTaLoi(mayChu, error, gioiHan) {
	if (error.name === 'TimeoutError') {
		return mayChu.ten + ': quá ' + gioiHan / 1000 + ' giây chưa phản hồi';
	}
	if (error.name === 'AbortError') {
		return mayChu.ten + ': đã bị huỷ';
	}
	return error.message;
}

function apDungBoLoc() {
	grid.querySelectorAll('[data-card]').forEach(function (card) {
		const hien = state.chuyenMuc === 'tat-ca' || card.dataset.category === state.chuyenMuc;
		card.toggleAttribute('hidden', !hien);
	});
}

function renderTin(tin) {
	const cards = tin.map(function (item) {
		const card = cardTemplate.content.firstElementChild.cloneNode(true);
		const tag = card.querySelector('[data-tag]');
		card.dataset.category = item.chuyenMuc;
		tag.dataset.tone = item.chuyenMuc;
		tag.textContent = NHAN[item.chuyenMuc];
		card.querySelector('[data-title]').textContent = item.tieuDe;
		card.querySelector('[data-summary]').textContent = item.tomTat;
		card.querySelector('[data-time]').textContent = item.gio;
		return card;
	});
	grid.replaceChildren(...cards);
	apDungBoLoc();
}

function renderLoi(error, gioiHan) {
	let dong = [error.message];
	errorTitle.textContent = 'Không tải được bản tin';
	if (error instanceof AggregateError) {
		errorTitle.textContent = 'Cả ' + MAY_CHU.length + ' máy chủ đều không trả lời';
		dong = error.errors.map(function (item, index) {
			return moTaLoi(MAY_CHU[index], item, gioiHan);
		});
	}
	const items = dong.map(function (text) {
		const li = errorItemTemplate.content.firstElementChild.cloneNode(true);
		li.textContent = text;
		return li;
	});
	errorList.replaceChildren(...items);
	statusLine.textContent = 'Không tải được bản tin.';
	app.dataset.state = 'error';
}

async function taiTin() {
	if (state.dangTai) {
		state.dangTai.abort();
	}
	const controller = new AbortController();
	const gioiHan = state.gioiHan;
	const batDau = performance.now();
	state.dangTai = controller;
	app.dataset.state = 'loading';
	statusLine.textContent = 'Đang hỏi ' + MAY_CHU.length + ' máy chủ cùng lúc...';
	const signal = AbortSignal.any([AbortSignal.timeout(gioiHan), controller.signal]);
	try {
		const ketQua = await Promise.any(MAY_CHU.map(function (mayChu) {
			return taiTuMayChu(mayChu, signal);
		}));
		if (state.dangTai !== controller) {
			return;
		}
		controller.abort();
		renderTin(ketQua.tin);
		const giay = (performance.now() - batDau) / 1000;
		statusLine.textContent = 'Nguồn: ' + ketQua.mayChu.ten + ' sau ' + giayFormat.format(giay) + ' giây. Các yêu cầu còn lại đã huỷ.';
		app.dataset.state = 'ready';
	} catch (error) {
		if (state.dangTai !== controller) {
			return;
		}
		renderLoi(error, gioiHan);
	}
}

form.addEventListener('change', function (event) {
	if (event.target.name === 'chuyen-muc') {
		state.chuyenMuc = event.target.value;
		apDungBoLoc();
		luuCaiDat();
	} else if (event.target === limitSelect) {
		state.gioiHan = Number(limitSelect.value);
		luuCaiDat();
		taiTin();
	}
});

document.addEventListener('click', function (event) {
	if (event.target.closest('[data-reload], [data-retry]')) {
		taiTin();
	}
});

docCaiDat();
form.elements['chuyen-muc'].value = state.chuyenMuc;
limitSelect.value = String(state.gioiHan);
taiTin();
```

</details>

### Giải thích từng hàm

**Hàm tự đặt**

- `docCaiDat()`: đọc `localStorage.getItem` rồi `JSON.parse`; `CHUYEN_MUC.includes(...)` kiểm giá trị còn hợp lệ; gán vào `state`. Nếu chưa lưu gì thì `JSON.parse(null)` trả `null`, `saved.chuyenMuc` ném lỗi và `catch` giữ giá trị mặc định.
- `luuCaiDat()`: `JSON.stringify` biến object thành chuỗi, `localStorage.setItem(khoá, chuỗi)` lưu lại.
- `wait(ms)`: trả về một lời hứa tự hoàn thành sau `ms` mili giây (`setTimeout(resolve, ms)`); dùng `await wait(...)` để giả lập máy chủ chậm.
- `taiTuMayChu(mayChu, signal)`: chờ `doTre`, gọi `fetch`, ném lỗi riêng nếu mã khác 2xx, trả về `{ mayChu, tin }`. Hàm `async` luôn trả về một lời hứa; `throw` trong đó làm lời hứa bị từ chối.
- `moTaLoi(mayChu, error, gioiHan)`: đổi `error.name` thành câu tiếng Việt. `TimeoutError` là lỗi do `AbortSignal.timeout`, `AbortError` là lỗi do `abort()`, còn lại dùng `error.message`.
- `apDungBoLoc()`: duyệt các thẻ, thẻ nào không khớp chuyên mục thì thêm thuộc tính `hidden` bằng `toggleAttribute('hidden', !hien)`.
- `renderTin(tin)`: biến mỗi tin thành một thẻ nhân từ `template`, rồi thay toàn bộ nội dung lưới.
- `renderLoi(error, gioiHan)`: nếu là `AggregateError` thì dựng một dòng cho mỗi lỗi con theo thứ tự máy chủ; ngược lại hiện `error.message`.
- `taiTin()`: hàm chính. Huỷ lượt cũ, tạo `controller` và `signal`, chờ `Promise.any`, huỷ phần thừa, hiển thị kết quả hoặc lỗi. Hai dòng `if (state.dangTai !== controller) return;` bỏ qua lượt đã bị thay thế.

**API trình duyệt và cú pháp**

- `Promise.any(mảngLờiHứa)`: trả về lời hứa hoàn thành với kết quả của lời hứa **thành công đầu tiên**; lời hứa lỗi bị bỏ qua. Chỉ từ chối khi **tất cả** đều lỗi, với một `AggregateError`. Khác `Promise.race` (lấy cái xong đầu tiên kể cả lỗi) và `Promise.all` (cần tất cả thành công).
- `AggregateError`: loại lỗi gói nhiều lỗi. `error.errors` là mảng các lỗi con **theo thứ tự đầu vào**; `error.message` chỉ là câu chung "All promises were rejected". `error instanceof AggregateError` kiểm tra có đúng loại này không.
- `AbortSignal.timeout(ms)`: trả về một `AbortSignal` tự huỷ sau `ms` mili giây, với lý do là lỗi tên `TimeoutError`.
- `AbortSignal.any([signalA, signalB])`: trả về một `AbortSignal` mới, huỷ ngay khi **một trong các** tín hiệu đầu vào huỷ, và mang lý do của tín hiệu đó. Khác với việc truyền từng `signal` riêng, vì `fetch` chỉ nhận một `signal`.
- `new AbortController()`, `controller.signal`, `controller.abort()`: tạo nút huỷ, lấy tín hiệu đưa cho `fetch`, bấm nút huỷ để mọi `fetch` dùng tín hiệu đó bị từ chối với `AbortError`.
- `fetch(url, { signal })`: tham số thứ hai là object tuỳ chọn; thêm `signal` thì `fetch` bị từ chối (với lý do của `signal`) ngay khi `signal` huỷ, kể cả khi `signal` đã huỷ từ trước lúc gọi. Trả về lời hứa của `Response`; `fetch` **không** ném lỗi với mã 404 nên phải kiểm `response.ok`.
- `response.ok`, `response.status`, `response.json()`: `ok` là `true` khi mã 200–299; `status` là mã số; `json()` đọc thân phản hồi và trả về lời hứa của dữ liệu đã phân tích.
- `error.name`: tên loại lỗi (`TimeoutError`, `AbortError`, `TypeError`...), dùng để phân loại lỗi.
- `performance.now()`: số mili giây (có phần thập phân) kể từ lúc mở trang; trừ hai mốc cho ra khoảng thời gian.
- `new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 }).format(số)`: định dạng số theo kiểu Việt Nam, tối đa 1 chữ số thập phân, nên 1.1 thành "1,1".
- `new Promise(function (resolve) { ... })`: tạo lời hứa; gọi `resolve()` thì lời hứa hoàn thành.
- `setTimeout(hàm, ms)`: gọi `hàm` sau `ms` mili giây.
- `array.map(hàm)`: trả về mảng mới, mỗi phần tử là kết quả của `hàm`. Ở đây dùng để biến mảng máy chủ thành mảng lời hứa và mảng tin thành mảng thẻ.
- `array.includes(giáTrị)`: trả `true` nếu mảng có giá trị đó.
- `array.forEach(hàm)`: chạy `hàm` cho từng phần tử, không trả gì.
- `grid.replaceChildren(...cards)`: thay toàn bộ con của lưới bằng các nút truyền vào. `...cards` là **cú pháp trải** (spread): biến mảng `[a, b, c]` thành ba tham số riêng `a, b, c`.
- `template.content.firstElementChild.cloneNode(true)`: lấy thẻ gốc trong `template`; `cloneNode(true)` sao chép cả các con (`false` chỉ sao chép thẻ trơ trọi).
- `element.querySelector('[data-x]')`, `querySelectorAll('[data-x]')`: tìm phần tử đầu tiên / mọi phần tử khớp selector thuộc tính; `querySelectorAll` trả về `NodeList` duyệt được bằng `forEach`.
- `element.dataset.x = giáTrị`: ghi thuộc tính `data-x`; đây là cách JS ghi **trạng thái** cho CSS đọc.
- `element.toggleAttribute('hidden', ép)`: tham số thứ hai `ép`: `true` thì chắc chắn có thuộc tính, `false` thì chắc chắn không có; không có tham số này thì đảo ngược trạng thái hiện tại.
- `element.closest('selector')`: đi từ phần tử lên các cha, trả về phần tử đầu tiên khớp (kể cả chính nó), hoặc `null`. Selector `'[data-reload], [data-retry]'` có dấu phẩy nghĩa là "khớp một trong hai".
- `form.elements['chuyen-muc'].value = 'su-kien'`: `form.elements['tên']` với nhiều radio cùng `name` trả về `RadioNodeList`; gán `.value` sẽ chọn radio có `value` đó.
- `addEventListener('change', hàm)`: `change` xảy ra khi người dùng chọn xong một giá trị (radio, `select`) và nổi bọt lên `form`, nên một chỗ nghe cho cả nhóm. `event.target` là phần tử gây ra sự kiện.
- `localStorage.getItem/setItem`, `JSON.parse/JSON.stringify`: lưu và đọc chuỗi bền qua lần tải lại trang; `JSON.parse` ném lỗi khi chuỗi hỏng nên bọc trong `try`/`catch`.
- `a ? b : c`: toán tử ba ngôi, nếu `a` đúng thì lấy `b`, không thì `c`.
- `!==` so sánh khác (kiểu và giá trị); `&&` là "và", dừng sớm nếu vế trái sai; `!hien` đảo đúng/sai; `return` sớm thoát hàm ngay khi lượt tải đã cũ.
- `selector 'tên[data-x]'` và `[data-x]` là selector thuộc tính, chỉ cần phần tử có thuộc tính đó.

### Đối chiếu Tailwind của bạn với CSS trong lời giải

| Class Tailwind bạn thêm | CSS trong lời giải |
|---|---|
| `animate-pulse` ở khối chờ thứ ba | `.skeleton { animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite; }` cùng `@keyframes pulse` |
| `motion-reduce:animate-none` | `@media (prefers-reduced-motion: reduce) { .skeleton { animation: none; } }` |
| `sr-only` ở bốn radio | `.chip-input { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }` |
| `has-[:checked]:bg-sky-400 has-[:checked]:text-slate-900` | `.chip:has(.chip-input:checked) { background-color: #38bdf8; color: #0f172a; }` |
| `has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-sky-300` | `.chip:has(.chip-input:focus-visible) { outline: 2px solid #7dd3fc; outline-offset: 2px; }` |
