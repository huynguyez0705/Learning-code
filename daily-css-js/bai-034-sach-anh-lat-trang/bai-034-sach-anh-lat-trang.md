# Bài 034: Sách ảnh du lịch lật trang, fetch JSON, async/await và history.pushState

Ngày học 15, bài 1/1, cấp 3, chủ đề CSS: 3D cơ bản (ứng dụng sách ảnh du lịch), độ khó ★★★★, thời gian ước tính 45 phút.

> **Bài này phải chạy qua server** vì dùng `fetch` đọc file JSON: trong `daily-css-js` chạy `python -m http.server`, rồi mở `http://localhost:8000/bai-034-sach-anh-lat-trang/starter/index.html` (mở bằng `file://` thì `fetch` bị chặn và bạn sẽ thấy khung báo lỗi, đó cũng là một cách thử nhánh `catch`). Đồng thời chạy `npm run dev` trong `D:\VSCODE\Learning-code\daily-css-js`. Bạn làm bằng **Tailwind CSS v4**; `starter/script.js` đang rỗng, `starter/trang.json` đã có sẵn dữ liệu. Lời giải trong `solution/` dùng CSS thuần với `style.css` (cũng cần server vì có `fetch`).
>
> **Lưu dữ liệu:** bài này **không** lưu gì. Dữ liệu sách nằm trong `trang.json`; trang đang xem được giữ trên **địa chỉ URL** (`?trang=2`), nên tải lại trang vẫn đúng chỗ đang đọc, nhưng không có `localStorage` hay cookie.

## Mục tiêu

- Tải `trang.json` bằng `fetch` trong hàm `async`, dùng `await`, kiểm tra `response.ok`, và bọc trong `try`/`catch` để hiện khung lỗi cùng nút "Thử lại" khi tải hỏng (thử bằng cách đổi tên file hoặc mở bằng `file://`).
- Dựng sách 5 tờ (10 mặt) từ dữ liệu bằng `template`; mỗi tờ lật quanh gáy sách bằng `data-turned` với `-rotate-y-180`, mặt sau dùng `backface-hidden`.
- Giữ trang đang xem trên URL bằng `URLSearchParams` và `history.pushState`: mỗi lần lật thêm một mục lịch sử, nút Back và Forward của trình duyệt lật sách đúng chỗ nhờ sự kiện `popstate`; `?trang=abc` hoặc `?trang=99` không làm hỏng sách.
- Tự gặp và tự chữa **hai cái bẫy 3D**: thiếu `transform-3d` ở cha thì tờ cuối nằm trên cùng, và độ sâu `translate-z` cố định thì chồng trang bên trái sai thứ tự.
- Điều khiển bằng nút và mũi tên `←` `→`, tắt chuyển động khi bật `prefers-reduced-motion`.

## Kết quả mong đợi

Nền xanh đen, tiêu đề "Sổ ảnh Đà Lạt" và một dòng trạng thái ("Bìa trước", "Trang 2 – 3 / 10", "Bìa sau"). Giữa trang là cuốn sách tỉ lệ 4:3 mở ra thành hai trang giấy màu kem, mỗi trang có một dải ảnh gradient, tiêu đề, đoạn chữ và số trang. Lúc đầu sách đóng: chỉ thấy bìa trước ở nửa phải. Bấm "Trang sau →" thì tờ trên cùng bật sang trái quanh gáy sách trong 0,7 giây, để lộ mặt sau của nó ở bên trái và tờ kế tiếp ở bên phải. Bấm Back của trình duyệt thì sách lật ngược lại. Nút bị mờ khi đã ở bìa đầu hoặc bìa cuối.

## Tư duy

**`fetch` trả về lời hứa (Promise), không trả về dữ liệu.** Gửi yêu cầu tới server mất thời gian, nên `fetch(url)` trả ngay một Promise: "tôi sẽ có kết quả sau". `await` làm hàm `async` **tạm dừng** tại dòng đó cho tới khi Promise xong, rồi lấy kết quả ra, trong lúc đó trang vẫn chạy bình thường. Ví dụ đời thường: bạn gọi món, quán đưa cái thẻ rung (Promise); bạn ngồi chờ, thẻ rung (`await` xong) thì đi lấy món.

**Hai lần chờ, và `fetch` không báo lỗi khi gặp 404.** `await fetch(...)` chờ **phần đầu** của phản hồi (mã trạng thái), `await response.json()` chờ **phần thân** rồi phân tích JSON. Địa chỉ sai tên thì server vẫn trả về một phản hồi (mã 404), `fetch` **không** ném lỗi; nó chỉ ném khi mạng hỏng hoặc bị chặn (như `file://`). Vì vậy phải tự kiểm tra `response.ok` (đúng khi mã từ 200 đến 299) và tự `throw` lỗi.

**`try`/`catch` biến lỗi thành giao diện.** Mọi lỗi ném ra trong khối `try` (kể cả lỗi của `await`) nhảy sang `catch`. Ta dùng nó để đặt `data-state="error"`, hiện khung lỗi và nút "Thử lại", thay vì để người dùng nhìn một trang trống.

