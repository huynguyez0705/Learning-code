# Bài 035: Hộp sản phẩm 3D, AbortController và Promise.all

Ngày học 16, bài 1/1, cấp 3, chủ đề CSS: 3D nâng cao (ứng dụng xem hộp sản phẩm đóng gói), độ khó ★★★★, thời gian ước tính 45 phút.

> **Bài này phải chạy qua server** vì dùng `fetch` đọc file JSON: trong `daily-css-js` chạy `python -m http.server`, rồi mở `http://localhost:8000/bai-035-hop-san-pham-3d/starter/index.html` (mở bằng `file://` thì `fetch` bị chặn và bạn sẽ thấy khung báo lỗi). Đồng thời chạy `npm run dev` trong `D:\VSCODE\Learning-code\daily-css-js`. Bạn làm bằng **Tailwind CSS v4**; `starter/script.js` đang rỗng, bốn file JSON (`san-pham.json`, `tra-o-long.json`, `banh-quy.json`, `hop-qua.json`) đã có sẵn. Lời giải trong `solution/` dùng CSS thuần với `style.css` (cũng cần server vì có `fetch`).
>
> **Lưu dữ liệu:** bài này **không** lưu gì. Danh sách và kích thước hộp nằm trong các file JSON; tải lại trang thì quay về hộp đầu tiên, góc nhìn mặc định.

## Mục tiêu

- Dựng một **hộp hình khối chữ nhật** từ sáu mặt, kích thước (rộng, cao, sâu) đọc từ JSON và ghi vào các biến CSS `--w`, `--h`, `--d` (cùng các nửa `--hw`, `--hh`, `--hd`), để ba hộp khác tỉ lệ dùng chung một khung HTML.
- Xoay hộp tới từng mặt bằng sáu nút, dùng `rotate-x-(--rx) rotate-y-(--ry)`, và chọn **đường xoay ngắn nhất** thay vì quay ngược một vòng.
- Đổi vị trí mắt bằng `perspective-origin-(--po)` điều khiển bởi thanh trượt (sự kiện `input`), nhìn thấy mặt bên và mặt trên lộ ra.
- Tải hộp bằng `Promise.all` (file JSON và một khoảng chờ giả lập mạng chậm), rồi dùng `AbortController` để **huỷ yêu cầu cũ** khi người dùng bấm sang hộp khác.
- Tự gặp và tự chữa **hai cái bẫy**: mặt trên và mặt dưới dài bằng chiều cao hộp (sai chiều "sâu"), và yêu cầu cũ chậm hơn ghi đè lên hộp mới.

## Kết quả mong đợi

Nền xám đen, tiêu đề "Xưởng bao bì", ba nút sản phẩm (nút đang chọn màu xanh ngọc), giữa trang là một hộp đặc có chữ in trên từng mặt, bên dưới có dòng kích thước ("8 × 12 × 6 cm"), sáu nút "Trước / Phải / Sau / Trái / Trên / Dưới" và thanh trượt "Vị trí mắt". Bấm một nút mặt thì hộp xoay mượt 0,7 giây tới mặt đó. Kéo thanh trượt thì mắt dời sang trái hoặc phải và lộ ra mặt bên của hộp. Bấm sang sản phẩm khác thì hộp mờ đi trong lúc tải, rồi hiện hộp mới với đúng tỉ lệ. Nếu bấm liên tục nhiều sản phẩm, chỉ sản phẩm bấm cuối cùng được hiện.

## Tư duy

**Hộp là sáu tấm giấy dựng đứng quanh một tâm.** Tưởng tượng đặt hộp giữa phòng và gập sáu tấm bìa lại: tấm trước và tấm sau cách tâm nửa chiều **sâu**, tấm phải và tấm trái cách tâm nửa chiều **rộng**, tấm trên và tấm dưới cách tâm nửa chiều **cao**. Mỗi tấm được quay đúng hướng (`rotateY(90deg)`, `rotateX(90deg)`...) rồi đẩy ra phía trước một đoạn bằng `translateZ`. Thứ tự viết là **quay trước, đẩy sau**: đẩy theo trục z **đã quay** thì mới đi đúng hướng ra ngoài mặt. Bài 019 (xúc xắc) phải dùng hai lớp lồng nhau vì thuộc tính `translate` luôn được áp **trước** `rotate`; ở bài này ta viết thẳng cả hai trong một giá trị `transform`, nên chỉ cần một thẻ cho mỗi mặt.

**Mỗi mặt có hai kích thước khác nhau.** Mặt trước và sau rộng `--w`, cao `--h`. Mặt phải và trái rộng `--d` (độ sâu), cao `--h`. Mặt trên và dưới rộng `--w`, cao `--d`. Đây là **cái bẫy CSS**: sao chép dòng của mặt trước sang mặt trên là dễ nhất, và chữ `h-(--h)` vô tình đi theo. Hộp trà cao 12 cm mà sâu 6 cm: mặt trên cao 12 cm thì thò ra trước và sau mỗi bên 3 cm, giống nắp hộp to hơn thân hộp.

**Mắt đặt ở đâu thì thấy mặt đó.** `perspective` là khoảng cách từ mắt tới màn hình, còn `perspective-origin` là **điểm trên màn hình mà mắt nhìn thẳng vào**, mặc định ở chính giữa. Mắt ở giữa nhìn thẳng vào mặt trước thì các mặt bên bị mặt trước che hoàn toàn. Dời mắt sang trái thì lộ ra mặt trái, dời lên trên thì lộ ra mặt trên. Chú ý: `perspective-origin` phải đặt **cùng thẻ** với `perspective` (khung `[data-stage]`), đặt lên thẻ con thì không có tác dụng.

