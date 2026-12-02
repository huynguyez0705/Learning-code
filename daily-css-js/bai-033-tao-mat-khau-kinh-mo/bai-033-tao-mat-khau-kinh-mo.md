# Bài 033: Trình tạo mật khẩu kính mờ, crypto.getRandomValues, clipboard và backdrop-hue-rotate

Ngày học 14, bài 1/1, cấp 2, chủ đề CSS: Glassmorphism (ứng dụng trình tạo mật khẩu), độ khó ★★★★, thời gian ước tính 45 phút.

> Chạy `npm run dev` trong `D:\VSCODE\Learning-code\daily-css-js` rồi mở `starter/index.html` bằng server như các bài trước (`python -m http.server`, mở `localhost`, vì `navigator.clipboard` chỉ chạy ổn ở trang an toàn). Bạn làm bằng **Tailwind CSS v4**; `starter/script.js` đang rỗng. Lời giải trong `solution/` dùng CSS thuần với `style.css`, mở thẳng file là chạy.
>
> **Lưu dữ liệu:** bài này **không** lưu gì cả, và đó là chủ ý: mật khẩu và cài đặt chỉ nằm trong bộ nhớ trang, tải lại là về mặc định (độ dài 16, chữ thường + chữ hoa + chữ số). Mật khẩu không bao giờ nên nằm trong `localStorage`.

## Mục tiêu

- Sinh mật khẩu **ngẫu nhiên thật** bằng `crypto.getRandomValues` (không dùng `Math.random`), độ dài 8–32, từ 4 nhóm ký tự (chữ thường, chữ hoa, chữ số, ký hiệu); mỗi nhóm đang bật **luôn có ít nhất một ký tự** trong kết quả; ô "Bỏ ký tự dễ nhầm" loại `0 O 1 l I`.
- Ước tính độ mạnh bằng số bit (`độ dài × log2(số ký tự khả dĩ)`), hiện thanh mạnh yếu 5 mức và chữ "Mạnh · 93 bit"; nhóm ký tự cuối cùng còn tích thì **bị khoá** để không thể tắt hết.
- Tấm kính trên nền ba hình tròn màu đổi **tông màu của nền phía sau** theo độ mạnh bằng `backdrop-hue-rotate-(--hue)`; tự gặp và tự chữa cái bẫy **biến thiếu đơn vị `deg` làm mất cả hiệu ứng mờ**.
- Nút "Sao chép" dùng `navigator.clipboard.writeText` kèm thông báo nhỏ tự tắt sau 2 giây; danh sách "Gần đây" giữ tối đa 4 mật khẩu cũ, bị làm mờ (`blur`) cho tới khi bấm "Hiện", và bấm "Hiện" không làm mất focus.
- Dùng bàn phím được toàn bộ, mọi chuyển động tắt khi bật `prefers-reduced-motion`.

## Kết quả mong đợi

Nền xanh đen có ba hình tròn lớn (hồng, xanh da trời, vàng hổ phách). Giữa trang là một tấm kính bo góc rộng 448 px: tiêu đề "Tạo mật khẩu", ô chứa mật khẩu bằng chữ đơn cách đều cùng hai nút "Tạo lại" và "Sao chép", thanh mạnh yếu bên dưới, thanh trượt độ dài, bốn ô chọn nhóm ký tự, một ô "Bỏ ký tự dễ nhầm", dòng thông báo (ẩn khi chưa có gì) và phần "Gần đây". Kéo thanh độ dài hoặc bật thêm "Ký hiệu" thì mật khẩu và độ mạnh đổi ngay; hình tròn nằm sau tấm kính đổi màu dần theo độ mạnh, còn hình tròn ngoài tấm kính thì giữ nguyên.

## Tư duy

**Ngẫu nhiên "đủ tốt" để chơi khác ngẫu nhiên "đủ tốt" để bảo vệ.** `Math.random()` có thể đoán trước nếu biết trạng thái bên trong, nên không dùng cho mật khẩu. `crypto.getRandomValues(mảng)` lấy số từ nguồn ngẫu nhiên của hệ điều hành và **ghi thẳng vào mảng số nguyên bạn đưa vào**. Ví dụ đời thường: tung xúc xắc ở nhà để chọn món ăn thì được, còn chọn mã két sắt thì cần xúc xắc mà không ai đoán được.

**Đừng dùng `%` bừa: nó làm lệch xác suất.** Một số 32 bit có 4 294 967 296 giá trị. Chia cho 62 ký tự thì không chia hết, nên vài ký tự đầu bảng sẽ xuất hiện nhiều hơn một chút. Cách chữa là **loại mẫu**: tính `limit` là bội số lớn nhất của `max` không vượt quá 2³², bốc lại nếu số bốc được `>= limit`. Giống quay vòng quay chia 62 ô mà còn dư vài ô lẻ: ô nào rơi vào phần lẻ thì quay lại.

**"Ít nhất một mỗi nhóm" phải do code đảm bảo.** Bốc hoàn toàn ngẫu nhiên từ cả bể ký tự, đôi khi mật khẩu 8 ký tự bật chữ số mà không có chữ số nào, rất khó chịu. Cách làm: bốc **một** ký tự từ mỗi nhóm trước, bốc nốt phần còn lại từ cả bể, rồi **xáo** (Fisher–Yates, bài 026) để ký tự bảo đảm không luôn đứng đầu.

**Số bit là cách đo "khó đoán cỡ nào".** Mỗi ký tự bốc từ bể `n` ký tự đem lại `log2(n)` bit; `L` ký tự thì được `L × log2(n)` bit. 8 chữ thường chỉ khoảng 37 bit, 16 ký tự gồm chữ và số khoảng 93 bit. Đây là **ước tính** cho mật khẩu sinh ngẫu nhiên, không áp dụng cho mật khẩu người tự nghĩ.

