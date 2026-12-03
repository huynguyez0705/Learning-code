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