**URL là một phần trạng thái.** Muốn gửi cho bạn bè đường dẫn đang ở trang 4? Đặt trang vào URL. `history.pushState(state, '', url)` **đổi địa chỉ và thêm một mục lịch sử mà không tải lại trang**. Điều dễ nhầm: `pushState` **không** phát sự kiện `popstate`. `popstate` chỉ nổ khi người dùng bấm Back hoặc Forward (hoặc gọi `history.back()`); lúc đó URL đã đổi sẵn và bạn tự đọc lại URL để vẽ lại giao diện. Vì thế `goTo(page, shouldPush)` có tham số thứ hai: bấm nút thì ghi lịch sử, còn xử lý `popstate` thì **không** ghi nữa (ghi nữa là Back bị kẹt vòng lặp).

**Cái bẫy 3D thứ nhất: không có ngữ cảnh 3D thì `translate-z` vô nghĩa.** Mặc định mỗi phần tử con của một thẻ được vẽ **phẳng**, theo thứ tự xuất hiện trong HTML: tờ vẽ sau nằm đè lên tờ vẽ trước. Sách có tờ 0 (bìa) ở đầu và tờ 4 (bìa sau) ở cuối, nên **tờ cuối nằm trên cùng**: mở trang là thấy "Chợ đêm" thay vì bìa. Đặt `transform-3d` (`transform-style: preserve-3d`) lên `[data-book]` thì các tờ được xếp theo **độ sâu thật** trên trục z, và `translate-z-(--z)` mới có tác dụng. Đây giống bài 010 (thiếu `transform-3d` làm chữ ngược), nhưng ở cấp **cha chứa nhiều con**.

**Cái bẫy 3D thứ hai: thứ tự xếp chồng đảo ngược khi tờ lật sang trái.** Bên phải, tờ 0 phải ở trên tờ 1: tờ 0 gần người xem hơn (`--z` lớn nhất). Nhưng khi tờ 0 đã lật sang trái, tờ lật **sau** (tờ 1) phải nằm **trên** tờ 0: giống chồng giấy đặt xuống bàn, tờ đặt sau nằm trên. Nếu độ sâu cứ cố định, bấm "Trang sau" hai lần thì bên trái vẫn thấy mặt sau của tờ 0 (tờ 1 bị chôn dưới). Chữa: khi `data-turned`, đổi sang độ sâu khác `--zt = vị trí + 1`, càng về sau càng gần người xem. Vì `transition-transform` cũng chuyển cả thuộc tính `translate`, độ sâu đổi mượt cùng lúc với cú lật nên không bị giật.

**Giá trị biến phải có đơn vị.** JS ghi `--z` là `'6px'`, không phải số trần `6`, vì `translate-z` cần một độ dài (cùng lý do với cái bẫy `deg` ở bài 033).

## Phân chia trách nhiệm CSS và JS

| Tailwind (CSS) | JS |
|---|---|
| `origin-left transform-3d transition-transform duration-700 data-turned:-rotate-y-180` tờ lật quanh gáy | `node.toggleAttribute('data-turned', index < state.current)` |
| `backface-hidden`, `rotate-y-180` ở mặt sau: mỗi tờ hai mặt | Dựng sách từ `template`, điền chữ bằng `textContent` |
| `transform-3d` ở `[data-book]` và `translate-z-(--z) data-turned:translate-z-(--zt)` xếp chồng theo độ sâu | `node.style.setProperty('--z', ... + 'px')` và `'--zt'` |
| `data-[tone=sky]:from-sky-300 data-[tone=sky]:to-sky-600` màu ảnh | `photo.dataset.tone = data.tone` |
| `hidden group-data-[state=error]:flex` khung lỗi | `app.dataset.state = 'loading' / 'ready' / 'error'` |
| `disabled:opacity-40` nút ở hai đầu sách | `prevButton.disabled = state.current === 0` |

JS không thêm hoặc gỡ class, không đặt `style.transform` hay `style.zIndex`, không tìm phần tử bằng class (chỉ `data-*`), không tự tính vị trí 3D. Chỉ ghi **trạng thái**: trang hiện tại, `data-turned`, `data-state`, và hai biến `--z`, `--zt`.

## Ôn lại

- Bài 010 (`bai-010-the-tu-vung-lat`): `transform-3d`, `backface-hidden`, `rotate-y-180` cho hai mặt của một thẻ.
- Bài 018 (`bai-018-ket-sat-ma-pin`): `origin-left` làm bản lề, `data-open:-rotate-y-110`, `transition-transform`.
- Bài 011 (`bai-011-xem-can-ho-3d`) và bài 019 (`bai-019-xuc-xac-3d`): `perspective-distant`, `translate-z-*`, bẫy thiếu `transform-3d` ở tầng giữa.
- Bài 013 (`bai-013-dat-ban-nha-hang`) và bài 009 (`bai-009-quiz-kinh-mo`): `template` + `cloneNode(true)`, `replaceChildren`.
- Bài 007 (`bai-007-the-thoi-tiet`): `Number.isInteger`; bài 015 (`bai-015-theo-doi-uong-nuoc`): `style.setProperty` ghi biến CSS; bài 023 (`bai-023-lich-tap-luyen`): `data-[...]:` đổi gradient.

