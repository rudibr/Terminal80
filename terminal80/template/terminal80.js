/*
 * Terminal80 for phpBB 3.3
 * Dark/light switch, image on/off switch (off by default), smilies as text.
 * License: GPL-2.0
 */
(function () {
	'use strict';

	var doc = document;
	var root = doc.documentElement;
	var cls = root.classList;

	var danish = /^da/i.test(root.getAttribute('lang') || '');
	var L = danish ? {
		dark: '[Mørk]', light: '[Lys]', show: '[Vis billeder]', hide: '[Skjul billeder]',
		modeTitle: 'Skift mellem mørk og lys visning', imgTitle: 'Vis eller skjul billeder i indlæg',
		img: 'BILLEDE', reveal: 'Klik for at vise billedet'
	} : {
		dark: '[Dark]', light: '[Light]', show: '[Show img]', hide: '[Hide img]',
		modeTitle: 'Switch between dark and light mode', imgTitle: 'Show or hide images in posts',
		img: 'IMG', reveal: 'Click to show this image'
	};

	function store(key, value) {
		try { localStorage.setItem(key, value); } catch (e) { /* private mode: setting lasts for this page only */ }
	}

	var darkQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

	function isDark() {
		if (cls.contains('t80-dark')) { return true; }
		if (cls.contains('t80-light')) { return false; }
		return !!(darkQuery && darkQuery.matches);
	}

	function imagesOn() {
		return !cls.contains('t80-noimg');
	}

	function each(selector, fn, scope) {
		Array.prototype.forEach.call((scope || doc).querySelectorAll(selector), fn);
	}

	/* ---- Switches in the menu bar ---- */

	function updateLabels() {
		each('.t80-theme-toggle', function (a) {
			a.textContent = isDark() ? L.light : L.dark;
			a.title = L.modeTitle;
		});
		each('.t80-img-toggle', function (a) {
			a.textContent = imagesOn() ? L.hide : L.show;
			a.title = L.imgTitle;
		});
	}

	doc.addEventListener('click', function (e) {
		var a = e.target.closest ? e.target.closest('.t80-theme-toggle, .t80-img-toggle') : null;
		if (!a) { return; }
		e.preventDefault();
		if (a.classList.contains('t80-theme-toggle')) {
			var next = isDark() ? 'light' : 'dark';
			cls.remove('t80-dark', 't80-light');
			cls.add('t80-' + next);
			store('t80-theme', next);
		} else {
			var on = !imagesOn();
			cls.toggle('t80-noimg', !on);
			store('t80-img', on ? 'on' : 'off');
			if (on) {
				each('.t80-shown', function (el) { el.classList.remove('t80-shown'); });
			}
		}
		updateLabels();
	});

	if (darkQuery) {
		var onChange = function () { updateLabels(); };
		if (darkQuery.addEventListener) { darkQuery.addEventListener('change', onChange); }
		else if (darkQuery.addListener) { darkQuery.addListener(onChange); }
	}

	/* ---- Smilies become their text code, e.g. :) ---- */

	function textSmilies(scope) {
		each('img.smilies, .smiley-box a > img', function (img) {
			var span = doc.createElement('span');
			span.className = 't80-smiley';
			span.textContent = img.getAttribute('alt') || '';
			span.title = img.getAttribute('title') || '';
			img.parentNode.replaceChild(span, img);
		}, scope);
	}

	/* ---- Images in posts: a one-line text placeholder while images are off ---- */

	function fileName(url) {
		try {
			var path = new URL(url, location.href).pathname;
			var name = decodeURIComponent(path.substring(path.lastIndexOf('/') + 1));
			return name || url;
		} catch (e) {
			return url;
		}
	}

	function describe(img) {
		var alt = (img.getAttribute('alt') || '').trim();
		var generic = !alt || /^(image|billede|bild)$/i.test(alt);
		var name = generic ? fileName(img.getAttribute('src') || '') : alt;
		var info = '';
		var title = img.getAttribute('title') || '';
		var size = title.match(/\(([\d.,]+\s*[KMG]?i?B)\)/i);
		if (size) {
			info = ' ' + size[1];
		} else {
			var dd = img.closest('dl.file');
			dd = dd ? dd.querySelector('dd:last-child') : null;
			var m = dd ? dd.textContent.match(/\(([\d.,]+\s*[KMG]?i?B)\)/i) : null;
			if (m) { info = ' ' + m[1]; }
		}
		return '[' + L.img + '] ' + name + info;
	}

	function placeholders(scope) {
		each('img.postimage', function (img) {
			if (img.getAttribute('data-t80') || img.closest('.signature')) { return; }
			img.setAttribute('data-t80', '1');

			var link = img.parentNode && img.parentNode.tagName === 'A' ? img.parentNode : null;
			var ph = doc.createElement('a');
			ph.className = 't80-ph';
			ph.href = link ? link.href : img.getAttribute('src');
			ph.textContent = describe(img);
			ph.title = L.reveal;

			ph.addEventListener('click', function (e) {
				// Ctrl/Cmd/middle click opens the image itself; a normal click shows it in place.
				if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) { return; }
				e.preventDefault();
				img.classList.add('t80-shown');
				ph.classList.add('t80-shown');
			});

			var anchor = link || img;
			anchor.parentNode.insertBefore(ph, anchor);
		}, scope);
	}

	/* ---- Other attachments: [ZIP] name (size) ---- */

	function fileTags(scope) {
		each('dl.file dt a.postlink', function (a) {
			if (a.getAttribute('data-t80')) { return; }
			a.setAttribute('data-t80', '1');
			var m = (a.textContent || '').match(/\.([a-z0-9]{1,5})\s*$/i);
			var tag = doc.createElement('span');
			tag.className = 't80-filetag';
			tag.textContent = '[' + (m ? m[1].toUpperCase() : 'FILE') + '] ';
			a.parentNode.insertBefore(tag, a);
		}, scope);
	}

	function process(scope) {
		textSmilies(scope);
		placeholders(scope);
		fileTags(scope);
	}

	updateLabels();
	process(doc);

	// Posts loaded later (preview, quick reply, AJAX) get the same treatment.
	if (window.MutationObserver) {
		new MutationObserver(function (records) {
			records.forEach(function (r) {
				Array.prototype.forEach.call(r.addedNodes, function (n) {
					if (n.nodeType === 1 && !n.classList.contains('t80-ph') && !n.classList.contains('t80-smiley') && !n.classList.contains('t80-filetag')) {
						process(n);
					}
				});
			});
		}).observe(doc.body, { childList: true, subtree: true });
	}
})();
