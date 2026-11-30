# Bài 031: Karaoke lời bài hát, requestAnimationFrame, performance.now và chữ gradient

Ngày học 12, bài 1/1, cấp 2, chủ đề CSS: Gradient (ứng dụng karaoke lời bài hát), độ khó ★★★★, thời gian ước tính 45 phút.

> Chạy `npm run dev` trong `D:\VSCODE\Learning-code\daily-css-js` rồi mở `starter/index.html` bằng server như các bài trước. Bạn làm bằng **Tailwind CSS v4**; `starter/script.js` đang rỗng. Lời giải trong `solution/` dùng CSS thuần với `style.css`, mở thẳng file là chạy.
>
> **Lưu dữ liệu:** bài này **không** lưu gì. Lời bài hát nằm cứng trong mảng `LINES`; vị trí phát chỉ sống trong biến `state`, tải lại trang là về 0:00. Bài hát chỉ là bộ đếm thời gian, không có file âm thanh.

## Mục tiêu

- Bấm **Phát** thì thời gian chạy từ 0:00 đến 0:32; dòng lời đang hát được tô vàng dần từ trái sang phải theo đúng phần trăm thời gian của dòng đó, các dòng đã hát vàng hết, các dòng chưa hát xám.
- Chữ chạy bằng **gradient cắt theo chữ** (`bg-clip-text`) với hai điểm dừng đặt cùng một vị trí `var(--pct)`, và tự gặp, tự chữa cái bẫy **biến CSS vắng mặt làm cả gradient mất hiệu lực** (chữ biến mất).
- Đồng hồ chạy bằng `requestAnimationFrame` + `performance.now()` (không cộng dồn từng nhịp), nên tạm dừng rồi phát tiếp không lệch, tua về trước thì các dòng sau tự về trạng thái "chưa hát".
- Bấm vào một dòng thì nhảy tới đầu dòng đó; kéo thanh tua thì tua theo; phím `Space` bật tắt phát khi focus không nằm trên nút hay ô nhập.
- Dòng đang hát tự cuộn vào giữa màn hình, và **không** cuộn mượt khi người dùng bật giảm chuyển động.

## Kết quả mong đợi

Nền tím than đậm chuyển xuống xanh đen. Tiêu đề "Karaoke: Chuyến tàu sớm" và 8 dòng lời, chữ lớn đậm, mờ nhẹ. Dòng đang hát sáng rõ, có nền trắng mờ, chữ vàng hổ phách lan dần từ trái sang phải trên nền chữ xám xanh. Dòng đã hát vàng hết. Dưới đáy có thanh điều khiển kính mờ dính đáy khung nhìn: nút Phát/Tạm dừng, thanh tua, đồng hồ "0:12 / 0:32".

## Tư duy

**Đồng hồ không được "đếm", mà phải "đo".** Cách ngây thơ là `setInterval` mỗi 100 ms cộng 0,1 giây (bài 017 đã cho thấy lệch dần vì trình duyệt không hứa gọi đúng giờ). Ở đây ta làm ngược lại: lúc bấm Phát ghi nhớ **mốc xuất phát** `startedAt = performance.now() - time * 1000`, rồi mỗi khung hình tính `time = (bây giờ - startedAt) / 1000`. Giống đọc đồng hồ treo tường thay vì tự đếm "một, hai, ba": lỡ nhịp một lần cũng không sai. `requestAnimationFrame` gọi hàm ngay trước mỗi lần trình duyệt vẽ và tự truyền vào mốc thời gian hiện tại (cùng thang với `performance.now()`).

**Vẽ lại từ thời gian, đừng nhớ "việc đã làm".** `render()` không biết dòng nào "vừa hát xong"; nó nhìn `state.time` rồi tính cho **mọi** dòng: đã xong, đang hát hay chưa tới. Nhờ vậy tua tới, tua lui, bấm nhảy dòng đều dùng cùng một hàm và không cần xử lý riêng. Nếu chỉ "đánh dấu xong khi chạy qua" thì tua ngược sẽ để lại dấu vàng ở các dòng phía sau.

**Gradient có điểm dừng cứng làm thanh tiến độ.** Hai màu đặt **cùng** một vị trí thì không có vùng chuyển màu, chỉ có một đường cắt: `linear-gradient(to right, vàng var(--pct), xám var(--pct))` là "vàng đến `--pct`, xám phần còn lại". Muốn gradient hiện thành **chữ** thì cho nền cắt theo hình chữ (`background-clip: text`) và làm màu chữ trong suốt (`color: transparent`) để nền lộ ra qua nét chữ. JS chỉ cần ghi một con số `--pct` mỗi khung hình; gradient tự dịch.

