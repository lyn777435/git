(function () {
    'use strict';

    const frames = document.querySelectorAll('.frame');
    const dots = document.querySelectorAll('.dots button');
    const tabs = document.querySelectorAll('.cast-tabs .tab');
    const cards = document.querySelectorAll('.cast-card');
    const strips = document.querySelectorAll('.strip');
    const navLinks = document.querySelectorAll('.nav-link');
    const pages = document.querySelectorAll('.page');
    const PAGE_NAMES = ['home', 'cast', 'photos', 'making', 'contact'];

    const gallery = document.querySelector('#gallery');
    const castPanel = document.querySelector('.cast-panel');
    const tabBar = document.querySelector('.cast-tabs');
    const bar = document.querySelector('#bar');
    const cap = document.querySelector('#cap');
    const user = document.querySelector('#user');
    const quit = document.querySelector('#quit');
    const topBtn = document.querySelector('#top');
    const topbar = document.querySelector('.topbar');
    const video = document.querySelector('#storyVideo');
    const burger = document.querySelector('#burger');

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

    let rafId = null;
    let geo = [];
    let galleryTop = 0;

    try {
        const text = sessionStorage.getItem('login:session');
        const saved = text ? JSON.parse(text) : null;

        if (saved && saved.account) user.textContent = saved.account;
    } catch (err) {}

    function docTop(el) {
        let y = 0;
        while (el) {
            y += el.offsetTop;
            el = el.offsetParent;
        }
        return y;
    }

    function measure() {
        geo = [];
        for (let i = 0; i < frames.length; i++) {
            const f = frames[i];
            geo.push({
                top: docTop(f),
                h: f.offsetHeight || 1,
                img: f.querySelector('.frame-shot img'),
            });
        }

        galleryTop = gallery ? docTop(gallery) : 0;
    }

    function onScroll() {
        rafId = null;

        const vh = window.innerHeight;
        const y = window.scrollY;

        if (!motion.matches) {
            for (let i = 0; i < geo.length; i++) {
                const g = geo[i];
                if (!g.img) continue;

                const q = Math.min(1, Math.max(0, (vh - (g.top - y)) / (vh + g.h)));

                g.img.style.transform = `translate3d(0, ${((q - 0.5) * 9).toFixed(3)}%, 0)`;
            }
        }

        const max = document.documentElement.scrollHeight - vh;

        bar.style.transform = `scaleX(${(max > 0 ? Math.min(1, y / max) : 0).toFixed(4)})`;

        let active = -1;
        for (let i = 0; i < geo.length; i++) {
            if (geo[i].top - y <= 4) active = i;
        }

        for (let i = 0; i < dots.length; i++) {
            dots[i].classList.toggle('on', i === active);
        }

        const onPhotos = document.body.classList.contains('on-photos');
        if (gallery) document.body.classList.toggle('in-gallery', onPhotos && y + vh * 0.55 >= galleryTop);
    }

    function schedule() {
        if (rafId === null) rafId = requestAnimationFrame(onScroll);
    }

    window.addEventListener('scroll', schedule, { passive: true });

    window.addEventListener('resize', function () {
        measure();
        schedule();
    });

    window.addEventListener('load', function () {
        measure();
        schedule();
    });

    for (let i = 0; i < dots.length; i++) {
        dots[i].addEventListener('click', function () {
            const f = geo[Number(this.dataset.go)];
            if (f) window.scrollTo({ top: Math.max(0, f.top), behavior: 'smooth' });
        });
    }

    topBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    function pickCast(i) {
        for (let k = 0; k < tabs.length; k++) {
            const on = k === i;
            tabs[k].classList.toggle('on', on);
            tabs[k].setAttribute('aria-selected', String(on));
            tabs[k].tabIndex = on ? 0 : -1;
        }

        for (let k = 0; k < cards.length; k++) {
            const c = cards[k];
            if (k === i) {
                c.classList.remove('leaving');
                c.classList.add('is-on');
            } else {
                if (c.classList.contains('is-on')) {
                    c.classList.add('leaving');
                    leaveLater(c);
                }
                c.classList.remove('is-on');
            }
        }

        castPanel.dataset.i = i;
    }

    function leaveLater(card) {
        setTimeout(function () {
            card.classList.remove('leaving');
        }, 620);
    }

    for (let i = 0; i < tabs.length; i++) {
        tabs[i].addEventListener('click', function () {
            pickCast(i);
        });
    }

    tabBar.addEventListener('keydown', function (e) {
        let cur = 0;
        for (let i = 0; i < tabs.length; i++) {
            if (tabs[i].classList.contains('on')) {
                cur = i;
                break;
            }
        }

        let next = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (cur + 1) % tabs.length;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (cur - 1 + tabs.length) % tabs.length;

        if (next === null) return;

        e.preventDefault();
        pickCast(next);
        tabs[next].focus();
    });

    const CAPS = [
        '白昼。东京的柏油与糸守的草坡，被同一道光劈成两半。',
        '入夜。两座城市都睡了，只有那条光还醒着，把他们连在一起。',
        '黄昏之时。湖面把天烧成了橘色，他们终于握住了彼此的手。',
        '中断。城市的长阶梯上擦肩的那一刻，名字正从记忆里脱落。',
        '再度相连。火山口里，光在两人之间绕成一圈，像一条没断过的绳。'
    ];

    function pickStrip(i) {
        for (let k = 0; k < strips.length; k++) {
            strips[k].classList.toggle('is-on', k === i);
        }

        if (cap.textContent === CAPS[i]) return;

        cap.style.opacity = '0';
        setTimeout(function () {
            cap.textContent = CAPS[i];
            cap.style.opacity = '1';
        }, 180);
    }

    const EVENTS = ['mouseenter', 'click', 'focus'];

    for (let i = 0; i < strips.length; i++) {
        for (let j = 0; j < EVENTS.length; j++) {
            strips[i].addEventListener(EVENTS[j], function () {
                pickStrip(i);
            });
        }
    }

    function setNav(open) {
        document.body.classList.toggle('nav-open', open);
        burger.setAttribute('aria-expanded', String(open));
        burger.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
    }

    burger.addEventListener('click', function () {
        setNav(!document.body.classList.contains('nav-open'));
    });

    function showPage(name) {
        for (let i = 0; i < pages.length; i++) {
            pages[i].classList.toggle('is-on', pages[i].id === name);
        }

        for (let i = 0; i < navLinks.length; i++) {
            navLinks[i].classList.toggle('is-active', navLinks[i].getAttribute('href') === '#' + name);
        }

        for (let i = 0; i < PAGE_NAMES.length; i++) {
            document.body.classList.remove('on-' + PAGE_NAMES[i]);
        }
        document.body.classList.add('on-' + name);

        try {
            sessionStorage.setItem('home:page', name);
        } catch (err) {}

        window.scrollTo(0, 0);
        measure();
        onScroll();

        if (name === 'home') {
            startSlide();
        } else {
            stopSlide();
            if (video) video.pause();
        }
    }

    for (let i = 0; i < navLinks.length; i++) {
        navLinks[i].addEventListener('click', function (e) {
            e.preventDefault();

            showPage(this.getAttribute('href').slice(1));
            setNav(false);
        });
    }

    document.addEventListener('click', function (e) {
        if (!topbar.contains(e.target)) setNav(false);
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') setNav(false);
    });

    window.addEventListener('resize', function () {
        setNav(false);
    });

    const slides = document.querySelectorAll('.slide');
    const slideDots = document.querySelectorAll('.slide-dot');
    const heroBox = document.querySelector('.hero');

    let slideIndex = 0;
    let slideTimer = null;

    function showSlide(i) {
        slideIndex = (i + slides.length) % slides.length;

        for (let k = 0; k < slides.length; k++) {
            slides[k].classList.toggle('is-on', k === slideIndex);
        }

        for (let k = 0; k < slideDots.length; k++) {
            const on = k === slideIndex;
            slideDots[k].classList.toggle('on', on);
            slideDots[k].setAttribute('aria-selected', String(on));
        }
    }

    function stopSlide() {
        if (slideTimer !== null) {
            clearInterval(slideTimer);
            slideTimer = null;
        }
    }

    function startSlide() {
        stopSlide();

        if (motion.matches) return;

        slideTimer = setInterval(function () {
            showSlide(slideIndex + 1);
        }, 5500);
    }

    for (let i = 0; i < slideDots.length; i++) {
        slideDots[i].addEventListener('click', function () {
            showSlide(i);
            startSlide();
        });
    }

    const prevBtn = document.querySelector('#prevSlide');
    const nextBtn = document.querySelector('#nextSlide');

    prevBtn.addEventListener('click', function () {
        showSlide(slideIndex - 1);
        startSlide();
    });

    nextBtn.addEventListener('click', function () {
        showSlide(slideIndex + 1);
        startSlide();
    });

    heroBox.addEventListener('mouseenter', stopSlide);
    heroBox.addEventListener('mouseleave', function () {
        if (document.body.classList.contains('on-home')) startSlide();
    });

    document.addEventListener('visibilitychange', function () {
        if (document.hidden) {
            stopSlide();
        } else if (document.body.classList.contains('on-home')) {
            startSlide();
        }
    });

    quit.addEventListener('click', function () {
        try {
            sessionStorage.removeItem('login:session');
        } catch (err) {}
        location.href = 'index.html';
    });

    const msgForm = document.querySelector('#msgForm');

    if (msgForm) {
        const fName = document.querySelector('#fName');
        const fFrom = document.querySelector('#fFrom');
        const fText = document.querySelector('#fText');
        const msgList = document.querySelector('#msgList');
        const msgEmpty = document.querySelector('#msgEmpty');
        const msgCount = document.querySelector('#msgCount');
        const msgStatus = document.querySelector('#msgStatus');

        const STORE_KEY = 'contact:messages';
        const MAX_KEEP = 30;

        let messages = [];

        function loadMessages() {
            try {
                const raw = localStorage.getItem(STORE_KEY);
                const arr = raw ? JSON.parse(raw) : [];
                messages = Array.isArray(arr) ? arr : [];
            } catch (err) {
                messages = [];
            }
        }

        function saveMessages() {
            try {
                localStorage.setItem(STORE_KEY, JSON.stringify(messages));
            } catch (err) {}
        }

        function formatTime(ts) {
            const d = new Date(ts);
            const p = function (n) { return String(n).padStart(2, '0'); };
            return d.getFullYear() + '.' + p(d.getMonth() + 1) + '.' + p(d.getDate());
        }

        function el(tag, cls, text) {
            const node = document.createElement(tag);
            if (cls) node.className = cls;
            if (text) node.textContent = text;
            return node;
        }

        function renderMessages(newIndex) {
            msgList.textContent = '';

            for (let i = 0; i < messages.length; i++) {
                const m = messages[i];
                const li = el('li', 'msg-item' + (i === newIndex ? ' is-new' : ''));

                const head = el('div', 'msg-item-head');
                head.appendChild(el('span', 'msg-name', m.name));
                if (m.from) head.appendChild(el('span', 'msg-from', '来自 ' + m.from));
                head.appendChild(el('span', 'msg-time', formatTime(m.ts)));

                li.appendChild(head);
                li.appendChild(el('p', 'msg-text', m.text));
                msgList.appendChild(li);
            }

            msgEmpty.style.display = messages.length ? 'none' : '';
            msgCount.textContent = messages.length;
        }

        function say(text, ok) {
            msgStatus.textContent = text;
            msgStatus.classList.toggle('is-ok', !!ok);
        }

        msgForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const name = fName.value.trim();
            const from = fFrom.value.trim();
            const text = fText.value.trim();

            if (!name) { say('名字还空着 —— 这部片子讲的就是名字啊。', false); fName.focus(); return; }
            if (!text) { say('写点什么再寄出吧。', false); fText.focus(); return; }

            messages.unshift({ name: name, from: from, text: text, ts: Date.now() });

            if (messages.length > MAX_KEEP) messages.length = MAX_KEEP;

            saveMessages();
            renderMessages(0);
            msgForm.reset();
            say('已经贴上了。谢谢你留下名字。', true);
        });

        loadMessages();
        renderMessages(-1);
    }

    let startName = 'home';
    try {
        startName = sessionStorage.getItem('home:page') || 'home';
    } catch (err) {}

    let known = false;
    for (let i = 0; i < PAGE_NAMES.length; i++) {
        if (PAGE_NAMES[i] === startName) known = true;
    }

    showPage(known ? startName : 'home');
})();