## Gợi ý từng bước

> Starter đã điền sẵn: nền `group` tối với tiêu đề, dòng trạng thái, khung lỗi (`hidden group-data-[state=error]:flex`), hai nút điều hướng (`disabled`, `disabled:opacity-40`, `focus-visible:outline-*`), khung `perspective-distant` bọc cuốn sách, và `<template>` một tờ giấy với mọi thứ **trừ độ sâu**: `origin-left transform-3d transition-transform duration-700 motion-reduce:transition-none data-turned:-rotate-y-180`, hai mặt `backface-hidden` (mặt sau thêm `rotate-y-180`) và dải ảnh gradient theo `data-[tone=...]:`. Phần bạn tự làm: **độ sâu 3D** (`transform-3d` ở `[data-book]`, `translate-z-(--z)` rồi `data-turned:translate-z-(--zt)` ở tờ giấy), có hai cái bẫy. Mức gợi ý ở cấp 3 (bài này bớt một mức nên rất ít): mỗi bước chỉ nêu mục tiêu, tên API và cách kiểm tra.

1. **Đọc HTML và dữ liệu.** **Bạn làm:** không có, bước này đã điền sẵn hết. Đọc các `data-*`: `data-app` (có `data-state`), `data-status`, `data-error`, `data-error-text`, `data-retry`, `data-book`, `data-prev`, `data-next`, và `<template data-sheet-template>` với `data-sheet`, hai mặt `data-face="front"` và `data-face="back"` (mỗi mặt có `data-photo`, `data-title`, `data-text`, `data-number`). Mở `trang.json`: mảng `cacTo`, mỗi tờ có `truoc` và `sau`, mỗi mặt có `tieuDe`, `noiDung`, `tone`. Kiểm tra: mở trang thấy tiêu đề, dòng "Đang tải sách..." và hai nút mờ; chưa có cuốn sách nào.

2. **JS: tải dữ liệu.** **Bạn làm:** toàn bộ JS. Mục tiêu: hàm `async function loadSheets()` đặt `app.dataset.state = 'loading'`, rồi trong `try` dùng `await fetch('trang.json')`, ném lỗi nếu `!response.ok`, `await response.json()` lấy dữ liệu và gán `data.cacTo` vào `state.sheets`; `catch (error)` thì ghi `error.message` vào `[data-error-text]` và đặt `data-state="error"`. Gọi `loadSheets()` ở cuối file. API mới: `fetch(url)` gửi yêu cầu và trả Promise của `Response`; `response.ok` là `true` khi mã trạng thái 200–299; `response.json()` đọc thân phản hồi và phân tích JSON (cũng trả Promise); `async function` luôn trả Promise và cho phép `await` bên trong. Kiểm tra: ở Console gõ `state.sheets.length` được 5. Đổi tên file trong `fetch` thành `'sai.json'`: khung lỗi hiện kèm "mã 404"; sửa lại. Mở bằng `file://` cũng ra khung lỗi.

3. **JS: dựng sách từ template.** **Bạn làm:** toàn bộ JS. Mục tiêu: hàm `buildBook()` dùng `state.sheets.map`, với mỗi tờ `sheetTemplate.content.firstElementChild.cloneNode(true)`, điền hai mặt bằng một hàm chung `fillFace(face, data, number)` (gán `dataset.tone` và `textContent`; mặt trước là số `index * 2 + 1`, mặt sau `index * 2 + 2`), ghi `--z` bằng `(tổng - vị trí) + 'px'` và `--zt` bằng `(vị trí + 1) + 'px'` (nhớ **đơn vị `px`**), rồi `book.replaceChildren(...nodes)`. Gọi `buildBook()` sau khi tải xong. Kiểm tra: Elements thấy 5 thẻ `<article data-sheet>` trong `[data-book]`, mỗi thẻ có `style="--z: 5px; --zt: 1px"` (số thay đổi theo tờ). Lúc này các tờ chồng lên nhau theo thứ tự HTML (tờ cuối nằm trên cùng) vì chưa có độ sâu 3D; hãy xem tiếp bước 5.

4. **JS: trạng thái trang, hàm `render` và URL.** **Bạn làm:** toàn bộ JS. Mục tiêu: `state = { sheets: [], current: 0 }` với `current` là số tờ đã lật (0 đến 5). Viết `clampPage(value)` (không phải số nguyên thì trả 0, ngược lại kẹp vào khoảng 0 đến 5 bằng `Math.min`/`Math.max`), `readPageFromUrl()` dùng `new URLSearchParams(location.search).get('trang')` rồi `Number(...)` và `clampPage`, hàm `render()` bật `toggleAttribute('data-turned', index < state.current)` cho từng tờ, khoá hai nút ở hai đầu (`disabled`), ghi dòng trạng thái ("Bìa trước", "Trang 2 – 3 / 10", "Bìa sau"). Trong `loadSheets`, sau `buildBook()` đặt `state.current = readPageFromUrl()`, gọi `render()`, rồi `data-state="ready"`. API mới: `location.search` là phần sau dấu `?` của URL (ví dụ `'?trang=2'`); `new URLSearchParams(chuỗi)` tách chuỗi truy vấn thành cặp khoá/giá trị, `.get('trang')` trả chuỗi hoặc `null` nếu thiếu khoá. Kiểm tra: mở `index.html?trang=3` thì 3 tờ đầu đã lật sang trái và dòng trạng thái là "Trang 6 – 7 / 10"; `?trang=abc` và `?trang=99` không gây lỗi (về bìa trước, bìa sau).