**Cái bẫy: biến vắng mặt làm hỏng cả khai báo.** JS cố ý gỡ `--pct` ở dòng chưa hát (`removeProperty`) cho HTML sạch. Nếu CSS viết `var(--pct)` trần, biến không tồn tại khiến **toàn bộ** `background-image` thành "không hợp lệ lúc tính giá trị" và bị bỏ; nền biến mất mà `color: transparent` vẫn còn, nên **chữ tàng hình** (dòng chưa hát biến mất, rất khó đoán nguyên nhân). Như công thức bảng tính tham chiếu một ô không tồn tại: không phải "ô đó bằng 0" mà là cả công thức báo lỗi. Cách chữa: cho giá trị dự phòng `var(--pct, 0%)` (dấu phẩy, rồi giá trị dùng khi biến vắng mặt).

**Thanh tua và đồng hồ giành nhau.** Khi người dùng đang kéo thanh tua, nếu mỗi khung hình ta lại ghi `valueAsNumber` thì ngón tay và đồng hồ giằng co nhau. Giải pháp: cờ `state.scrubbing`; trong lúc kéo, đồng hồ **giữ nguyên** thời điểm (dịch lại `startedAt` mỗi khung), thả tay thì chạy tiếp từ chỗ vừa kéo.

## Phân chia trách nhiệm CSS và JS

| Tailwind (CSS) | JS |
|---|---|
| `bg-[linear-gradient(to_right,...var(--pct,0%)...)] bg-clip-text text-transparent` vẽ chữ tiến độ | `style.setProperty('--pct', ...)` và `removeProperty('--pct')` |
| `group-data-active:bg-white/10 group-data-active:opacity-100`, `group-data-done:opacity-80` | `toggleAttribute('data-active', ...)`, `toggleAttribute('data-done', ...)` |
| `aria-pressed:bg-amber-200` đổi màu nút | `setAttribute('aria-pressed', String(playing))`, đổi chữ nút |
| `sticky bottom-4 backdrop-blur-md` thanh điều khiển | `requestAnimationFrame`, `performance.now()`, `state.time` |
| `motion-reduce:transition-none` | `matchMedia(...).matches` quyết định cuộn mượt hay không |

JS không đặt `style.color` hay `style.background`, không thêm hoặc gỡ class, không tìm phần tử bằng class (chỉ dùng `data-*`), không tự vẽ gradient bằng chuỗi CSS.

## Ôn lại

- Bài 017 (`bai-017-dong-ho-bam-gio-kinh-mo`): vì sao không cộng dồn từng nhịp mà so với mốc thời gian thật.
- Bài 015 (`bai-015-theo-doi-uong-nuoc`): gradient điểm dừng cứng với biến `--pct`, `style.setProperty`.
- Bài 024 (`bai-024-phong-thu-bong-do`): ô `input type="range"` và `valueAsNumber`.
- Bài 019 (`bai-019-xuc-xac-3d`): `window.matchMedia('(prefers-reduced-motion: reduce)').matches`.
- Bài 026 (`bai-026-lat-the-ghep-cap`): dựng phần tử một lần rồi chỉ `toggleAttribute(tên, force)`, để transition không bị mất.
- Bài 013 (`bai-013-dat-ban-nha-hang`): thanh `sticky bottom` kính mờ.

## Gợi ý từng bước

> Starter đã điền sẵn: nền `bg-linear-to-b from-indigo-950 to-slate-900`, tiêu đề, danh sách `ol`, thanh điều khiển (`sticky bottom-4 ... backdrop-blur-md`, nút `aria-pressed:bg-amber-200`, thanh tua `accent-amber-400`, đồng hồ `tabular-nums`) và trong `<template>` dòng lời (`group` ở `li`; nút `data-jump` đủ cỡ chữ, `opacity-60`, `group-data-active:`, `group-data-done:`, `hover:`, `focus-visible:`, `motion-reduce:`). Chỉ **một** thẻ chưa có class là `<span data-fill>` trong `<template>`; bạn tự thêm hai nhóm class mới: **gradient điểm dừng cứng** và **cắt nền theo chữ**.

1. **Làm quen HTML.** **Bạn làm:** không có, bước này đã điền sẵn hết. Đọc `data-app`, `data-lines` (danh sách rỗng), `data-toggle`, `data-seek` (`min="0" max="32" step="0.1"`), `data-clock`, và `<template data-line-template>` có `data-line`, `data-jump`, `data-fill`. Kiểm tra: mở trang thấy tiêu đề và thanh điều khiển ở đáy, chưa có dòng lời nào.

