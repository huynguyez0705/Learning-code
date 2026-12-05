# Bài 036: Trạm thời tiết kính mờ, Promise.allSettled và Promise.race

Ngày học 18, bài 1/1, cấp 3, chủ đề CSS: Glass + 3D + ánh sáng (ứng dụng trạm thời tiết nhiều thành phố), độ khó ★★★★, thời gian ước tính 45 phút.

> **Bài này phải chạy qua server** vì dùng `fetch` đọc file JSON: trong `daily-css-js` chạy `python -m http.server`, rồi mở `http://localhost:8000/bai-036-tram-thoi-tiet-kinh-mo/starter/index.html` (mở bằng `file://` thì `fetch` bị chặn, cả bốn thẻ sẽ báo lỗi). Đồng thời chạy `npm run dev` trong `D:\VSCODE\Learning-code\daily-css-js`. Bạn làm bằng **Tailwind CSS v4**; `starter/script.js` đang rỗng, các file `thanh-pho.json`, `ha-noi.json`, `hue.json`, `sai-gon.json` đã có sẵn (cố tình **không có** `da-nang.json` để có một thẻ lỗi 404). Lời giải trong `solution/` dùng CSS thuần với `style.css` (cũng cần server vì có `fetch`).
>
> **Lưu dữ liệu:** bài này **không** lưu gì. Tải lại trang là tải lại từ các file JSON.

## Mục tiêu

- Tải **bốn thành phố cùng lúc** và nhận kết quả từng thành phố bằng `Promise.allSettled`: thành phố nào lỗi thì chỉ thẻ đó báo lỗi, các thẻ khác vẫn hiện; dòng trạng thái ghi "Đã tải 2/4 thành phố, 2 lỗi."
- Đặt **giới hạn 3 giây** cho mỗi yêu cầu bằng `Promise.race`: thành phố trả lời quá chậm bị coi là thất bại ("quá 3 giây chưa phản hồi").
- Định dạng nhiệt độ bằng `Intl.NumberFormat` với `style: 'unit'` và `unit: 'celsius'`, hiện "22°C" thay vì tự ghép chuỗi.
- Làm thẻ kính nghiêng 3D theo chuột và có vệt sáng đi theo con trỏ (Pointer Events + `requestAnimationFrame`), tự tắt khi bật `prefers-reduced-motion`.
- Tự gặp và tự chữa **một cái bẫy CSS**: đặt `opacity` lên chính thẻ làm cái kính phía trong mất hết độ mờ nền (`backdrop-filter` bị vô hiệu).

## Kết quả mong đợi

Nền tối có ba quả cầu màu (vàng, tím hồng, xanh ngọc), tiêu đề "Trạm thời tiết", nút "Tải lại tất cả". Bốn thẻ kính (hai cột): Hà Nội hiện sau 0,4 giây, Huế sau 1,2 giây, mỗi thẻ có nhiệt độ lớn, mô tả, "Cảm giác như ... · Độ ẩm ...", một dải giờ cuộn ngang và nút "Làm mới". Đà Nẵng hiện sau 0,7 giây lỗi "máy chủ trả về mã 404", TP. Hồ Chí Minh hiện lỗi "quá 3 giây chưa phản hồi" sau 3 giây. Dòng trạng thái cuối cùng: "Đã tải 2/4 thành phố, 2 lỗi." Rê chuột lên thẻ thì thẻ nghiêng nhẹ và có vệt sáng đi theo. Bấm "Làm mới" ở một thẻ thì nội dung mờ đi một lát nhưng **lớp kính vẫn mờ nền** đúng như trước.

## Tư duy

**`Promise.all` hay `Promise.allSettled`?** Bạn nhờ bốn người đi hỏi thời tiết bốn thành phố. Với `Promise.all`, chỉ cần **một** người báo "không liên lạc được" là bạn bỏ cả bốn câu trả lời, dù ba người kia đã có kết quả. `Promise.allSettled` thì chờ **tất cả đều có kết quả** (thành công hay thất bại), rồi đưa cho bạn một mảng phiếu ghi chép, mỗi phiếu có `status` là `'fulfilled'` (kèm `value`) hoặc `'rejected'` (kèm `reason`). Nó không bao giờ bị từ chối, nên rất hợp cho bảng điều khiển gồm nhiều ô độc lập.

**`Promise.race` đặt giờ giới hạn.** `Promise.race([a, b])` xong ngay khi **một** trong hai xong, dù thắng hay thua. Cho `a` là việc tải thật và `b` là một đồng hồ chỉ biết báo lỗi sau 3 giây: ai về trước thì kết quả đó được dùng. Chú ý: bên thua **không bị huỷ**, nó vẫn chạy tiếp trong nền, chỉ là không ai đọc kết quả nữa (muốn huỷ thật phải dùng `AbortController` như bài 035).

**Thẻ kính nghiêng 3D.** Như bài 028: thẻ ngoài `li` đứng yên (nhận chuột, đo toạ độ), thẻ trong nghiêng bằng `rotate-x-(--rx) rotate-y-(--ry)`. Đo toạ độ trên phần tử đứng yên thì không bị lệch khi nghiêng. `perspective-distant` đặt ở thẻ ngoài tạo cảm giác chiều sâu.

**Cái bẫy: `opacity` của thẻ cha giết `backdrop-filter`.** Kính mờ (`backdrop-blur-md`) hoạt động bằng cách lấy **mọi thứ nằm phía sau** phần tử rồi làm mờ. Nhưng khi một thẻ cha có `opacity` nhỏ hơn 1 (hoặc `filter`, `mix-blend-mode`, `mask`...), trình duyệt coi thẻ cha là một "tờ giấy riêng" và **chỉ cho kính thấy những gì nằm trong tờ giấy đó**. Những quả cầu màu nằm ngoài tờ giấy, nên kính không còn gì để làm mờ, trông như tấm kính trong suốt. Đời thường: bạn đặt tấm kính mờ lên bàn rồi bọc nó trong một túi nilon trong suốt: nhìn qua túi, cái bàn bị cô lập khỏi tấm kính. Ở bài này, bạn muốn thẻ "mờ đi" khi đang làm mới, và việc tự nhiên nhất là đặt `opacity-60` lên thẻ `li`. Kính mất độ mờ ngay. Cách chữa: **không làm mờ cha của kính**, chỉ làm mờ **nội dung nằm bên trong kính** (thẻ `div` chứa chữ).