**Xoay theo đường ngắn nhất.** Nếu đang ở mặt "Trái" (`ry = 90`) mà bấm "Phải" (`ry = -90`) thì hộp sẽ quay 180 độ; còn từ "Phải" (-90) tới "Sau" (180) thì giá trị chênh 270 độ, hộp quay gần một vòng ngược chiều. Mọi góc cách nhau `360` đều là **cùng một hướng nhìn**, nên ta chọn bản nào gần góc hiện tại nhất: `target + 360 * Math.round((current - target) / 360)`. Cùng ý với đường xoay ngắn nhất ở bài 027.

**Cái bẫy JS: yêu cầu cũ về sau cùng.** Hộp trà "mất" 1,4 giây để tải, hộp bánh quy chỉ 0,2 giây. Bạn bấm trà rồi bấm ngay bánh quy: bánh quy hiện lên đúng, nhưng 1,2 giây sau yêu cầu của **trà** mới xong và ghi đè lên, trong khi nút đang sáng vẫn là "Hộp bánh quy". Đời thường: bạn gọi trà rồi đổi ý gọi bánh, nhưng bếp vẫn bê trà ra và đặt lên bàn. Cách chữa là **huỷ** yêu cầu cũ: `AbortController` giống nút "huỷ đơn" mà ta bấm ngay khi đổi ý. `controller.abort()` làm `fetch` (và khoảng chờ của ta) **ném lỗi `AbortError`**; đó không phải lỗi thật nên trong `catch` ta thoát lặng lẽ, không hiện khung lỗi.

**`Promise.all` chờ nhiều việc cùng lúc.** `Promise.all([a, b])` nhận mảng các Promise và trả về một Promise **xong khi tất cả xong**, kết quả là mảng theo đúng thứ tự đầu vào (không theo thứ tự ai xong trước). Chỉ cần một cái lỗi thì cả khối lỗi. Ở đây `a` là tải file JSON, `b` là `wait(...)` giả lập mạng chậm, nên thời gian tải là thời gian của việc **chậm hơn**.

## Phân chia trách nhiệm CSS và JS

| Tailwind (CSS) | JS |
|---|---|
| `transform-[rotateY(90deg)_translateZ(var(--hw))]` và `h-(--d)` đặt từng mặt đúng chỗ, đúng cỡ | `box.style.setProperty('--w', width + 'px')` và năm biến còn lại |
| `transform-3d rotate-x-(--rx) rotate-y-(--ry) transition-transform duration-700` hộp xoay mượt | `showView(name)` tính góc gần nhất rồi ghi `--rx`, `--ry` (có đơn vị `deg`) |
| `perspective-midrange perspective-origin-(--po)` nơi mắt nhìn | `stage.style.setProperty('--po', eyeInput.value + '% 30%')` |
| `group-data-[tone=amber]/box:bg-amber-200` và hai màu còn lại | `box.dataset.tone = data.tone` |
| `group-data-[state=loading]:opacity-30` hộp mờ khi tải, `group-data-[state=error]:flex` khung lỗi | `app.dataset.state = 'loading' / 'ready' / 'error'` |
| `aria-pressed:bg-teal-400` nút đang chọn | `button.setAttribute('aria-pressed', String(đúng))` |

JS không thêm hoặc gỡ class, không đặt `style.transform`, không tìm phần tử bằng class (chỉ `data-*`), không tự tính vị trí từng mặt. JS chỉ ghi **trạng thái**: `data-state`, `data-tone`, `aria-pressed` và các biến `--w`, `--h`, `--d`, `--hw`, `--hh`, `--hd`, `--rx`, `--ry`, `--po`.

## Ôn lại

- Bài 019 (`bai-019-xuc-xac-3d`): khối lập phương từ sáu mặt, `rotate-x-(--rx) rotate-y-(--ry)`, bẫy `translate` áp trước `rotate`, `transform-3d` ở lớp giữa.
- Bài 011 (`bai-011-xem-can-ho-3d`) và bài 027 (`bai-027-vong-quay-thuc-don`): `perspective-midrange`, `brightness-*` đặt ở mặt thẻ (không đặt ở phần tử `transform-3d`), đường xoay ngắn nhất.
- Bài 032 (`bai-032-bang-den-nha-thong-minh`): nhóm có tên `group/room` và `group-data-on/room:`; ở bài này là `group/box`.
- Bài 034 (`bai-034-sach-anh-lat-trang`): `fetch`, `async`/`await`, `try`/`catch`, kiểm tra `response.ok`, `template` + `cloneNode(true)`, `replaceChildren`, khung lỗi `group-data-[state=error]:flex`.
- Bài 023 (`bai-023-lich-tap-luyen`) và bài 013 (`bai-013-dat-ban-nha-hang`): `aria-pressed:`, uỷ quyền `click` với `closest`.

## Gợi ý từng bước

> Starter đã điền sẵn: nền `group` tối với tiêu đề, dòng trạng thái, khung lỗi (`hidden group-data-[state=error]:flex`) và nút "Thử lại", các nút sản phẩm và sáu nút mặt (`aria-pressed:bg-teal-400`, viền focus), thanh trượt, khung `[data-stage]` (`perspective-midrange`, `group-data-[state=loading]:opacity-30`), khối `[data-box]` (`transform-3d rotate-x-(--rx) rotate-y-(--ry) transition-transform duration-700 motion-reduce:transition-none`) và **bốn mặt đầu** (trước, sau, phải, trái) với đủ kích thước, độ sáng `brightness-*`, màu theo `group-data-[tone=...]/box:` và `transform-[...]` riêng. Phần bạn tự làm: **hai mặt cuối** (trên và dưới), và `perspective-origin-(--po)` ở khung `[data-stage]`. Mức gợi ý ở cấp 3 (bài này bớt một mức nên rất ít): mỗi bước chỉ nêu mục tiêu và cách kiểm tra, API mới có một câu giải thích.