5. **CSS: độ sâu 3D (hai cái bẫy).** **Bạn làm:** thêm `translate-z-(--z)` vào `<article data-sheet>` trong `<template>` và `transform-3d` vào `<div data-book>`; sau khi nhìn thấy bẫy thứ hai mới thêm `data-turned:translate-z-(--zt)` vào cùng `<article>`. Làm lần lượt:
   - **Chỉ thêm `translate-z-(--z)`** rồi tải lại. Dừng lại và nhìn: tờ nằm trên cùng là **tờ cuối** ("Chợ đêm"), không phải bìa. `translate-z` chưa có tác dụng gì vì cha chưa tạo ngữ cảnh 3D; trình duyệt vẽ tờ sau đè lên tờ trước.
   - **Thêm `transform-3d` vào `[data-book]`.** Bìa "Đà Lạt ba ngày" hiện lên đúng. Bấm "Trang sau →" **hai lần** (hoặc mở `?trang=2`): bên trái đang là mặt sau của tờ đầu ("Lịch trình"), trong khi đáng ra phải thấy "Mẹo nhỏ" (mặt sau của tờ thứ hai). Tờ thứ hai bị chôn dưới.
   - **Thêm `data-turned:translate-z-(--zt)`.** Bên trái giờ hiện đúng "Mẹo nhỏ". Lật tiếp: trang bên trái luôn là mặt sau của tờ vừa lật.

   Kiểm tra bằng DevTools: bật tạm `[data-book]` bỏ `transform-3d` để thấy sách "xẹp" trở lại; chọn một tờ, tab Computed xem `translate` đổi từ `0px 0px 5px` sang `0px 0px 1px` khi có `data-turned`.

6. **JS: lật trang, nút và `pushState`.** **Bạn làm:** toàn bộ JS. Mục tiêu: hàm `goTo(page, shouldPush)`: kẹp bằng `clampPage`, thoát sớm nếu không đổi, gán `state.current`, nếu `shouldPush` thì `history.pushState({ page: next }, '', '?' + params.toString())` với `params = new URLSearchParams({ trang: next })`, rồi `render()`. Uỷ quyền `click` trên `app`: `event.target.closest('[data-next]')` thì `goTo(state.current + 1, true)`, `[data-prev]` thì lùi một, `[data-retry]` thì gọi lại `loadSheets()`. API mới: `history.pushState(state, tiêu đề, url)` đổi URL và thêm một mục vào lịch sử **mà không tải lại trang** (tham số thứ hai là tiêu đề, trình duyệt bỏ qua, truyền `''`); `new URLSearchParams(object)` dựng chuỗi truy vấn từ object, `.toString()` ra `'trang=2'`. Kiểm tra: bấm "Trang sau →" thì tờ lật 0,7 giây và URL đổi thành `?trang=1` mà trang không nhấp nháy tải lại; lật 3 lần rồi nhìn lịch sử của trình duyệt có thêm mục. Bấm Back lúc này thì URL lùi nhưng sách chưa lật (cần bước 7).

7. **JS: nút Back/Forward, bàn phím và thử lại.** **Bạn làm:** toàn bộ JS. Mục tiêu: `window.addEventListener('popstate', ...)` gọi `goTo(readPageFromUrl(), false)` (**không** ghi lịch sử nữa), và `keydown` trên `document` cho `ArrowRight`/`ArrowLeft` (chỉ khi `app.dataset.state === 'ready'`). API mới: sự kiện `popstate` chỉ nổ khi người dùng bấm Back/Forward (hoặc `history.back()`), **không** nổ khi bạn gọi `pushState`. Kiểm tra: lật 3 tờ rồi bấm Back ở trình duyệt thì sách lật ngược từng tờ, bấm Forward thì lật tới lại; `Tab` tới nút rồi `Enter`; nhấn `←` `→` trên trang; sách không lật khi đang `error`. Đổi tên file trong `fetch` thành `'sai.json'` rồi bấm "Thử lại" sau khi sửa lại tên: sách xuất hiện mà không cần tải lại trang.

### Bảng tra nhanh Tailwind và CSS