2. **JS: dữ liệu và dựng dòng.** **Bạn làm:** toàn bộ JS. Mảng `LINES` 8 phần tử `{ start, end, text }` (mỗi dòng 4 giây, nối tiếp từ 0 đến 32; bạn tự viết lời, có dòng đủ dài để xuống hàng trên màn hình hẹp), hằng `DURATION` lấy từ `end` của dòng cuối, object `state = { time, playing, scrubbing, startedAt, frameId, activeIndex }`. Dựng mỗi dòng bằng `content.firstElementChild.cloneNode(true)`, ghi `dataset.index` và `textContent` của `[data-fill]`, rồi `replaceChildren(...rows)`. Kiểm tra: 8 dòng hiện ra, bấm chưa có gì xảy ra.

3. **JS: hàm `render()` tính trạng thái từ thời gian.** **Bạn làm:** toàn bộ JS. Hàm `getProgress(line, time)` trả số từ 0 đến 1 (dùng `Math.min`/`Math.max` kẹp). `render()` duyệt mọi dòng: dòng xong khi `time >= end`, đang hát khi `time >= start` và chưa xong; bật `data-done` và `data-active` bằng `toggleAttribute(tên, force)`; progress bằng 0 thì `style.removeProperty('--pct')`, ngược lại `style.setProperty('--pct', progress * 100 + '%')`; ghi đồng hồ bằng hàm `formatTime(giây)` ra dạng `m:ss` (`padStart`). Cuối file gọi `render()` một lần. Kiểm tra: ở Console gõ `state.time = 10; render()` thì dòng 1 và 2 có `data-done`, dòng 3 có `data-active` và `--pct: 50%`.

4. **CSS: chữ gradient tiến độ (cái bẫy).** **Bạn làm:** thêm vào `<span data-fill>` trong `<template>` các class `bg-[linear-gradient(to_right,#fbbf24_var(--pct),#94a3b8_var(--pct))]`, `bg-clip-text` và `text-transparent`. `_` thay cho dấu cách trong giá trị tuỳ ý; `bg-clip-text` cắt nền theo hình nét chữ; `text-transparent` làm màu chữ trong suốt cho nền lộ ra. **Hãy dừng lại và nhìn:** mở lại trang, **cả 8 dòng biến mất** (kể cả dòng đang hát lúc 0%), vì `--pct` vắng mặt khiến `var(--pct)` trần làm hỏng cả `background-image` còn chữ vẫn trong suốt. Ở Console gõ `state.time = 10; render()` thì dòng 1–3 hiện lại, dòng 4–8 vẫn tàng hình. Sửa bằng cách thêm giá trị dự phòng: đổi **cả hai** chỗ thành `var(--pct,0%)`. Kiểm tra: mọi dòng hiện lại xám xanh; `state.time = 10; render()` thì dòng 3 vàng nửa đầu, dòng 1–2 vàng hết.

5. **JS: chạy đồng hồ bằng `requestAnimationFrame`.** **Bạn làm:** toàn bộ JS. `setPlaying(playing)`: ghi `state.playing`, `aria-pressed` (chuỗi), đổi chữ nút "Phát"/"Tạm dừng"; luôn `cancelAnimationFrame(state.frameId)` trước; khi bật thì đang ở cuối bài (`time >= DURATION`) thì về 0, đặt `startedAt = performance.now() - time * 1000`, gọi `requestAnimationFrame(tick)` và lưu id. `tick(now)`: `time = Math.min(DURATION, (now - startedAt) / 1000)`, ghi `seekInput.valueAsNumber = time`, gọi `render()`; hết bài thì `setPlaying(false)` rồi `return`, chưa hết thì xin khung hình kế tiếp. Gắn click nút. Kiểm tra: Phát thì chữ vàng lan dần, Tạm dừng thì đứng yên, Phát tiếp chạy tiếp đúng chỗ đó, hết bài nút về "Phát". Thử bỏ dòng `cancelAnimationFrame` rồi bấm nhanh hai lần để thấy vòng lặp thừa.