1. **Đọc HTML và dữ liệu.** **Bạn làm:** không có, bước này đã điền sẵn hết. Đọc các `data-*`: `data-app` (có `data-state`), `data-status`, `data-error`, `data-error-text`, `data-retry`, `data-products` (chỗ dựng nút sản phẩm), `data-stage`, `data-box`, sáu mặt `data-face` (`truoc`, `sau`, `phai`, `trai`, `tren`, `duoi`, mỗi mặt có `data-title` và `data-text`), `data-info`, sáu nút `data-view`, `data-eye`, và `<template data-product-template>`. Mở `san-pham.json` (mảng `sanPham` với `id`, `ten`, `file`, `doTre` là mili giây chờ giả lập) và `tra-o-long.json` (có `rong`, `cao`, `sau` tính bằng cm, `tone`, và `mat` là object theo đúng tên sáu mặt). Kiểm tra: mở trang thấy tiêu đề, "Đang tải danh sách...", sáu nút mặt; chưa có hộp nào.

2. **JS: tải danh sách sản phẩm.** **Bạn làm:** toàn bộ JS. Mục tiêu: hàm `async function fetchJson(url, signal)` gọi `await fetch(url, { signal: signal })`, ném lỗi nếu `!response.ok`, và trả `response.json()`; hàm `loadProducts()` đặt `data-state="loading"`, `try`/`catch` như bài 034, rồi dựng nút bằng `template` cho từng phần tử của `data.sanPham` (ghi `dataset.product` và `textContent`), thay vào `[data-products]` bằng `replaceChildren(...nodes)`; `catch` thì ghi `error.message` vào `[data-error-text]` và đặt `data-state="error"`. Gọi `loadProducts()` ở cuối file. API mới: `fetch(url, options)` nhận thêm tham số thứ hai là object tuỳ chọn, trong đó `signal` nối yêu cầu với một `AbortController` (bước 6); truyền `signal: undefined` thì như không có. Kiểm tra: Elements thấy 3 thẻ `<button data-product>` trong `[data-products]`; đổi `PRODUCTS_URL` thành tên sai thì khung lỗi hiện "mã 404".

3. **JS: ghi kích thước và nội dung hộp.** **Bạn làm:** toàn bộ JS. Mục tiêu: `SCALE = 16` (1 cm = 16 px); `setSize(data)` ghi sáu biến lên `[data-box]` bằng `style.setProperty`: `--w`, `--h`, `--d` (rộng, cao, sâu nhân `SCALE`) và `--hw`, `--hh`, `--hd` (một nửa của chúng), **kèm đơn vị `px`**; `fillFaces(data)` đặt `box.dataset.tone = data.tone`, rồi duyệt `box.querySelectorAll('[data-face]')`, lấy `data.mat[face.dataset.face]` và điền `data-title`, `data-text` bằng `textContent`. Tạm thời gọi hai hàm này trực tiếp từ `loadProducts` với dữ liệu của file `tra-o-long.json` (bạn sẽ dời sang `selectProduct` ở bước 5). Kiểm tra: Elements thấy `[data-box]` có `style="--w: 128px; --h: 192px; ..."`; bốn mặt đầu hiện chữ, hộp đã hiện màu xanh ngọc nhạt. Thử `--hd: 48` (thiếu `px`) bằng tay trong DevTools để thấy mặt trước/sau mất độ sâu.

4. **CSS: hai mặt cuối (bẫy kích thước).** **Bạn làm:** thêm vào `<section data-face="tren">`: `m-auto h-(--d) transform-[rotateX(90deg)_translateZ(var(--hh))]`; vào `<section data-face="duoi">`: `m-auto h-(--d) transform-[rotateX(-90deg)_translateZ(var(--hh))]` (nhớ viết liền, dùng `_` thay dấu cách trong giá trị tuỳ ý). Làm lần lượt:
   - Mở hộp **trước khi** thêm gì: hai mặt trên và dưới nằm đè lên nhau ở giữa hộp.
   - Thêm `m-auto` (cùng `inset-0` có sẵn, nó đặt phần tử có kích thước riêng vào **chính giữa** khung) và `transform-[...]` cho hai mặt, **sao chép `h-(--h)` từ mặt trước sang**. Bấm "Trên" rồi dùng thanh trượt dời mắt: nắp hộp trà **thò ra** trước và sau thân hộp (nắp cao 12 cm, đáng ra phải 6 cm).
   - Sửa thành `h-(--d)`: nắp vừa khít. Dùng thanh trượt (bước 8) hoặc chuột DevTools xoay để kiểm tra mặt dưới.

   Kiểm tra bằng DevTools: chọn mặt trên, tab Computed xem `height` bằng `96px` (= `--d` của hộp trà), `transform` có `rotateX(90deg) translateZ(48px...)` hay không. Chuyển sang "Hộp bánh quy" (cao 5 cm, sâu 12 cm) để thấy lỗi lộ rõ hơn.

5. **JS: chọn sản phẩm (bản ngây thơ, gặp bẫy).** **Bạn làm:** toàn bộ JS. Mục tiêu: `state = { products: [], activeId: '', ... }`; hàm `wait(ms)` trả `new Promise(function (resolve) { setTimeout(resolve, ms); })`; `async function selectProduct(id)` dùng `state.products.find` tìm `item`, đặt `state.activeId`, `markPressed('[data-product]', 'product', state.activeId)` (hàm đặt `aria-pressed` của từng nút bằng `setAttribute('aria-pressed', String(...))`), `data-state="loading"`, rồi trong `try` dùng `Promise.all([fetchJson(item.file), wait(item.doTre)])`, lấy `results[0]`, gọi `setSize`, `fillFaces`, ghi `data-info` ("8 × 12 × 6 cm") và `data-status`, `data-state="ready"`. Uỷ quyền `click` trên `app`: `[data-product]` thì gọi `selectProduct(dataset.product)`. `loadProducts` gọi `selectProduct(state.products[0].id)` thay cho phần tạm ở bước 3. API mới: `Promise.all(mảng)` trả Promise xong khi mọi phần tử xong, kết quả là mảng cùng thứ tự đầu vào; `new Promise(function (resolve, reject) {...})` tự tạo một Promise, gọi `resolve()` khi xong. Kiểm tra: lúc đầu hộp trà mờ 1,4 giây rồi hiện; bấm "Hộp bánh quy" hiện sau 0,2 giây. **Bẫy:** tải lại trang, bấm "Hộp trà ô long" rồi **bấm ngay** "Hộp bánh quy": bánh quy hiện, một lát sau trà đè lên, trong khi nút sáng vẫn là bánh quy.

