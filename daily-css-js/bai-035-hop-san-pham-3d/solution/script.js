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
