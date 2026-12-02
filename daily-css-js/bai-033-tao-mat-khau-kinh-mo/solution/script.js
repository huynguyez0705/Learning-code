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