6. **JS: huỷ yêu cầu cũ bằng `AbortController`.** **Bạn làm:** toàn bộ JS. Mục tiêu: sửa `wait(ms, signal)` để khi `signal` phát sự kiện `abort` thì `clearTimeout(timer)` và `reject(signal.reason)`; trong `selectProduct`, đầu hàm gọi `state.controller.abort()` nếu đã có, rồi `const controller = new AbortController()`, lưu vào `state.controller`, truyền `controller.signal` cho cả `fetchJson` lẫn `wait`; trong `catch`, nếu `error.name === 'AbortError'` thì `return` ngay (không báo lỗi). API mới: `new AbortController()` tạo bộ điều khiển có thuộc tính `signal`; `controller.abort()` đánh dấu `signal` là đã huỷ, phát sự kiện `abort`, và làm các `fetch` đang dùng signal đó bị từ chối với lỗi tên `AbortError`; `signal.reason` là lỗi dùng để từ chối (mặc định chính `AbortError`); `signal.addEventListener('abort', hàm, { once: true })` nghe sự kiện đúng một lần. Kiểm tra: lặp lại thao tác ở bước 5: chỉ còn hộp bánh quy; tab Network thấy yêu cầu `tra-o-long.json` ở trạng thái `(canceled)`; Console không có lỗi đỏ. Thử bỏ dòng `if (error.name === 'AbortError')` để thấy khung lỗi hiện oan.

7. **JS: xoay hộp tới từng mặt.** **Bạn làm:** toàn bộ JS. Mục tiêu: bảng `VIEWS = { truoc: { rx: 0, ry: 0 }, phai: { rx: 0, ry: -90 }, sau: { rx: 0, ry: 180 }, trai: { rx: 0, ry: 90 }, tren: { rx: -90, ry: 0 }, duoi: { rx: 90, ry: 0 } }`; hàm `nearestAngle(current, target)` dùng `Math.round` như phần Tư duy; `showView(name)` lưu `state.view`, `state.rx`, `state.ry` (cộng dồn, **không** quay về giá trị trong bảng), ghi `--rx`, `--ry` **kèm `deg`**, rồi `markPressed('[data-view]', 'view', state.view)` đặt `aria-pressed`. Uỷ quyền `click`: `[data-view]` thì gọi `showView(dataset.view)`. Gọi `showView('truoc')` ở cuối file để có giá trị đầu cho hai biến. Kiểm tra: bấm "Phải", "Sau", "Trái" liên tiếp thì mỗi lần hộp xoay đúng 90 độ, không có cú quay ngược gần một vòng; ở Console xem `state.ry` có thể là `270`, `450`... (đồng nghĩa với `-90`, `90`). Thử bỏ `nearestAngle` (gán thẳng `target.ry`) rồi bấm "Phải" rồi "Sau" để thấy vòng quay thừa.

8. **CSS và JS: vị trí mắt và nút thử lại.** **Bạn làm:** thêm `perspective-origin-(--po)` vào `<div data-stage>`. JS: hàm `setEye()` ghi `stage.style.setProperty('--po', eyeInput.value + '% 30%')`; gắn vào sự kiện `input` của thanh trượt và gọi một lần ở cuối file. Mục tiêu bổ sung: nhánh `[data-retry]` trong `click`: nếu `state.products.length === 0` thì `loadProducts()`, ngược lại `selectProduct(state.activeId)`. API mới: sự kiện `input` của `<input type="range">` nổ **liên tục khi đang kéo** (khác `change`, chỉ nổ khi thả tay). Kiểm tra: kéo thanh trượt về 0 thì lộ mặt trái của hộp, về 100 thì lộ mặt phải; mắt luôn hơi cao nên thấy cả mặt trên. Đặt thử `perspective-origin-(--po)` lên `[data-box]` thay vì `[data-stage]` để thấy nó **không** có tác dụng. Đổi tên `file` của một sản phẩm trong `san-pham.json` thành tên sai, bấm sản phẩm đó: khung lỗi "mã 404" hiện kèm nút "Thử lại".

### Bảng tra nhanh Tailwind và CSS

| Tailwind | CSS tương đương |
|---|---|
| `perspective-midrange` | `perspective: 800px` |
| `perspective-origin-(--po)` | `perspective-origin: var(--po)` |
| `transform-3d` | `transform-style: preserve-3d` |
| `rotate-x-(--rx) rotate-y-(--ry)` | `transform: rotateX(var(--rx)) rotateY(var(--ry))` |
| `transform-[rotateY(90deg)_translateZ(var(--hw))]` | `transform: rotateY(90deg) translateZ(var(--hw))` |
| `absolute inset-0 m-auto` | `position: absolute; inset: 0; margin: auto` (phần tử có kích thước riêng nằm giữa khung) |
| `w-(--w) h-(--h)`, `h-(--d)` | `width: var(--w); height: var(--h)`, `height: var(--d)` |
| `brightness-75` | `filter: brightness(0.75)` |
| `group/box` + `group-data-[tone=amber]/box:bg-amber-200` | `.box[data-tone="amber"] .face { background: #fde68a }` |
| `group-data-[state=loading]:opacity-30` | `.app[data-state="loading"] .stage { opacity: 0.3 }` |
| `aria-pressed:bg-teal-400` | `.chip[aria-pressed="true"] { background: #2dd4bf }` |
| `transition-transform duration-700 motion-reduce:transition-none` | `transition: transform 700ms cubic-bezier(0.4, 0, 0.2, 1)` kèm `@media (prefers-reduced-motion: reduce) { .box { transition: none } }` |