6. **JS: tua và bấm dòng.** **Bạn làm:** toàn bộ JS. `seekTo(giây)`: kẹp trong 0 đến `DURATION`, đặt lại `startedAt` theo công thức ở bước 5 (dù đang dừng), đồng bộ thanh tua, `render()`. Gắn `input` của thanh tua gọi `seekTo(valueAsNumber)`. Uỷ quyền `click` trên danh sách: `closest('[data-jump]')` rồi đọc `dataset.index` để nhảy về `start` của dòng. Cờ `state.scrubbing`: bật ở `pointerdown` trên thanh tua, tắt ở `pointerup` và `pointercancel` của `window`; trong `tick`, khi đang kéo thì không tính lại `time` mà dịch `startedAt` theo thời điểm hiện tại. Kiểm tra: đang phát kéo thanh tua tới giữa bài, thả ra là chạy tiếp từ đó; bấm vào dòng 5 thì nhảy tới 0:16; tua ngược về 0 thì mọi dòng sau trở lại xám.

7. **JS: tự cuộn và phím Space.** **Bạn làm:** toàn bộ JS. Trong `render()`, tìm chỉ số dòng đang hát; chỉ khi nó **khác** `state.activeIndex` mới ghi lại và gọi `scrollIntoView({ block: 'center', behavior })` với `behavior` là `'auto'` nếu `matchMedia('(prefers-reduced-motion: reduce)').matches`, ngược lại `'smooth'`. Đặt `activeIndex` ban đầu là 0 để trang không tự cuộn lúc mới mở. Phím `Space` trên `document`: bỏ qua nếu `event.target.closest('button, input')` khác `null` (Space trên nút đã tự bấm), ngược lại `preventDefault()` rồi bật tắt phát. Thêm `aria-valuetext` cho thanh tua để trình đọc màn hình đọc "0:12" thay vì số thập phân. Kiểm tra: trên màn hình hẹp (DevTools 390px), dòng đang hát luôn ở giữa; bật giảm chuyển động thì cuộn nhảy ngay.

### Bảng tra nhanh Tailwind và CSS

| Tailwind | CSS tương đương |
|---|---|
| `bg-[linear-gradient(to_right,#fbbf24_var(--pct,0%),#94a3b8_var(--pct,0%))]` | `background-image: linear-gradient(to right, #fbbf24 var(--pct, 0%), #94a3b8 var(--pct, 0%))` |
| `bg-clip-text` | `-webkit-background-clip: text; background-clip: text` |
| `text-transparent` | `color: transparent` |
| `group-data-active:opacity-100` | `.line[data-active] .jump { opacity: 1 }` |
| `group-data-done:opacity-80` | `.line[data-done] .jump { opacity: 0.8 }` |
| `aria-pressed:bg-amber-200` | `.play[aria-pressed="true"] { background: #fde68a }` |
| `sticky bottom-4 backdrop-blur-md` | `position: sticky; bottom: 16px; backdrop-filter: blur(12px)` |
| `min-w-0 flex-1 accent-amber-400` | `min-width: 0; flex: 1 1 0%; accent-color: #fbbf24` |

## Tự kiểm tra

- [ ] Mở trang: 8 dòng xám xanh, dòng đầu có nền sáng; không có dòng nào tàng hình. Bấm Phát: chữ vàng lan từ trái sang phải trong đúng 4 giây mỗi dòng, dòng đã hát vàng hết.
- [ ] Tạm dừng rồi Phát tiếp: chạy tiếp đúng chỗ cũ, không nhảy. Hết bài (0:32) nút tự về "Phát"; bấm Phát lại thì chạy từ 0:00.
- [ ] Tua về giữa bài rồi tua về 0: các dòng phía sau trở lại xám, `data-done` biến mất khỏi chúng (xem ở DevTools, Elements).
- [ ] DevTools: đổi `var(--pct,0%)` thành `var(--pct)` trong class của `<template>` thì dòng chưa hát tàng hình (bẫy); gỡ `bg-clip-text` thì nền thành một khối chữ trong suốt; gỡ `text-transparent` thì chữ đặc che gradient.
- [ ] Bàn phím: `Tab` tới từng dòng thấy viền focus, `Enter` nhảy tới dòng; `Space` khi focus ở trang (không ở nút) bật tắt phát; mũi tên trên thanh tua tua từng 0,1 giây.
- [ ] Bật `prefers-reduced-motion: reduce` (DevTools, Rendering): dòng đổi nền ngay không mờ dần, tự cuộn nhảy thẳng thay vì mượt.
- [ ] Tự hỏi: vì sao đồng hồ so với `performance.now()` thay vì cộng 0,1 mỗi nhịp? Vì sao `removeProperty` ở dòng chưa hát buộc CSS phải có giá trị dự phòng? Vì sao `render()` tính lại cho mọi dòng thay vì chỉ dòng đang hát?