| Tailwind | CSS tương đương |
|---|---|
| `perspective-distant` | `perspective: 1200px` |
| `transform-3d` | `transform-style: preserve-3d` |
| `origin-left` | `transform-origin: left` |
| `backface-hidden` | `backface-visibility: hidden` |
| `rotate-y-180`, `data-turned:-rotate-y-180` | `transform: rotateY(180deg)`, `.sheet[data-turned] { transform: rotateY(-180deg) }` |
| `translate-z-(--z)`, `data-turned:translate-z-(--zt)` | `translate: 0 0 var(--z)`, `.sheet[data-turned] { translate: 0 0 var(--zt) }` |
| `transition-transform duration-700` | `transition: transform 700ms, translate 700ms` (kèm hàm thời gian mặc định của Tailwind) |
| `left-1/2 w-1/2 h-full` | `left: 50%; width: 50%; height: 100%` |
| `aspect-[4/3]` | `aspect-ratio: 4 / 3` |
| `hidden group-data-[state=error]:flex` | `.error { display: none } .app[data-state="error"] .error { display: flex }` |
| `data-[tone=sky]:from-sky-300 data-[tone=sky]:to-sky-600` | `.photo[data-tone="sky"] { background-image: linear-gradient(to bottom right, #7dd3fc, #0284c7) }` |
| `motion-reduce:transition-none` | `@media (prefers-reduced-motion: reduce) { .sheet { transition: none } }` |

## Tự kiểm tra

- [ ] Mở trang: có dòng "Bìa trước", nút "← Trang trước" mờ và không bấm được; bấm "Trang sau →" thì tờ đầu lật sang trái quanh gáy sách, trang bên trái là mặt sau (chữ không bị ngược), bên phải là tờ kế tiếp. Lật tới "Bìa sau" thì nút "Trang sau →" mờ.
- [ ] Mở `?trang=3`, `?trang=abc`, `?trang=99`: lần lượt ra "Trang 6 – 7 / 10", "Bìa trước", "Bìa sau", không có lỗi đỏ trong Console. Lật rồi bấm Back và Forward của trình duyệt: sách lật đúng, mỗi lần bấm "Trang sau" thêm đúng một mục lịch sử.
- [ ] Đổi tên file trong `fetch` hoặc mở bằng `file://`: hiện khung lỗi hồng với nút "Thử lại", hai nút lật bị mờ, phím mũi tên không làm gì. Sửa lại, bấm "Thử lại": sách hiện.
- [ ] DevTools: bỏ `transform-3d` khỏi `[data-book]` thì tờ cuối nằm trên cùng; bỏ `data-turned:translate-z-(--zt)` rồi lật hai lần thì bên trái sai trang (bẫy); sửa `--z` thành `5` (thiếu `px`) bằng tay thì xem tờ đó mất độ sâu.
- [ ] Bàn phím: `Tab` qua nút "Trang trước", "Trang sau" có viền focus; `Enter` hoặc `Space` lật trang; `←` `→` lật trang; sau khi lật bằng phím, focus không bị mất khỏi nút.
- [ ] Bật `prefers-reduced-motion: reduce` (DevTools, Rendering): tờ giấy đổi trang ngay lập tức, không xoay.
- [ ] Tự hỏi: vì sao `fetch` với địa chỉ sai tên không nhảy vào `catch` nếu bạn quên kiểm tra `response.ok`? Vì sao `pushState` không làm `popstate` nổ, và vì sao trong `popstate` ta gọi `goTo(..., false)`? Vì sao thiếu `transform-3d` ở cha làm tờ cuối nằm trên cùng, còn sau khi thêm vẫn cần `--zt` riêng cho trạng thái đã lật?

## Thử thách thêm

1. Cho phép bấm thẳng vào mép tờ đã lật (bên trái) để lùi, và bấm vào tờ bên phải để tiến, bằng uỷ quyền `click` với `closest('[data-sheet]')` và `dataset.index`. Gợi ý class: `cursor-pointer` cho `[data-sheet]`, và một vệt tối ở gáy sách bằng một thẻ `pointer-events-none absolute inset-y-0 left-1/2 w-6 -translate-x-1/2 bg-linear-to-r from-transparent via-black/20 to-transparent`.
2. Tải **hai file cùng lúc** bằng `Promise.all([fetch('trang.json'), fetch('ghi-chu.json')])` (tự tạo `ghi-chu.json` chứa một câu ghi chú cho từng tờ) rồi `await Promise.all(responses.map(function (r) { return r.json(); }))`. Thêm `AbortController` cho nút "Thử lại": `const controller = new AbortController(); fetch(url, { signal: controller.signal })` và gọi `controller.abort()` trước khi tải lần mới. Gợi ý class cho dòng ghi chú: `text-sm italic text-amber-200`.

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
		<title>Bài 034 - Sách ảnh lật trang</title>
		<link rel="stylesheet" href="style.css" />
	</head>
	<body>
		<main data-app data-state="loading" class="app">
			<header class="header">
				<h1 class="title">Sổ ảnh Đà Lạt</h1>
				<p data-status role="status" class="status">Đang tải sách...</p>
			</header>
			<div data-error role="alert" class="error">
				<p data-error-text class="error-text"></p>
				<button type="button" data-retry class="button">Thử lại</button>
			</div>
			<div class="stage">
				<div data-book class="book"></div>
			</div>
			<nav aria-label="Lật trang" class="controls">
				<button type="button" data-prev disabled class="button">← Trang trước</button>
				<button type="button" data-next disabled class="button">Trang sau →</button>
			</nav>
			<template data-sheet-template>
				<article data-sheet class="sheet">
					<section data-face="front" class="face face-front">
						<div data-photo class="photo"></div>
						<h2 data-title class="face-title"></h2>
						<p data-text class="face-text"></p>
						<span data-number class="face-number"></span>
					</section>
					<section data-face="back" class="face face-back">
						<div data-photo class="photo"></div>
						<h2 data-title class="face-title"></h2>
						<p data-text class="face-text"></p>
						<span data-number class="face-number"></span>
					</section>
				</article>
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