**Cái bẫy CSS: biến CSS thiếu đơn vị làm hỏng cả khai báo.** Tailwind ghép `backdrop-blur-lg` và `backdrop-hue-rotate-(--hue)` thành **một** thuộc tính `backdrop-filter: blur(16px) hue-rotate(var(--hue))`. `hue-rotate()` cần một **góc** (`90deg`). Nếu JS ghi `--hue: 90` (số trần), `hue-rotate(90)` không hợp lệ; vì biến chỉ được thay vào lúc tính giá trị, trình duyệt không bỏ riêng `hue-rotate` mà bỏ **cả** `backdrop-filter`. Kết quả: **tấm kính hết mờ luôn**, dù bạn chỉ định đổi màu. Con số `0` thì lại hợp lệ (số không không cần đơn vị), nên bẫy chỉ lộ ra khi độ mạnh từ mức 1 trở lên. Chữa: JS ghi `score * 30 + 'deg'`.

**Cái bẫy JS: dựng lại danh sách làm mất focus.** Nếu bấm "Hiện" mà vẽ lại cả danh sách bằng `replaceChildren`, nút vừa bấm bị thay bằng nút mới và focus rơi về `<body>`. Chỉ cập nhật đúng một dòng bằng `toggleAttribute` và `setAttribute`. Cùng lý do với bài 016 và bài 029.

## Phân chia trách nhiệm CSS và JS

| Tailwind (CSS) | JS |
|---|---|
| `backdrop-blur-lg backdrop-hue-rotate-(--hue)` kính đổi tông nền | `panel.style.setProperty('--hue', score * 30 + 'deg')` |
| `w-(--pct)`, `data-[score=3]:bg-lime-400` thanh mạnh yếu | `bar.dataset.score`, `bar.style.setProperty('--pct', ...)` |
| `select-all break-all` nhấp một lần chọn hết, xuống dòng giữa chuỗi dài | `output.textContent = state.password` |
| `group` + `blur-sm group-data-revealed:blur-none` che mật khẩu cũ | `row.toggleAttribute('data-revealed', item.revealed)` |
| `opacity-0 data-show:opacity-100` thông báo tự mờ | `toast.toggleAttribute('data-show', true)` rồi `setTimeout` gỡ |
| `disabled:cursor-not-allowed` ô nhóm cuối bị khoá | `box.disabled = box.checked && checkedCount === 1` |

JS không đặt `style.filter` hay `style.backdropFilter`, không thêm hoặc gỡ class, không tìm phần tử bằng class (chỉ dùng `data-*`), không lưu mật khẩu ở đâu ngoài biến `state`.

## Ôn lại

- Bài 009 (`bai-009-quiz-kinh-mo`): `backdrop-blur`, `supports-[backdrop-filter]:`, nền tròn `-z-10` dưới `isolate`.
- Bài 017 (`bai-017-dong-ho-bam-gio-kinh-mo`): nhiều hàm `backdrop-*` cộng dồn trong **một** `backdrop-filter`.
- Bài 025 (`bai-025-vi-chi-tieu-kinh-mo`): bẫy "kính lồng kính"; tấm kính ở đây không chứa kính con nào nữa.
- Bài 026 (`bai-026-lat-the-ghep-cap`): xáo Fisher–Yates, nay dùng số ngẫu nhiên an toàn.
- Bài 031 (`bai-031-karaoke-loi-bai-hat`): biến CSS ghi bằng `style.setProperty` và cái bẫy khi giá trị biến không hợp lệ.
- Bài 015 (`bai-015-theo-doi-uong-nuoc`): `w-(--pct)` cho thanh tiến độ. Bài 013 (`bai-013-dat-ban-nha-hang`): `template` + `cloneNode`. Bài 008 (`bai-008-ke-dia-nhac`): `setTimeout`/`clearTimeout` và bẫy hẹn giờ cũ. Bài 016 (`bai-016-bang-viec-the-dan`): mất focus khi dựng lại phần tử.

## Gợi ý từng bước

> Starter đã điền sẵn: nền `isolate` với ba hình tròn `-z-10`, tấm kính (`bg-slate-900/60`, `supports-[backdrop-filter]:bg-white/10`, `backdrop-blur-lg`, `inset-ring-1 inset-ring-white/30`, `shadow-xl`, `transition-[backdrop-filter]`), ô mật khẩu, hai nút, thanh mạnh yếu (`w-(--pct)` và bốn màu theo `data-[score=...]:`), form (thanh trượt, bốn ô nhóm ký tự giống nhau, ô bỏ ký tự dễ nhầm, `disabled:cursor-not-allowed`), dòng thông báo (`opacity-0 data-show:opacity-100`), khung "Gần đây" và `<template>` một dòng lịch sử với hai nút (`aria-pressed:bg-amber-400`) cùng `transition-[filter]`. Phần bạn tự làm: **đổi tông nền sau kính** (`backdrop-hue-rotate-(--hue)`, có cái bẫy), **chữ mật khẩu** (`select-all break-all`) và **che mật khẩu cũ** (`group`, `blur-sm`, `group-data-revealed:blur-none`).

1. **Làm quen HTML.** **Bạn làm:** không có, bước này đã điền sẵn hết. Đọc các `data-*`: `data-app`, `data-panel`, `data-password` (thẻ `<output>`), `data-generate`, `data-copy`, `data-bar` (có `data-score="0"`), `data-strength`, `data-form`, `data-length` và `data-length-text`, bốn ô `data-group` (`value` là `lower`, `upper`, `digit`, `symbol`), `data-similar`, `data-toast`, `data-empty`, `data-history`, `<template data-item-template>` với `data-item`, `data-value`, `data-reveal`, `data-copy-history`. Kiểm tra: mở trang thấy tấm kính mờ trên nền ba hình tròn, ô mật khẩu còn trống.