**Điểm dừng khi cuộn.** Dải giờ cuộn ngang; `snap-x snap-mandatory` ở khung và `snap-start` ở từng ô giúp mỗi lần cuộn dừng gọn khi mép trái của một ô trùng mép trái của khung, thay vì dừng lửng giữa hai ô.

## Phân chia trách nhiệm CSS và JS

| Tailwind (CSS) | JS |
|---|---|
| `group-data-[state=loading]/card:block`, `group-data-[state=ready]/card:block`, `group-data-[state=error]/card:block` quyết định khối nào hiện | `card.dataset.state = 'loading' / 'ready' / 'refreshing' / 'error'` |
| `group-data-[tone=amber]/card:bg-amber-300/20` đổi màu kính theo thành phố | `card.dataset.tone = data.tone` |
| `rotate-x-(--rx) rotate-y-(--ry)` nghiêng, `bg-[radial-gradient(circle_at_var(--mx)_var(--my),...)]` vệt sáng | `setTilt(card, x, y)` ghi `--mx`, `--my`, `--rx`, `--ry` |
| `backdrop-blur-md backdrop-saturate-150 backdrop-brightness-110` lớp kính | không làm gì |
| `snap-x snap-mandatory`, `snap-start` điểm dừng khi cuộn | điền 6 ô giờ bằng `textContent` |
| `group-data-[state=refreshing]/card:opacity-60` làm mờ nội dung | `setCardState(card, 'refreshing')` |

JS không thêm hoặc gỡ class, không đặt `style.opacity`, không đặt `style.transform`, không tìm phần tử bằng class (chỉ `data-*`). JS chỉ ghi **trạng thái**: `data-state`, `data-tone`, `disabled`, các biến `--mx`, `--my`, `--rx`, `--ry`, và chữ.

## Ôn lại

- Bài 028 (`bai-028-the-deo-hoi-thao`): thẻ kính nghiêng 3D theo chuột, `bg-[radial-gradient(circle_at_var(--mx)_var(--my),...)]`, `mix-blend-overlay`, `backdrop-blur-md`, `inset-ring-1`, `isolate overflow-clip`.
- Bài 033 (`bai-033-tao-mat-khau-kinh-mo`): `backdrop-saturate-150`, `supports-[backdrop-filter]:`, nền có quả cầu màu phía sau kính.
- Bài 034 và bài 035 (`bai-034-sach-anh-lat-trang`, `bai-035-hop-san-pham-3d`): `fetch` + `response.ok`, `async`/`await`, `try`/`catch`, `template` + `cloneNode(true)` + `replaceChildren`, `new Promise` + `setTimeout`, khung lỗi `group-data-[state=error]:flex`, `Promise.all`.
- Bài 035 và bài 032 (`bai-032-bang-den-nha-thong-minh`): nhóm có tên `group/box` và `group-data-[tone=...]/box:`; ở bài này là `group/card`.
- Bài 031 (`bai-031-karaoke-loi-bai-hat`): `requestAnimationFrame` + `cancelAnimationFrame`; `matchMedia('(prefers-reduced-motion: reduce)')`.

## Gợi ý từng bước

> Starter đã điền sẵn: nền tối với ba quả cầu màu, tiêu đề, dòng trạng thái, khung lỗi chung (`hidden group-data-[state=error]:flex`) và các nút, lưới hai cột, và `<template>` thẻ thành phố: thẻ ngoài `group/card relative perspective-distant`, thẻ nghiêng (`transform-3d rotate-x-(--rx) rotate-y-(--ry) transition-transform duration-200`), **kính** (`backdrop-blur-md backdrop-saturate-150`, viền sáng, màu theo `data-tone`), vệt sáng theo chuột, ba khối chữ (đang tải, nội dung, lỗi), dải giờ cuộn ngang, và **bốn ô giờ đầu** đã có `snap-start`. Phần bạn tự làm: `backdrop-brightness-110` ở kính, `snap-x snap-mandatory` ở dải giờ, `snap-start` ở **hai ô giờ cuối**, và các class của cái bẫy `opacity`. Mức gợi ý ở cấp 3 (bài này bớt một mức nên rất ít): mỗi bước chỉ nêu mục tiêu và cách kiểm tra, API mới có một câu giải thích.

1. **Đọc HTML và dữ liệu.** **Bạn làm:** không có, bước này đã điền sẵn hết. Đọc các `data-*`: `data-app` (có `data-state`), `data-status`, `data-error`, `data-error-text`, `data-retry`, `data-reload-all`, `data-grid`, và `<template data-card-template>` với `data-card` (có `data-state="loading"`), `data-name`, `data-wait`, `data-content` (`data-temp`, `data-desc`, `data-detail`, sáu ô giờ gồm `data-time` và `data-value`), `data-fail` (`data-fail-text`), `data-reload`. Mở `thanh-pho.json` (mảng `thanhPho` với `id`, `ten`, `file`, `doTre` là mili giây chờ giả lập) và `ha-noi.json` (`tone`, `nhietDo`, `camGiac`, `moTa`, `doAm`, và `gio` là 6 mốc giờ). Kiểm tra: mở trang chỉ thấy tiêu đề và "Đang tải danh sách..."; chưa có thẻ nào.

2. **JS: tải danh sách và dựng thẻ.** **Bạn làm:** toàn bộ JS. Mục tiêu: `async function fetchJson(url)` như bài 034 (ném lỗi nếu `!response.ok`); `loadList()` đặt `data-state="loading"`, `try`/`catch`, dựng mỗi thành phố một thẻ bằng `template` (`cloneNode(true)`, ghi `data-name` bằng `textContent`), thay vào `[data-grid]` bằng `replaceChildren(...cards)`; `catch` ghi lỗi vào `[data-error-text]` và đặt `data-state="error"`. Lưu mảng thành phố và mảng thẻ vào `state`. Gọi `loadList()` cuối file và nối nút `[data-retry]` vào nó bằng uỷ quyền `click` trên `app`. Kiểm tra: Elements thấy 4 `<li data-card data-state="loading">`, mỗi thẻ hiện tên thành phố và chữ "Đang tải..."; đổi `CITIES_URL` thành tên sai thì khung lỗi hiện "mã 404" và nút "Thử lại" hoạt động.

