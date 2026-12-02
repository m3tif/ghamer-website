/* =========================================================
   GHAMER — interactions & motion
   GSAP + ScrollTrigger + Lenis
   ========================================================= */
(function () {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  document.documentElement.classList.add("js");
  gsap.registerPlugin(ScrollTrigger);

  /* ---------------- smooth scroll ---------------- */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const scrollToTarget = (target) => {
    if (!target) return;
    if (lenis) lenis.scrollTo(target, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
    else target.scrollIntoView({ behavior: "smooth" });
  };
  $$("[data-scroll]").forEach((a) =>
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (!id || id.length < 2) return;
      const t = document.querySelector(id);
      if (!t) return;
      e.preventDefault();
      document.body.classList.remove("nav-open");
      scrollToTarget(id === "#top" ? 0 : t);
    })
  );

  /* ---------------- content data ---------------- */
  const services = [
    ["الاستراتيجية والاستشارات التسويقية", "نحلل السوق والمنافسين، ونبني لك خطة نمو بأهداف وأرقام واضحة"],
    ["بناء الهوية التجارية", "شعار وألوان ونبرة صوت تعكس شخصية علامتك وتثبت في ذاكرة جمهورك"],
    ["إدارة السوشيال ميديا وصناعة المحتوى", "محتوى يتكلم لغة جمهورك، يبني الثقة، ويحوّل المتابع إلى عميل"],
    ["الإعلانات الممولة", "حملات مدروسة على سناب شات وتيك توك وإنستقرام وقوقل، تركّز على العائد مو بس الوصول"],
    ["الإنتاج المرئي والتصوير", "تصوير احترافي، ريلز، موشن جرافيك، وفيديوهات تعريفية بجودة تليق بعلامتك"],
    ["التسويق عبر المؤثرين", "نختار المؤثر الأنسب لجمهورك، وندير التعاون، ونقيس أثره"],
    ["المتاجر الإلكترونية", "إنشاء وتطوير متجرك على سلة وزد، وتحسين تجربة الشراء لرفع نسبة التحويل"],
    ["تصميم الواجهات والبرمجة", "مواقع وتطبيقات وأنظمة SaaS بتجربة استخدام سلسة وتصميم عصري"],
    ["تحسين محركات البحث SEO", "نخلي عملاءك يلقونك أول ما يبحثون عنك في قوقل"],
    ["حلول الدروبشيبينق", "نربطك بموردين داخل السعودية وخارجها، ونجهّز متجرك للبيع بدون مخزون وبشحن أسرع لعملائك"],
    ["الظهور في محركات الذكاء الاصطناعي", "جهّز علامتك لتظهر في إجابات ChatGPT وGemini وأدوات البحث الذكي قبل منافسيك."],
  ];
  // Road steps — positions taken from the Figma frame (1440 × 1760 region)
  const steps = [
    { n: "01", t: "نكتشف مشروعك", d: "نتعرف على علامتك واحتياجاتك، ونحلل السوق والمنافسين والجمهور المستهدف", c: [378, 154], r: 362, top: 164 },
    { n: "02", t: "نرسم خطتك", d: "نحدد أهدافك بالأرقام، ونبني استراتيجية تناسب طبيعة مشروعك وتوجه علامتك.", c: [951, 337], r: 1286, top: 343 },
    { n: "03", t: "ننطلق بالإبداع", d: "نحوّل الاستراتيجية إلى هوية وأفكار ومحتوى يميزك عن منافسينك", c: [1018, 686], r: 1002, top: 696 },
    { n: "04", t: "ننفّذ باحترافية", d: "نطلق التنفيذ عبر القنوات الأنسب، ونتابع كل تفصيلة لضمان جودة الشغل", c: [694, 1125], r: 1029, top: 1131 },
    { n: "05", t: "نقيس ونطوّر", d: "نحلل الأداء ونقيس النتائج، ونطوّر الخطة باستمرار عشان يكون نموك مستدام", c: [872, 1584], r: 856, top: 1594 },
  ];
  // NOTE: placeholder testimonials — replace with real client quotes before launch.
  const reviews = [
    "من أول اجتماع حسّينا إنهم فاهمين السوق السعودي، والمحتوى صار يشبه جمهورنا فعلاً.",
    "التقارير الشهرية واضحة، وصرنا نعرف كل ريال وين راح ووش جاب.",
    "صمموا لنا هوية كاملة وطلعت أحلى من اللي كنا متخيلينه.",
    "الحملات الإعلانية رفعت مبيعات المتجر بشكل ملحوظ خلال الموسم.",
    "فريق متعاون وسريع في الرد، وأي تعديل نطلبه يتنفذ بنفس اليوم.",
    "الريلز والتصوير نقلوا حساباتنا لمستوى ثاني تماماً.",
    "سووا لنا المتجر على سلة من الصفر وكانت التجربة سلسة جداً.",
    "أكثر شي عجبني الشفافية، كل خطوة متفق عليها بالأرقام.",
  ];

  /* ---------------- build: service cards (slider) ---------------- */
  const track = $("#svcTrack");
  const markSvg = '<svg class="svc-card__mark" viewBox="0 0 1330 1218" aria-hidden="true"><path fill-rule="evenodd" d="M369 0H1330V968L1082 1218H117V252Z M669 147a92 92 0 1 0 184 0a92 92 0 1 0-184 0Z M596 307H1107V394L942 558H596V905H344V559Z M850 651H1107V906L852 1160V905H596Z"/></svg>';
  services.forEach(([t, d], i) => {
    const el = document.createElement("article");
    el.className = "svc-card";
    el.innerHTML = `${markSvg}<div class="svc-card__num">${String(i + 1).padStart(2, "0")}</div>
      <div class="svc-card__body"><h3 class="svc-card__title">${t}</h3><p class="svc-card__desc">${d}</p><a class="btn" href="#contact">اكتشف</a></div>`;
    track.appendChild(el);
    el.querySelector(".btn").addEventListener("click", (e) => { e.preventDefault(); scrollToTarget($("#contact")); });
  });

  /* ---------------- build: roadmap steps ---------------- */
  const stage = $("#roadStage");
  const W = 1440, H = 1760;
  steps.forEach((s) => {
    const el = document.createElement("div");
    el.className = "step";
    el.innerHTML = `<div class="step__dot" style="left:${(s.c[0] / W) * 100}%;top:${(s.c[1] / H) * 100}%"><span>${s.n}</span></div>
      <div class="step__txt" style="right:${((W - s.r) / W) * 100}%;top:${(s.top / H) * 100}%"><h4>${s.t}</h4><p>${s.d}</p></div>`;
    stage.appendChild(el);
  });
  const roadM = $("#roadMobile");
  steps.forEach((s) => {
    const el = document.createElement("div");
    el.className = "mstep";
    el.innerHTML = `<div class="mstep__dot"><span>${s.n}</span></div><h4>${s.t}</h4><p>${s.d}</p>`;
    roadM.appendChild(el);
  });

  /* ---------------- build: testimonials ---------------- */
  const quoteSvg = '<svg class="rcard__quote" viewBox="0 0 48 48" fill="currentColor"><path d="M20 10C11 13 6 20 6 29v9h14V24h-7c0-5 3-8 8-10l-1-4Zm22 0c-9 3-14 10-14 19v9h14V24h-7c0-5 3-8 8-10l-1-4Z"/></svg>';
  const card = (txt, i) => `<figure class="rcard">${quoteSvg}<div class="rcard__stars" aria-label="5 نجوم">★★★★★</div>
      <blockquote class="rcard__text">${txt}</blockquote>
      <figcaption class="rcard__who"><span class="rcard__avatar">${["أ", "س", "م", "ن", "ع", "ر", "ف", "ل"][i % 8]}</span><span><div class="rcard__name">اسم العميل</div><div class="rcard__role">اسم العلامة التجارية</div></span></figcaption></figure>`;
  const rowsEl = $("#reviewRows");
  [reviews.slice(0, 4), reviews.slice(4)].forEach((row, r) => {
    const m = document.createElement("div");
    m.className = "marquee" + (r ? " marquee--rev" : "");
    m.style.setProperty("--dur", "46s");
    m.innerHTML = `<div class="marquee__track"><div class="marquee__group">${row.map((t, i) => card(t, i + r * 4)).join("")}</div></div>`;
    rowsEl.appendChild(m);
  });

  /* ---------------- marquee: clone groups for a seamless loop ---------------- */
  function setupMarquees() {
    $$(".marquee").forEach((m) => {
      const track = $(".marquee__track", m);
      const groups = $$(".marquee__group", track);
      groups.slice(1).forEach((g) => g.remove());
      const g = groups[0];
      const gw = g.getBoundingClientRect().width;
      if (!gw) return;
      const copies = Math.max(1, Math.ceil(window.innerWidth / gw)) + 1;
      for (let i = 0; i < copies; i++) {
        const c = g.cloneNode(true);
        c.setAttribute("aria-hidden", "true");
        track.appendChild(c);
      }
      track.style.setProperty("--shift", gw + "px");
      const speed = parseFloat(m.dataset.speed || (m.closest(".reviews") ? 55 : 70));
      track.style.animationName = "none";
      track.style.animation = `marqueeShift ${gw / speed}s linear infinite`;
      if (m.classList.contains("marquee--rev")) track.style.animationDirection = "reverse";
    });
  }
  const ks = document.createElement("style");
  ks.textContent = "@keyframes marqueeShift{from{transform:translate3d(0,0,0)}to{transform:translate3d(calc(-1*var(--shift)),0,0)}}";
  document.head.appendChild(ks);

  /* ---------------- word split (keeps Arabic shaping intact) ---------------- */
  function splitWords(el) {
    const walk = (node) => {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === 3) {
          const parts = child.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach((p) => {
            if (!p) return;
            if (/^\s+$/.test(p)) frag.appendChild(document.createTextNode(p));
            else {
              const s = document.createElement("span");
              s.className = "w";
              s.textContent = p;
              frag.appendChild(s);
            }
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1 && child.tagName !== "BR") walk(child);
      });
    };
    walk(el);
    return $$(".w", el);
  }

  /* ---------------- NAV ---------------- */
  const navWrap = $("#navWrap");
  const pill = $(".nav__pill");
  const links = $$(".nav__links a");
  let activeLink = links[0];
  const movePill = (a) => {
    if (!a || !pill) return;
    pill.style.width = a.offsetWidth + "px";
    pill.style.transform = `translateX(${a.offsetLeft}px)`;
  };
  links.forEach((a) => {
    a.addEventListener("mouseenter", () => movePill(a));
    a.addEventListener("mouseleave", () => movePill(activeLink));
  });
  const setActive = (id) => {
    const a = links.find((l) => l.getAttribute("href") === id);
    if (!a) return;
    links.forEach((l) => l.classList.toggle("is-active", l === a));
    activeLink = a;
    movePill(a);
  };
  $(".nav__burger").addEventListener("click", () => {
    const open = document.body.classList.toggle("nav-open");
    $(".nav__burger").setAttribute("aria-expanded", open);
  });

  /* ---------------- cursor light ---------------- */
  if (finePointer && !reduce) {
    const cl = $(".cursor-light");
    const xTo = gsap.quickTo(cl, "x", { duration: 0.8, ease: "power3" });
    const yTo = gsap.quickTo(cl, "y", { duration: 0.8, ease: "power3" });
    window.addEventListener("pointermove", (e) => { xTo(e.clientX); yTo(e.clientY); cl.style.opacity = 1; }, { passive: true });
  }

  /* =========================================================
     INIT (after fonts so measurements are right)
     ========================================================= */
  const ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  ready.then(init);

  function init() {
    setupMarquees();
    movePill(activeLink);

    const heroWords = splitWords($(".hero__title"));
    $$("[data-split]").forEach((h) => { if (!h.classList.contains("hero__title")) splitWords(h); });

    /* ---------- HERO INTRO ---------- */
    const intro = gsap.timeline({ defaults: { ease: "expo.out" } });
    gsap.set(".hero__sweep", { xPercent: -120 });
    intro
      .from(".nav", { y: -150, opacity: 0, duration: 1.5 })
      .from(".nav__logo, .nav__links li a, .nav__cta, .nav__burger", { y: -24, opacity: 0, stagger: 0.07, duration: 1 }, "-=1.05")
      .from(heroWords, { yPercent: 85, opacity: 0, filter: "blur(14px)", stagger: 0.09, duration: 1.3 }, "-=0.9")
      .from(".hero__cubes", { x: -280, y: 80, rotation: -40, scale: 0.6, opacity: 0, duration: 1.8 }, "<0.05")
      .from(".hero__mark", { opacity: 0, x: -60, duration: 1.6 }, "<")
      .fromTo(".hero__card", { clipPath: "inset(46% 44% 46% 44% round 80px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 1.7, ease: "expo.inOut" }, "-=1.2")
      .from(".hero__img", { scale: 1.4, duration: 2.4, ease: "expo.out" }, "<0.2")
      .from(".hero__logo-wrap", { opacity: 0, scale: 0.82, filter: "blur(18px)", duration: 1.4 }, "-=1.5")
      .from(".hero__text", { y: 26, opacity: 0, filter: "blur(8px)", duration: 1.1 }, "-=1.1")
      .to(".hero__sweep", { xPercent: 120, duration: 1.6, ease: "power2.inOut" }, "-=1.1")
      .from(".platforms .marquee", { opacity: 0, y: 40, duration: 1.2 }, "-=1.2")
      .add(() => {
        gsap.set(".hero__card", { clearProps: "clipPath" });
        startCubes();
        magnetic();
      });

    function startCubes() {
      if (reduce) return;
      gsap.to(".hero__cubes img", { y: -24, rotation: 7, duration: 3.4, ease: "sine.inOut", yoyo: true, repeat: -1 });
      gsap.to(".hero__cubes img", { scale: 1.04, duration: 5.2, ease: "sine.inOut", yoyo: true, repeat: -1 });
      if (finePointer) {
        const cx = gsap.quickTo(".hero__cubes", "x", { duration: 1.2, ease: "power3" });
        const cy = gsap.quickTo(".hero__cubes", "y", { duration: 1.2, ease: "power3" });
        const lx = gsap.quickTo(".hero__logo-wrap", "x", { duration: 1.4, ease: "power3" });
        const ly = gsap.quickTo(".hero__logo-wrap", "y", { duration: 1.4, ease: "power3" });
        window.addEventListener("pointermove", (e) => {
          const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
          cx(nx * 40); cy(ny * 30); lx(nx * -14); ly(ny * -10);
        }, { passive: true });
      }
    }

    // hero image parallax
    gsap.to(".hero__img", { yPercent: 7, ease: "none", scrollTrigger: { trigger: ".hero__card", start: "top 20%", end: "bottom top", scrub: true } });

    /* ---------- nav state ---------- */
    ScrollTrigger.create({ start: 60, end: "max", onToggle: (s) => navWrap.classList.toggle("is-scrolled", s.isActive) });
    [["#hero", "#top"], ["#about", "#about"], ["#services", "#services"], ["#works", "#works"]].forEach(([sec, link]) => {
      ScrollTrigger.create({ trigger: sec, start: "top 45%", end: "bottom 45%", onToggle: (s) => s.isActive && setActive(link) });
    });

    /* ---------- generic heading split reveals ---------- */
    $$("[data-split]").forEach((h) => {
      if (h.classList.contains("hero__title")) return;
      if (h.closest(".growth__pin")) return; // handled in growth timeline
      gsap.from($$(".w", h), {
        yPercent: 80, opacity: 0, filter: "blur(12px)", stagger: 0.08, duration: 1.2, ease: "expo.out",
        scrollTrigger: { trigger: h, start: "top 86%" },
      });
    });

    /* ---------- generic reveals ---------- */
    $$("[data-reveal]").forEach((el) => {
      gsap.fromTo(el, { y: 50, opacity: 0, filter: "blur(10px)" }, {
        y: 0, opacity: 1, filter: "blur(0px)", duration: 1.2, ease: "expo.out",
        delay: el.parentElement && el.parentElement.classList.contains("numbers__list") ? Array.from(el.parentElement.children).indexOf(el) * 0.15 : 0,
        scrollTrigger: { trigger: el, start: "top 90%" },
        onComplete: () => gsap.set(el, { clearProps: "filter" }),
      });
    });

    /* ---------- NUMBERS counter ---------- */
    $$("[data-count]").forEach((el, i) => {
      const end = +el.dataset.count;
      const o = { v: 0 };
      ScrollTrigger.create({
        trigger: el, start: "top 88%", once: true,
        onEnter: () => gsap.to(o, { v: end, duration: 2.4, delay: i * 0.15, ease: "power3.out", onUpdate: () => (el.textContent = Math.round(o.v)) }),
      });
    });

    /* ---------- GROWTH: centred text, the غ icon grows until it covers the screen ---------- */
    const gPin = $(".growth__pin"), zoom = $(".growth__zoom");
    // entry
    const gin = gsap.timeline({ scrollTrigger: { trigger: ".growth", start: "top 65%" } });
    gin.from($$(".growth__title .w"), { yPercent: 80, opacity: 0, filter: "blur(12px)", stagger: 0.08, duration: 1.2, ease: "expo.out" })
       .from(".growth__icon-wrap", { scale: 0, rotation: -90, opacity: 0, duration: 1, ease: "back.out(1.7)" }, "-=0.7")
       .from(".growth__text-in", { y: 30, opacity: 0, filter: "blur(8px)", duration: 1.1, ease: "expo.out" }, "-=0.7");
    // step 1: the arrow moves to the centre and grows · step 2: it drops down and the next section comes
    let S = 8, dx = 0, dy = 0, drop = 800;
    const measure = () => {
      const wrap = zoom.parentElement;
      const prev = zoom.style.transform, prevW = wrap.style.transform;
      zoom.style.transform = "none"; wrap.style.transform = "none";
      const r = zoom.getBoundingClientRect(), p = gPin.getBoundingClientRect();
      zoom.style.transform = prev; wrap.style.transform = prevW;
      if (!r.width) return;
      const vw = gPin.clientWidth, vh = gPin.clientHeight;
      dx = vw / 2 - (r.left - p.left + r.width / 2);
      dy = vh / 2 - (r.top - p.top + r.height / 2);
      S = (Math.min(vw, vh) * 0.46) / r.width;
      drop = vh / 2 + (r.height * S) / 2 + 80;
    };
    const g = { p: 0 }, d = { p: 0 }, r = { p: 0 };
    const paint = () => {
      zoom.style.transform = `translate(${dx * g.p}px, ${dy * g.p + drop * d.p}px) scale(${1 + (S - 1) * g.p}) rotate(${135 * r.p}deg)`;
    };
    measure();
    ScrollTrigger.addEventListener("refreshInit", () => { zoom.style.transform = "none"; });
    ScrollTrigger.addEventListener("refresh", () => { measure(); paint(); });
    const gtl = gsap.timeline({
      scrollTrigger: {
        trigger: ".growth", start: "top top", end: () => "+=" + innerHeight * 2, pin: gPin, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1,
        snap: lenis ? false : { snapTo: [0, 0.5, 1], duration: { min: 0.35, max: 0.9 }, delay: 0.08, ease: "power2.inOut" },
      },
    });
    gtl
      .to(".growth__title", { y: -60, opacity: 0, filter: "blur(8px)", ease: "power1.in", duration: 0.25 }, 0)
      .to(".growth__text", { y: 60, opacity: 0, filter: "blur(8px)", ease: "power1.in", duration: 0.25 }, 0)
      .to(".growth__bg", { scale: 1.1, ease: "none", duration: 1 }, 0)
      .to(g, { p: 1, ease: "power2.inOut", duration: 0.45, onUpdate: paint }, 0.05)
      .to(r, { p: 1, ease: "power2.inOut", duration: 0.2, onUpdate: paint }, 0.54)
      .to(d, { p: 1, ease: "power2.in", duration: 0.28, onUpdate: paint }, 0.7)
      .to(zoom, { opacity: 0, ease: "power1.in", duration: 0.14 }, 0.84)
      .to(".growth__bg", { opacity: 0, ease: "power1.in", duration: 0.3 }, 0.66)
      .to({}, { duration: 0.02 }, 0.98);
    // one scroll = one step: rest → arrow grows → arrow turns, drops, fades → services in full view
    if (lenis) {
      let lastTarget = 0, lastChange = 0, busyUntil = 0, dir = 1;
      const svc = $("#services");
      const stopsY = () => {
        const st = gtl.scrollTrigger;
        const svcTop = svc.getBoundingClientRect().top + window.scrollY;
        return [st.start, st.start + (st.end - st.start) * 0.5, svcTop];
      };
      lenis.on("scroll", (l) => {
        if (l.direction) dir = l.direction;
        if (l.targetScroll !== lastTarget) { lastTarget = l.targetScroll; lastChange = performance.now(); }
      });
      setInterval(() => {
        const now = performance.now();
        const left = Math.abs(lenis.targetScroll - lenis.animatedScroll);
        if (!gtl.scrollTrigger || now < busyUntil || now - lastChange < 140 || left > 4) return;
        const y = window.scrollY, stops = stopsY();
        if (y <= stops[0] + 2 || y >= stops[2] - 2) return;
        if (stops.some((s) => Math.abs(y - s) < 6)) return;
        const target = dir > 0 ? stops.find((s) => s > y) : [...stops].reverse().find((s) => s < y);
        if (target === undefined) return;
        const far = Math.abs(target - y) > innerHeight * 0.9;
        busyUntil = now + (far ? 1900 : 1300);
        lenis.scrollTo(target, {
          duration: far ? 1.7 : 1.1, easing: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
        });
      }, 90);
    }

    /* ---------- SERVICES slider ---------- */
    initServices();

    /* ---------- WHY cards: 1 → 4 (simple fade up) ---------- */
    gsap.from(".wcard", {
      y: 50, opacity: 0, stagger: 0.18, duration: 1, ease: "power3.out",
      scrollTrigger: { trigger: ".why__cards", start: "top 80%" },
    });

    /* ---------- WORKS carousel ---------- */
    initCarousel();

    /* ---------- ROADMAP ---------- */
    initRoad();


    /* ---------- FAQ ---------- */
    $$(".qa").forEach((qa) => {
      const btn = $(".qa__q", qa);
      btn.addEventListener("click", () => {
        const open = !qa.classList.contains("is-open");
        $$(".qa").forEach((o) => { o.classList.remove("is-open"); $(".qa__q", o).setAttribute("aria-expanded", "false"); });
        if (open) { qa.classList.add("is-open"); btn.setAttribute("aria-expanded", "true"); }
        setTimeout(() => ScrollTrigger.refresh(), 650);
      });
    });

    /* ---------- FOOTER ---------- */
    const fb = $("#footerBox");
    fb.addEventListener("pointermove", (e) => {
      const r = fb.getBoundingClientRect();
      fb.style.setProperty("--mx", e.clientX - r.left + "px");
      fb.style.setProperty("--my", e.clientY - r.top + "px");
    });
    gsap.from(".footer__box", { y: 80, opacity: 0, scale: 0.97, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: ".footer", start: "top 90%" } });
    gsap.from(".footer__big", { yPercent: 70, opacity: 0, duration: 1.6, ease: "expo.out", scrollTrigger: { trigger: ".footer__big", start: "top 100%" } });
    $("#year").textContent = new Date().getFullYear();

    /* ---------- magnetic buttons (started after intro) ---------- */
    function magnetic() {
    if (finePointer && !reduce) {
      $$(".btn, .arrow").forEach((b) => {
        const mx = gsap.quickTo(b, "x", { duration: 0.5, ease: "power3" });
        const my = gsap.quickTo(b, "y", { duration: 0.5, ease: "power3" });
        b.addEventListener("pointermove", (e) => {
          const r = b.getBoundingClientRect();
          mx((e.clientX - r.left - r.width / 2) * 0.25); my((e.clientY - r.top - r.height / 2) * 0.35);
        });
        b.addEventListener("pointerleave", () => { mx(0); my(0); });
      });
    }
    }

    ScrollTrigger.sort();
    window.addEventListener("load", () => { ScrollTrigger.sort(); ScrollTrigger.refresh(); });
    let rw = innerWidth;
    window.addEventListener("resize", () => {
      if (Math.abs(innerWidth - rw) < 40) return;
      rw = innerWidth;
      setupMarquees();
      movePill(activeLink);
    });
    ScrollTrigger.refresh();
  }

  /* =========================================================
     Services slider — arrows, drag with the mouse, swipe on touch
     ========================================================= */
  function initServices() {
    const t = $("#svcTrack");
    const cards = $$(".svc-card", t);
    const step = () => cards[0].getBoundingClientRect().width + 18;
    // RTL: "next" moves the row to the left
    $$(".svc-arrow").forEach((b) => b.addEventListener("click", () => t.scrollBy({ left: b.dataset.dir === "next" ? -step() : step(), behavior: "smooth" })));
    let down = false, sx = 0, sl = 0, moved = 0;
    t.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse") return;
      down = true; moved = 0; sx = e.clientX; sl = t.scrollLeft;
    });
    window.addEventListener("pointermove", (e) => {
      if (!down) return;
      const dxm = e.clientX - sx;
      if (Math.abs(dxm) > 4 && !t.classList.contains("is-dragging")) t.classList.add("is-dragging");
      moved = Math.abs(dxm);
      t.scrollLeft = sl - dxm;
    });
    window.addEventListener("pointerup", () => {
      if (!down) return;
      down = false;
      t.classList.remove("is-dragging");
    });
    t.addEventListener("click", (e) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true);
    // entrance: plays once when the row comes into view (small lift so nothing is clipped)
    gsap.set(cards, { opacity: 0, y: 24 });
    const io = new IntersectionObserver((ents) => {
      if (!ents.some((e) => e.isIntersecting)) return;
      io.disconnect();
      gsap.to(cards, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.06, clearProps: "transform" });
    }, { threshold: 0.15 });
    io.observe(t);
  }

  /* =========================================================
     Works carousel (3D coverflow)
     ========================================================= */
  function initCarousel() {
    const root = $("#carousel");
    const slides = $$(".slide", root);
    const dots = $$(".dots button");
    const n = slides.length;
    let idx = 0, timer = null, hovering = false;
    gsap.set(slides, { xPercent: -50, yPercent: -50, transformPerspective: 1600 });

    function layout(instant) {
      const w = root.clientWidth;
      const off = Math.min(w * 0.3, 470);
      slides.forEach((s, k) => {
        let rel = (k - idx + n) % n;
        if (rel > n / 2) rel -= n; // -1, 0, 1
        gsap.to(s, {
          x: -rel * off,
          rotationY: rel * 32,
          scale: rel ? 0.7 : 1,
          opacity: rel ? 0.5 : 1,
          filter: rel ? "brightness(.55) blur(1.5px)" : "brightness(1) blur(0px)",
          zIndex: rel ? 1 : 3,
          duration: instant ? 0 : 1.15,
          ease: "expo.out",
        });
      });
      dots.forEach((d, k) => d.classList.toggle("is-active", k === idx));
    }
    const go = (d) => { idx = (idx + d + n) % n; layout(); restart(); };
    const restart = () => { clearInterval(timer); timer = setInterval(() => { if (!hovering) { idx = (idx + 1) % n; layout(); } }, 4800); };

    $$(".carousel__ui .arrow").forEach((a) => a.addEventListener("click", () => go(a.dataset.dir === "next" ? 1 : -1)));
    dots.forEach((d, k) => d.addEventListener("click", () => { idx = k; layout(); restart(); }));
    slides.forEach((s, k) => s.addEventListener("click", () => { if (k !== idx) { idx = k; layout(); restart(); } }));
    root.addEventListener("pointerenter", () => (hovering = true));
    root.addEventListener("pointerleave", () => (hovering = false));
    let sx = null;
    root.addEventListener("pointerdown", (e) => (sx = e.clientX));
    window.addEventListener("pointerup", (e) => {
      if (sx === null) return;
      const dx = e.clientX - sx; sx = null;
      if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
    });
    layout(true);
    gsap.from(slides, { y: 120, opacity: 0, duration: 1.4, stagger: 0.12, ease: "expo.out", scrollTrigger: { trigger: root, start: "top 80%", onEnter: restart } });
    window.addEventListener("resize", () => layout(true));
  }

  /* =========================================================
     Roadmap — line draws in burgundy with the scroll
     ========================================================= */
  function initRoad() {
    const path = $("#roadPath");
    const L = path.getTotalLength();
    path.style.strokeDasharray = L;
    path.style.strokeDashoffset = L;
    // find each step's position along the path (nearest point)
    const samples = [];
    for (let i = 0; i <= 700; i++) { const l = (L * i) / 700; const p = path.getPointAtLength(l); samples.push([l, p.x, p.y]); }
    const stepEls = $$("#roadStage .step");
    const stepLen = steps.map((s) => {
      const x = s.c[0] + 33.5 - 311, y = s.c[1] + 33.5 - 33; // to path space
      let best = 0, bd = Infinity;
      samples.forEach(([l, px, py]) => { const d = (px - x) ** 2 + (py - y) ** 2; if (d < bd) { bd = d; best = l; } });
      return best;
    });
    ScrollTrigger.create({
      trigger: "#roadStage", start: "top 62%", end: "bottom 78%", scrub: 0.7,
      onUpdate: (st) => {
        const len = L * st.progress;
        path.style.strokeDashoffset = L - len;
        stepEls.forEach((el, i) => el.classList.toggle("is-on", len >= stepLen[i] - 30));
      },
    });
    // mobile vertical version
    const m = $("#roadMobile"), fill = $(".road-m__fill", m), ms = $$(".mstep", m);
    ScrollTrigger.create({
      trigger: m, start: "top 70%", end: "bottom 60%", scrub: 0.6,
      onUpdate: (st) => {
        const h = m.clientHeight * st.progress;
        fill.style.height = h + "px";
        ms.forEach((el) => el.classList.toggle("is-on", h >= el.offsetTop + 10));
      },
    });
  }
})();