2. **JS: số ngẫu nhiên an toàn.** **Bạn làm:** toàn bộ JS. Dựng hằng `SETS` (4 chuỗi ký tự) và `SIMILAR = '0O1lI'`. Viết `randomInt(max)` trả số nguyên từ 0 đến `max - 1` bằng `crypto.getRandomValues(new Uint32Array(1))` và vòng `do { ... } while (điều kiện)` bốc lại khi `buffer[0] >= limit`, với `limit = Math.floor(4294967296 / max) * max`. Kiểm tra: ở Console gọi `randomInt(62)` vài lần ra số trong 0–61; gọi `randomInt(1)` luôn ra 0.

3. **JS: bể ký tự và mật khẩu đảm bảo đủ nhóm.** **Bạn làm:** toàn bộ JS. Object `state = { length, groups, skipSimilar, password, history }`. Hàm `buildPools()` trả mảng các mảng ký tự của nhóm đang bật (`Object.keys`, `Array.from(chuỗi)`, `filter` kèm `SIMILAR.includes`). Hàm `shuffle(items)` kiểu Fisher–Yates dùng `randomInt`. Hàm `generatePassword()`: mỗi nhóm bốc một ký tự (`map`), bốc nốt tới đủ `state.length` từ bể gộp (`flat`), rồi xáo và `join('')`. Kiểm tra: gán tạm `state.length = 8` rồi bật cả bốn nhóm, gọi `generatePassword()` 20 lần: lần nào cũng có đủ chữ thường, chữ hoa, chữ số và ký hiệu.

4. **JS: đọc form và vẽ giao diện.** **Bạn làm:** toàn bộ JS. `readForm()` copy giá trị từ form vào `state` (`valueAsNumber` cho thanh trượt, `checked` cho các ô). `measure()` trả `{ bits, score }` với `bits = Math.log2(cỡ bể) * độ dài` và `score` là số mốc `[36, 60, 80, 110]` mà `bits` đã vượt (đếm bằng `filter(...).length`). `render()` ghi mật khẩu, độ dài, `bar.dataset.score`, `--pct` (`(score + 1) * 20 + '%'`), chữ "Mạnh · 93 bit" từ mảng `LABELS`, và khoá ô nhóm còn lại cuối cùng (`Object.values(state.groups).filter(Boolean).length`). Gắn `input` trên `form`: `readForm()`, tạo mật khẩu mới, `render()`. Gọi `readForm()`, tạo mật khẩu và `render()` một lần cuối file. Kiểm tra: mở trang thấy mật khẩu 16 ký tự; kéo thanh trượt thì mật khẩu và độ dài đổi; bỏ tích chữ hoa và chữ số thì chỉ còn chữ thường và ô "Chữ thường" mờ đi, không bỏ tích được nữa; thanh mạnh yếu ngắn lại và đổi màu.

5. **CSS + JS: kính đổi tông nền (cái bẫy).** **Bạn làm:** thêm `backdrop-hue-rotate-(--hue)` vào `<section data-panel>`; trong JS thêm vào `render()` đúng một dòng `panel.style.setProperty('--hue', ...)`. **Lần đầu hãy ghi số trần** `result.score * 30` (không có `'deg'`) rồi tải lại. **Dừng lại và nhìn:** tấm kính **không còn mờ**, nền sau kính hiện rõ nét, và hình tròn không đổi màu. Mở DevTools, tab Computed, tìm `backdrop-filter`: giá trị là `none`. Chỉ tích "Chữ số" và kéo độ dài về 8 (khoảng 24 bit): độ mạnh về 0, `--hue: 0` thì kính lại mờ. Đó là dấu hiệu "0 hợp lệ nhưng 30 thì không". Sau đó sửa thành `result.score * 30 + 'deg'`. Kiểm tra: kính mờ trở lại, hình tròn phía sau kính đổi màu (mạnh hơn thì lệch sang tông xanh lá); hình tròn nằm ngoài kính giữ nguyên màu; đổi từ mức này sang mức khác thì màu trượt dần trong khoảng nửa giây.

6. **CSS: chữ mật khẩu.** **Bạn làm:** thêm `select-all` và `break-all` vào `<output data-password>`. `select-all` làm một lần bấm chọn hết cả chuỗi; `break-all` cho phép xuống dòng ở bất kỳ ký tự nào. Kiểm tra: đặt độ dài 32 thì mật khẩu xuống dòng trong khung thay vì tràn khỏi tấm kính; bấm vào mật khẩu thì cả chuỗi được bôi đen. Ở DevTools gỡ `break-all` để thấy chuỗi tràn ra ngoài.

7. **JS + CSS: lịch sử và che mật khẩu cũ.** **Bạn làm:** JS toàn bộ phần logic; CSS: thêm `group` vào `<li data-item>` và `blur-sm`, `group-data-revealed:blur-none` vào `<span data-value>` trong `<template>`. JS: hàm `renderHistory()` dựng mỗi dòng từ `state.history` bằng `content.firstElementChild.cloneNode(true)`, ghi `dataset.index`, chữ, `toggleAttribute('data-revealed', ...)`, rồi `replaceChildren(...rows)` và `emptyText.hidden`. Uỷ quyền `click` trên `app`: nút "Tạo lại" đẩy mật khẩu hiện tại lên đầu `state.history` (`unshift`, rồi `slice(0, 4)`), tạo mật khẩu mới, gọi `render()` và `renderHistory()`; nút "Hiện" chỉ đảo `item.revealed` rồi cập nhật **đúng dòng đó** bằng `toggleAttribute` và `setAttribute('aria-pressed', ...)`. Kiểm tra: bấm "Tạo lại" 5 lần thì còn đúng 4 dòng, chữ bị nhoè; bấm "Hiện" thì dòng đó rõ chữ, nút đổi vàng, và focus **vẫn nằm trên nút "Hiện"** (nhìn viền focus, bấm `Space` lần nữa thì che lại). Thử dựng lại cả danh sách khi bấm "Hiện" để thấy focus biến mất.

