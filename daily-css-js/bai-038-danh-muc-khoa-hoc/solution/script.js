const DS_CAP = ['co-ban', 'trung-cap', 'nang-cao'];
const NHAN_CAP = { 'co-ban': 'Cơ bản', 'trung-cap': 'Trung cấp', 'nang-cao': 'Nâng cao' };

const app = document.querySelector('[data-app]');
const statusLine = document.querySelector('[data-status]');
const form = document.querySelector('[data-controls]');
const grid = document.querySelector('[data-grid]');
const empty = document.querySelector('[data-empty]');
const drawer = document.querySelector('[data-drawer]');
const backdrop = document.querySelector('[data-backdrop]');
const cardTemplate = document.querySelector('[data-card-template]');
const tienTe = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });

const state = { khoaHoc: [], q: '', cap: [], khoa: 0, nutMo: 0 };

async function layJson(url) {
	const response = await fetch(url);
	if (!response.ok) {
		throw new Error(url + ' trả về mã ' + response.status);
	}
	return response.json();
}

function docUrl() {
	const params = new URLSearchParams(location.search);
	const khoa = Number(params.get('khoa'));
	state.q = params.get('q') || '';
	state.cap = params.getAll('cap').filter(function (cap) {
		return DS_CAP.includes(cap);
	});
	state.khoa = Number.isInteger(khoa) ? khoa : 0;
}

function ghiUrl(cheDo) {
	const params = new URLSearchParams();
	if (state.q) {
		params.set('q', state.q);
	}
	state.cap.forEach(function (cap) {
		params.append('cap', cap);
	});
	if (state.khoa) {
		params.set('khoa', state.khoa);
	}
	const chuoi = params.toString();
	const url = location.pathname + (chuoi ? '?' + chuoi : '');
	if (url === location.pathname + location.search) {
		return;
	}
	if (cheDo === 'thay') {
		history.replaceState(null, '', url);
	} else {
		history.pushState(null, '', url);
	}
}

function dongBoForm() {
	form.elements.q.value = state.q;
	form.querySelectorAll('[name="cap"]').forEach(function (box) {
		box.checked = state.cap.includes(box.value);
	});
}

function layDanhSach() {
	const tuKhoa = state.q.trim().toLocaleLowerCase('vi');
	const ketQua = state.khoaHoc.filter(function (khoa) {
		const khopCap = state.cap.length === 0 || state.cap.includes(khoa.cap);
		return khopCap && khoa.ten.toLocaleLowerCase('vi').includes(tuKhoa);
	});
	return ketQua.sort(function (a, b) {
		return b.ngayRa.localeCompare(a.ngayRa);
	});
}

function veDanhSach() {
	const danhSach = layDanhSach();
	const cards = danhSach.map(function (khoa) {
		const card = cardTemplate.content.firstElementChild.cloneNode(true);
		const detail = card.querySelector('[data-detail]');
		const link = card.querySelector('[data-link]');
		link.href = location.pathname + '?' + new URLSearchParams({ khoa: khoa.id });
		link.textContent = link.getAttribute('href');
		card.querySelector('[data-thumb]').dataset.cap = khoa.cap;
		card.querySelector('[data-title]').textContent = khoa.ten;
		card.querySelector('[data-teacher]').textContent = khoa.giangVien;
		card.querySelector('[data-price]').textContent = tienTe.format(khoa.gia);
		detail.dataset.id = khoa.id;
		detail.setAttribute('aria-label', 'Chi tiết khoá ' + khoa.ten);
		return card;
	});
	grid.replaceChildren(...cards);
	empty.toggleAttribute('hidden', danhSach.length > 0);
	statusLine.textContent = danhSach.length + ' / ' + state.khoaHoc.length + ' khoá học';
}

function ghiNgan(ten, chu) {
	drawer.querySelector('[data-drawer-' + ten + ']').textContent = chu;
}

function apDungNgan() {
	const khoa = state.khoaHoc.find(function (k) {
		return k.id === state.khoa;
	});
	const mo = Boolean(khoa);
	if (state.khoa && !khoa) {
		state.khoa = 0;
		ghiUrl('thay');
	}
	if (khoa) {
		ghiNgan('tag', NHAN_CAP[khoa.cap]);
		ghiNgan('title', khoa.ten);
		ghiNgan('teacher', khoa.giangVien);
		ghiNgan('desc', khoa.moTa);
		ghiNgan('price', tienTe.format(khoa.gia));
		ghiNgan('hours', khoa.gio + ' giờ');
	}
	app.inert = mo;
	drawer.inert = !mo;
	drawer.toggleAttribute('data-open', mo);
	backdrop.toggleAttribute('data-open', mo);
	if (mo) {
		drawer.querySelector('[data-close]').focus();
		return;
	}
	const nut = grid.querySelector('[data-detail][data-id="' + state.nutMo + '"]');
	if (nut) {
		nut.focus();
	}
	state.nutMo = 0;
}

function datChiaSe(share, mo) {
	share.toggleAttribute('data-open', mo);
	share.querySelector('[data-share-toggle]').setAttribute('aria-expanded', String(mo));
}

function dongChiaSe() {
	const dangMo = document.querySelector('[data-share][data-open]');
	if (dangMo) {
		datChiaSe(dangMo, false);
	}
	return dangMo;
}

function dongNgan() {
	state.khoa = 0;
	ghiUrl('day');
	apDungNgan();
}

async function taiDuLieu() {
	app.dataset.state = 'loading';
	statusLine.textContent = 'Đang tải danh mục...';
	try {
		const du = await layJson('khoa-hoc.json');
		state.khoaHoc = du.khoaHoc;
		app.dataset.state = 'ready';
		veDanhSach();
		apDungNgan();
	} catch (error) {
		app.dataset.state = 'error';
		statusLine.textContent = 'Không tải được: ' + error.message;
	}
}

form.addEventListener('submit', function (event) {
	event.preventDefault();
});

form.addEventListener('input', function (event) {
	if (event.target.name !== 'q') {
		return;
	}
	state.q = event.target.value;
	ghiUrl('thay');
	veDanhSach();
});

form.addEventListener('change', function (event) {
	if (event.target.name === 'q') {
		return;
	}
	state.cap = Array.from(form.querySelectorAll('[name="cap"]:checked')).map(function (box) {
		return box.value;
	});
	ghiUrl('day');
	veDanhSach();
});

document.addEventListener('click', function (event) {
	const detail = event.target.closest('[data-detail]');
	const toggle = event.target.closest('[data-share-toggle]');
	if (detail) {
		state.nutMo = Number(detail.dataset.id);
		state.khoa = state.nutMo;
		ghiUrl('day');
		apDungNgan();
	} else if (toggle) {
		const share = toggle.closest('[data-share]');
		const dangMo = share.hasAttribute('data-open');
		dongChiaSe();
		datChiaSe(share, !dangMo);
	} else if (event.target.closest('[data-close], [data-backdrop]')) {
		dongNgan();
	} else if (!event.target.closest('[data-share]')) {
		dongChiaSe();
	}
});

document.addEventListener('keydown', function (event) {
	if (event.key !== 'Escape') {
		return;
	}
	const dangMo = dongChiaSe();
	if (dangMo) {
		dangMo.querySelector('[data-share-toggle]').focus();
	} else if (state.khoa) {
		dongNgan();
	}
});

window.addEventListener('popstate', function () {
	docUrl();
	dongBoForm();
	veDanhSach();
	apDungNgan();
});

docUrl();
dongBoForm();
taiDuLieu();