## Tự kiểm tra

- [ ] Mở trang: sau khoảng 1,4 giây hiện hộp trà màu xanh ngọc nhạt, dòng "8 × 12 × 6 cm". Bấm "Hộp bánh quy": hộp mờ ngắn rồi đổi thành hộp dài và dẹt (18 × 5 × 12), màu vàng. "Hộp quà" là hình lập phương màu hồng.
- [ ] Bấm "Trên", "Dưới", "Trái", "Phải", "Sau": mỗi mặt hiện đúng chữ của nó, chữ không bị ngược hoặc nằm nghiêng; mặt trên/dưới có cùng chiều với thân hộp, không thò ra ngoài.
- [ ] Kéo thanh trượt "Vị trí mắt": mặt bên lộ ra theo hướng kéo, hộp không giật.
- [ ] Tải lại, bấm hộp trà rồi bấm ngay hộp bánh quy: chỉ còn bánh quy; Network thấy yêu cầu trà `(canceled)`.
- [ ] DevTools: sửa `h-(--d)` của mặt trên thành `h-(--h)` thì nắp thò ra; bỏ `transform-3d` khỏi `[data-box]` thì hộp bị ép phẳng; đặt `filter` hoặc `opacity` lên `[data-box]` cũng ép phẳng (bẫy bài 027); sửa `--hw` thành `48` (thiếu `px`) thì mặt phải/trái mất độ sâu.
- [ ] Đổi tên file sản phẩm trong `san-pham.json` hoặc mở bằng `file://`: khung lỗi hồng với nút "Thử lại", hộp ẩn. Sửa lại, bấm "Thử lại": hộp hiện, không cần tải lại trang.
- [ ] Bàn phím: `Tab` qua các nút sản phẩm, nút mặt và thanh trượt đều có viền focus; `Enter`/`Space` bấm được nút; mũi tên `←` `→` đổi thanh trượt và hộp dời mắt.
- [ ] Bật `prefers-reduced-motion: reduce` (DevTools, Rendering): hộp xoay và hộp mờ đổi ngay, không chuyển động.
- [ ] Tự hỏi: vì sao mặt phải rộng `--d` chứ không phải `--w`? Vì sao ta dùng `transform` viết cả quay lẫn đẩy trong một giá trị, còn bài 019 phải dùng hai lớp? Nếu không `abort()` thì yêu cầu cũ có "chạy mãi" không, và vì sao lỗi `AbortError` không phải lỗi thật? Vì sao `Promise.all` trả kết quả theo thứ tự đầu vào chứ không theo ai xong trước?

## Thử thách thêm

1. Thêm nút "Xem tự động" cho hộp xoay vòng liên tục bằng `requestAnimationFrame` (cộng `state.ry` mỗi khung, ghi `--ry`); tạm tắt `transition-transform` khi xoay tự động bằng một `data-auto` và `data-auto:transition-none`, nếu không hộp sẽ giật vì mỗi khung lại chạy transition 0,7 giây. Dừng khi người dùng bấm nút mặt hoặc khi bật `prefers-reduced-motion`.
2. Thêm hộp thứ tư vào `san-pham.json` và một file `ghi-chu.json`; tải **ba file cùng lúc** bằng `Promise.all([fetchJson(item.file, signal), fetchJson('ghi-chu.json', signal), wait(item.doTre, signal)])` và hiện ghi chú dưới dòng kích thước. Gợi ý class cho dòng ghi chú: `text-sm italic text-teal-200`. Thử cho một file lỗi 404 để xem cả khối `Promise.all` bị từ chối.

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
		<title>Bài 035 - Hộp sản phẩm 3D</title>
		<link rel="stylesheet" href="style.css" />
	</head>
	<body>
		<main data-app data-state="loading" class="app">
			<header class="header">
				<h1 class="title">Xưởng bao bì</h1>
				<p data-status role="status" class="status">Đang tải danh sách...</p>
			</header>
			<div data-error role="alert" class="error">
				<p data-error-text></p>
				<button type="button" data-retry class="retry">Thử lại</button>
			</div>
			<nav data-products aria-label="Sản phẩm" class="chips"></nav>
			<div data-stage class="stage">
				<div data-box class="box">
					<section data-face="truoc" class="face face-front">
						<h2 data-title class="face-title"></h2>
						<p data-text class="face-text"></p>
					</section>
					<section data-face="sau" class="face face-back">
						<h2 data-title class="face-title"></h2>
						<p data-text class="face-text"></p>
					</section>
					<section data-face="phai" class="face face-right">
						<h2 data-title class="face-title"></h2>
						<p data-text class="face-text"></p>
					</section>
					<section data-face="trai" class="face face-left">
						<h2 data-title class="face-title"></h2>
						<p data-text class="face-text"></p>
					</section>
					<section data-face="tren" class="face face-top">
						<h2 data-title class="face-title"></h2>
						<p data-text class="face-text"></p>
					</section>
					<section data-face="duoi" class="face face-bottom">
						<h2 data-title class="face-title"></h2>
						<p data-text class="face-text"></p>
					</section>
				</div>
			</div>
			<p data-info class="info"></p>
			<nav data-views aria-label="Mặt hộp" class="chips">
				<button type="button" data-view="truoc" aria-pressed="true" class="chip small">Trước</button>
				<button type="button" data-view="phai" aria-pressed="false" class="chip small">Phải</button>
				<button type="button" data-view="sau" aria-pressed="false" class="chip small">Sau</button>
				<button type="button" data-view="trai" aria-pressed="false" class="chip small">Trái</button>
				<button type="button" data-view="tren" aria-pressed="false" class="chip small">Trên</button>
				<button type="button" data-view="duoi" aria-pressed="false" class="chip small">Dưới</button>
			</nav>
			<label class="eye">
				Vị trí mắt
				<input type="range" data-eye min="0" max="100" value="50" class="eye-range" />
			</label>
			<template data-product-template>
				<button type="button" data-product aria-pressed="false" class="chip"></button>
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
	gap: 20px;
	padding: 24px;
	background: #18181b;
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