## Thử thách thêm

1. Tô **từng từ** thay vì cả dòng: mỗi dòng có mảng từ với `start` riêng, từ đã tới có `data-sung`; gợi ý class `data-sung:text-amber-400` kèm `transition-colors` và `motion-reduce:transition-none`.
2. Thêm nút tốc độ 0,5×, 1×, 1,5× (`state.rate`). Cái khó: đổi tốc độ giữa chừng phải đặt lại `startedAt` để thời gian không nhảy. Gợi ý class cho nút đang chọn: `aria-pressed:bg-amber-200 aria-pressed:text-amber-950`.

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
		<title>Bài 031 - Karaoke lời bài hát</title>
		<link rel="stylesheet" href="style.css" />
	</head>
	<body class="site">
		<main data-app class="stage">
			<h1 class="title">Karaoke: Chuyến tàu sớm</h1>
			<p class="song">Lời tự viết cho bài tập. Bấm vào một dòng để nhảy tới đó.</p>
			<ol data-lines aria-label="Lời bài hát" class="lines"></ol>
			<div class="player">
				<button type="button" data-toggle aria-pressed="false" class="play">Phát</button>
				<input type="range" data-seek min="0" max="32" step="0.1" value="0" aria-label="Tua bài hát" class="seek" />
				<output data-clock class="clock">0:00 / 0:32</output>
			</div>
			<template data-line-template>
				<li data-line class="line">
					<button type="button" data-jump class="jump"><span data-fill class="fill"></span></button>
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

ol {
	list-style: none;
}

h1 {
	font-size: inherit;
	font-weight: inherit;
}