8. **JS: sao chép và thông báo.** **Bạn làm:** toàn bộ JS. Hàm `showToast(message)`: ghi chữ, `toggleAttribute('data-show', true)`, `clearTimeout` hẹn giờ cũ rồi `setTimeout` 2000 ms gỡ `data-show`. Hàm `copyText(text)`: nếu `navigator.clipboard` không có thì báo lỗi và dừng; nếu có thì `navigator.clipboard.writeText(text).then(thành công, thất bại)`, mỗi nhánh gọi `showToast`. Nối vào nút "Sao chép" và nút "Chép" ở lịch sử. Kiểm tra: bấm "Sao chép" rồi dán vào ô địa chỉ trình duyệt thì ra đúng mật khẩu; thông báo "Đã sao chép" hiện rồi mờ sau 2 giây; bấm nhanh hai lần thì thông báo không tắt sớm (nhờ `clearTimeout`); bấm "Chép" ở một dòng cũ thì dán ra đúng mật khẩu cũ, kể cả khi dòng đó còn đang bị che.

### Bảng tra nhanh Tailwind và CSS

| Tailwind | CSS tương đương |
|---|---|
| `backdrop-blur-lg backdrop-hue-rotate-(--hue)` | `backdrop-filter: blur(16px) hue-rotate(var(--hue))` |
| `transition-[backdrop-filter] duration-500` | `transition: backdrop-filter 500ms` |
| `supports-[backdrop-filter]:bg-white/10` | `@supports (backdrop-filter: blur(1px)) { .panel { background: rgb(255 255 255 / 0.1) } }` |
| `select-all` | `user-select: all` |
| `break-all` | `word-break: break-all` |
| `blur-sm` | `filter: blur(8px)` |
| `group` + `group-data-revealed:blur-none` | `.item[data-revealed] .item-value { filter: blur(0) }` |
| `w-(--pct)` | `width: var(--pct)` |
| `data-[score=3]:bg-lime-400` | `.bar[data-score="3"] { background: #a3e635 }` |
| `opacity-0 data-show:opacity-100` | `.toast { opacity: 0 } .toast[data-show] { opacity: 1 }` |
| `inset-ring-1 inset-ring-white/30` | `box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.3)` |

## Tự kiểm tra

- [ ] Mở trang: mật khẩu 16 ký tự, không có `0 O 1 l I`, thanh "Mạnh · 93 bit". Bấm "Tạo lại" nhiều lần: lần nào cũng có chữ thường, chữ hoa và chữ số. Bật "Ký hiệu": luôn có ít nhất một ký hiệu.
- [ ] Độ dài 8 chỉ chữ thường: "Yếu · 37 bit"; độ dài 32 đủ bốn nhóm: "Rất mạnh". Hình tròn sau kính đổi tông, hình tròn ngoài kính thì không.
- [ ] Chỉ còn một ô nhóm được tích thì ô đó mờ, con trỏ hiện biểu tượng cấm và không bỏ tích được; tích thêm một ô khác thì ô kia dùng lại được.
- [ ] DevTools: thấy `style="--hue: 90deg"` trên `<section data-panel>` và Computed `backdrop-filter: blur(16px) hue-rotate(90deg)`. Sửa `--hue` thành `90` bằng tay: kính hết mờ (bẫy). Gỡ `group` khỏi `<li>`: dòng lịch sử bấm "Hiện" vẫn nhoè.
- [ ] Bàn phím: `Tab` qua nút, thanh trượt, ô tích đều có viền focus; `Space` tích ô; mũi tên đổi độ dài từng 1; `Enter` ở "Tạo lại" tạo mật khẩu mới; bấm "Hiện" bằng bàn phím thì focus không bị mất.
- [ ] Bật `prefers-reduced-motion: reduce` (DevTools, Rendering): đổi tông nền, thanh mạnh yếu, thông báo và việc hiện chữ lịch sử đều xảy ra ngay, không chạy dần.
- [ ] Tự hỏi: vì sao `Math.random` không hợp cho mật khẩu? Vì sao `buffer[0] % max` không dùng thẳng được? Vì sao `--hue: 0` chạy nhưng `--hue: 30` làm mất cả hiệu ứng mờ? Vì sao khi bấm "Hiện" ta không gọi lại `renderHistory()`?

## Thử thách thêm