.retry {
	padding: 8px 16px;
	border-radius: 8px;
	background: #2dd4bf;
	color: #042f2e;
	font-weight: 600;
}

.retry:hover {
	background: #5eead4;
}

.retry:focus-visible,
.chip:focus-visible {
	outline: 2px solid #99f6e4;
	outline-offset: 2px;
}

.chips {
	display: flex;
	flex-wrap: wrap;
	justify-content: center;
	gap: 8px;
}

.chip {
	padding: 8px 16px;
	border-radius: 9999px;
	background: #3f3f46;
	font-size: 14px;
	line-height: 20px;
	font-weight: 600;
}

.chip.small {
	padding: 4px 12px;
}

.chip:hover {
	background: #52525b;
}

.chip[aria-pressed="true"] {
	background: #2dd4bf;
	color: #042f2e;
}

.stage {
	display: flex;
	width: 100%;
	max-width: 448px;
	height: 320px;
	align-items: center;
	justify-content: center;
	perspective: 800px;
	perspective-origin: var(--po, 50% 30%);
	transition: opacity 150ms;
}

.app[data-state="loading"] .stage {
	opacity: 0.3;
}

.app[data-state="error"] .stage {
	display: none;
}

.box {
	position: relative;
	width: var(--w);
	height: var(--h);
	transform-style: preserve-3d;
	transform: rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg));
	transition: transform 700ms cubic-bezier(0.4, 0, 0.2, 1);
}

.face {
	position: absolute;
	inset: 0;
	margin: auto;
	display: flex;
	flex-direction: column;
	gap: 4px;
	padding: 12px;
	overflow: hidden;
	background: #e2e8f0;
	color: #1e293b;
}

.box[data-tone="amber"] .face {
	background: #fde68a;
}

.box[data-tone="emerald"] .face {
	background: #a7f3d0;
}

.box[data-tone="rose"] .face {
	background: #fecdd3;
}

.face-front {
	width: var(--w);
	height: var(--h);
	filter: brightness(1);
	transform: translateZ(var(--hd));
}

.face-back {
	width: var(--w);
	height: var(--h);
	filter: brightness(0.75);
	transform: rotateY(180deg) translateZ(var(--hd));
}

.face-right {
	width: var(--d);
	height: var(--h);
	filter: brightness(0.9);
	transform: rotateY(90deg) translateZ(var(--hw));
}

.face-left {
	width: var(--d);
	height: var(--h);
	filter: brightness(0.8);
	transform: rotateY(-90deg) translateZ(var(--hw));
}

.face-top {
	width: var(--w);
	height: var(--d);
	filter: brightness(1.1);
	transform: rotateX(90deg) translateZ(var(--hh));
}

.face-bottom {
	width: var(--w);
	height: var(--d);
	filter: brightness(0.6);
	transform: rotateX(-90deg) translateZ(var(--hh));
}

.face-title {
	font-size: 14px;
	line-height: 20px;
	font-weight: 700;
}

.face-text {
	font-size: 12px;
	line-height: 1.375;
}

.info {
	font-size: 14px;
	line-height: 20px;
	color: #cbd5e1;
	font-variant-numeric: tabular-nums;
}

.eye {
	display: flex;
	align-items: center;
	gap: 12px;
	font-size: 14px;
	line-height: 20px;
	color: #cbd5e1;
}

.eye-range {
	accent-color: #2dd4bf;
}

@media (prefers-reduced-motion: reduce) {
	.stage,
	.box {
		transition: none;
	}
}
```

`solution/script.js`

```js
const PRODUCTS_URL = 'san-pham.json';
const SCALE = 16;
const VIEWS = {
	truoc: { rx: 0, ry: 0 },
	phai: { rx: 0, ry: -90 },
	sau: { rx: 0, ry: 180 },
	trai: { rx: 0, ry: 90 },
	tren: { rx: -90, ry: 0 },
	duoi: { rx: 90, ry: 0 }
};

const app = document.querySelector('[data-app]');
const stage = app.querySelector('[data-stage]');
const box = app.querySelector('[data-box]');
const status = app.querySelector('[data-status]');
const info = app.querySelector('[data-info]');
const errorText = app.querySelector('[data-error-text]');
const productList = app.querySelector('[data-products]');
const productTemplate = app.querySelector('[data-product-template]');
const eyeInput = app.querySelector('[data-eye]');

const state = { products: [], activeId: '', view: 'truoc', rx: 0, ry: 0, controller: null };

function nearestAngle(current, target) {
	return target + 360 * Math.round((current - target) / 360);
}

function wait(ms, signal) {
	return new Promise(function (resolve, reject) {
		const timer = setTimeout(resolve, ms);
		signal.addEventListener('abort', function () {
			clearTimeout(timer);
			reject(signal.reason);
		}, { once: true });
	});
}

async function fetchJson(url, signal) {
	const response = await fetch(url, { signal: signal });
	if (!response.ok) {
		throw new Error('máy chủ trả về mã ' + response.status + ' cho ' + url);
	}
	return response.json();
}

function setSize(data) {
	const width = data.rong * SCALE;
	const height = data.cao * SCALE;
	const depth = data.sau * SCALE;
	const sizes = { w: width, h: height, d: depth, hw: width / 2, hh: height / 2, hd: depth / 2 };
	Object.keys(sizes).forEach(function (name) {
		box.style.setProperty('--' + name, sizes[name] + 'px');
	});
}

function fillFaces(data) {
	box.dataset.tone = data.tone;
	box.querySelectorAll('[data-face]').forEach(function (face) {
		const content = data.mat[face.dataset.face];
		face.querySelector('[data-title]').textContent = content.tieuDe;
		face.querySelector('[data-text]').textContent = content.noiDung;
	});
}

function markPressed(selector, key, value) {
	app.querySelectorAll(selector).forEach(function (button) {
		button.setAttribute('aria-pressed', String(button.dataset[key] === value));
	});
}

