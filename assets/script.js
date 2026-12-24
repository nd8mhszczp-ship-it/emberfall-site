/* 专注力研究所 · 共享脚本 */
(function () {
  'use strict';

  /* ---------- 滚动显现 ---------- */
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach(function (el) { observer.observe(el); });

  /* ---------- 移动端导航 ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.main-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', nav.classList.contains('open'));
    });
  }

  /* ---------- 数字滚动 ---------- */
  var counters = document.querySelectorAll('[data-count]');
  var cObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target;
      cObserver.unobserve(el);
      var target = parseFloat(el.getAttribute('data-count'));
      var decimals = (el.getAttribute('data-count').split('.')[1] || '').length;
      var start = null, dur = 1600;
      function tick(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (target * eased).toFixed(decimals);
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.5 });
  counters.forEach(function (el) { cObserver.observe(el); });

  /* ---------- ASRS-6 自评（help.html） ---------- */
  var quiz = document.getElementById('asrs-quiz');
  if (quiz) {
    var items = quiz.querySelectorAll('.quiz-item');
    var result = quiz.querySelector('.quiz-result');
    var progress = quiz.querySelector('.quiz-progress');
    var scoreEl = quiz.querySelector('.quiz-score b');
    var verdictEl = quiz.querySelector('.quiz-verdict');
    var idx = 0, score = 0;
    // 计分说明：第 1–3 题 A 频率为“有时”及以上计 1 分，第 4–6 题（按 ASRS 原版触发规则）以“经常”及以上计分
    var thresholds = [2, 2, 2, 3, 3, 3]; // 0 从不 1 很少 2 有时 3 经常 4 非常经常

    function show(i) {
      items.forEach(function (it, k) { it.classList.toggle('on', k === i); });
      progress.textContent = 'Q' + (i + 1) + ' / ' + items.length;
    }

    function finish() {
      items.forEach(function (it) { it.classList.remove('on'); });
      result.classList.add('on');
      scoreEl.textContent = score;
      if (score >= 4) {
        verdictEl.innerHTML = '你的回答中有 <strong>' + score + ' / 6</strong> 项符合筛查关注线。这并不意味着你患有 ADHD——量表无法替代诊断。但它是一个值得认真对待的信号：建议预约正规医院的<strong>精神科 / 临床心理科</strong>，与医生聊一聊你的日常困扰。早一步理解，就少很多年的自我怀疑。';
      } else {
        verdictEl.innerHTML = '你的回答中有 <strong>' + score + ' / 6</strong> 项落在筛查关注线以内。目前没有看到指向 ADHD 的集中信号。不过，如果你依然长期被拖延、走神或情绪冲动困扰，也可以继续阅读本站内容，或咨询专业人士——困扰本身同样值得被认真对待。';
      }
    }

    quiz.querySelectorAll('.quiz-opts').forEach(function (group, gi) {
      group.querySelectorAll('button').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var v = parseInt(btn.getAttribute('data-v'), 10);
          if (v >= thresholds[gi]) score++;
          idx++;
          if (idx < items.length) show(idx); else finish();
        });
      });
    });

    var restart = quiz.querySelector('.quiz-restart');
    if (restart) {
      restart.addEventListener('click', function () {
        idx = 0; score = 0;
        result.classList.remove('on');
        show(0);
      });
    }
    show(0);
  }
})();
