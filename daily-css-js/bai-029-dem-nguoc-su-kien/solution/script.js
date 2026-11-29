const STORAGE_KEY = 'bai-029-su-kien';
const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const app = document.querySelector('[data-app]');
const form = app.querySelector('[data-form]');
const errorText = app.querySelector('[data-error]');
const emptyText = app.querySelector('[data-empty]');
const list = app.querySelector('[data-list]');
const itemTemplate = app.querySelector('[data-item-template]');

const dateFormat = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'full', timeStyle: 'short' });
const relativeFormat = new Intl.RelativeTimeFormat('vi', { numeric: 'auto' });

const state = { events: loadEvents() };

function loadEvents() {
	const raw = localStorage.getItem(STORAGE_KEY);
	if (raw === null) {
		return [{ id: 1, title: 'Năm mới 2027', time: new Date(2027, 0, 1).getTime() }];
	}
	try {
		return JSON.parse(raw);
	} catch (error) {
		return [];
	}
}

function saveEvents() {
	localStorage.setItem(STORAGE_KEY, JSON.stringify(state.events));
}

function pad(value) {
	return String(value).padStart(2, '0');
}

function formatRemaining(diff) {
	const days = Math.floor(diff / DAY);
	const hours = Math.floor((diff % DAY) / HOUR);
	const minutes = Math.floor((diff % HOUR) / MINUTE);
	const seconds = Math.floor((diff % MINUTE) / SECOND);
	return 'Còn ' + days + ' ngày ' + pad(hours) + ':' + pad(minutes) + ':' + pad(seconds);
}

function formatRelative(diff) {
	const size = Math.abs(diff);
	if (size >= DAY) {
		return relativeFormat.format(Math.trunc(diff / DAY), 'day');
	}
	if (size >= HOUR) {
		return relativeFormat.format(Math.trunc(diff / HOUR), 'hour');
	}
	return relativeFormat.format(Math.trunc(diff / MINUTE), 'minute');
}

function createItem(event) {
	const item = itemTemplate.content.firstElementChild.cloneNode(true);
	item.dataset.id = event.id;
	item.querySelector('[data-title]').textContent = event.title;
	item.querySelector('[data-when]').textContent = dateFormat.format(new Date(event.time));
	return item;
}

function tick() {
	const now = Date.now();
	list.querySelectorAll('[data-item]').forEach(function (item) {
		const event = state.events.find(function (entry) {
			return entry.id === Number(item.dataset.id);
		});
		const diff = event.time - now;
		const past = diff <= 0;
		item.toggleAttribute('data-past', past);
		item.querySelector('[data-remaining]').textContent = past ? 'Đã diễn ra' : formatRemaining(diff);
		item.querySelector('[data-relative]').textContent = formatRelative(diff);
	});
}

function render() {
	state.events.sort(function (a, b) {
		return a.time - b.time;
	});
	list.replaceChildren(...state.events.map(createItem));
	emptyText.toggleAttribute('hidden', state.events.length > 0);
	tick();
}

function handleSubmit(event) {
	event.preventDefault();
	const title = form.elements.title.value.trim();
	const time = new Date(form.elements.when.value).getTime();
	if (title === '' || Number.isNaN(time)) {
		errorText.textContent = 'Hãy nhập tên sự kiện và chọn thời điểm.';
		return;
	}
	errorText.textContent = '';
	state.events.push({ id: Date.now(), title: title, time: time });
	saveEvents();
	render();
	form.reset();
	form.elements.title.focus();
}

function handleClick(event) {
	const button = event.target.closest('[data-remove]');
	if (button === null) {
		return;
	}
	const id = Number(button.closest('[data-item]').dataset.id);
	state.events = state.events.filter(function (entry) {
		return entry.id !== id;
	});
	saveEvents();
	render();
}

form.addEventListener('submit', handleSubmit);
list.addEventListener('click', handleClick);
setInterval(tick, SECOND);
render();
