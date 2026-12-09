(function () {

    var G = window || this,
        even = G.BLOG.even,
        $ = G.BLOG.$,
        searchIco = $('#search'),
        searchWrap = $('#search-wrap'),
        keyInput = $('#key'),
        back = $('#back'),
        searchPanel = $('#search-panel'),
        searchResult = $('#search-result'),
        searchTpl = $('#search-tpl').innerHTML,
        JSON_DATA = (G.BLOG.ROOT + '/content.json').replace(/\/{2}/g, '/'),
        searchData,
        debounceTimer = null;

    function loadData(success) {

        if (!searchData) {
            var xhr = new XMLHttpRequest();
            xhr.open('GET', JSON_DATA, true);

            xhr.onload = function () {
                if (this.status >= 200 && this.status < 300) {
                    var res = JSON.parse(this.response);
                    searchData = res instanceof Array ? res : res.posts;
                    success(searchData);
                } else {
                    console.error(this.statusText);
                }
            };

            xhr.onerror = function () {
                console.error(this.statusText);
            };

            xhr.send();

        } else {
            success(searchData);
        }
    }

    function tpl(html, data) {
        return html.replace(/\{\w+\}/g, function (str) {
            var prop = str.replace(/\{|\}/g, '');
            return data[prop] || '';
        });
    }

    function escapeRegExp(str) {
        return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    var noop = G.BLOG.noop;
    var root = $('html');

    var Control = {
        show: function () {
            G.innerWidth < 760 ? root.classList.add('lock-size') : noop;
            searchPanel.classList.add('in');
        },
        hide: function () {
            G.innerWidth < 760 ? root.classList.remove('lock-size') : noop;
            searchPanel.classList.remove('in');
        }
    };

    function render(data) {
        var html = '';
        if (data.length) {

            html = data.map(function (post) {

                return tpl(searchTpl, {
                    title: post.title,
                    path: (G.BLOG.ROOT + '/' + post.path).replace(/\/{2,}/g, '/'),
                    date: new Date(post.date).toLocaleDateString(),
                    tags: (post.tags || []).map(function (tag) {
                        return '<span>#' + tag.name + '</span>';
                    }).join('')
                });

            }).join('');

        } else {
            html = '<li class="tips"><i class="icon icon-coffee icon-3x"></i><p>未找到相关文章，换个关键词试试</p></li>';
        }

        searchResult.innerHTML = html;
    }

    function regtest(raw, regExp) {
        regExp.lastIndex = 0;
        return regExp.test(raw);
    }

    function matcher(post, regExp) {
        return regtest(post.title, regExp) || (post.tags && post.tags.some(function (tag) {
            return regtest(tag.name, regExp);
        })) || (post.text && regtest(post.text, regExp));
    }

    function runSearch() {
        var key = keyInput.value.trim();
        if (!key) {
            Control.hide();
            return;
        }

        var parts = key.split(/\s+/).filter(Boolean).map(escapeRegExp);
        if (!parts.length) {
            Control.hide();
            return;
        }

        var regExp = new RegExp(parts.join('|'), 'gmi');

        loadData(function (data) {

            var result = data.filter(function (post) {
                return matcher(post, regExp);
            });

            render(result);
            Control.show();
        });
    }

    function search(e) {
        if (e && e.type === 'input') {
            if (debounceTimer) clearTimeout(debounceTimer);
            debounceTimer = setTimeout(runSearch, 120);
            return;
        }
        runSearch();
        if (e && e.preventDefault) e.preventDefault();
    }

    function openSearch() {
        searchWrap.classList.add('in');
        keyInput.focus();
    }

    function closeSearch() {
        searchWrap.classList.remove('in');
        Control.hide();
        keyInput.blur();
    }

    searchIco.addEventListener(even, function () {
        searchWrap.classList.toggle('in');
        keyInput.value = '';
        if (searchWrap.classList.contains('in')) {
            keyInput.focus();
        } else {
            Control.hide();
            keyInput.blur();
        }
    });

    back.addEventListener(even, function () {
        closeSearch();
    });

    document.addEventListener(even, function (e) {
        if (e.target.id !== 'key' && !searchPanel.contains(e.target) && even === 'click') {
            Control.hide();
        }
    });

    document.addEventListener('keydown', function (e) {
        var tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
        var isEditable = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable);

        if (e.key === '/' && !isEditable && !e.ctrlKey && !e.metaKey && !e.altKey) {
            e.preventDefault();
            openSearch();
        } else if (e.key === 'Escape' && (searchWrap.classList.contains('in') || searchPanel.classList.contains('in'))) {
            closeSearch();
        }
    });

    keyInput.addEventListener('input', search);
    keyInput.addEventListener(even, search);

}).call(this);