1. Thêm chế độ "Cụm từ dễ nhớ": ghép 4 từ lấy ngẫu nhiên từ một mảng khoảng 30 từ, nối bằng dấu gạch ngang; số bit là `4 × Math.log2(số từ)`. Gợi ý class cho nút chuyển chế độ: `cursor-pointer rounded-lg px-3 py-1.5 text-sm font-semibold aria-pressed:bg-amber-400 aria-pressed:text-amber-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300`.
2. Sau khi sao chép, hẹn 30 giây rồi xoá clipboard (`navigator.clipboard.writeText('')`), và chỉ xoá nếu người dùng chưa sao chép thứ khác (lưu `Date.now()` lần sao chép gần nhất, so khi hẹn giờ nổ). Gợi ý class cho dòng báo "Sẽ tự xoá sau 30 giây": `text-xs text-amber-200/80 tabular-nums`.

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
		<title>Bài 033 - Trình tạo mật khẩu kính mờ</title>
		<link rel="stylesheet" href="style.css" />
	</head>
	<body>
		<main data-app class="app">
			<div aria-hidden="true" class="blob blob-rose"></div>
			<div aria-hidden="true" class="blob blob-sky"></div>
			<div aria-hidden="true" class="blob blob-amber"></div>
			<section data-panel class="panel">
				<h1 class="title">Tạo mật khẩu</h1>
				<p class="hint">Mật khẩu chỉ nằm trong bộ nhớ của trang, tải lại là mất.</p>
				<div class="result">
					<output data-password class="password"></output>
					<button type="button" data-generate class="button">Tạo lại</button>
					<button type="button" data-copy class="button">Sao chép</button>
				</div>
				<div class="meter-block">
					<div class="meter">
						<div data-bar data-score="0" class="bar"></div>
					</div>
					<p data-strength aria-live="polite" class="strength">Rất yếu</p>
				</div>
				<form data-form class="form">
					<label class="field">
						<span class="field-head">
							<span>Độ dài</span>
							<output data-length-text class="length-text">16</output>
						</span>
						<input type="range" name="length" data-length min="8" max="32" step="1" value="16" class="range" />
					</label>
					<fieldset class="types">
						<legend class="legend">Loại ký tự</legend>
						<div class="type-grid">
							<label class="check"><input type="checkbox" data-group value="lower" checked class="box" />Chữ thường</label>
							<label class="check"><input type="checkbox" data-group value="upper" checked class="box" />Chữ hoa</label>
							<label class="check"><input type="checkbox" data-group value="digit" checked class="box" />Chữ số</label>
							<label class="check"><input type="checkbox" data-group value="symbol" class="box" />Ký hiệu</label>
						</div>
					</fieldset>
					<label class="check"><input type="checkbox" data-similar checked class="box" />Bỏ ký tự dễ nhầm (0 O 1 l I)</label>
				</form>
				<p data-toast role="status" class="toast"></p>
				<section class="recent">
					<h2 class="recent-title">Gần đây</h2>
					<p data-empty class="empty">Chưa có mật khẩu cũ.</p>
					<ul data-history aria-label="Mật khẩu gần đây" class="history"></ul>
				</section>
			</section>
			<template data-item-template>
				<li data-item class="item">
					<span data-value class="item-value"></span>
					<button type="button" data-reveal aria-pressed="false" aria-label="Hiện mật khẩu" class="mini-button">Hiện</button>
					<button type="button" data-copy-history aria-label="Sao chép mật khẩu cũ" class="mini-button">Chép</button>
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

fieldset {
	border: 0;
	min-width: 0;
}

.app {
	position: relative;
	isolation: isolate;
	display: grid;
	min-height: 100vh;
	place-items: center;
	overflow: hidden;
	padding: 24px;
	background: #020617;
	color: #fff;
	font-family: ui-sans-serif, system-ui, sans-serif;
	line-height: 1.5;
}

.blob {
	position: absolute;
	z-index: -10;
	border-radius: 9999px;
}

.blob-rose {
	top: -64px;
	left: -64px;
	width: 288px;
	height: 288px;
	background: #f43f5e;
}

.blob-sky {
	top: 33.333333%;
	right: -40px;
	width: 256px;
	height: 256px;
	background: #0ea5e9;
}

.blob-amber {
	bottom: -80px;
	left: 25%;
	width: 320px;
	height: 320px;
	background: #fbbf24;
}

.panel {
	width: 100%;
	max-width: 448px;
	padding: 24px;
	border-radius: 24px;
	background: rgb(15 23 42 / 0.6);
	box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.3), 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1);
	backdrop-filter: blur(16px) hue-rotate(var(--hue));
	transition: backdrop-filter 500ms;
}

@supports (backdrop-filter: blur(1px)) {
	.panel {
		background: rgb(255 255 255 / 0.1);
	}
}

.title {
	font-size: 24px;
	line-height: 32px;
	font-weight: 700;
}

.hint {
	margin-top: 4px;
	font-size: 14px;
	line-height: 20px;
	color: rgb(255 255 255 / 0.7);
}

.result {
	display: flex;
	align-items: center;
	gap: 8px;
	margin-top: 20px;
	padding: 12px;
	border-radius: 12px;
	background: rgb(0 0 0 / 0.3);
}

.password {
	flex: 1;
	min-width: 0;
	font-family: ui-monospace, monospace;
	font-size: 18px;
	line-height: 28px;
	word-break: break-all;
	user-select: all;
}

.button {
	flex-shrink: 0;
	padding: 6px 12px;
	border-radius: 8px;
	background: rgb(255 255 255 / 0.15);
	font-size: 14px;
	line-height: 20px;
	font-weight: 600;
}

.button:hover,
.mini-button:hover {
	background: rgb(255 255 255 / 0.25);
}

.button:focus-visible,
.mini-button:focus-visible,
.range:focus-visible,
.box:focus-visible {
	outline: 2px solid #fcd34d;
	outline-offset: 2px;
}

.meter-block {
	margin-top: 16px;
}

.meter {
	height: 8px;
	overflow: hidden;
	border-radius: 9999px;
	background: rgb(255 255 255 / 0.15);
}

.bar {
	height: 100%;
	width: var(--pct);
	border-radius: 9999px;
	background: #fb7185;
	transition: width 300ms;
}

.bar[data-score="1"] {
	background: #fb923c;
}

.bar[data-score="2"] {
	background: #fbbf24;
}

.bar[data-score="3"] {
	background: #a3e635;
}

.bar[data-score="4"] {
	background: #34d399;
}

.strength {
	margin-top: 8px;
	font-size: 14px;
	line-height: 20px;
	font-variant-numeric: tabular-nums;
	color: rgb(255 255 255 / 0.8);
}