function showView(name) {
	const target = VIEWS[name];
	state.view = name;
	state.rx = nearestAngle(state.rx, target.rx);
	state.ry = nearestAngle(state.ry, target.ry);
	box.style.setProperty('--rx', state.rx + 'deg');
	box.style.setProperty('--ry', state.ry + 'deg');
	markPressed('[data-view]', 'view', state.view);
}

function showError(message) {
	errorText.textContent = message;
	status.textContent = 'Tải thất bại.';
	app.dataset.state = 'error';
}

function setEye() {
	stage.style.setProperty('--po', eyeInput.value + '% 30%');
}

async function selectProduct(id) {
	const item = state.products.find(function (product) {
		return product.id === id;
	});
	if (state.controller) {
		state.controller.abort();
	}
	const controller = new AbortController();
	state.controller = controller;
	state.activeId = id;
	markPressed('[data-product]', 'product', state.activeId);
	app.dataset.state = 'loading';
	status.textContent = 'Đang tải ' + item.ten + '...';
	try {
		const results = await Promise.all([fetchJson(item.file, controller.signal), wait(item.doTre, controller.signal)]);
		const data = results[0];
		setSize(data);
		fillFaces(data);
		info.textContent = data.rong + ' × ' + data.cao + ' × ' + data.sau + ' cm';
		status.textContent = data.ten;
		app.dataset.state = 'ready';
	} catch (error) {
		if (error.name === 'AbortError') {
			return;
		}
		showError('Không tải được ' + item.ten + ': ' + error.message);
	}
}

async function loadProducts() {
	app.dataset.state = 'loading';
	status.textContent = 'Đang tải danh sách...';
	try {
		const data = await fetchJson(PRODUCTS_URL);
		state.products = data.sanPham;
		const buttons = state.products.map(function (item) {
			const button = productTemplate.content.firstElementChild.cloneNode(true);
			button.dataset.product = item.id;
			button.textContent = item.ten;
			return button;
		});
		productList.replaceChildren(...buttons);
		selectProduct(state.products[0].id);
	} catch (error) {
		showError('Không tải được danh sách: ' + error.message);
	}
}

app.addEventListener('click', function (event) {
	const productButton = event.target.closest('[data-product]');
	if (productButton) {
		selectProduct(productButton.dataset.product);
	}
	const viewButton = event.target.closest('[data-view]');
	if (viewButton) {
		showView(viewButton.dataset.view);
	}
	if (event.target.closest('[data-retry]')) {
		if (state.products.length === 0) {
			loadProducts();
		} else {
			selectProduct(state.activeId);
		}
	}
});

eyeInput.addEventListener('input', setEye);

