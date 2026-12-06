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