.form {
	display: grid;
	gap: 16px;
	margin-top: 24px;
}

.field {
	display: grid;
	gap: 4px;
	font-size: 14px;
	line-height: 20px;
}

.field-head {
	display: flex;
	justify-content: space-between;
}

.length-text {
	font-weight: 600;
	font-variant-numeric: tabular-nums;
}

.range,
.box {
	accent-color: #fbbf24;
}

.types {
	font-size: 14px;
	line-height: 20px;
}

.legend {
	margin-bottom: 8px;
	color: rgb(255 255 255 / 0.7);
}

.type-grid {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 8px;
}

.check {
	display: flex;
	align-items: center;
	gap: 8px;
	font-size: 14px;
	line-height: 20px;
	cursor: pointer;
}

.box {
	width: 16px;
	height: 16px;
}

.box:disabled {
	cursor: not-allowed;
}

.toast {
	height: 20px;
	margin-top: 16px;
	text-align: center;
	font-size: 14px;
	line-height: 20px;
	color: #fcd34d;
	opacity: 0;
	transition: opacity 150ms;
}

.toast[data-show] {
	opacity: 1;
}

.recent {
	margin-top: 16px;
}

.recent-title {
	font-size: 14px;
	line-height: 20px;
	font-weight: 600;
	color: rgb(255 255 255 / 0.7);
}

.empty {
	margin-top: 8px;
	font-size: 14px;
	line-height: 20px;
	color: rgb(255 255 255 / 0.5);
}

.history {
	display: grid;
	gap: 8px;
	margin-top: 8px;
}

.item {
	display: flex;
	align-items: center;
	gap: 8px;
	padding: 8px 12px;
	border-radius: 8px;
	background: rgb(0 0 0 / 0.2);
}

.item-value {
	flex: 1;
	min-width: 0;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	font-family: ui-monospace, monospace;
	font-size: 14px;
	line-height: 20px;
	filter: blur(8px);
	transition: filter 150ms;
}

.item[data-revealed] .item-value {
	filter: blur(0);
}

.mini-button {
	padding: 4px 8px;
	border-radius: 6px;
	background: rgb(255 255 255 / 0.15);
	font-size: 12px;
	line-height: 16px;
	font-weight: 600;
}

.mini-button[aria-pressed="true"] {
	background: #fbbf24;
	color: #451a03;
}

[hidden] {
	display: none;
}

@media (prefers-reduced-motion: reduce) {
	.panel,
	.bar,
	.toast,
	.item-value {
		transition: none;
	}
}
```

`solution/script.js`

```js
const SETS = {
	lower: 'abcdefghijklmnopqrstuvwxyz',
	upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
	digit: '0123456789',
	symbol: '!@#$%^&*()-_=+?'
};
const SIMILAR = '0O1lI';
const LABELS = ['Rất yếu', 'Yếu', 'Vừa', 'Mạnh', 'Rất mạnh'];
const LEVELS = [36, 60, 80, 110];
const MAX_HISTORY = 4;
const UINT32_RANGE = 4294967296;

const app = document.querySelector('[data-app]');
const panel = app.querySelector('[data-panel]');
const form = app.querySelector('[data-form]');
const output = app.querySelector('[data-password]');
const lengthInput = app.querySelector('[data-length]');
const lengthText = app.querySelector('[data-length-text]');
const groupBoxes = app.querySelectorAll('[data-group]');
const similarBox = app.querySelector('[data-similar]');
const bar = app.querySelector('[data-bar]');
const strengthText = app.querySelector('[data-strength]');
const toast = app.querySelector('[data-toast]');
const historyList = app.querySelector('[data-history]');
const emptyText = app.querySelector('[data-empty]');
const itemTemplate = app.querySelector('[data-item-template]');

const state = { length: 16, groups: {}, skipSimilar: true, password: '', history: [] };
let toastTimer = 0;

function randomInt(max) {
	const limit = Math.floor(UINT32_RANGE / max) * max;
	const buffer = new Uint32Array(1);
	do {
		crypto.getRandomValues(buffer);
	} while (buffer[0] >= limit);
	return buffer[0] % max;
}

function buildPools() {
	const pools = [];
	Object.keys(SETS).forEach(function (name) {
		if (!state.groups[name]) {
			return;
		}
		pools.push(Array.from(SETS[name]).filter(function (char) {
			return !state.skipSimilar || !SIMILAR.includes(char);
		}));
	});
	return pools;
}

function shuffle(items) {
	for (let i = items.length - 1; i > 0; i -= 1) {
		const j = randomInt(i + 1);
		[items[i], items[j]] = [items[j], items[i]];
	}
	return items;
}

function generatePassword() {
	const pools = buildPools();
	const all = pools.flat();
	const chars = pools.map(function (pool) {
		return pool[randomInt(pool.length)];
	});
	while (chars.length < state.length) {
		chars.push(all[randomInt(all.length)]);
	}
	return shuffle(chars).join('');
}

function measure() {
	const poolSize = buildPools().flat().length;
	const bits = Math.log2(poolSize) * state.length;
	const score = LEVELS.filter(function (limit) {
		return bits >= limit;
	}).length;
	return { bits: bits, score: score };
}

function readForm() {
	state.length = lengthInput.valueAsNumber;
	groupBoxes.forEach(function (box) {
		state.groups[box.value] = box.checked;
	});
	state.skipSimilar = similarBox.checked;
}

