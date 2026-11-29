const STORAGE_KEY = 'bai-030-tep';
const MARGIN = 8;

const app = document.querySelector('[data-app]');
const list = app.querySelector('[data-list]');
const menu = app.querySelector('[data-menu]');
const rowTemplate = app.querySelector('[data-row-template]');
const countText = document.querySelector('[data-count]');

const dateFormat = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium' });

const state = { files: loadFiles(), selected: null, menuId: null };

function sampleFiles() {
	const names = ['Báo cáo quý 3.docx', 'Ảnh chụp màn hình.png', 'Danh sách khách mời.xlsx', 'Bản nhạc nền.mp3', 'Hợp đồng thuê nhà.pdf', 'Kế hoạch năm 2027.md', 'Ảnh gia đình.jpg', 'Hoá đơn điện tháng 10.pdf', 'Bài thuyết trình.pptx', 'Ghi chú họp nhóm.txt', 'Video hướng dẫn.mp4', 'Sao lưu dữ liệu.zip', 'Sơ đồ căn nhà.dwg', 'Ảnh cưới.raw'];
	return names.map(function (name, index) {
		return { id: index + 1, name: name, size: (index + 3) * 53000, modified: new Date(2026, 10, 28 - index).getTime(), pinned: false };
	});
}

function loadFiles() {
	const raw = localStorage.getItem(STORAGE_KEY);
	if (raw === null) {
		return sampleFiles();
	}
	try {
		return JSON.parse(raw);
	} catch (error) {
		return sampleFiles();
	}
}

function saveFiles() {
	localStorage.setItem(STORAGE_KEY, JSON.stringify(state.files));
}

function findFile(id) {
	return state.files.find(function (file) {
		return file.id === id;
	});
}

function findRow(id) {
	return list.querySelector('[data-id="' + id + '"]');
}

function createRow(file) {
	const row = rowTemplate.content.firstElementChild.cloneNode(true);
	row.dataset.id = file.id;
	row.toggleAttribute('data-pinned', file.pinned);
	row.querySelector('[data-name]').textContent = file.name;
	row.querySelector('[data-meta]').textContent = Math.round(file.size / 1024) + ' KB, ' + dateFormat.format(new Date(file.modified));
	return row;
}

function markSelected() {
	list.querySelectorAll('[data-file]').forEach(function (row) {
		const on = Number(row.dataset.id) === state.selected;
		row.toggleAttribute('data-selected', on);
		row.setAttribute('aria-selected', String(on));
	});
}

function renderList() {
	const sorted = state.files.slice().sort(function (a, b) {
		if (a.pinned !== b.pinned) {
			return a.pinned ? -1 : 1;
		}
		return a.name.localeCompare(b.name, 'vi');
	});
	list.replaceChildren(...sorted.map(createRow));
	const pinned = state.files.filter(function (file) {
		return file.pinned;
	}).length;
	countText.textContent = state.files.length + ' tệp, ' + pinned + ' đã ghim';
	markSelected();
}

function openMenu(id, x, y) {
	state.menuId = id;
	menu.querySelector('[data-action="pin"]').textContent = findFile(id).pinned ? 'Bỏ ghim' : 'Ghim lên đầu';
	const left = Math.max(MARGIN, Math.min(x, window.innerWidth - menu.offsetWidth - MARGIN));
	const top = Math.max(MARGIN, Math.min(y, window.innerHeight - menu.offsetHeight - MARGIN));
	menu.style.setProperty('--x', left + 'px');
	menu.style.setProperty('--y', top + 'px');
	menu.toggleAttribute('data-open', true);
	menu.querySelector('[role="menuitem"]').focus();
}

function closeMenu(returnFocus) {
	if (!menu.hasAttribute('data-open')) {
		return;
	}
	const row = findRow(state.menuId);
	menu.toggleAttribute('data-open', false);
	state.menuId = null;
	if (returnFocus && row !== null) {
		row.focus();
	}
}

function runAction(action) {
	const id = state.menuId;
	const file = findFile(id);
	if (action === 'pin') {
		file.pinned = !file.pinned;
	} else if (action === 'duplicate') {
		const name = file.name.replace(/(\.[^.]+)$/, ' (bản sao)$1');
		state.files.push({ id: Date.now(), name: name, size: file.size, modified: Date.now(), pinned: false });
	} else {
		state.files = state.files.filter(function (entry) {
			return entry.id !== id;
		});
		state.selected = null;
	}
	saveFiles();
	closeMenu(false);
	renderList();
	const target = findRow(id) || list.querySelector('[data-file]');
	if (target !== null) {
		target.focus();
	}
}

function selectRow(row) {
	state.selected = Number(row.dataset.id);
	markSelected();
}

function handleContextMenu(event) {
	const row = event.target.closest('[data-file]');
	if (event.target.closest('[data-menu]') !== null) {
		event.preventDefault();
		return;
	}
	if (row === null) {
		closeMenu(false);
		return;
	}
	event.preventDefault();
	selectRow(row);
	openMenu(state.selected, event.clientX, event.clientY);
}

function handleMenuKey(event) {
	const items = Array.from(menu.querySelectorAll('[role="menuitem"]'));
	if (event.key === 'Escape' || event.key === 'Tab') {
		event.preventDefault();
		closeMenu(true);
	} else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
		event.preventDefault();
		const step = event.key === 'ArrowDown' ? 1 : -1;
		const index = items.indexOf(document.activeElement);
		items[(index + step + items.length) % items.length].focus();
	}
}

function handleKeydown(event) {
	if (menu.hasAttribute('data-open')) {
		handleMenuKey(event);
		return;
	}
	const row = event.target.closest('[data-file]');
	if (row === null) {
		return;
	}
	if (event.key === 'Enter') {
		selectRow(row);
	} else if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) {
		event.preventDefault();
		selectRow(row);
		const rect = row.getBoundingClientRect();
		openMenu(state.selected, rect.left + 24, rect.bottom);
	}
}

function handleClick(event) {
	const item = event.target.closest('[data-action]');
	if (item !== null) {
		runAction(item.dataset.action);
		return;
	}
	closeMenu(false);
	const row = event.target.closest('[data-file]');
	if (row !== null) {
		selectRow(row);
	}
}

document.addEventListener('contextmenu', handleContextMenu);
document.addEventListener('keydown', handleKeydown);
document.addEventListener('click', handleClick);
window.addEventListener('scroll', function () {
	closeMenu(false);
});
window.addEventListener('resize', function () {
	closeMenu(false);
});
renderList();