3. **JS: tải một thành phố có giới hạn thời gian.** **Bạn làm:** toàn bộ JS. Mục tiêu: `wait(ms)` trả Promise xong sau `ms`; `timeout(ms)` trả Promise **chỉ biết từ chối** với `new Error('quá 3 giây chưa phản hồi')` sau `ms`; `fetchCity(item)` chờ `item.doTre` rồi `fetchJson(item.file)`; `loadCity(item)` trả `Promise.race([fetchCity(item), timeout(TIMEOUT_MS)])`. Rồi `setCardState(card, name)` (ghi `data-state`, bật/tắt `disabled` của nút, đổi nhãn nút) và `fillCard(card, data)` điền chữ, dùng `new Intl.NumberFormat('vi-VN', { style: 'unit', unit: 'celsius', maximumFractionDigits: 0 })` tạo một lần ở đầu file và gọi `.format(số)` mỗi khi cần. API mới: `Promise.race(mảng)` trả Promise xong (hoặc lỗi) **ngay khi phần tử đầu tiên** xong; `Intl.NumberFormat(locale, options)` tạo bộ định dạng số, `style: 'unit'` kèm `unit: 'celsius'` cho ra "22°C", `maximumFractionDigits: 0` làm tròn không lẻ. Kiểm tra: tạm gọi `loadCity(state.items[0]).then(function (data) { console.log(data); })` ở Console thấy dữ liệu Hà Nội sau 0,4 giây; gọi với thành phố cuối thì sau 3 giây báo `Error: quá 3 giây chưa phản hồi` (dù yêu cầu thật 4,5 giây mới xong).

4. **JS: tải bốn thành phố cùng lúc.** **Bạn làm:** toàn bộ JS. Mục tiêu: `refreshCard(card, item)` đặt `data-state` là `loading` (hoặc `refreshing` nếu thẻ đang `ready`), gọi `loadCity(item).then(thành công, thất bại)`: thành công thì `fillCard` rồi `setCardState(card, 'ready')`, thất bại thì ghi `[data-fail-text]`, `setCardState(card, 'error')` rồi **ném lại** lỗi (`throw error`) và `return` `data` khi thành công; `refreshCities(indexes)` đặt dòng trạng thái, `await Promise.allSettled(...)` trên mảng các `refreshCard` rồi đếm `result.status === 'rejected'` để ghi "Đã tải 2/4 thành phố, 2 lỗi.". `loadList` gọi `refreshCities` cho cả bốn thẻ sau khi dựng. API mới: `Promise.allSettled(mảng)` chờ **mọi** Promise xong và trả mảng `{ status: 'fulfilled', value }` hoặc `{ status: 'rejected', reason }` theo đúng thứ tự đầu vào, không bao giờ bị từ chối. `promise.then(onFulfilled, onRejected)` có **hai** tham số: tham số thứ hai chỉ bắt lỗi của chính `promise`. Kiểm tra: Hà Nội và Huế hiện lần lượt sau 0,4 và 1,2 giây; Đà Nẵng báo mã 404 sau 0,7 giây; TP. Hồ Chí Minh báo "quá 3 giây" sau 3 giây; dòng trạng thái cuối "Đã tải 2/4 thành phố, 2 lỗi.". **Bẫy JS nhỏ:** thử đổi `Promise.allSettled` thành `Promise.all`: thẻ vẫn tự cập nhật nhưng dòng trạng thái kẹt ở "Đang tải 4 thành phố..." và Console có lỗi chưa bắt, vì `Promise.all` từ chối ngay khi thẻ đầu tiên lỗi.

5. **CSS: kính sáng hơn và dải giờ có điểm dừng.** **Bạn làm:** thêm `backdrop-brightness-110` vào thẻ `<div>` kính (thẻ có `backdrop-blur-md backdrop-saturate-150`); thêm `snap-x snap-mandatory` vào thẻ `<ol tabindex="0">`; thêm `snap-start` vào **2 thẻ `<li>` cuối** trong dải giờ (chép theo 4 thẻ đầu). Kiểm tra: nền phía sau kính sáng lên một chút so với trước; dải giờ cuộn ngang bằng chuột hoặc `Tab` rồi mũi tên `←` `→`; thả tay giữa chừng thì dải **tự trượt** cho mép trái của một ô trùng mép khung. Bỏ `snap-start` ở một ô thì ô đó không còn là điểm dừng.

6. **JS: nghiêng 3D và vệt sáng theo chuột.** **Bạn làm:** toàn bộ JS. Mục tiêu: `setTilt(card, x, y)` nhận toạ độ chuẩn hoá 0..1 và ghi bốn biến `--mx`, `--my` (phần trăm, **có `%`**), `--rx`, `--ry` (độ, **có `deg`**) bằng `style.setProperty`, với `MAX_TILT = 12`; `bindTilt(card)` nghe `pointermove` và `pointerleave` trên thẻ ngoài: `pointermove` lưu `clientX`, `clientY` rồi dùng `requestAnimationFrame` **một lần mỗi khung** (biến `frame`), `paint` dùng `getBoundingClientRect()` của chính thẻ ngoài (đứng yên) để chuẩn hoá; bỏ qua nếu `matchMedia('(prefers-reduced-motion: reduce)').matches` hoặc `event.pointerType === 'touch'`; `pointerleave` gọi `cancelAnimationFrame(frame)` và `setTilt(card, 0.5, 0.5)`. Gọi `setTilt(card, 0.5, 0.5)` một lần lúc dựng thẻ để hai biến `--rx`, `--ry` luôn có giá trị. API mới: `pointerType` cho biết loại con trỏ (`'mouse'`, `'touch'`, `'pen'`); `matchMedia(truyVan).matches` là `true` khi truy vấn đang đúng. Kiểm tra: rê chuột lên thẻ Hà Nội, thẻ nghiêng về phía con trỏ, vệt sáng đi theo; rời chuột thì thẻ về phẳng. Bỏ dòng `setTilt` ban đầu rồi xem Elements: trước khi rê, thẻ không có `--rx`, và `rotate-x-(--rx)` không có giá trị thì cả `transform` mất hiệu lực (thẻ vẫn thẳng, nhưng chuyển động đầu tiên bị giật).