function render() {
	const result = measure();
	const checkedCount = Object.values(state.groups).filter(Boolean).length;
	output.textContent = state.password;
	lengthText.textContent = state.length;
	bar.dataset.score = result.score;
	bar.style.setProperty('--pct', (result.score + 1) * 20 + '%');
	strengthText.textContent = LABELS[result.score] + ' · ' + Math.floor(result.bits) + ' bit';
	panel.style.setProperty('--hue', result.score * 30 + 'deg');
	groupBoxes.forEach(function (box) {
		box.disabled = box.checked && checkedCount === 1;
	});
}

function renderHistory() {
	const rows = state.history.map(function (item, index) {
		const row = itemTemplate.content.firstElementChild.cloneNode(true);
		row.dataset.index = index;
		row.querySelector('[data-value]').textContent = item.value;
		row.toggleAttribute('data-revealed', item.revealed);
		row.querySelector('[data-reveal]').setAttribute('aria-pressed', String(item.revealed));
		return row;
	});
	historyList.replaceChildren(...rows);
	emptyText.hidden = rows.length > 0;
}

function showToast(message) {
	toast.textContent = message;
	toast.toggleAttribute('data-show', true);
	clearTimeout(toastTimer);
	toastTimer = setTimeout(function () {
		toast.toggleAttribute('data-show', false);
	}, 2000);
}

function copyText(text) {
	if (!navigator.clipboard) {
		showToast('Trình duyệt không cho sao chép');
		return;
	}
	navigator.clipboard.writeText(text).then(function () {
		showToast('Đã sao chép');
	}, function () {
		showToast('Không sao chép được');
	});
}

form.addEventListener('input', function () {
	readForm();
	state.password = generatePassword();
	render();
});

app.addEventListener('click', function (event) {
	const target = event.target;
	if (target.closest('[data-generate]')) {
		state.history.unshift({ value: state.password, revealed: false });
		state.history = state.history.slice(0, MAX_HISTORY);
		state.password = generatePassword();
		render();
		renderHistory();
		return;
	}
	if (target.closest('[data-copy]')) {
		copyText(state.password);
		return;
	}
	const row = target.closest('[data-item]');
	if (!row) {
		return;
	}
	const item = state.history[Number(row.dataset.index)];
	if (target.closest('[data-reveal]')) {
		item.revealed = !item.revealed;
		row.toggleAttribute('data-revealed', item.revealed);
		target.closest('[data-reveal]').setAttribute('aria-pressed', String(item.revealed));
	} else if (target.closest('[data-copy-history]')) {
		copyText(item.value);
	}
});

