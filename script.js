(function () {
    'use strict';

    const USERS = [{ account: 'demo', password: 'demo123', name: 'demo' }];

    const STORE = 'login:remember';

    const form = document.querySelector('#loginForm');
    const box = document.querySelector('#box');
    const account = document.querySelector('#account');
    const password = document.querySelector('#password');
    const eye = document.querySelector('#eye');
    const caps = document.querySelector('#caps');
    const remember = document.querySelector('#remember');
    const tip = document.querySelector('#tip');
    const submit = document.querySelector('#submit');
    const register = document.querySelector('#register');
    const forgot = document.querySelector('#forgot');
    const done = document.querySelector('#done');
    const welcome = document.querySelector('#welcome');
    const back = document.querySelector('#back');
    const enter = document.querySelector('#enter');

    function showTip(msg) {
        tip.textContent = msg;
        tip.classList.add('show');
    }

    function clearTip() {
        tip.classList.remove('show');
        tip.textContent = '';
    }

    function shake() {
        box.classList.remove('shake');

        box.offsetWidth;

        box.classList.add('shake');

        setTimeout(function () {
            box.classList.remove('shake');
        }, 460);
    }

    function setLoading(state) {
        submit.classList.toggle('loading', state);
        submit.disabled = state;
    }

    try {
        const text = localStorage.getItem(STORE);
        const saved = text ? JSON.parse(text) : null;

        if (saved && saved.account) {
            account.value = saved.account;
            remember.checked = true;
            password.focus();
        }
    } catch (err) {}

    eye.addEventListener('click', function () {
        const show = password.type === 'password';
        const label = show ? '隐藏密码' : '显示密码';

        password.type = show ? 'text' : 'password';
        eye.classList.toggle('on', show);

        eye.setAttribute('aria-label', label);
        eye.setAttribute('title', label);

        password.focus();

        const n = password.value.length;
        try {
            password.setSelectionRange(n, n);
        } catch (err) {}
    });

    function checkCaps(e) {
        if (typeof e.getModifierState !== 'function') return;
        caps.classList.toggle('show', e.getModifierState('CapsLock'));
    }

    password.addEventListener('keydown', checkCaps);
    password.addEventListener('keyup', checkCaps);

    password.addEventListener('blur', function () {
        caps.classList.remove('show');
    });

    account.addEventListener('input', clearTip);
    password.addEventListener('input', clearTip);

    function requestLogin(acc, pwd) {
        return new Promise(function (resolve, reject) {
            setTimeout(function () {
                let user = null;
                for (let i = 0; i < USERS.length; i++) {
                    if (USERS[i].account === acc) {
                        user = USERS[i];
                        break;
                    }
                }

                if (!user) reject({ message: '账号不存在，请检查后重试', field: account });
                else if (user.password !== pwd) reject({ message: '密码错误，请重新输入', field: password });
                else resolve(user);
            }, 800);
        });
    }

    form.addEventListener('submit', async function (e) {
        e.preventDefault();

        clearTip();

        const acc = account.value.trim();
        const pwd = password.value;

        if (!acc) { shake(); showTip('请输入账号'); account.focus(); return; }
        if (!pwd) { shake(); showTip('请输入密码'); password.focus(); return; }

        setLoading(true);

        try {
            const user = await requestLogin(acc, pwd);

            if (remember.checked) localStorage.setItem(STORE, JSON.stringify({ account: acc }));
            else localStorage.removeItem(STORE);

            welcome.textContent = `欢迎回来，${user.name}`;

            try {
                sessionStorage.setItem('login:session', JSON.stringify({ account: user.account }));
            } catch (err) {}

            done.classList.add('show');
            done.setAttribute('aria-hidden', 'false');
            enter.focus();
        } catch (err) {
            shake();
            showTip(err.message);
            err.field.focus();
            err.field.select();
        } finally {
            setLoading(false);
        }
    });

    enter.addEventListener('click', function () {
        location.href = 'home.html';
    });

    back.addEventListener('click', function () {
        done.classList.remove('show');
        done.setAttribute('aria-hidden', 'true');
        password.value = '';
        password.type = 'password';
        eye.classList.remove('on');
        clearTip();

        (account.value ? password : account).focus();
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && done.classList.contains('show')) back.click();
    });

    register.addEventListener('click', function () {
        showTip('注册功能暂未开放，请联系管理员开通');
    });
    forgot.addEventListener('click', function () {
        showTip('请联系管理员重置密码');
    });
})();

