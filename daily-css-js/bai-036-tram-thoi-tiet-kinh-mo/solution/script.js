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