.site {
	min-height: 100vh;
	padding: 16px;
	font-family: ui-sans-serif, system-ui, sans-serif;
	line-height: 1.5;
	color: #ffffff;
	background: linear-gradient(to bottom, #1e1b4b, #0f172a);
}

.stage {
	margin: 0 auto;
	max-width: 672px;
}

.title {
	font-size: 20px;
	line-height: 28px;
	font-weight: 700;
}

.song {
	margin-top: 4px;
	font-size: 14px;
	line-height: 20px;
	color: #c7d2fe;
}

.lines {
	margin-top: 24px;
	display: grid;
	gap: 12px;
	padding-bottom: 96px;
}

.jump {
	width: 100%;
	border-radius: 12px;
	padding: 12px 16px;
	text-align: left;
	font-size: 24px;
	line-height: 1.375;
	font-weight: 700;
	opacity: 0.6;
	transition: opacity 150ms, background-color 150ms;
}

.jump:hover {
	background: rgb(255 255 255 / 0.05);
}

.line[data-active] .jump {
	background: rgb(255 255 255 / 0.1);
	opacity: 1;
}

.line[data-done] .jump {
	opacity: 0.8;
}

.jump:focus-visible,
.play:focus-visible {
	outline: 2px solid #ffffff;
	outline-offset: 2px;
}

.fill {
	background-image: linear-gradient(to right, #fbbf24 var(--pct, 0%), #94a3b8 var(--pct, 0%));
	-webkit-background-clip: text;
	background-clip: text;
	color: transparent;
}

.player {
	position: sticky;
	bottom: 16px;
	margin-top: 24px;
	display: flex;
	align-items: center;
	gap: 12px;
	border-radius: 16px;
	background: rgb(255 255 255 / 0.1);
	padding: 12px;
	backdrop-filter: blur(12px);
}

.play {
	border-radius: 8px;
	background: #fbbf24;
	padding: 8px 16px;
	font-size: 14px;
	line-height: 20px;
	font-weight: 600;
	color: #451a03;
}

.play[aria-pressed="true"] {
	background: #fde68a;
}

.seek {
	min-width: 0;
	flex: 1 1 0%;
	accent-color: #fbbf24;
}

.clock {
	font-size: 14px;
	line-height: 20px;
	white-space: nowrap;
	font-variant-numeric: tabular-nums;
	color: #c7d2fe;
}

@media (prefers-reduced-motion: reduce) {
	.jump {
		transition: none;
	}
}
```

`solution/script.js`

```js
const LINES = [
	{ start: 0, end: 4, text: 'Sáng nay tàu rời ga khi sương còn phủ trắng cả con đường' },
	{ start: 4, end: 8, text: 'Tôi mang theo một chiếc ba lô và vài câu hát chưa kịp đặt tên' },
	{ start: 8, end: 12, text: 'Qua những cánh đồng lúa chín vàng, gió thổi bài ca không lời' },
	{ start: 12, end: 16, text: 'Mỗi nhà ga là một trang sách mở ra dưới ánh đèn vàng' },
	{ start: 16, end: 20, text: 'Có người vẫy tay chào, có người lặng lẽ nhìn theo' },
	{ start: 20, end: 24, text: 'Tôi hát cho chuyến đi này, cho những ngày chưa kịp gọi tên' },
	{ start: 24, end: 28, text: 'Rồi một mai khi trở về, con đường vẫn còn sương trắng' },
	{ start: 28, end: 32, text: 'Và bài ca ấy sẽ ngân lên thêm một lần nữa thôi' }
];
const DURATION = LINES[LINES.length - 1].end;

const app = document.querySelector('[data-app]');
const list = app.querySelector('[data-lines]');
const lineTemplate = app.querySelector('[data-line-template]');
const toggleButton = app.querySelector('[data-toggle]');
const seekInput = app.querySelector('[data-seek]');
const clock = app.querySelector('[data-clock]');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const state = { time: 0, playing: false, scrubbing: false, startedAt: 0, frameId: 0, activeIndex: 0 };

function formatTime(seconds) {
	const minutes = Math.floor(seconds / 60);
	const rest = Math.floor(seconds % 60);
	return minutes + ':' + String(rest).padStart(2, '0');
}

function createRow(line, index) {
	const row = lineTemplate.content.firstElementChild.cloneNode(true);
	row.dataset.index = index;
	row.querySelector('[data-fill]').textContent = line.text;
	return row;
}

const rows = LINES.map(createRow);
list.replaceChildren(...rows);

function getProgress(line, time) {
	return Math.min(1, Math.max(0, (time - line.start) / (line.end - line.start)));
}

function render() {
	let active = -1;
	rows.forEach(function (row, index) {
		const line = LINES[index];
		const progress = getProgress(line, state.time);
		const done = state.time >= line.end;
		const current = state.time >= line.start && !done;
		const fill = row.querySelector('[data-fill]');
		row.toggleAttribute('data-done', done);
		row.toggleAttribute('data-active', current);
		if (progress === 0) {
			fill.style.removeProperty('--pct');
		} else {
			fill.style.setProperty('--pct', progress * 100 + '%');
		}
		if (current) {
			active = index;
		}
	});
	if (active !== state.activeIndex) {
		state.activeIndex = active;
		if (active !== -1) {
			rows[active].scrollIntoView({ block: 'center', behavior: reduceMotion.matches ? 'auto' : 'smooth' });
		}
	}
	clock.textContent = formatTime(state.time) + ' / ' + formatTime(DURATION);
	seekInput.setAttribute('aria-valuetext', formatTime(state.time));
}

function tick(now) {
	if (state.scrubbing) {
		state.startedAt = now - state.time * 1000;
	} else {
		state.time = Math.min(DURATION, (now - state.startedAt) / 1000);
		seekInput.valueAsNumber = state.time;
	}
	render();
	if (state.time >= DURATION) {
		setPlaying(false);
		return;
	}
	state.frameId = requestAnimationFrame(tick);
}

function setPlaying(playing) {
	state.playing = playing;
	toggleButton.setAttribute('aria-pressed', String(playing));
	toggleButton.textContent = playing ? 'Tạm dừng' : 'Phát';
	cancelAnimationFrame(state.frameId);
	if (playing) {
		if (state.time >= DURATION) {
			state.time = 0;
		}
		state.startedAt = performance.now() - state.time * 1000;
		state.frameId = requestAnimationFrame(tick);
	}
}

function seekTo(seconds) {
	state.time = Math.min(DURATION, Math.max(0, seconds));
	state.startedAt = performance.now() - state.time * 1000;
	seekInput.valueAsNumber = state.time;
	render();
}

function handleListClick(event) {
	const jump = event.target.closest('[data-jump]');
	if (jump === null) {
		return;
	}
	const index = Number(jump.closest('[data-line]').dataset.index);
	seekTo(LINES[index].start);
}

function handleKeydown(event) {
	if (event.code !== 'Space' || event.target.closest('button, input') !== null) {
		return;
	}
	event.preventDefault();
	setPlaying(!state.playing);
}

function endScrub() {
	state.scrubbing = false;
}

toggleButton.addEventListener('click', function () {
	setPlaying(!state.playing);
});
seekInput.addEventListener('input', function () {
	seekTo(seekInput.valueAsNumber);
});
seekInput.addEventListener('pointerdown', function () {
	state.scrubbing = true;
});
window.addEventListener('pointerup', endScrub);
window.addEventListener('pointercancel', endScrub);
list.addEventListener('click', handleListClick);
document.addEventListener('keydown', handleKeydown);

render();
```

</details>

### Giải thích từng hàm

- `LINES` và `DURATION`: mảng các object `{ start, end, text }` (giây). `LINES[LINES.length - 1]` lấy phần tử cuối (chỉ số cuối bằng độ dài trừ 1), `.end` là thời điểm kết thúc cả bài (32).
- `window.matchMedia('(prefers-reduced-motion: reduce)')`: trả đối tượng `MediaQueryList`; thuộc tính `.matches` là `true` khi người dùng bật giảm chuyển động. Lưu một lần vào `reduceMotion`, đọc `.matches` mỗi khi cần (giá trị tự cập nhật).
- `state`: một object gom mọi trạng thái đổi theo thời gian. `startedAt` là mốc để tính thời gian; `frameId` là mã trả về từ `requestAnimationFrame`, dùng để huỷ.
- `formatTime(seconds)`: `Math.floor(x)` làm tròn xuống; `%` là chia lấy **dư** (`seconds % 60` là số giây lẻ sau khi bỏ phút); `String(số).padStart(2, '0')` đổi số thành chuỗi và thêm `'0'` đầu cho đủ 2 ký tự ("5" thành "05"); ghép chuỗi bằng `+`.
- `createRow(line, index)`: `lineTemplate.content.firstElementChild.cloneNode(true)` nhân bản dòng trong template (tham số `true` là sao chép cả phần tử con; không có thì chỉ ra vỏ rỗng); `row.dataset.index = index` ghi `data-index` (luôn thành chuỗi); `textContent` gán chữ an toàn, không hiểu HTML.
- `LINES.map(createRow)`: `map(hàm)` trả mảng mới gồm kết quả của hàm gọi cho từng phần tử; hàm nhận `(phần tử, vị trí)` nên `createRow` có tham số thứ hai `index`. Truyền **tên hàm** không có `()`.
- `list.replaceChildren(...rows)`: thay toàn bộ con của `ol` bằng các dòng; dấu `...` trải mảng thành từng tham số.
- `getProgress(line, time)`: `(time - start) / (end - start)` là tỉ lệ đã trôi; `Math.max(0, x)` chặn không âm, `Math.min(1, x)` chặn không quá 1 (kẹp vào khoảng 0 đến 1).
- `render()`: `forEach(function (row, index) {...})` duyệt mảng, hàm nhận phần tử và vị trí; `row.toggleAttribute('data-done', done)` có tham số thứ hai `force`: `true` luôn bật, `false` luôn tắt (không có nó thì đảo trạng thái); `fill.style.removeProperty('--pct')` gỡ hẳn biến CSS khỏi thuộc tính `style` của phần tử (khác `setProperty(tên, '')`: kết quả giống nhau nhưng tên rõ ý hơn); `fill.style.setProperty('--pct', giá trị)` ghi biến; `&&`/`!` là "và"/"phủ định"; `active !== state.activeIndex` là so sánh chặt khác nhau; `rows[active].scrollIntoView({ block: 'center', behavior })` cuộn phần tử vào khung nhìn: `block: 'center'` đặt nó giữa màn hình (mặc định `'start'` đặt sát mép trên), `behavior: 'smooth'` cuộn mượt còn `'auto'` nhảy ngay; `setAttribute('aria-valuetext', ...)` cho trình đọc màn hình đọc giá trị dạng chữ.
- `tick(now)`: hàm gọi lại của `requestAnimationFrame`; `now` là mốc thời gian (mili giây, cùng thang `performance.now()`) trình duyệt truyền vào. `seekInput.valueAsNumber = ...` gán giá trị ô range bằng **số** (khác `.value` luôn là chuỗi); nhánh `if/else` theo `state.scrubbing`; `return` sớm thoát hàm để không xin khung hình mới.
- `setPlaying(playing)`: `String(playing)` đổi `true`/`false` thành chuỗi `"true"`/`"false"` (thuộc tính `aria-pressed` chỉ nhận chuỗi); `playing ? 'Tạm dừng' : 'Phát'` là toán tử ba ngôi; `cancelAnimationFrame(id)` huỷ khung hình đã xếp lịch (không có nó, bấm nhanh hai lần sẽ chạy hai vòng lặp); `performance.now()` trả số mili giây (có phần lẻ) từ lúc mở trang, không bị đổi khi người dùng chỉnh giờ hệ thống; `requestAnimationFrame(tick)` xin trình duyệt gọi `tick` trước lần vẽ kế tiếp và **trả về id** số nguyên.
- `seekTo(seconds)`: kẹp bằng `Math.min`/`Math.max`, đặt lại `startedAt` để lần `tick` kế tiếp tính ra đúng `seconds`, gán `valueAsNumber` rồi `render()`.
- `handleListClick(event)`: uỷ quyền ở danh sách; `event.target.closest('[data-jump]')` đi ngược lên tìm tổ tiên khớp (có thể chính nó), trả `null` nếu không có; `jump.closest('[data-line]').dataset.index` lấy chuỗi chỉ số, `Number(...)` đổi sang số để tra `LINES[index]`.
- `handleKeydown(event)`: `event.code` là mã phím vật lý (`'Space'`), khác `event.key` là ký tự (`' '`); `event.target.closest('button, input')` nhận **danh sách selector** ngăn bởi dấu phẩy; `||` là "hoặc"; `event.preventDefault()` chặn trang cuộn xuống khi nhấn Space.
- `endScrub()`: tắt cờ kéo. `window.addEventListener('pointerup', endScrub)` truyền tên hàm; dùng `window` vì người dùng có thể thả chuột ngoài thanh tua; `pointercancel` bắt trường hợp hệ điều hành huỷ thao tác chạm.
- Các `addEventListener`: `click` ở nút, `input` ở thanh tua (nổ liên tục **trong lúc** kéo, khác `change` chỉ nổ khi thả), `pointerdown` đánh dấu bắt đầu kéo; hàm viết thẳng `function () { ... }` là hàm ẩn danh chỉ dùng một lần; dòng `render()` cuối file vẽ trạng thái ban đầu.

### Đối chiếu Tailwind của bạn với CSS trong lời giải

| Tailwind trong starter | CSS trong `solution/style.css` |
|---|---|
| `min-h-screen bg-linear-to-b from-indigo-950 to-slate-900 p-4 font-sans text-white` | `.site { min-height: 100vh; background: linear-gradient(to bottom, #1e1b4b, #0f172a); padding: 16px; color: #ffffff; ... }` |
| `mt-6 grid gap-3 pb-24` (ol) | `.lines { margin-top: 24px; display: grid; gap: 12px; padding-bottom: 96px }` |
| `w-full cursor-pointer rounded-xl px-4 py-3 text-left text-2xl leading-snug font-bold opacity-60` | `.jump { width: 100%; border-radius: 12px; padding: 12px 16px; text-align: left; font-size: 24px; line-height: 1.375; font-weight: 700; opacity: 0.6 }` |
| `transition-[opacity,background-color] duration-150 motion-reduce:transition-none` | `.jump { transition: opacity 150ms, background-color 150ms }` và trong `@media (prefers-reduced-motion: reduce) { .jump { transition: none } }` |
| `group-data-active:bg-white/10 group-data-active:opacity-100` | `.line[data-active] .jump { background: rgb(255 255 255 / 0.1); opacity: 1 }` |
| `bg-[linear-gradient(to_right,#fbbf24_var(--pct,0%),#94a3b8_var(--pct,0%))] bg-clip-text text-transparent` | `.fill { background-image: linear-gradient(to right, #fbbf24 var(--pct, 0%), #94a3b8 var(--pct, 0%)); -webkit-background-clip: text; background-clip: text; color: transparent }` |
| `sticky bottom-4 mt-6 flex items-center gap-3 rounded-2xl bg-white/10 p-3 backdrop-blur-md` | `.player { position: sticky; bottom: 16px; margin-top: 24px; display: flex; align-items: center; gap: 12px; border-radius: 16px; background: rgb(255 255 255 / 0.1); padding: 12px; backdrop-filter: blur(12px) }` |
| `cursor-pointer rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-amber-950 aria-pressed:bg-amber-200` | `.play { border-radius: 8px; background: #fbbf24; padding: 8px 16px; font-size: 14px; line-height: 20px; font-weight: 600; color: #451a03 }` và `.play[aria-pressed="true"] { background: #fde68a }` |
| `min-w-0 flex-1 accent-amber-400` | `.seek { min-width: 0; flex: 1 1 0%; accent-color: #fbbf24 }` |

Khác biệt nhỏ: lời giải có chữ gradient ngay trong `.fill` (đã có giá trị dự phòng `0%`), còn bạn đi qua bước bẫy rồi mới sửa; Preflight của Tailwind đã reset `ol`, bản thuần tự thêm `ol { list-style: none }`.