setEye();
showView('truoc');
loadProducts();
```

</details>

### Giải thích từng hàm

- `nearestAngle(current, target)`: trả về góc **cùng hướng nhìn** với `target` (hơn kém nhau bội số của 360) nhưng gần `current` nhất. `Math.round(x)` làm tròn tới số nguyên gần nhất, nên `Math.round((current - target) / 360)` là số vòng đầy đủ cần cộng cho `target`. Ví dụ `current = 270`, `target = -90` thì chênh 360, 1 vòng, trả `270`: không phải quay.
- `wait(ms, signal)`: trả một Promise tự tạo bằng `new Promise(function (resolve, reject) { ... })`; hàm đưa vào được chạy ngay, gọi `resolve()` thì Promise thành công, gọi `reject(lỗi)` thì Promise thất bại. `setTimeout(resolve, ms)` gọi `resolve` sau `ms` mili giây và trả `id` đồng hồ; `clearTimeout(id)` huỷ đồng hồ. `signal.addEventListener('abort', hàm, { once: true })` nghe sự kiện `abort`; tham số thứ ba `{ once: true }` làm trình nghe tự gỡ sau lần nổ đầu tiên (khác cách gọi cơ bản chỉ có hai tham số). `signal.reason` là lỗi `AbortError` do trình duyệt tạo khi gọi `abort()`; truyền vào `reject` để mọi chỗ `await wait(...)` nhận lỗi cùng loại với `fetch`.
- `fetchJson(url, signal)`: hàm `async` nên luôn trả Promise. `fetch(url, { signal: signal })` gửi yêu cầu và trả Promise của `Response`; object tuỳ chọn có `signal` để huỷ được. `response.ok` đúng khi mã trạng thái từ 200 đến 299; `response.status` là mã số. `throw new Error(...)` ném lỗi để nhảy sang `catch` của nơi gọi. `response.json()` đọc thân phản hồi và phân tích JSON (trả Promise); `return response.json()` trong hàm `async` thì Promise đó được nối vào kết quả của hàm.
- `setSize(data)`: nhân cm với `SCALE` ra px, gom sáu giá trị vào object `sizes`; `Object.keys(sizes)` trả mảng tên khoá (`'w'`, `'h'`...), `forEach` duyệt từng khoá, `box.style.setProperty('--' + name, ...)` ghi biến CSS; giá trị phải là chuỗi **có đơn vị** (`+ 'px'`). `width / 2 + 'px'`: phép chia chạy trước phép cộng chuỗi nên ra nửa chiều rộng.
- `fillFaces(data)`: `box.dataset.tone = ...` ghi `data-tone`. `querySelectorAll('[data-face]')` trả `NodeList` mọi mặt (selector thuộc tính, không tìm bằng class); `.forEach(hàm)` gọi hàm cho từng mặt. `data.mat[face.dataset.face]` truy cập object bằng khoá lấy từ `data-face` (ví dụ `'truoc'`). `face.querySelector('[data-title]')` tìm phần tử con đầu tiên khớp; `textContent` gán chữ thô (không hiểu HTML).
- `markPressed(selector, key, value)`: tìm mọi nút khớp `selector` rồi ghi `aria-pressed` cho từng nút. `button.dataset[key]` đọc `data-*` theo tên nằm trong biến (cú pháp ngoặc vuông, khác `dataset.product` viết cứng tên). `button.setAttribute('aria-pressed', String(điều kiện))` đổi giá trị boolean thành chuỗi `'true'`/`'false'` vì thuộc tính `aria-*` cần chuỗi; `===` so sánh chặt (không ép kiểu).
- `showView(name)`: `const target = VIEWS[name]` tra bảng. Ghi `state.rx`, `state.ry` bằng góc gần nhất rồi `+ 'deg'` thêm đơn vị.
- `showError(message)`: gom ba việc của nhánh lỗi (ghi chữ vào khung lỗi, đổi dòng trạng thái, đặt `data-state="error"`) để hai chỗ `catch` dùng chung.
- `setEye()`: đọc `eyeInput.value` (luôn là **chuỗi**, ví dụ `'35'`) và ghép thành `'35% 30%'`, giá trị hợp lệ cho `perspective-origin` (x, y).
- `selectProduct(id)`: `state.products.find(hàm)` trả phần tử đầu tiên mà hàm trả `true`, hoặc `undefined` nếu không có. `state.controller.abort()` huỷ yêu cầu cũ (chỉ gọi khi `state.controller` có giá trị, nên có `if`). `new AbortController()` tạo bộ điều khiển mới cho lượt này, `.signal` là cái ta truyền cho `fetch` và `wait`. `Promise.all([...])` chờ cả hai Promise và trả mảng kết quả theo thứ tự (`results[0]` là JSON, `results[1]` là `undefined` của `wait`). Trong `catch`, `error.name === 'AbortError'` nhận ra lỗi do huỷ; `return` thoát hàm mà không đổi giao diện, vì lượt mới hơn đã tự lo.
- `loadProducts()`: `data.sanPham` là mảng; `state.products.map(hàm)` biến mỗi mục thành một nút nhân bản từ `productTemplate.content.firstElementChild.cloneNode(true)` (`content` là phần ruột của `<template>`, `cloneNode(true)` sao chép **cả cây con**); `replaceChildren(...nodes)` thay toàn bộ con bằng các nút trong mảng, dấu `...` rải mảng thành từng đối số. Gọi `selectProduct(...)` không có `await`: ta không cần chờ nó xong, và lỗi của nó tự được xử lý bên trong.
- Uỷ quyền `click` trên `app`: `event.target.closest('[data-product]')` leo từ chỗ bấm lên tổ tiên gần nhất khớp, trả `null` nếu không có (nên dùng `if (nút)`); một sự kiện có thể bấm vào bất kỳ nút nào nhưng chỉ nhánh khớp chạy. `state.products.length === 0` phân biệt "danh sách chưa tải" với "chỉ một sản phẩm lỗi".
- `eyeInput.addEventListener('input', setEye)`: truyền **tên hàm không có `()`** để trình duyệt gọi sau mỗi lần kéo; viết `setEye()` thì hàm chạy ngay và bạn truyền kết quả của nó.
- `const results = await Promise.all(...)`, `async`/`await`, `try`/`catch`: `await` tạm dừng hàm `async` tới khi Promise xong; Promise bị từ chối thì `await` ném lỗi, nhảy vào `catch`.

### Đối chiếu Tailwind của bạn với CSS trong lời giải

- `perspective-midrange` ở khung `.stage` là `perspective: 800px`; `perspective-origin-(--po)` là `perspective-origin: var(--po)` (lời giải thêm giá trị dự phòng `50% 30%`), **cùng thẻ** với `perspective`. `transform-3d` ở `.box` là `transform-style: preserve-3d`, cầu nối để sáu mặt xếp theo độ sâu thật.
- `rotate-x-(--rx) rotate-y-(--ry)` ở hộp tương ứng `transform: rotateX(var(--rx)) rotateY(var(--ry))`. Mặt thì dùng `transform-[...]`, tương ứng `transform: rotateY(90deg) translateZ(var(--hw))`: quay trước rồi đẩy tiếp theo trục đã quay, nên mặt đi ra đúng hướng.
- `absolute inset-0 m-auto` kèm `w-(--w) h-(--h)` là `position: absolute; inset: 0; margin: auto; width: var(--w); height: var(--h)`: vì phần tử có kích thước riêng, `margin: auto` chia đều khoảng trống bốn phía nên nó nằm đúng giữa khung; nhờ đó các mặt khác cỡ nhau (rộng `--d` hay cao `--d`) cùng chung tâm.
- Mặt trước/sau: `w-(--w) h-(--h)` + `translateZ(var(--hd))` (nửa chiều sâu). Mặt phải/trái: `w-(--d) h-(--h)` + `translateZ(var(--hw))`. Mặt trên/dưới: `w-(--w) h-(--d)` + `translateZ(var(--hh))`. Đây là chỗ cái bẫy `h-(--d)` sống.
- `brightness-75`, `brightness-110`... là `filter: brightness(0.75)`, `brightness(1.1)`: đặt trên **từng mặt** (lá của cây 3D) chứ không đặt trên `.box`, để không ép phẳng. Không có đèn thật, nên ta "giả" ánh sáng bằng độ sáng khác nhau để các mặt phân biệt được.
- `group/box` + `group-data-[tone=amber]/box:bg-amber-200` là `.box[data-tone="amber"] .face { background: #fde68a }`. `group-data-[state=loading]:opacity-30` đặt ở `.stage` (cha của hộp, không có `preserve-3d`) nên không ép phẳng hộp; còn `hidden group-data-[state=error]:flex` là `.error { display: none }` kèm `.app[data-state="error"] .error { display: flex }`.
- `aria-pressed:bg-teal-400` là `.chip[aria-pressed="true"] { background: #2dd4bf }`; `transition-transform duration-700 motion-reduce:transition-none` là `transition: transform 700ms cubic-bezier(0.4, 0, 0.2, 1)` kèm `@media (prefers-reduced-motion: reduce) { .box { transition: none } }`.