button {
	font: inherit;
	color: inherit;
	background: none;
	border: 0;
	cursor: pointer;
}

h1,
h2 {
	font-size: inherit;
	font-weight: inherit;
}

.app {
	display: flex;
	min-height: 100vh;
	flex-direction: column;
	align-items: center;
	gap: 24px;
	padding: 24px;
	background: #0f172a;
	color: #fff;
	font-family: ui-sans-serif, system-ui, sans-serif;
	line-height: 1.5;
}

.header {
	text-align: center;
}

.title {
	font-size: 24px;
	line-height: 32px;
	font-weight: 700;
}

.status {
	margin-top: 4px;
	font-size: 14px;
	line-height: 20px;
	color: #cbd5e1;
	font-variant-numeric: tabular-nums;
}

.error {
	display: none;
	align-items: center;
	gap: 12px;
	padding: 12px 16px;
	border-radius: 8px;
	background: rgb(244 63 94 / 0.2);
	color: #ffe4e6;
}

.app[data-state="error"] .error {
	display: flex;
}

.stage {
	width: 100%;
	max-width: 512px;
	perspective: 1200px;
}

.book {
	position: relative;
	width: 100%;
	aspect-ratio: 4 / 3;
	transform-style: preserve-3d;
}

.sheet {
	position: absolute;
	top: 0;
	left: 50%;
	width: 50%;
	height: 100%;
	transform-origin: left;
	transform-style: preserve-3d;
	translate: 0 0 var(--z);
	transition: transform 700ms cubic-bezier(0.4, 0, 0.2, 1), translate 700ms cubic-bezier(0.4, 0, 0.2, 1);
}

.sheet[data-turned] {
	transform: rotateY(-180deg);
	translate: 0 0 var(--zt);
}

.face {
	position: absolute;
	inset: 0;
	display: flex;
	flex-direction: column;
	gap: 8px;
	overflow: hidden;
	padding: 16px;
	background: #fffbeb;
	color: #1e293b;
	box-shadow: 0 0 0 1px rgb(15 23 42 / 0.1);
	backface-visibility: hidden;
}

.face-front {
	border-radius: 0 12px 12px 0;
}

.face-back {
	border-radius: 12px 0 0 12px;
	transform: rotateY(180deg);
}