7. **JS và CSS: nút "Làm mới" và cái bẫy `opacity`.** **Bạn làm:** JS: trong uỷ quyền `click` trên `app`, `[data-reload]` gọi `refreshCities([state.cards.indexOf(thẻ cha)])` (thẻ cha lấy bằng `closest('[data-card]')`), `[data-reload-all]` gọi `refreshCities` cho mọi chỉ số (viết hàm `allIndexes()`). CSS, làm lần lượt:
   - Thêm `data-[state=refreshing]:opacity-60` vào `<li data-card>`. Bấm "Làm mới" ở thẻ Hà Nội: thẻ mờ đi **nhưng lớp kính mất độ mờ nền**, các quả cầu màu phía sau hiện rõ nét. Đó là bẫy: `opacity` của thẻ cha biến thẻ cha thành "tờ giấy riêng" nên kính chỉ còn thấy nội dung trong tờ giấy đó.
   - Xoá class vừa thêm. Thêm `transition-opacity duration-300 group-data-[state=refreshing]/card:opacity-60 motion-reduce:transition-none` vào `<div class="relative p-5">` (thẻ chứa chữ, nằm **bên trong** kính). Bấm "Làm mới" lại: chữ mờ đi mượt, kính vẫn mờ nền như cũ.

   Kiểm tra bằng DevTools: chọn `<li>` thẻ Hà Nội, thêm tạm `opacity: 0.99` trong Styles thì kính mất độ mờ ngay cả khi mắt thường chưa thấy gì khác; bỏ đi thì mờ trở lại. Nút "Làm mới" bị `disabled` suốt lúc đang tải. Bấm "Thử lại" ở thẻ Đà Nẵng: vẫn 404 (muốn thành công, tạo thêm file `da-nang.json`). Đổi `TIMEOUT_MS` thành `6000` để TP. Hồ Chí Minh (4,5 giây) tải được.

### Bảng tra nhanh Tailwind và CSS

| Tailwind | CSS tương đương |
|---|---|
| `backdrop-blur-md backdrop-saturate-150 backdrop-brightness-110` | `backdrop-filter: blur(12px) saturate(1.5) brightness(1.1)` |
| `perspective-distant` | `perspective: 1200px` |
| `transform-3d rotate-x-(--rx) rotate-y-(--ry)` | `transform-style: preserve-3d; transform: rotateX(var(--rx)) rotateY(var(--ry))` |
| `bg-[radial-gradient(circle_at_var(--mx)_var(--my),rgb(255_255_255/0.55),transparent_55%)]` | `background: radial-gradient(circle at var(--mx) var(--my), rgb(255 255 255 / 0.55), transparent 55%)` |
| `snap-x snap-mandatory` | `scroll-snap-type: x mandatory` |
| `snap-start` | `scroll-snap-align: start` |
| `overflow-x-auto` | `overflow-x: auto` |
| `group/card` + `group-data-[state=ready]/card:block` | `.card[data-state="ready"] .content { display: block }` |
| `group-data-[tone=amber]/card:bg-amber-300/20` | `.card[data-tone="amber"] .glass { background: rgb(252 211 77 / 0.2) }` |
| `group-data-[state=refreshing]/card:opacity-60` | `.card[data-state="refreshing"] .body { opacity: 0.6 }` |
| `transition-opacity duration-300 motion-reduce:transition-none` | `transition: opacity 300ms cubic-bezier(0.4, 0, 0.2, 1)` kèm `@media (prefers-reduced-motion: reduce) { .body { transition: none } }` |

## Tự kiểm tra

- [ ] Mở trang: Hà Nội hiện sau 0,4 giây, Huế sau 1,2 giây, Đà Nẵng báo mã 404 sau 0,7 giây, TP. Hồ Chí Minh báo "quá 3 giây chưa phản hồi" sau 3 giây; dòng trạng thái cuối là "Đã tải 2/4 thành phố, 2 lỗi."
- [ ] Rê chuột lên thẻ: thẻ nghiêng tối đa khoảng 12 độ về phía con trỏ, vệt sáng đi theo; rời chuột thì về phẳng.
- [ ] Bấm "Làm mới" ở Hà Nội: nội dung mờ đi mượt, nút bị khoá, **kính vẫn mờ nền**. Sau 0,4 giây thẻ trở lại bình thường.
- [ ] Bấm "Tải lại tất cả": các thẻ đang có dữ liệu chuyển sang trạng thái mờ, thẻ lỗi chuyển sang "Đang tải...", cuối cùng tóm tắt lại.
- [ ] DevTools: thêm `opacity: 0.99` vào `<li data-card>` thì kính mất độ mờ; đổi `Promise.allSettled` thành `Promise.all` thì dòng trạng thái kẹt; xoá `snap-x` khỏi dải giờ thì thả tay là dải không tự trượt; đổi `--rx` thành `20` (thiếu `deg`) thì thẻ ngừng nghiêng.
- [ ] Mở bằng `file://`: cả hai bước `fetch` đều lỗi, khung lỗi chung hiện với nút "Thử lại".
- [ ] Bàn phím: `Tab` qua nút "Tải lại tất cả", các dải giờ (có viền focus) và các nút "Làm mới"; `Enter`/`Space` bấm được nút; mũi tên `←` `→` cuộn dải giờ.
- [ ] Bật `prefers-reduced-motion: reduce` (DevTools, Rendering): rê chuột không nghiêng thẻ, thẻ mờ đi tức thì.
- [ ] Tự hỏi: vì sao `Promise.allSettled` không bao giờ bị từ chối? Vì sao `timeout(ms)` chỉ cần `reject` mà không `resolve`? Khi `Promise.race` đã báo "quá 3 giây", yêu cầu thật còn chạy không, và ta làm gì để dừng nó? Vì sao làm mờ `<div class="relative p-5">` thì không phá kính còn làm mờ `<li>` thì phá?

## Thử thách thêm