readForm();
state.password = generatePassword();
render();
renderHistory();
```

</details>

### Giải thích từng hàm

- `randomInt(max)`: trả số nguyên ngẫu nhiên từ 0 đến `max - 1`, không lệch xác suất. `UINT32_RANGE / max` chia 2³² cho `max`; `Math.floor(...)` làm tròn xuống; nhân lại `max` ra `limit`, bội số lớn nhất của `max` không vượt quá 2³². `new Uint32Array(1)` tạo mảng một số nguyên 32 bit không dấu. `crypto.getRandomValues(buffer)` điền số ngẫu nhiên an toàn vào mảng đó và trả lại chính mảng. `do { ... } while (buffer[0] >= limit)` chạy khối **ít nhất một lần** rồi lặp lại khi điều kiện còn đúng (khác `while` thường là kiểm tra điều kiện trước). `buffer[0] % max` lấy số dư của phép chia, tức số trong khoảng 0 đến `max - 1`.
- `buildPools()`: trả mảng các mảng ký tự, mỗi mảng là một nhóm đang bật. `Object.keys(SETS)` trả mảng tên khoá (`lower`, `upper`, ...); `forEach` chạy hàm cho từng tên; `return` sớm bỏ qua nhóm đang tắt (`!` là phủ định). `Array.from(chuỗi)` tách chuỗi thành mảng ký tự; `filter` giữ ký tự cho hàm trả `true`; `SIMILAR.includes(char)` trả `true` nếu chuỗi `SIMILAR` chứa ký tự đó; `||` trả vế trái nếu đúng, ngược lại vế phải, nên `!state.skipSimilar || !...` nghĩa là "không bỏ ký tự giống, hoặc ký tự này không nằm trong danh sách giống".
- `shuffle(items)`: xáo mảng tại chỗ theo Fisher–Yates và trả lại chính mảng. Chạy `i` từ cuối về 1, chọn `j` ngẫu nhiên trong `0..i`, đổi chỗ hai phần tử bằng gán phân rã `[a, b] = [b, a]` (vế phải tạo mảng tạm, vế trái gán ngược lại). `i -= 1` là `i = i - 1`.
- `generatePassword()`: trả chuỗi mật khẩu. `pools.flat()` làm phẳng mảng lồng nhau thành một mảng (bể gộp). `pools.map(function (pool) {...})` bốc một ký tự mỗi nhóm; `pool[randomInt(pool.length)]` lấy phần tử tại chỉ số ngẫu nhiên. `while (chars.length < state.length)` bốc thêm bằng `push` (thêm phần tử vào cuối) tới đủ độ dài. `shuffle(chars).join('')` xáo rồi nối mảng thành chuỗi, `''` là chuỗi nối rỗng.
- `measure()`: trả `{ bits, score }`. `Math.log2(x)` là logarit cơ số 2. `LEVELS.filter(function (limit) { return bits >= limit; }).length` đếm có bao nhiêu mốc `bits` đã vượt, chính là điểm 0 đến 4. Viết `{ bits: bits, score: score }` để tạo object nhỏ.
- `readForm()`: đọc giao diện vào `state`. `lengthInput.valueAsNumber` trả giá trị thanh trượt dưới dạng số (`.value` là chuỗi). `box.value` là thuộc tính `value` của ô tích, `box.checked` là `true`/`false`; `state.groups[box.value] = ...` ghi vào object theo khoá nằm trong biến.
- `render()`: vẽ lại phần thay đổi theo `state`. `Object.values(state.groups)` trả mảng giá trị của object; `.filter(Boolean)` truyền thẳng hàm `Boolean` làm hàm lọc, giữ lại giá trị "đúng" (không có `()` vì ta đưa tên hàm, không gọi nó). `textContent` ghi chữ. `bar.dataset.score = result.score` ghi thuộc tính `data-score` (số tự đổi thành chuỗi). `style.setProperty('--pct', ...)` và `style.setProperty('--hue', ... + 'deg')` ghi biến CSS; toán tử `+` giữa số và chuỗi nối thành chuỗi, ví dụ `90 + 'deg'` ra `'90deg'`. `Math.floor` làm tròn xuống. `box.disabled = box.checked && checkedCount === 1` khoá ô khi nó đang tích và là ô tích duy nhất (`&&` trả `true` khi cả hai vế cùng đúng; `===` so sánh chặt).
- `renderHistory()`: dựng lại danh sách từ `state.history`. `map(function (item, index) {...})` biến mỗi mục thành một thẻ (hàm nhận thêm tham số thứ hai là vị trí). `itemTemplate.content.firstElementChild.cloneNode(true)` sao chép thẻ đầu của `template`, `true` là sao chép cả phần tử con. `row.dataset.index = index` ghi `data-index`. `toggleAttribute('data-revealed', item.revealed)` có tham số thứ hai `force`: `true` thì thêm, `false` thì gỡ, thay vì đảo. `String(...)` đổi `true`/`false` thành chuỗi vì `aria-pressed` cần chữ. `replaceChildren(...rows)` thay toàn bộ phần tử con bằng các thẻ trong mảng; `...` trải mảng thành từng đối số. `emptyText.hidden = rows.length > 0` ẩn dòng "Chưa có mật khẩu cũ" khi đã có mục.
- `showToast(message)`: hiện thông báo rồi tự tắt. `clearTimeout(toastTimer)` huỷ hẹn giờ cũ (nếu không, lần bấm trước sẽ tắt thông báo mới quá sớm); `setTimeout(hàm, 2000)` hẹn chạy hàm sau 2000 ms và trả mã hẹn giờ để lần sau huỷ.
- `copyText(text)`: `navigator.clipboard` là đối tượng clipboard, vắng mặt ở trang không an toàn nên ta kiểm tra trước và thoát sớm bằng `return`. `navigator.clipboard.writeText(text)` ghi chuỗi vào clipboard và trả một **Promise** (lời hứa kết quả sẽ có sau). `.then(hàmThànhCông, hàmThấtBại)` nhận hai hàm: hàm đầu chạy khi ghi xong, hàm sau chạy khi bị từ chối (ví dụ người dùng chặn quyền).
- Hàm nghe `input` trên `form`: sự kiện `input` của thanh trượt và ô tích nổi bọt lên `form`, nên một trình nghe lo cho tất cả. Gọi `readForm()`, tạo mật khẩu mới rồi `render()`.
- Hàm nghe `click` trên `app`: `event.target.closest('[data-generate]')` đi ngược từ chỗ bấm lên tìm nút, trả `null` nếu không có; `unshift` thêm phần tử vào **đầu** mảng; `slice(0, MAX_HISTORY)` trả bản sao chỉ giữ 4 phần tử đầu; `return` sớm sau mỗi nhánh. `Number(row.dataset.index)` đổi chuỗi sang số để làm chỉ số mảng. `item.revealed = !item.revealed` đảo đúng sai. Nhánh `else if` chỉ chạy khi nhánh trước sai. Không gọi `renderHistory()` ở nhánh "Hiện" để focus không bị mất.
- Dòng cuối file: `readForm()`, tạo mật khẩu, `render()`, `renderHistory()` chạy một lần để trang có nội dung ngay khi mở. `state` khai báo bằng `const` nhưng sửa được các trường bên trong (`const` chỉ cấm gán lại biến); `toastTimer` dùng `let` vì ta gán lại.

### Đối chiếu Tailwind của bạn với CSS trong lời giải

| Class Tailwind của bạn | Dòng CSS trong `style.css` |
|---|---|
| `backdrop-blur-lg backdrop-hue-rotate-(--hue)` trên `<section data-panel>` | `.panel { backdrop-filter: blur(16px) hue-rotate(var(--hue)); }` |
| `transition-[backdrop-filter] duration-500` (sẵn) | `.panel { transition: backdrop-filter 500ms; }` |
| `bg-slate-900/60 supports-[backdrop-filter]:bg-white/10 inset-ring-1 inset-ring-white/30 shadow-xl` (sẵn) | `.panel { background: ...; box-shadow: inset 0 0 0 1px ..., 0 20px 25px -5px ... }` và khối `@supports` |
| `select-all break-all` trên `<output data-password>` | `.password { user-select: all; word-break: break-all; }` |
| `group` trên `<li>`, `blur-sm group-data-revealed:blur-none` trên `<span data-value>` | `.item-value { filter: blur(8px); } .item[data-revealed] .item-value { filter: blur(0); }` |
| `w-(--pct)`, `data-[score=3]:bg-lime-400` (sẵn) | `.bar { width: var(--pct); } .bar[data-score="3"] { background: #a3e635; }` |
| `opacity-0 data-show:opacity-100` (sẵn) | `.toast { opacity: 0; } .toast[data-show] { opacity: 1; }` |
| `aria-pressed:bg-amber-400 aria-pressed:text-amber-950` (sẵn) | `.mini-button[aria-pressed="true"] { background: #fbbf24; color: #451a03; }` |
| `motion-reduce:transition-none` | `@media (prefers-reduced-motion: reduce) { .panel, .bar, .toast, .item-value { transition: none; } }` |