.photo {
	height: 96px;
	flex-shrink: 0;
	border-radius: 8px;
	background-image: linear-gradient(to bottom right, #cbd5e1, #64748b);
}

.photo[data-tone="sky"] {
	background-image: linear-gradient(to bottom right, #7dd3fc, #0284c7);
}

.photo[data-tone="amber"] {
	background-image: linear-gradient(to bottom right, #fcd34d, #f97316);
}

.photo[data-tone="emerald"] {
	background-image: linear-gradient(to bottom right, #6ee7b7, #0d9488);
}

.photo[data-tone="rose"] {
	background-image: linear-gradient(to bottom right, #fda4af, #db2777);
}

.face-title {
	font-size: 16px;
	line-height: 24px;
	font-weight: 700;
}

.face-text {
	font-size: 14px;
	line-height: 1.625;
}

.face-number {
	margin-top: auto;
	font-size: 12px;
	line-height: 16px;
	color: #64748b;
	font-variant-numeric: tabular-nums;
}

.controls {
	display: flex;
	gap: 12px;
}

.button {
	padding: 8px 16px;
	border-radius: 8px;
	background: #fbbf24;
	color: #451a03;
	font-weight: 600;
}

.button:hover {
	background: #fcd34d;
}

.button:focus-visible {
	outline: 2px solid #fde68a;
	outline-offset: 2px;
}

.button:disabled {
	cursor: not-allowed;
	opacity: 0.4;
}

@media (prefers-reduced-motion: reduce) {
	.sheet {
		transition: none;
	}
}
```

`solution/script.js`

```js
const DATA_URL = 'trang.json';

const app = document.querySelector('[data-app]');
const book = app.querySelector('[data-book]');
const status = app.querySelector('[data-status]');
const errorText = app.querySelector('[data-error-text]');
const prevButton = app.querySelector('[data-prev]');
const nextButton = app.querySelector('[data-next]');
const sheetTemplate = app.querySelector('[data-sheet-template]');

const state = { sheets: [], current: 0 };

function clampPage(value) {
	if (!Number.isInteger(value)) {
		return 0;
	}
	return Math.min(Math.max(value, 0), state.sheets.length);
}

function readPageFromUrl() {
	const params = new URLSearchParams(location.search);
	return clampPage(Number(params.get('trang')));
}

function describePage() {
	const total = state.sheets.length;
	if (state.current === 0) {
		return 'Bìa trước';
	}
	if (state.current === total) {
		return 'Bìa sau';
	}
	return 'Trang ' + state.current * 2 + ' – ' + (state.current * 2 + 1) + ' / ' + total * 2;
}

function fillFace(face, data, number) {
	face.querySelector('[data-photo]').dataset.tone = data.tone;
	face.querySelector('[data-title]').textContent = data.tieuDe;
	face.querySelector('[data-text]').textContent = data.noiDung;
	face.querySelector('[data-number]').textContent = number;
}

function buildBook() {
	const total = state.sheets.length;
	const nodes = state.sheets.map(function (sheet, index) {
		const node = sheetTemplate.content.firstElementChild.cloneNode(true);
		node.dataset.index = index;
		node.style.setProperty('--z', total - index + 'px');
		node.style.setProperty('--zt', index + 1 + 'px');
		fillFace(node.querySelector('[data-face="front"]'), sheet.truoc, index * 2 + 1);
		fillFace(node.querySelector('[data-face="back"]'), sheet.sau, index * 2 + 2);
		return node;
	});
	book.replaceChildren(...nodes);
}

function render() {
	book.querySelectorAll('[data-sheet]').forEach(function (node, index) {
		node.toggleAttribute('data-turned', index < state.current);
	});
	prevButton.disabled = state.current === 0;
	nextButton.disabled = state.current === state.sheets.length;
	status.textContent = describePage();
}

function goTo(page, shouldPush) {
	const next = clampPage(page);
	if (next === state.current) {
		return;
	}
	state.current = next;
	if (shouldPush) {
		const params = new URLSearchParams({ trang: next });
		history.pushState({ page: next }, '', '?' + params.toString());
	}
	render();
}

async function loadSheets() {
	app.dataset.state = 'loading';
	status.textContent = 'Đang tải sách...';
	try {
		const response = await fetch(DATA_URL);
		if (!response.ok) {
			throw new Error('máy chủ trả về mã ' + response.status);
		}
		const data = await response.json();
		state.sheets = data.cacTo;
		buildBook();
		state.current = readPageFromUrl();
		render();
		app.dataset.state = 'ready';
	} catch (error) {
		errorText.textContent = 'Không tải được sách: ' + error.message;
		status.textContent = 'Tải sách thất bại.';
		app.dataset.state = 'error';
	}
}

app.addEventListener('click', function (event) {
	if (event.target.closest('[data-next]')) {
		goTo(state.current + 1, true);
	}
	if (event.target.closest('[data-prev]')) {
		goTo(state.current - 1, true);
	}
	if (event.target.closest('[data-retry]')) {
		loadSheets();
	}
});

document.addEventListener('keydown', function (event) {
	if (app.dataset.state !== 'ready') {
		return;
	}
	if (event.key === 'ArrowRight') {
		goTo(state.current + 1, true);
	}
	if (event.key === 'ArrowLeft') {
		goTo(state.current - 1, true);
	}
});

window.addEventListener('popstate', function () {
	goTo(readPageFromUrl(), false);
});

loadSheets();
```

</details>

`solution/trang.json` và `starter/trang.json` giống hệt nhau (dữ liệu 5 tờ, mỗi tờ có `truoc` và `sau`); bạn không cần chép lại, chỉ cần để cạnh `index.html`.

### Giải thích từng hàm

- `DATA_URL = 'trang.json'`: đường dẫn **tương đối** tới file dữ liệu, tính từ trang HTML đang mở.
- `clampPage(value)`: đưa số trang về khoảng hợp lệ. `!Number.isInteger(value)` (`!` là phủ định): không phải số nguyên (gồm `NaN` do `Number('abc')`) thì `return 0` ngay (**return sớm**). Ngược lại `Math.max(value, 0)` chặn dưới 0, `Math.min(..., state.sheets.length)` chặn trên.
- `readPageFromUrl()`: `location.search` là chuỗi truy vấn của địa chỉ hiện tại (`'?trang=2'`). `new URLSearchParams(location.search)` tách thành các cặp; `params.get('trang')` trả chuỗi `'2'` hoặc `null` nếu không có. `Number(...)` đổi sang số (`Number(null)` là 0, `Number('abc')` là `NaN`), rồi `clampPage` làm sạch.
- `describePage()`: trả câu cho dòng trạng thái; `state.current === 0` so sánh bằng chặt (`===` không tự đổi kiểu). Nối chuỗi bằng `+`; `state.current * 2` được tính trước khi nối vì `*` ưu tiên hơn `+`.
- `fillFace(face, data, number)`: điền một mặt giấy. `face.querySelector('[data-photo]')` tìm phần tử con **bên trong** `face` (không tìm cả trang); `dataset.tone = data.tone` ghi `data-tone`; `textContent` đặt chữ (không hiểu HTML, an toàn); `number` là số trang (số tự ép thành chuỗi).
- `buildBook()`: `state.sheets.map(function (sheet, index) {...})` biến mảng dữ liệu thành mảng thẻ DOM (hàm được gọi với từng phần tử và vị trí `index`, kết quả trả về của mỗi lần là phần tử mới trong mảng). `sheetTemplate.content` là nội dung bên trong `<template>`; `.firstElementChild.cloneNode(true)` sao chép thẻ `<article>` đầu tiên **cùng mọi thẻ con** (`true` = sao chép sâu; truyền `false` hoặc bỏ qua thì chỉ chép vỏ thẻ, không có hai mặt giấy). `node.dataset.index = index` ghi `data-index`. `node.style.setProperty('--z', total - index + 'px')` ghi biến CSS (nhớ đơn vị `px`). `book.replaceChildren(...nodes)` thay toàn bộ con của `[data-book]`; `...nodes` (toán tử rải) rải mảng thành từng đối số.
- `render()`: `book.querySelectorAll('[data-sheet]')` trả danh sách phần tử, `.forEach(function (node, index) {...})` duyệt từng phần tử. `node.toggleAttribute('data-turned', index < state.current)` có **tham số thứ hai** `force`: `true` thì chắc chắn có thuộc tính, `false` thì chắc chắn không (không có tham số này nó chỉ đảo bật/tắt). `button.disabled = điều kiện` gán thẳng thuộc tính `disabled` của nút (kiểu boolean).
- `goTo(page, shouldPush)`: `clampPage(page)` làm sạch; `if (next === state.current) { return; }` thoát sớm khi không đổi (tránh ghi lịch sử trùng). `new URLSearchParams({ trang: next })` dựng chuỗi truy vấn từ object (`params.toString()` trả `'trang=2'`). `history.pushState({ page: next }, '', '?' + params.toString())` có ba tham số: **state** (object lưu cùng mục lịch sử), **tiêu đề** (bị trình duyệt bỏ qua, truyền `''`), **url** (đường dẫn mới, bắt đầu bằng `?` thì chỉ đổi phần truy vấn). Nó không tải lại trang và **không** kích hoạt `popstate`.
- `async function loadSheets()`: từ khoá `async` làm hàm luôn trả Promise và cho phép `await` bên trong. `try { ... } catch (error) { ... }`: lỗi ném trong `try` nhảy xuống `catch`, `error.message` là chuỗi mô tả. `await fetch(DATA_URL)`: tạm dừng hàm tới khi nhận được phần đầu phản hồi, trả đối tượng `Response`. `response.ok` là `true` khi mã trạng thái từ 200 đến 299; `!response.ok` thì `throw new Error(...)` tự ném lỗi (vì `fetch` **không** ném lỗi cho 404). `await response.json()` đọc thân phản hồi và phân tích JSON (cũng trả Promise). `app.dataset.state = '...'` ghi `data-state`.
- Trình xử lý `click` ở `app` (uỷ quyền sự kiện): `event.target.closest('[data-next]')` đi ngược từ phần tử bấm lên tổ tiên gần nhất khớp selector (trả phần tử hoặc `null`, nên dùng được trong `if`).
- Trình xử lý `keydown` ở `document`: `event.key` là tên phím (`'ArrowRight'`, `'ArrowLeft'`); `app.dataset.state !== 'ready'` (`!==` là "không bằng chặt") rồi `return` sớm khi sách chưa sẵn sàng.
- Trình xử lý `popstate` ở `window`: **truyền một hàm** (không có `()` sau `function`) cho `addEventListener`; sự kiện nổ khi người dùng bấm Back/Forward, lúc đó `readPageFromUrl()` đọc lại URL đã được trình duyệt đổi sẵn và `goTo(..., false)` chỉ vẽ lại, không ghi thêm lịch sử.
- `loadSheets();` ở cuối file: gọi hàm `async` ngay khi tải trang; kết quả (Promise) không cần dùng vì lỗi đã được `catch` bên trong.

### Đối chiếu Tailwind của bạn với CSS trong lời giải

- `perspective-distant` ở khung `.stage` là `perspective: 1200px`; `transform-3d` ở `.book` là `transform-style: preserve-3d`, đúng cặp "mắt" và "có chiều sâu" đã học. Bỏ cái nào thì sách phẳng.
- `translate-z-(--z)` là `translate: 0 0 var(--z)`; `data-turned:translate-z-(--zt)` tương ứng `.sheet[data-turned] { translate: 0 0 var(--zt) }`. Chú ý lời giải dùng thuộc tính `translate` riêng, nên cần liệt kê cả `translate` trong `transition` (Tailwind `transition-transform` đã gồm sẵn `transform`, `translate`, `scale` và `rotate`).
- `origin-left transform-3d data-turned:-rotate-y-180` là `transform-origin: left; transform-style: preserve-3d` và `.sheet[data-turned] { transform: rotateY(-180deg) }`: tờ lật quanh cạnh trái, cạnh đó chính là gáy sách vì tờ đặt ở `left: 50%`.
- `backface-hidden` là `backface-visibility: hidden`; mặt sau có thêm `rotate-y-180` là `transform: rotateY(180deg)` để khi tờ lật nó quay về đúng chiều đọc.
- `hidden group-data-[state=error]:flex` là `.error { display: none }` kèm `.app[data-state="error"] .error { display: flex }`.
- `transition-transform duration-700 motion-reduce:transition-none` là `transition: transform 700ms, translate 700ms` kèm `@media (prefers-reduced-motion: reduce) { .sheet { transition: none } }`.