1. Tạo file `da-nang.json` (cùng dạng với `hue.json`, `tone` đặt `sky`) rồi bấm "Thử lại" ở thẻ Đà Nẵng để thấy lỗi biến mất mà các thẻ khác không đổi. Thêm một khoảng chờ 3 lần thử: `loadCity` tự gọi lại tối đa 2 lần bằng `for` + `try`/`catch` nếu bị `timeout`, và hiện "Thử lần 2/3" ở dòng chờ.
2. Thêm `Promise.any` hoặc `AbortController` (bài 035): huỷ yêu cầu thật khi `timeout` thắng, để thẻ bị bỏ không còn tải nền. Gợi ý class cho nhãn "Dữ liệu cũ" khi làm mới thất bại: `text-xs text-amber-200`, đặt **bên trong** kính, không dùng `opacity` ở thẻ ngoài.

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
		<title>Bài 036 - Trạm thời tiết kính mờ</title>
		<link rel="stylesheet" href="style.css" />
	</head>
	<body>
		<div class="scene" aria-hidden="true">
			<span class="orb orb-a"></span>
			<span class="orb orb-b"></span>
			<span class="orb orb-c"></span>
		</div>
		<main data-app data-state="loading" class="app">
			<header class="header">
				<div>
					<h1 class="title">Trạm thời tiết</h1>
					<p data-status role="status" class="status">Đang tải danh sách...</p>
				</div>
				<button type="button" data-reload-all class="button">Tải lại tất cả</button>
			</header>
			<div data-error role="alert" class="error">
				<p data-error-text></p>
				<button type="button" data-retry class="button">Thử lại</button>
			</div>
			<ul data-grid class="grid"></ul>
			<template data-card-template>
				<li data-card data-state="loading" class="card">
					<div class="tilt">
						<div class="glass">
							<div aria-hidden="true" class="sheen"></div>
							<div class="body">
								<h2 data-name class="name"></h2>
								<p data-wait class="wait">Đang tải...</p>
								<div data-content class="content">
									<p data-temp class="temp"></p>
									<p data-desc class="desc"></p>
									<p data-detail class="detail"></p>
									<ol tabindex="0" aria-label="Dự báo theo giờ" class="hours">
										<li class="hour">
											<span data-time class="hour-time"></span>
											<span data-value class="hour-value"></span>
										</li>
										<li class="hour">
											<span data-time class="hour-time"></span>
											<span data-value class="hour-value"></span>
										</li>
										<li class="hour">
											<span data-time class="hour-time"></span>
											<span data-value class="hour-value"></span>
										</li>
										<li class="hour">
											<span data-time class="hour-time"></span>
											<span data-value class="hour-value"></span>
										</li>
										<li class="hour">
											<span data-time class="hour-time"></span>
											<span data-value class="hour-value"></span>
										</li>
										<li class="hour">
											<span data-time class="hour-time"></span>
											<span data-value class="hour-value"></span>
										</li>
									</ol>
								</div>
								<div data-fail class="fail">
									<p data-fail-text class="fail-text"></p>
								</div>
								<button type="button" data-reload class="button small">Làm mới</button>
							</div>
						</div>
					</div>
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

ul,
ol {
	list-style: none;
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

body {
	position: relative;
	min-height: 100vh;
	background: linear-gradient(to bottom right, #020617, #1e1b4b, #0f172a);
	color: #fff;
	font-family: ui-sans-serif, system-ui, sans-serif;
	line-height: 1.5;
}

.scene {
	position: absolute;
	inset: 0;
	overflow: clip;
}

.orb {
	position: absolute;
	border-radius: 9999px;
}

.orb-a {
	top: -40px;
	left: -40px;
	width: 288px;
	height: 288px;
	background: rgb(251 191 36 / 0.6);
}

.orb-b {
	top: 33.333333%;
	right: 0;
	width: 320px;
	height: 320px;
	background: rgb(217 70 239 / 0.5);
}

.orb-c {
	bottom: 0;
	left: 33.333333%;
	width: 288px;
	height: 288px;
	background: rgb(34 211 238 / 0.5);
}

.app {
	position: relative;
	margin-inline: auto;
	max-width: 64rem;
	padding: 16px;
}

.header {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	justify-content: space-between;
	gap: 16px;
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
	color: rgb(255 255 255 / 0.7);
	font-variant-numeric: tabular-nums;
}

.button {
	cursor: pointer;
	border-radius: 12px;
	background: rgb(255 255 255 / 0.9);
	padding: 8px 16px;
	font-size: 14px;
	line-height: 20px;
	font-weight: 600;
	color: #1e1b4b;
}

.button:hover {
	background: #fff;
}

.button:focus-visible {
	outline: 2px solid #fff;
	outline-offset: 2px;
}

.button:disabled {
	cursor: not-allowed;
	opacity: 0.4;
}

.button.small {
	margin-top: 16px;
	border-radius: 8px;
	padding: 6px 12px;
	font-size: 12px;
	line-height: 16px;
}

.error {
	display: none;
	margin-top: 16px;
	align-items: center;
	gap: 12px;
	border-radius: 12px;
	background: rgb(244 63 94 / 0.25);
	padding: 12px 16px;
	color: #ffe4e6;
}

.app[data-state="error"] .error {
	display: flex;
}

.grid {
	display: grid;
	margin-top: 24px;
	gap: 24px;
}

@media (min-width: 640px) {
	.grid {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
}

.card {
	position: relative;
	perspective: 1200px;
}

.tilt {
	transform-style: preserve-3d;
	transform: rotateX(var(--rx)) rotateY(var(--ry));
	transition: transform 200ms ease-out;
}

.glass {
	position: relative;
	isolation: isolate;
	overflow: clip;
	border-radius: 24px;
	border: 1px solid rgb(255 255 255 / 0.25);
	background: rgb(255 255 255 / 0.1);
	box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.2);
	backdrop-filter: blur(12px) saturate(1.5) brightness(1.1);
}

.card[data-tone="amber"] .glass {
	background: rgb(252 211 77 / 0.2);
}

.card[data-tone="sky"] .glass {
	background: rgb(125 211 252 / 0.2);
}

.card[data-tone="violet"] .glass {
	background: rgb(196 181 253 / 0.2);
}

.sheen {
	pointer-events: none;
	position: absolute;
	inset: 0;
	mix-blend-mode: overlay;
	background: radial-gradient(circle at var(--mx) var(--my), rgb(255 255 255 / 0.55), transparent 55%);
	opacity: 0;
	transition: opacity 300ms cubic-bezier(0.4, 0, 0.2, 1);
}

.card:hover .sheen {
	opacity: 1;
}

.body {
	position: relative;
	padding: 20px;
	transition: opacity 300ms cubic-bezier(0.4, 0, 0.2, 1);
}

.card[data-state="refreshing"] .body {
	opacity: 0.6;
}

.name {
	font-size: 18px;
	line-height: 28px;
	font-weight: 700;
}

.wait {
	display: none;
	margin-top: 12px;
	font-size: 14px;
	line-height: 20px;
	color: rgb(255 255 255 / 0.7);
}

.card[data-state="loading"] .wait {
	display: block;
}

.content {
	display: none;
}

.card[data-state="ready"] .content,
.card[data-state="refreshing"] .content {
	display: block;
}

.temp {
	margin-top: 8px;
	font-size: 48px;
	line-height: 1;
	font-weight: 700;
	font-variant-numeric: tabular-nums;
}

.desc {
	margin-top: 4px;
	font-size: 14px;
	line-height: 20px;
	color: rgb(255 255 255 / 0.8);
}

.detail {
	margin-top: 4px;
	font-size: 12px;
	line-height: 16px;
	color: rgb(255 255 255 / 0.7);
	font-variant-numeric: tabular-nums;
}

.hours {
	display: flex;
	margin-top: 16px;
	gap: 8px;
	padding-bottom: 8px;
	overflow-x: auto;
	border-radius: 8px;
	scroll-snap-type: x mandatory;
}

.hours:focus-visible {
	outline: 2px solid #fff;
	outline-offset: 2px;
}

.hour {
	display: flex;
	width: 80px;
	flex-shrink: 0;
	flex-direction: column;
	scroll-snap-align: start;
	border-radius: 12px;
	background: rgb(255 255 255 / 0.15);
	padding: 8px;
	text-align: center;
	font-size: 12px;
	line-height: 16px;
}

.hour-time {
	color: rgb(255 255 255 / 0.7);
	font-variant-numeric: tabular-nums;
}

.hour-value {
	margin-top: 4px;
	font-size: 14px;
	line-height: 20px;
	font-weight: 600;
	font-variant-numeric: tabular-nums;
}

.fail {
	display: none;
}

.card[data-state="error"] .fail {
	display: block;
}

.fail-text {
	margin-top: 8px;
	font-size: 14px;
	line-height: 20px;
	color: #fecdd3;
}

@media (prefers-reduced-motion: reduce) {
	.tilt,
	.sheen,
	.body {
		transition: none;
	}
}
```

`solution/script.js`

```js
const CITIES_URL = 'thanh-pho.json';
const TIMEOUT_MS = 3000;
const MAX_TILT = 12;
const temperature = new Intl.NumberFormat('vi-VN', { style: 'unit', unit: 'celsius', maximumFractionDigits: 0 });
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

const app = document.querySelector('[data-app]');
const status = app.querySelector('[data-status]');
const errorText = app.querySelector('[data-error-text]');
const grid = app.querySelector('[data-grid]');
const cardTemplate = app.querySelector('[data-card-template]');

const state = { items: [], cards: [] };

function wait(ms) {
	return new Promise(function (resolve) {
		setTimeout(resolve, ms);
	});
}

function timeout(ms) {
	return new Promise(function (resolve, reject) {
		setTimeout(function () {
			reject(new Error('quá ' + ms / 1000 + ' giây chưa phản hồi'));
		}, ms);
	});
}

async function fetchJson(url) {
	const response = await fetch(url);
	if (!response.ok) {
		throw new Error('máy chủ trả về mã ' + response.status + ' cho ' + url);
	}
	return response.json();
}

async function fetchCity(item) {
	await wait(item.doTre);
	return fetchJson(item.file);
}

function loadCity(item) {
	return Promise.race([fetchCity(item), timeout(TIMEOUT_MS)]);
}

function setCardState(card, name) {
	const busy = name === 'loading' || name === 'refreshing';
	const button = card.querySelector('[data-reload]');
	card.dataset.state = name;
	button.disabled = busy;
	button.textContent = name === 'error' ? 'Thử lại' : 'Làm mới';
}

function fillCard(card, data) {
	card.dataset.tone = data.tone;
	card.querySelector('[data-temp]').textContent = temperature.format(data.nhietDo);
	card.querySelector('[data-desc]').textContent = data.moTa;
	card.querySelector('[data-detail]').textContent = 'Cảm giác như ' + temperature.format(data.camGiac) + ' · Độ ẩm ' + data.doAm + '%';
	card.querySelectorAll('[data-time]').forEach(function (node, index) {
		const hour = data.gio[index];
		node.textContent = hour.gio;
		node.parentElement.querySelector('[data-value]').textContent = temperature.format(hour.nhietDo);
	});
}

function refreshCard(card, item) {
	const hadData = card.dataset.state === 'ready';
	setCardState(card, hadData ? 'refreshing' : 'loading');
	return loadCity(item).then(
		function (data) {
			fillCard(card, data);
			setCardState(card, 'ready');
			return data;
		},
		function (error) {
			card.querySelector('[data-fail-text]').textContent = 'Không tải được: ' + error.message;
			setCardState(card, 'error');
			throw error;
		}
	);
}

function allIndexes() {
	return state.cards.map(function (card, index) {
		return index;
	});
}

async function refreshCities(indexes) {
	status.textContent = 'Đang tải ' + indexes.length + ' thành phố...';
	const results = await Promise.allSettled(
		indexes.map(function (index) {
			return refreshCard(state.cards[index], state.items[index]);
		})
	);
	const failed = results.filter(function (result) {
		return result.status === 'rejected';
	}).length;
	status.textContent = 'Đã tải ' + (results.length - failed) + '/' + results.length + ' thành phố' + (failed > 0 ? ', ' + failed + ' lỗi.' : '.');
}

function setTilt(card, x, y) {
	card.style.setProperty('--mx', x * 100 + '%');
	card.style.setProperty('--my', y * 100 + '%');
	card.style.setProperty('--rx', (0.5 - y) * 2 * MAX_TILT + 'deg');
	card.style.setProperty('--ry', (x - 0.5) * 2 * MAX_TILT + 'deg');
}

function bindTilt(card) {
	let frame = 0;
	let point = null;
	function paint() {
		const box = card.getBoundingClientRect();
		frame = 0;
		setTilt(card, (point.clientX - box.left) / box.width, (point.clientY - box.top) / box.height);
	}
	card.addEventListener('pointermove', function (event) {
		if (reduceMotion.matches || event.pointerType === 'touch') {
			return;
		}
		point = { clientX: event.clientX, clientY: event.clientY };
		if (frame === 0) {
			frame = requestAnimationFrame(paint);
		}
	});
	card.addEventListener('pointerleave', function () {
		cancelAnimationFrame(frame);
		frame = 0;
		setTilt(card, 0.5, 0.5);
	});
	setTilt(card, 0.5, 0.5);
}

function buildCard(item) {
	const card = cardTemplate.content.firstElementChild.cloneNode(true);
	card.querySelector('[data-name]').textContent = item.ten;
	bindTilt(card);
	return card;
}

async function loadList() {
	app.dataset.state = 'loading';
	status.textContent = 'Đang tải danh sách...';
	try {
		const data = await fetchJson(CITIES_URL);
		state.items = data.thanhPho;
		state.cards = state.items.map(buildCard);
		grid.replaceChildren(...state.cards);
		app.dataset.state = 'ready';
		refreshCities(allIndexes());
	} catch (error) {
		errorText.textContent = 'Không tải được danh sách: ' + error.message;
		status.textContent = 'Tải thất bại.';
		app.dataset.state = 'error';
	}
}

app.addEventListener('click', function (event) {
	const reload = event.target.closest('[data-reload]');
	if (reload) {
		refreshCities([state.cards.indexOf(reload.closest('[data-card]'))]);
	}
	if (event.target.closest('[data-reload-all]')) {
		refreshCities(allIndexes());
	}
	if (event.target.closest('[data-retry]')) {
		loadList();
	}
});

loadList();
```

</details>

### Giải thích từng hàm

- `CITIES_URL`, `TIMEOUT_MS`, `MAX_TILT`: hằng số ở đầu file (`const`, không gán lại). Tên viết hoa là quy ước cho giá trị cấu hình cố định. `TIMEOUT_MS = 3000` là giới hạn 3 giây; `MAX_TILT = 12` là góc nghiêng tối đa (độ).
- `temperature = new Intl.NumberFormat('vi-VN', { style: 'unit', unit: 'celsius', maximumFractionDigits: 0 })`: tạo **một lần** bộ định dạng số. Tham số đầu là ngôn ngữ; tham số thứ hai là object tuỳ chọn: `style: 'unit'` bảo định dạng như một đơn vị đo, `unit: 'celsius'` chọn độ C, `maximumFractionDigits: 0` làm tròn bỏ phần lẻ. Gọi `temperature.format(22.4)` trả chuỗi `"22°C"`.
- `reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')`: trả đối tượng `MediaQueryList`; thuộc tính `.matches` là `true` khi người dùng bật giảm chuyển động. Đọc `.matches` lúc cần (trong `pointermove`) thì luôn là giá trị mới nhất.
- `const state = { items: [], cards: [] }`: một object gom dữ liệu dùng chung: `items` là mảng thành phố từ JSON, `cards` là mảng thẻ DOM tương ứng (cùng thứ tự, nên cùng chỉ số).
- `wait(ms)`: trả `new Promise(function (resolve) { ... })`; hàm đưa vào chạy ngay, `setTimeout(resolve, ms)` gọi `resolve` (không có `()` vì ta truyền **tên hàm**, không gọi) sau `ms` mili giây thì Promise thành công.
- `timeout(ms)`: Promise có thêm tham số `reject`: gọi `reject(lỗi)` thì Promise thất bại. `new Error('quá ' + ms / 1000 + ' giây...')` tạo đối tượng lỗi (phép chia chạy trước phép cộng chuỗi, nên ra "3"); thuộc tính `message` của nó là chuỗi đó. Promise này không bao giờ thành công, nên trong `Promise.race` nó chỉ có thể thắng bằng cách báo lỗi.
- `fetchJson(url)`: hàm `async` nên luôn trả Promise. `await fetch(url)` chờ phản hồi (`fetch` **không** ném lỗi với 404). `response.ok` đúng khi mã từ 200 đến 299, `response.status` là mã số, `throw new Error(...)` nhảy sang nơi bắt lỗi. `return response.json()` đọc thân phản hồi và phân tích JSON (trả Promise).
- `fetchCity(item)`: `await wait(item.doTre)` tạm dừng hàm cho tới khi khoảng chờ giả lập mạng chậm xong, rồi `return fetchJson(item.file)`.
- `loadCity(item)`: `Promise.race([a, b])` nhận mảng Promise và trả một Promise **xong ngay khi phần tử đầu tiên xong** (thành công hay lỗi), lấy kết quả của phần tử đó. Ở đây `a` là tải thật, `b` là `timeout(TIMEOUT_MS)`. Bên thua vẫn chạy tiếp trong nền nhưng kết quả bị bỏ.
- `setCardState(card, name)`: `card.dataset.state = name` ghi `data-state`; `busy = name === 'loading' || name === 'refreshing'` dùng `===` (so sánh nghiêm ngặt) và `||` (hoặc); `button.disabled = busy` bật tắt thuộc tính `disabled`; `name === 'error' ? 'Thử lại' : 'Làm mới'` là toán tử ba ngôi (`điều kiện ? nếu đúng : nếu sai`).
- `fillCard(card, data)`: `card.querySelector('[data-temp]')` tìm phần tử con đầu tiên khớp selector thuộc tính; `textContent` gán chữ thô; `card.dataset.tone = data.tone` ghi `data-tone`. `querySelectorAll('[data-time]')` trả `NodeList`, `.forEach(function (node, index) {...})` gọi hàm cho từng phần tử kèm chỉ số; `node.parentElement` là phần tử cha (ô giờ `li`), từ đó tìm `[data-value]` cùng ô. `data.gio[index]` lấy mốc giờ thứ `index` của mảng.
- `refreshCard(card, item)`: `card.dataset.state === 'ready'` quyết định `refreshing` (đã có dữ liệu) hay `loading`. `loadCity(item).then(onThanhCong, onThatBai)`: `then` nhận **hai** hàm; hàm thứ hai chỉ chạy khi Promise bị từ chối. Trong hàm thất bại, `throw error` **ném lại** lỗi để Promise do `then` trả về cũng bị từ chối (nếu không ném, Promise đó sẽ thành công với `undefined` và `allSettled` ghi nhầm là thành công). Hàm thành công `return data`.
- `allIndexes()`: `state.cards.map(function (card, index) { return index; })` tạo mảng chỉ số `[0, 1, 2, 3]`; `map` trả mảng mới, mỗi phần tử là giá trị `return` của hàm; tham số `card` không dùng đến nhưng phải có mặt để lấy được tham số thứ hai `index`.
- `refreshCities(indexes)`: `await Promise.allSettled(mảng)`: `allSettled` chờ **mọi** Promise xong và trả mảng theo thứ tự đầu vào, mỗi phần tử là `{ status: 'fulfilled', value }` hoặc `{ status: 'rejected', reason }`; nó không bao giờ bị từ chối. `results.filter(function (result) { return result.status === 'rejected'; }).length` đếm số phần tử lỗi (`filter` giữ lại phần tử mà hàm trả `true`). `failed > 0 ? ... : '.'` là toán tử ba ngôi nối chuỗi.
- `setTilt(card, x, y)`: nhận x, y chuẩn hoá từ 0 đến 1 (0,5 là giữa). `style.setProperty('--mx', x * 100 + '%')` ghi biến CSS: nhân trước, nối chuỗi sau, và `%`/`deg` bắt buộc có đơn vị. `(0.5 - y) * 2 * MAX_TILT` cho ra giá trị từ `-MAX_TILT` đến `+MAX_TILT`; chuột ở nửa trên (y < 0,5) cho `rx` dương, thẻ ngả mép trên ra sau.
- `bindTilt(card)`: `let frame = 0` và `let point = null` là biến của hàm (`let` vì gán lại), được các hàm con dùng chung (closure). `card.addEventListener('pointermove', hàm)` gọi hàm mỗi lần con trỏ di chuyển trên thẻ; `event.pointerType` là loại con trỏ; `return` sớm khi giảm chuyển động hoặc cảm ứng. `requestAnimationFrame(paint)` hẹn chạy `paint` ở khung hình kế tiếp và trả `id` (khác 0); `frame === 0` đảm bảo mỗi khung chỉ hẹn một lần dù `pointermove` nổ nhiều lần. `paint` đặt lại `frame = 0` rồi dùng `getBoundingClientRect()` (trả hình chữ nhật `left`, `top`, `width`, `height` trên màn hình) của thẻ ngoài đứng yên để chuẩn hoá `(point.clientX - box.left) / box.width`. `pointerleave` (không nổi bọt, nên gắn trực tiếp vào thẻ) gọi `cancelAnimationFrame(frame)` huỷ khung đã hẹn và đưa thẻ về giữa.
- `buildCard(item)`: `cardTemplate.content.firstElementChild.cloneNode(true)`: `content` là mảnh DOM của `<template>`, `firstElementChild` là thẻ `li` đầu tiên, `cloneNode(true)` sao chép **sâu** (cả con cháu; `false` hoặc bỏ trống chỉ chép riêng thẻ). Rồi ghi tên, gắn `bindTilt`, trả thẻ.
- `loadList()`: hàm `async`; `try`/`catch` bắt cả lỗi `fetch` lẫn lỗi `throw`. `state.items.map(buildCard)` truyền **tên hàm** (không có `()`), `map` gọi hàm đó cho từng thành phố. `grid.replaceChildren(...state.cards)`: `...` là cú pháp **trải** mảng thành các đối số riêng; `replaceChildren` thay toàn bộ con cũ bằng các nút mới. `refreshCities(allIndexes())` không có `await` vì ta không cần chờ ở đây.
- Uỷ quyền `click` trên `app`: `event.target.closest('[data-reload]')` đi ngược từ nơi bấm lên tìm tổ tiên khớp selector (hoặc `null`); `reload.closest('[data-card]')` tìm thẻ chứa nút; `state.cards.indexOf(thẻ)` trả chỉ số của thẻ trong mảng (hoặc `-1`); `[...]` bao chỉ số thành mảng một phần tử.

### Đối chiếu Tailwind của bạn với CSS trong lời giải

- `backdrop-blur-md backdrop-saturate-150 backdrop-brightness-110` ở `.glass` gộp thành một khai báo `backdrop-filter: blur(12px) saturate(1.5) brightness(1.1)`: ba hàm lọc áp **lần lượt** lên ảnh nền nằm phía sau. `isolate overflow-clip rounded-3xl` là `isolation: isolate; overflow: clip; border-radius: 24px` để vệt sáng bị cắt theo góc bo.
- `perspective-distant` ở `.card` là `perspective: 1200px`; `transform-3d rotate-x-(--rx) rotate-y-(--ry)` ở `.tilt` là `transform-style: preserve-3d; transform: rotateX(var(--rx)) rotateY(var(--ry))`. `perspective` đặt ở thẻ **cha** của thẻ nghiêng, còn chuột được đo trên cha vì cha đứng yên.
- `bg-[radial-gradient(circle_at_var(--mx)_var(--my),rgb(255_255_255/0.55),transparent_55%)]` ở `.sheen` là `background: radial-gradient(circle at var(--mx) var(--my), rgb(255 255 255 / 0.55), transparent 55%)` (dấu `_` thành khoảng trắng). `mix-blend-overlay` là `mix-blend-mode: overlay`; `group-hover/card:opacity-100` là `.card:hover .sheen { opacity: 1 }`.
- `snap-x snap-mandatory` ở `.hours` là `scroll-snap-type: x mandatory` (Tailwind ghép hai class thành một khai báo qua biến nội bộ); `snap-start` ở `.hour` là `scroll-snap-align: start`; `overflow-x-auto flex gap-2` là `overflow-x: auto; display: flex; gap: 8px`; `w-20 shrink-0` là `width: 80px; flex-shrink: 0` (ô không bị bóp nhỏ nên dải mới tràn và cuộn được).
- `hidden group-data-[state=ready]/card:block group-data-[state=refreshing]/card:block` là `.content { display: none }` kèm `.card[data-state="ready"] .content, .card[data-state="refreshing"] .content { display: block }`; `group/card` đặt tên nhóm để không lẫn với `group` của `<main>` (`.app[data-state="error"] .error`).
- Cái bẫy: `data-[state=refreshing]:opacity-60` ở `.card` tương ứng `.card[data-state="refreshing"] { opacity: 0.6 }` làm `.card` thành **backdrop root** nên `backdrop-filter` của `.glass` không còn thấy các quả cầu phía sau. Bản đã chữa là `.card[data-state="refreshing"] .body { opacity: 0.6 }`: `.body` là **con** của `.glass`, không phải cha, nên kính vẫn lấy được nền. `transition-opacity duration-300 motion-reduce:transition-none` là `transition: opacity 300ms cubic-bezier(0.4, 0, 0.2, 1)` kèm `@media (prefers-reduced-motion: reduce) { .body { transition: none } }`.
