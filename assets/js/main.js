"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

  // src/lib/dom.ts
  function qs(selector, ctx = document) {
    return ctx.querySelector(selector);
  }
  function qsa(selector, ctx = document) {
    return Array.from(ctx.querySelectorAll(selector));
  }
  function must(selector, ctx = document) {
    const el = ctx.querySelector(selector);
    if (!el) throw new Error(`Required element not found: ${selector}`);
    return el;
  }
  var clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  var lerp = (a, b, t) => a + (b - a) * t;
  var easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  var prefersReducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasFinePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var html = (strings, ...values) => strings.reduce((out, s, i) => out + s + (i < values.length ? String(values[i]) : ""), "");
  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  function whenReady(fn) {
    if (document.documentElement.classList.contains("is-ready")) fn();
    else document.addEventListener("arc:ready", () => fn(), { once: true });
  }

  // src/components/shell.ts
  var NAV = [
    { label: "Home", href: "index.html", id: "home", hint: "Driven by design excellence", image: "hero-arch.jpg" },
    { label: "Work", href: "work.html", id: "work", hint: "Selected projects", image: "arlington-residence-1.jpg" },
    { label: "About", href: "about.html", id: "about", hint: "Who we are", image: "firm-drawing.jpg" },
    { label: "Services", href: "services.html", id: "services", hint: "What we do", image: "craft-drawn.jpg" },
    { label: "Contact", href: "contact.html", id: "contact", hint: "Start a project", image: "nash-paints-hq.jpg" }
  ];
  var LOGO = html`<svg viewBox="0 0 32 32" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="M16 1.5 30.5 27.5 26.5 30.5Q16 20 5.5 30.5L1.5 27.5ZM16 9.5 24.5 24Q16 17.5 7.5 24Z"/></svg>`;
  var ARROW = html`<svg viewBox="0 0 24 24"><path d="M3 12h17M14 6l6 6-6 6"/></svg>`;
  var SOCIAL = html`
  <a href="#" aria-label="Instagram"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"/></svg></a>
  <a href="#" aria-label="X / Twitter"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 4l16 16M20 4L4 20"/></svg></a>
  <a href="#" aria-label="Facebook"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/></svg></a>`;
  function arrowLink(href, text, modifier = "") {
    return html`<a href="${href}" class="arrow-link ${modifier}" data-magnetic><span class="arrow-link__ic">${ARROW}${ARROW}</span><span class="roll"><span>${text}</span><span>${text}</span></span></a>`;
  }
  var header = (page) => html`
  <div class="progress" aria-hidden="true"><span></span></div>
  <div class="curtain" aria-hidden="true"></div>
  <header class="topbar">
    <a href="index.html" class="brand" aria-label="North Point Consultants home">${LOGO}<span class="brand__word"><b>North Point</b><i>consultants</i></span></a>
    <button class="menu-btn" id="menuBtn" type="button" aria-expanded="false" aria-controls="menu" aria-label="Open menu" data-magnetic>
      <span class="menu-btn__label"><b>Menu</b><b>Close</b></span>
      <span class="menu-btn__lines"><span></span><span></span></span>
    </button>
  </header>
  <div class="menu" id="menu" aria-hidden="true" inert>
    <div class="menu__veil"></div>
    <div class="menu__panel"></div>
    <div class="menu__inner">
      <nav class="menu__links" aria-label="Primary">
        ${NAV.map(
    (item, i) => html`<div class="menu__link"><a href="${item.href}" data-index="${i}" ${item.id === page ? 'aria-current="page"' : ""}><small>0${i + 1}</small><span class="menu__label">${item.label}</span><em>${item.hint}</em>${ARROW}</a></div>`
  ).join("")}
      </nav>
      <div class="menu__preview" aria-hidden="true">
        ${NAV.map(
    (item, i) => html`<figure class="menu__frame${item.id === page ? " is-active" : ""}" data-index="${i}"><img src="assets/img/${item.image}" alt="" loading="lazy"><figcaption><span>0${i + 1}</span>${item.label}</figcaption></figure>`
  ).join("")}
      </div>
      <div class="menu__foot">
        <div><h6>Call us</h6><a class="menu__mail" href="tel:+263772462198">+263 77 246 2198</a></div>
        <div><h6>Head office</h6><p>190 Samora Machel Ave<br>Harare</p></div>
        <div><h6>Tagline</h6><p>Driven by design excellence</p></div>
        <div><h6>Local time</h6><p class="menu__time"><span data-clock>--:--</span> CAT</p></div>
        <div class="socials">${SOCIAL}</div>
      </div>
    </div>
  </div>
  <div class="cursor" aria-hidden="true"><div class="cursor__dot"></div><div class="cursor__ring"><span>View</span></div></div>`;
  var cta = () => html`
  <section class="cta grain" id="cta">
    <span class="eyebrow" data-reveal>Work with us</span>
    <h2 class="cta__title" data-split-lines>
      <span class="split" data-split>let&rsquo;s work</span>
      <span class="split" data-split data-thin>together</span>
    </h2>
    <div class="cta__row" data-reveal>
      <a class="cta__mail" href="tel:+263772462198">+263 77 246 2198</a>
      ${arrowLink("contact.html", "Start a project")}
    </div>
  </section>`;
  var footer = () => html`
  <footer class="footer">
    <div class="footer__grid">
      <a href="index.html" class="footer__brand">${LOGO}<span class="brand__word"><b>North Point</b><i>consultants</i></span></a>
      <div>
        <h5>Head office</h5>
        <p class="footer__addr">190 Samora Machel Ave, Harare<br><a href="tel:+263772462198">+263 77 246 2198</a></p>
        <h5>Practice</h5>
        <p class="footer__addr">Architectural design<br>Documentation &middot; Visualisation</p>
      </div>
      <div>
        <h5>Ready to talk?</h5>
        <div class="footer__cta">${arrowLink("contact.html", "Get in touch")}</div>
        <div class="socials">${SOCIAL}</div>
      </div>
    </div>
    <div class="footer__mark" aria-hidden="true" data-reveal><span>North Point</span></div>
    <div class="footer__bar">
      <span>&copy; ${(/* @__PURE__ */ new Date()).getFullYear()} North Point Consultants. All rights reserved.</span>
      <button id="toTop" type="button">Back to top &uarr;</button>
    </div>
  </footer>`;
  function mountShell(page, withCta) {
    document.body.insertAdjacentHTML("afterbegin", header(page));
    if (withCta) document.body.insertAdjacentHTML("beforeend", cta());
    document.body.insertAdjacentHTML("beforeend", footer());
    for (const el of qsa("[data-arrow]")) {
      el.outerHTML = arrowLink(el.dataset.href ?? "#", el.dataset.arrow ?? "", el.dataset.cls ?? "");
    }
  }

  // node_modules/lenis/dist/lenis.mjs
  var version = "1.3.29";
  function clamp2(min, input, max) {
    return Math.max(min, Math.min(input, max));
  }
  function lerp2(x, y, t) {
    return (1 - t) * x + t * y;
  }
  function damp(x, y, lambda, deltaTime) {
    return lerp2(x, y, 1 - Math.exp(-lambda * deltaTime));
  }
  function modulo(n, d) {
    return (n % d + d) % d;
  }
  var EPSILON = 0.5;
  var Animate = class {
    constructor() {
      __publicField(this, "isRunning", false);
      __publicField(this, "value", 0);
      __publicField(this, "from", 0);
      __publicField(this, "to", 0);
      __publicField(this, "currentTime", 0);
      __publicField(this, "lerp");
      __publicField(this, "duration");
      __publicField(this, "easing");
      __publicField(this, "onUpdate");
    }
    /**
    * Advance the animation by the given delta time
    *
    * @param deltaTime - The time in seconds to advance the animation
    */
    advance(deltaTime) {
      if (!this.isRunning) return;
      let completed = false;
      if (this.duration && this.easing) {
        this.currentTime += deltaTime;
        const linearProgress = clamp2(0, this.currentTime / this.duration, 1);
        completed = linearProgress >= 1;
        const easedProgress = completed ? 1 : this.easing(linearProgress);
        this.value = this.from + (this.to - this.from) * easedProgress;
      } else if (this.lerp) {
        this.value = damp(this.value, this.to, this.lerp * 60, deltaTime);
        if (Math.abs(this.to - this.value) < EPSILON) {
          this.value = this.to;
          completed = true;
        }
      } else {
        this.value = this.to;
        completed = true;
      }
      if (completed) this.stop();
      this.onUpdate?.(this.value, completed);
    }
    /** Stop the animation */
    stop() {
      this.isRunning = false;
    }
    /**
    * Set up the animation from a starting value to an ending value
    * with optional parameters for lerping, duration, easing, and onUpdate callback
    *
    * @param from - The starting value
    * @param to - The ending value
    * @param options - Options for the animation
    */
    fromTo(from, to, { lerp: lerp3, duration, easing, onStart, onUpdate }) {
      this.from = this.value = from;
      this.to = to;
      this.lerp = lerp3;
      this.duration = duration;
      this.easing = easing;
      this.currentTime = 0;
      this.isRunning = true;
      onStart?.();
      this.onUpdate = onUpdate;
    }
  };
  function debounce(callback, delay) {
    let timer;
    return function(...args) {
      clearTimeout(timer);
      timer = setTimeout(() => {
        timer = void 0;
        callback.apply(this, args);
      }, delay);
    };
  }
  var Dimensions = class {
    constructor(wrapper, content, { autoResize = true, debounce: debounceValue = 250 } = {}) {
      __publicField(this, "wrapper");
      __publicField(this, "content");
      __publicField(this, "width", 0);
      __publicField(this, "height", 0);
      __publicField(this, "scrollHeight", 0);
      __publicField(this, "scrollWidth", 0);
      __publicField(this, "debouncedResize");
      __publicField(this, "wrapperResizeObserver");
      __publicField(this, "contentResizeObserver");
      __publicField(this, "resize", () => {
        this.onWrapperResize();
        this.onContentResize();
      });
      __publicField(this, "onWrapperResize", () => {
        if (this.wrapper instanceof Window) {
          this.width = window.innerWidth;
          this.height = window.innerHeight;
        } else {
          this.width = this.wrapper.clientWidth;
          this.height = this.wrapper.clientHeight;
        }
      });
      __publicField(this, "onContentResize", () => {
        if (this.wrapper instanceof Window) {
          this.scrollHeight = this.content.scrollHeight;
          this.scrollWidth = this.content.scrollWidth;
        } else {
          this.scrollHeight = this.wrapper.scrollHeight;
          this.scrollWidth = this.wrapper.scrollWidth;
        }
      });
      this.wrapper = wrapper;
      this.content = content;
      if (autoResize) {
        this.debouncedResize = debounce(this.resize, debounceValue);
        if (this.wrapper instanceof Window) window.addEventListener("resize", this.debouncedResize);
        else {
          this.wrapperResizeObserver = new ResizeObserver(this.debouncedResize);
          this.wrapperResizeObserver.observe(this.wrapper);
        }
        this.contentResizeObserver = new ResizeObserver(this.debouncedResize);
        this.contentResizeObserver.observe(this.content);
      }
      this.resize();
    }
    destroy() {
      this.wrapperResizeObserver?.disconnect();
      this.contentResizeObserver?.disconnect();
      if (this.wrapper === window && this.debouncedResize) window.removeEventListener("resize", this.debouncedResize);
    }
    get limit() {
      return {
        x: this.scrollWidth - this.width,
        y: this.scrollHeight - this.height
      };
    }
  };
  var Emitter = class {
    constructor() {
      __publicField(this, "events", {});
    }
    /**
    * Emit an event with the given data
    * @param event Event name
    * @param args Data to pass to the event handlers
    */
    emit(event, ...args) {
      const callbacks = this.events[event] || [];
      for (let i = 0, length = callbacks.length; i < length; i++) callbacks[i]?.(...args);
    }
    /**
    * Add a callback to the event
    * @param event Event name
    * @param cb Callback function
    * @returns Unsubscribe function
    */
    on(event, cb) {
      if (this.events[event]) this.events[event].push(cb);
      else this.events[event] = [cb];
      return () => {
        this.events[event] = this.events[event]?.filter((i) => cb !== i);
      };
    }
    /**
    * Remove a callback from the event
    * @param event Event name
    * @param callback Callback function
    */
    off(event, callback) {
      this.events[event] = this.events[event]?.filter((i) => callback !== i);
    }
    /**
    * Remove all event listeners and clean up
    */
    destroy() {
      this.events = {};
    }
  };
  var LINE_HEIGHT = 100 / 6;
  var listenerOptions = { passive: false };
  function getDeltaMultiplier(deltaMode, size) {
    if (deltaMode === 1) return LINE_HEIGHT;
    if (deltaMode === 2) return size;
    return 1;
  }
  var VirtualScroll = class {
    constructor(element, options = {
      wheelMultiplier: 1,
      touchMultiplier: 1
    }) {
      __publicField(this, "element");
      __publicField(this, "options");
      __publicField(this, "touchStart", {
        x: 0,
        y: 0
      });
      __publicField(this, "lastDelta", {
        x: 0,
        y: 0
      });
      __publicField(this, "window", {
        width: 0,
        height: 0
      });
      __publicField(this, "emitter", new Emitter());
      /**
      * Event handler for 'touchstart' event
      *
      * @param event Touch event
      */
      __publicField(this, "onTouchStart", (event) => {
        const { clientX, clientY } = event.targetTouches ? event.targetTouches[0] : event;
        this.touchStart.x = clientX;
        this.touchStart.y = clientY;
        this.lastDelta = {
          x: 0,
          y: 0
        };
        this.emitter.emit("scroll", {
          deltaX: 0,
          deltaY: 0,
          event
        });
      });
      /** Event handler for 'touchmove' event */
      __publicField(this, "onTouchMove", (event) => {
        const { clientX, clientY } = event.targetTouches ? event.targetTouches[0] : event;
        const deltaX = -(clientX - this.touchStart.x) * this.options.touchMultiplier;
        const deltaY = -(clientY - this.touchStart.y) * this.options.touchMultiplier;
        this.touchStart.x = clientX;
        this.touchStart.y = clientY;
        this.lastDelta = {
          x: deltaX,
          y: deltaY
        };
        this.emitter.emit("scroll", {
          deltaX,
          deltaY,
          event
        });
      });
      __publicField(this, "onTouchEnd", (event) => {
        this.emitter.emit("scroll", {
          deltaX: this.lastDelta.x,
          deltaY: this.lastDelta.y,
          event
        });
      });
      /** Event handler for 'wheel' event */
      __publicField(this, "onWheel", (event) => {
        let { deltaX, deltaY, deltaMode } = event;
        const multiplierX = getDeltaMultiplier(deltaMode, this.window.width);
        const multiplierY = getDeltaMultiplier(deltaMode, this.window.height);
        deltaX *= multiplierX;
        deltaY *= multiplierY;
        deltaX *= this.options.wheelMultiplier;
        deltaY *= this.options.wheelMultiplier;
        this.emitter.emit("scroll", {
          deltaX,
          deltaY,
          event
        });
      });
      __publicField(this, "onWindowResize", () => {
        this.window = {
          width: window.innerWidth,
          height: window.innerHeight
        };
      });
      this.element = element;
      this.options = options;
      window.addEventListener("resize", this.onWindowResize);
      this.onWindowResize();
      this.element.addEventListener("wheel", this.onWheel, listenerOptions);
      this.element.addEventListener("touchstart", this.onTouchStart, listenerOptions);
      this.element.addEventListener("touchmove", this.onTouchMove, listenerOptions);
      this.element.addEventListener("touchend", this.onTouchEnd, listenerOptions);
    }
    /**
    * Add an event listener for the given event and callback
    *
    * @param event Event name
    * @param callback Callback function
    */
    on(event, callback) {
      return this.emitter.on(event, callback);
    }
    /** Remove all event listeners and clean up */
    destroy() {
      this.emitter.destroy();
      window.removeEventListener("resize", this.onWindowResize);
      this.element.removeEventListener("wheel", this.onWheel, listenerOptions);
      this.element.removeEventListener("touchstart", this.onTouchStart, listenerOptions);
      this.element.removeEventListener("touchmove", this.onTouchMove, listenerOptions);
      this.element.removeEventListener("touchend", this.onTouchEnd, listenerOptions);
    }
  };
  var defaultEasing = (t) => Math.min(1, 1.001 - 2 ** (-10 * t));
  var instancesRegistry = /* @__PURE__ */ new WeakMap();
  var Lenis = class Lenis2 {
    constructor({ wrapper = window, content = document.documentElement, eventsTarget = wrapper, smoothWheel = true, syncTouch = false, syncTouchLerp = 0.075, touchInertiaExponent = 1.7, duration, easing, lerp: lerp3 = 0.1, infinite = false, orientation = "vertical", gestureOrientation = orientation === "horizontal" ? "both" : "vertical", touchMultiplier = 1, wheelMultiplier = 1, autoResize = true, prevent, virtualScroll, overscroll = true, autoRaf = false, anchors = false, autoToggle = false, allowNestedScroll = false, __experimental__naiveDimensions = false, naiveDimensions = __experimental__naiveDimensions, stopInertiaOnNavigate = false, respectReducedMotion = true } = {}) {
      __publicField(this, "_isScrolling", false);
      __publicField(this, "_isStopped", false);
      __publicField(this, "_isLocked", false);
      __publicField(this, "_preventNextNativeScrollEvent", false);
      __publicField(this, "_resetVelocityTimeout", null);
      __publicField(this, "_rafId", null);
      __publicField(this, "_isDraggingSelection", false);
      __publicField(this, "nestedInstances", /* @__PURE__ */ new Set());
      __publicField(this, "_nestedSweepFrame", 0);
      __publicField(this, "_isAdopted", false);
      __publicField(this, "reducedMotionMediaQuery", window.matchMedia("(prefers-reduced-motion: reduce)"));
      /**
      * Whether or not the user is touching the screen
      */
      __publicField(this, "isTouching");
      /**
      * Whether or not the device is running iOS
      */
      __publicField(this, "isIos");
      /**
      * The time in ms since the lenis instance was created
      */
      __publicField(this, "time", 0);
      /**
      * User data that will be forwarded through the scroll event
      *
      * @example
      * lenis.scrollTo(100, {
      *   userData: {
      *     foo: 'bar'
      *   }
      * })
      */
      __publicField(this, "userData", {});
      /**
      * The last velocity of the scroll
      */
      __publicField(this, "lastVelocity", 0);
      /**
      * The current velocity of the scroll
      */
      __publicField(this, "velocity", 0);
      /**
      * The direction of the scroll
      */
      __publicField(this, "direction", 0);
      /**
      * The options passed to the lenis instance
      */
      __publicField(this, "options");
      /**
      * The target scroll value
      */
      __publicField(this, "targetScroll");
      /**
      * The animated scroll value
      */
      __publicField(this, "animatedScroll");
      __publicField(this, "animate", new Animate());
      __publicField(this, "emitter", new Emitter());
      __publicField(this, "dimensions");
      __publicField(this, "virtualScroll");
      __publicField(this, "onScrollEnd", (e) => {
        if (!(e instanceof CustomEvent)) {
          if (this.isScrolling === "smooth" || this.isScrolling === false) e.stopPropagation();
        }
      });
      __publicField(this, "dispatchScrollendEvent", () => {
        this.options.wrapper.dispatchEvent(new CustomEvent("scrollend", {
          bubbles: this.options.wrapper === window,
          detail: { lenisScrollEnd: true }
        }));
      });
      __publicField(this, "onTransitionEnd", (event) => {
        if (event.propertyName?.includes("overflow") && event.target === this.rootElement) this.checkOverflow();
      });
      __publicField(this, "onClick", (event) => {
        const linkElementsUrls = event.composedPath().filter((node) => node instanceof HTMLAnchorElement && node.href).map((element) => new URL(element.href));
        const currentUrl = new URL(window.location.href);
        if (this.options.anchors) {
          const anchorElementUrl = linkElementsUrls.find((targetUrl) => currentUrl.host === targetUrl.host && currentUrl.pathname === targetUrl.pathname && targetUrl.hash);
          if (anchorElementUrl) {
            const options = typeof this.options.anchors === "object" && this.options.anchors ? this.options.anchors : void 0;
            const target = decodeURIComponent(anchorElementUrl.hash);
            this.scrollTo(target, options);
            return;
          }
        }
        if (this.options.stopInertiaOnNavigate) {
          if (linkElementsUrls.some((targetUrl) => currentUrl.host === targetUrl.host && currentUrl.pathname !== targetUrl.pathname)) {
            this.reset();
            return;
          }
        }
      });
      __publicField(this, "onPointerDown", (event) => {
        if (event.button === 1) this.reset();
      });
      __publicField(this, "onVirtualScroll", (data) => {
        if (typeof this.options.virtualScroll === "function" && this.options.virtualScroll(data) === false) return;
        const { deltaX, deltaY, event } = data;
        this.emitter.emit("virtual-scroll", {
          deltaX,
          deltaY,
          event
        });
        if (event.ctrlKey) return;
        if (event.lenisStopPropagation) return;
        const isTouch = event.type.includes("touch");
        const isWheel = event.type.includes("wheel");
        if (isTouch && this.isIos) {
          if (event.type === "touchstart") this._isDraggingSelection = this.isTouchOnSelectionHandle(event);
          if (this._isDraggingSelection) {
            if (event.type === "touchend") this._isDraggingSelection = false;
            return;
          }
        }
        this.isTouching = event.type === "touchstart" || event.type === "touchmove";
        const isClickOrTap = deltaX === 0 && deltaY === 0;
        if (this.options.syncTouch && isTouch && event.type === "touchstart" && isClickOrTap && !this.isStopped && !this.isLocked) {
          this.reset();
          return;
        }
        const isUnknownGesture = this.options.gestureOrientation === "vertical" && deltaY === 0 || this.options.gestureOrientation === "horizontal" && deltaX === 0;
        const isSmoothNested = this.options.allowNestedScroll === "smooth";
        if (isClickOrTap) return;
        if (isUnknownGesture && !isSmoothNested) return;
        const gestureOrientation = Math.abs(deltaX) >= Math.abs(deltaY) ? "horizontal" : "vertical";
        if (this._isAdopted && gestureOrientation !== (this.isHorizontal ? "horizontal" : "vertical")) return;
        let composedPath = event.composedPath();
        composedPath = composedPath.slice(0, composedPath.indexOf(this.rootElement));
        const prevent = this.options.prevent;
        const isPrevented = (node) => typeof prevent === "function" && prevent?.(node) || node.hasAttribute?.("data-lenis-prevent") || gestureOrientation === "vertical" && node.hasAttribute?.("data-lenis-prevent-vertical") || gestureOrientation === "horizontal" && node.hasAttribute?.("data-lenis-prevent-horizontal") || isTouch && node.hasAttribute?.("data-lenis-prevent-touch") || isWheel && node.hasAttribute?.("data-lenis-prevent-wheel");
        const nestedNode = composedPath.find((node) => node instanceof HTMLElement && (isPrevented(node) || this.options.allowNestedScroll && this.hasNestedScroll(node, {
          deltaX,
          deltaY
        })));
        if (nestedNode) {
          if (isSmoothNested && (isWheel && this.options.smoothWheel || isTouch && this.options.syncTouch) && !composedPath.slice(composedPath.indexOf(nestedNode)).some((node) => node instanceof HTMLElement && isPrevented(node)) && this.isNestedAdoptable(nestedNode)) this.adoptNestedScroller(nestedNode, data);
          return;
        }
        if (isUnknownGesture) return;
        if (this.isStopped || this.isLocked) {
          if (event.cancelable) event.preventDefault();
          return;
        }
        if (!(this.options.syncTouch && isTouch || this.options.smoothWheel && isWheel)) {
          this.isScrolling = "native";
          this.animate.stop();
          this.settleNativeScrollLater();
          event.lenisStopPropagation = true;
          return;
        }
        let delta = deltaY;
        if (this.options.gestureOrientation === "both") delta = Math.abs(deltaY) > Math.abs(deltaX) ? deltaY : deltaX;
        else if (this.options.gestureOrientation === "horizontal") delta = deltaX;
        if (!this.options.overscroll || this.options.infinite || this.options.wrapper !== window && this.limit > 0 && (this.animatedScroll > 0 && this.animatedScroll < this.limit || this.animatedScroll === 0 && (this._isAdopted ? delta : deltaY) > 0 || this.animatedScroll === this.limit && (this._isAdopted ? delta : deltaY) < 0)) event.lenisStopPropagation = true;
        if (event.cancelable) event.preventDefault();
        const isSyncTouch = isTouch && this.options.syncTouch;
        const hasTouchInertia = isTouch && event.type === "touchend";
        if (hasTouchInertia) delta = Math.sign(delta) * Math.abs(this.velocity) ** this.options.touchInertiaExponent;
        this.scrollTo(this.targetScroll + delta, {
          programmatic: false,
          ...isSyncTouch ? { lerp: hasTouchInertia ? this.options.syncTouchLerp : 1 } : {
            lerp: this.options.lerp,
            duration: this.options.duration,
            easing: this.options.easing
          }
        });
      });
      __publicField(this, "onNativeScroll", () => {
        if (this._resetVelocityTimeout !== null) {
          clearTimeout(this._resetVelocityTimeout);
          this._resetVelocityTimeout = null;
        }
        if (this._preventNextNativeScrollEvent) {
          this._preventNextNativeScrollEvent = false;
          return;
        }
        if (this.isScrolling === false || this.isScrolling === "native") {
          const lastScroll = this.animatedScroll;
          this.animatedScroll = this.targetScroll = this.actualScroll;
          this.lastVelocity = this.velocity;
          this.velocity = this.animatedScroll - lastScroll;
          this.direction = Math.sign(this.animatedScroll - lastScroll);
          if (!this.isStopped) this.isScrolling = "native";
          this.emit();
          this.settleNativeScrollLater();
        }
      });
      /**
      * RequestAnimationFrame for lenis
      *
      * @param time The time in ms from an external clock like `requestAnimationFrame` or Tempus
      */
      __publicField(this, "raf", (time) => {
        const deltaTime = time - (this.time || time);
        this.time = time;
        this.animate.advance(deltaTime * 1e-3);
        if (this.nestedInstances.size > 0) {
          for (const child of this.nestedInstances) child.raf(time);
          if (++this._nestedSweepFrame >= 60) {
            this._nestedSweepFrame = 0;
            this.sweepNestedInstances();
          }
        }
        if (this.options.autoRaf) this._rafId = requestAnimationFrame(this.raf);
      });
      window.lenisVersion = version;
      if (!window.lenis) window.lenis = {};
      window.lenis.version = version;
      if (orientation === "horizontal") window.lenis.horizontal = true;
      if (syncTouch === true) window.lenis.touch = true;
      this.isIos = /(iPad|iPhone|iPod)/g.test(navigator.userAgent);
      if (!wrapper || wrapper === document.documentElement) wrapper = window;
      if (typeof duration === "number" && typeof easing !== "function") easing = defaultEasing;
      else if (typeof easing === "function" && typeof duration !== "number") duration = 1;
      this.options = {
        wrapper,
        content,
        eventsTarget,
        smoothWheel,
        syncTouch,
        syncTouchLerp,
        touchInertiaExponent,
        duration,
        easing,
        lerp: lerp3,
        infinite,
        gestureOrientation,
        orientation,
        touchMultiplier,
        wheelMultiplier,
        autoResize,
        prevent,
        virtualScroll,
        overscroll,
        autoRaf,
        anchors,
        autoToggle,
        allowNestedScroll,
        naiveDimensions,
        stopInertiaOnNavigate,
        respectReducedMotion
      };
      this.dimensions = new Dimensions(wrapper, content, { autoResize });
      this.updateClassName();
      this.targetScroll = this.animatedScroll = this.actualScroll;
      this.options.wrapper.addEventListener("scroll", this.onNativeScroll);
      this.options.wrapper.addEventListener("scrollend", this.onScrollEnd, { capture: true });
      if (this.options.anchors || this.options.stopInertiaOnNavigate) this.options.wrapper.addEventListener("click", this.onClick);
      this.options.wrapper.addEventListener("pointerdown", this.onPointerDown);
      this.virtualScroll = new VirtualScroll(eventsTarget, {
        touchMultiplier,
        wheelMultiplier
      });
      this.virtualScroll.on("scroll", this.onVirtualScroll);
      if (this.options.autoToggle) {
        this.checkOverflow();
        this.rootElement.addEventListener("transitionend", this.onTransitionEnd);
      }
      instancesRegistry.set(this.rootElement, this);
      if (this.options.autoRaf) this._rafId = requestAnimationFrame(this.raf);
    }
    /**
    * The Lenis instance mounted on `element`, created manually or adopted via
    * `allowNestedScroll: 'smooth'`, if any
    *
    * @param element The wrapper element (use `document.documentElement` for the window instance)
    */
    static get(element) {
      return instancesRegistry.get(element);
    }
    /**
    * Destroy the lenis instance, remove all event listeners and clean up the class name
    */
    destroy() {
      for (const child of this.nestedInstances) child.destroy();
      this.nestedInstances.clear();
      if (instancesRegistry.get(this.rootElement) === this) instancesRegistry.delete(this.rootElement);
      this.emitter.destroy();
      if (this._resetVelocityTimeout !== null) {
        clearTimeout(this._resetVelocityTimeout);
        this._resetVelocityTimeout = null;
      }
      this.options.wrapper.removeEventListener("scroll", this.onNativeScroll);
      this.options.wrapper.removeEventListener("scrollend", this.onScrollEnd, { capture: true });
      this.options.wrapper.removeEventListener("pointerdown", this.onPointerDown);
      if (this.options.anchors || this.options.stopInertiaOnNavigate) this.options.wrapper.removeEventListener("click", this.onClick);
      if (this.options.autoToggle) this.rootElement.removeEventListener("transitionend", this.onTransitionEnd);
      this.virtualScroll.destroy();
      this.dimensions.destroy();
      this.cleanUpClassName();
      if (this._rafId) cancelAnimationFrame(this._rafId);
    }
    on(event, callback) {
      return this.emitter.on(event, callback);
    }
    off(event, callback) {
      return this.emitter.off(event, callback);
    }
    get overflow() {
      const property = this.isHorizontal ? "overflow-x" : "overflow-y";
      return getComputedStyle(this.rootElement)[property];
    }
    checkOverflow() {
      if (["hidden", "clip"].includes(this.overflow)) this.internalStop();
      else this.internalStart();
    }
    setScroll(scroll) {
      if (this.isHorizontal) this.options.wrapper.scrollTo({
        left: scroll,
        behavior: "instant"
      });
      else this.options.wrapper.scrollTo({
        top: scroll,
        behavior: "instant"
      });
    }
    isTouchOnSelectionHandle(event) {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed || selection.rangeCount === 0) return false;
      const touch = event.targetTouches[0] ?? event.changedTouches[0];
      if (!touch) return false;
      const rects = selection.getRangeAt(0).getClientRects();
      if (rects.length === 0) return false;
      const first = rects[0];
      const last = rects[rects.length - 1];
      const HANDLE_RADIUS = 40;
      const nearStart = Math.hypot(touch.clientX - first.left, touch.clientY - first.top) <= HANDLE_RADIUS;
      const nearEnd = Math.hypot(touch.clientX - last.right, touch.clientY - last.bottom) <= HANDLE_RADIUS;
      return nearStart || nearEnd;
    }
    /**
    * Force lenis to recalculate the dimensions
    */
    resize() {
      this.sweepNestedInstances();
      this.dimensions.resize();
      this.animatedScroll = this.targetScroll = this.actualScroll;
      this.emit();
    }
    emit() {
      this.emitter.emit("scroll", this);
    }
    /**
    * End a native scroll 400ms after the last native scroll event or
    * non-smoothed gesture
    */
    settleNativeScrollLater() {
      if (this._resetVelocityTimeout !== null) clearTimeout(this._resetVelocityTimeout);
      this._resetVelocityTimeout = setTimeout(() => {
        this._resetVelocityTimeout = null;
        if (this.isScrolling === "smooth") return;
        if (this.isScrolling === false && this.velocity === 0) return;
        this.lastVelocity = this.velocity;
        this.velocity = 0;
        this.isScrolling = false;
        this.emit();
      }, 400);
    }
    reset() {
      this.isLocked = false;
      this.isScrolling = false;
      this.animatedScroll = this.targetScroll = this.actualScroll;
      this.lastVelocity = this.velocity = 0;
      this.animate.stop();
    }
    /**
    * Start lenis scroll after it has been stopped
    */
    start() {
      if (!this.isStopped) return;
      if (this.options.autoToggle) {
        this.rootElement.style.removeProperty("overflow");
        return;
      }
      this.internalStart();
    }
    internalStart() {
      if (!this.isStopped) return;
      this.reset();
      this.isStopped = false;
      this.emit();
    }
    /**
    * Stop lenis scroll
    */
    stop() {
      if (this.isStopped) return;
      if (this.options.autoToggle) {
        this.rootElement.style.setProperty("overflow", "clip");
        return;
      }
      this.internalStop();
    }
    internalStop() {
      if (this.isStopped) return;
      this.reset();
      this.isStopped = true;
      this.emit();
    }
    /**
    * Scroll to a target value
    *
    * @param target The target value to scroll to
    * @param options The options for the scroll
    *
    * @example
    * lenis.scrollTo(100, {
    *   offset: 100,
    *   duration: 1,
    *   easing: (t) => 1 - Math.cos((t * Math.PI) / 2),
    *   lerp: 0.1,
    *   onStart: () => {
    *     console.log('onStart')
    *   },
    *   onComplete: () => {
    *     console.log('onComplete')
    *   },
    * })
    */
    scrollTo(_target, { offset = 0, immediate = false, lock = false, programmatic = true, lerp: lerp3 = programmatic ? this.options.lerp : void 0, duration = programmatic ? this.options.duration : void 0, easing = programmatic ? this.options.easing : void 0, onStart, onComplete, force = false, userData } = {}) {
      if (this.prefersReducedMotion) {
        if (programmatic) immediate = true;
        else {
          lerp3 = 1;
          duration = void 0;
          easing = void 0;
        }
      }
      if ((this.isStopped || this.isLocked) && !force) return;
      let target = _target;
      let adjustedOffset = offset;
      if (typeof target === "string" && [
        "top",
        "left",
        "start",
        "#"
      ].includes(target)) target = 0;
      else if (typeof target === "string" && [
        "bottom",
        "right",
        "end"
      ].includes(target)) target = this.limit;
      else {
        let node = null;
        if (typeof target === "string") {
          node = target.startsWith("#") ? document.getElementById(target.slice(1)) : document.querySelector(target);
          if (!node) {
            if (target === "#top") target = 0;
            else console.warn("Lenis: Target not found", target);
          }
        } else if (target instanceof Element) node = target;
        if (node) {
          if (this.options.wrapper !== window) {
            const wrapperRect = this.rootElement.getBoundingClientRect();
            adjustedOffset -= this.isHorizontal ? wrapperRect.left : wrapperRect.top;
          }
          const rect = node.getBoundingClientRect();
          const targetStyle = getComputedStyle(node);
          const scrollMargin = this.isHorizontal ? Number.parseFloat(targetStyle.scrollMarginLeft) : Number.parseFloat(targetStyle.scrollMarginTop);
          const containerStyle = getComputedStyle(this.rootElement);
          const scrollPadding = this.isHorizontal ? Number.parseFloat(containerStyle.scrollPaddingLeft) : Number.parseFloat(containerStyle.scrollPaddingTop);
          target = (this.isHorizontal ? rect.left : rect.top) + this.animatedScroll - (Number.isNaN(scrollMargin) ? 0 : scrollMargin) - (Number.isNaN(scrollPadding) ? 0 : scrollPadding);
        }
      }
      if (typeof target !== "number") return;
      target += adjustedOffset;
      if (this.options.infinite) {
        if (programmatic) {
          this.targetScroll = this.animatedScroll = this.scroll;
          const distance = target - this.animatedScroll;
          if (distance > this.limit / 2) target -= this.limit;
          else if (distance < -this.limit / 2) target += this.limit;
        }
      } else target = clamp2(0, target, this.limit);
      if (target === this.targetScroll) {
        onStart?.(this);
        onComplete?.(this);
        return;
      }
      this.userData = userData ?? {};
      if (immediate) {
        this.animatedScroll = this.targetScroll = target;
        this.setScroll(this.scroll);
        this.reset();
        this.preventNextNativeScrollEvent();
        this.emit();
        onComplete?.(this);
        this.userData = {};
        requestAnimationFrame(() => {
          this.dispatchScrollendEvent();
        });
        return;
      }
      if (!programmatic) this.targetScroll = target;
      if (typeof duration === "number" && typeof easing !== "function") easing = defaultEasing;
      else if (typeof easing === "function" && typeof duration !== "number") duration = 1;
      this.animate.fromTo(this.animatedScroll, target, {
        duration,
        easing,
        lerp: lerp3,
        onStart: () => {
          if (lock) this.isLocked = true;
          this.isScrolling = "smooth";
          onStart?.(this);
        },
        onUpdate: (value, completed) => {
          this.isScrolling = "smooth";
          this.lastVelocity = this.velocity;
          this.velocity = value - this.animatedScroll;
          this.direction = Math.sign(this.velocity);
          this.animatedScroll = value;
          this.setScroll(this.scroll);
          if (programmatic) this.targetScroll = value;
          if (!completed) this.emit();
          if (completed) {
            this.reset();
            this.emit();
            onComplete?.(this);
            this.userData = {};
            requestAnimationFrame(() => {
              this.dispatchScrollendEvent();
            });
            this.preventNextNativeScrollEvent();
          }
        }
      });
    }
    preventNextNativeScrollEvent() {
      this._preventNextNativeScrollEvent = true;
      requestAnimationFrame(() => {
        this._preventNextNativeScrollEvent = false;
      });
    }
    /**
    * Destroy adopted instances whose element left the DOM. `destroy` cascades,
    * so the adopted instances of an unmounted subtree go with it.
    */
    sweepNestedInstances() {
      for (const child of this.nestedInstances) if (!child.rootElement.isConnected) {
        this.nestedInstances.delete(child);
        child.destroy();
      }
    }
    /** Whether a nested scroller can be adopted by `allowNestedScroll: 'smooth'` */
    isNestedAdoptable(element) {
      if (instancesRegistry.has(element)) return false;
      if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement || element instanceof HTMLSelectElement || element.isContentEditable) return false;
      return true;
    }
    /**
    * `allowNestedScroll: 'smooth'`: mount a Lenis instance on the nested scroller
    * the user just scrolled, with this instance's config (including
    * `allowNestedScroll`, so it recurses), and hand it the in-flight gesture.
    * The child is advanced by this instance's raf and destroyed with it.
    */
    adoptNestedScroller(element, data) {
      const style = getComputedStyle(element);
      const isScrollableX = [
        "auto",
        "overlay",
        "scroll"
      ].includes(style.overflowX) && element.scrollWidth > element.clientWidth;
      const isScrollableY = [
        "auto",
        "overlay",
        "scroll"
      ].includes(style.overflowY) && element.scrollHeight > element.clientHeight;
      const orientation = isScrollableX && !isScrollableY ? "horizontal" : "vertical";
      const isPageHorizontal = window.lenis?.horizontal;
      const child = new Lenis2({
        wrapper: element,
        content: element.firstElementChild ?? element,
        eventsTarget: element,
        orientation,
        gestureOrientation: orientation,
        smoothWheel: this.options.smoothWheel,
        syncTouch: this.options.syncTouch,
        syncTouchLerp: this.options.syncTouchLerp,
        touchInertiaExponent: this.options.touchInertiaExponent,
        duration: this.options.duration,
        easing: this.options.easing,
        lerp: this.options.lerp,
        touchMultiplier: this.options.touchMultiplier,
        wheelMultiplier: this.options.wheelMultiplier,
        autoResize: this.options.autoResize,
        prevent: this.options.prevent,
        overscroll: this.options.overscroll,
        allowNestedScroll: this.options.allowNestedScroll,
        naiveDimensions: this.options.naiveDimensions,
        respectReducedMotion: this.options.respectReducedMotion,
        infinite: false,
        anchors: false,
        autoToggle: false,
        stopInertiaOnNavigate: false,
        autoRaf: false
      });
      child._isAdopted = true;
      if (window.lenis) window.lenis.horizontal = isPageHorizontal;
      this.nestedInstances.add(child);
      if (data.event.type.includes("touch")) {
        child.virtualScroll.touchStart.x = this.virtualScroll.touchStart.x;
        child.virtualScroll.touchStart.y = this.virtualScroll.touchStart.y;
        child.virtualScroll.lastDelta.x = this.virtualScroll.lastDelta.x;
        child.virtualScroll.lastDelta.y = this.virtualScroll.lastDelta.y;
      }
      child.onVirtualScroll(data);
    }
    hasNestedScroll(node, { deltaX, deltaY }) {
      const time = Date.now();
      if (!node._lenis) node._lenis = {};
      const cache = node._lenis;
      let hasOverflowX;
      let hasOverflowY;
      let isScrollableX;
      let isScrollableY;
      let hasOverscrollBehaviorX;
      let hasOverscrollBehaviorY;
      let scrollWidth;
      let scrollHeight;
      let clientWidth;
      let clientHeight;
      if (time - (cache.time ?? 0) > 2e3) {
        cache.time = Date.now();
        const computedStyle = window.getComputedStyle(node);
        cache.computedStyle = computedStyle;
        hasOverflowX = [
          "auto",
          "overlay",
          "scroll"
        ].includes(computedStyle.overflowX);
        hasOverflowY = [
          "auto",
          "overlay",
          "scroll"
        ].includes(computedStyle.overflowY);
        hasOverscrollBehaviorX = ["auto"].includes(computedStyle.overscrollBehaviorX);
        hasOverscrollBehaviorY = ["auto"].includes(computedStyle.overscrollBehaviorY);
        cache.hasOverflowX = hasOverflowX;
        cache.hasOverflowY = hasOverflowY;
        if (!(hasOverflowX || hasOverflowY)) return false;
        scrollWidth = node.scrollWidth;
        scrollHeight = node.scrollHeight;
        clientWidth = node.clientWidth;
        clientHeight = node.clientHeight;
        isScrollableX = scrollWidth > clientWidth;
        isScrollableY = scrollHeight > clientHeight;
        cache.isScrollableX = isScrollableX;
        cache.isScrollableY = isScrollableY;
        cache.scrollWidth = scrollWidth;
        cache.scrollHeight = scrollHeight;
        cache.clientWidth = clientWidth;
        cache.clientHeight = clientHeight;
        cache.hasOverscrollBehaviorX = hasOverscrollBehaviorX;
        cache.hasOverscrollBehaviorY = hasOverscrollBehaviorY;
      } else {
        isScrollableX = cache.isScrollableX;
        isScrollableY = cache.isScrollableY;
        hasOverflowX = cache.hasOverflowX;
        hasOverflowY = cache.hasOverflowY;
        scrollWidth = cache.scrollWidth;
        scrollHeight = cache.scrollHeight;
        clientWidth = cache.clientWidth;
        clientHeight = cache.clientHeight;
        hasOverscrollBehaviorX = cache.hasOverscrollBehaviorX;
        hasOverscrollBehaviorY = cache.hasOverscrollBehaviorY;
      }
      if (!(hasOverflowX && isScrollableX || hasOverflowY && isScrollableY)) return false;
      const orientation = Math.abs(deltaX) >= Math.abs(deltaY) ? "horizontal" : "vertical";
      let scroll;
      let maxScroll;
      let delta;
      let hasOverflow;
      let isScrollable;
      let hasOverscrollBehavior;
      if (orientation === "horizontal") {
        scroll = Math.round(node.scrollLeft);
        maxScroll = scrollWidth - clientWidth;
        delta = deltaX;
        hasOverflow = hasOverflowX;
        isScrollable = isScrollableX;
        hasOverscrollBehavior = hasOverscrollBehaviorX;
      } else if (orientation === "vertical") {
        scroll = Math.round(node.scrollTop);
        maxScroll = scrollHeight - clientHeight;
        delta = deltaY;
        hasOverflow = hasOverflowY;
        isScrollable = isScrollableY;
        hasOverscrollBehavior = hasOverscrollBehaviorY;
      } else return false;
      if (!hasOverscrollBehavior && (scroll >= maxScroll || scroll <= 0)) return true;
      return (delta > 0 ? scroll < maxScroll : scroll > 0) && hasOverflow && isScrollable;
    }
    /**
    * The root element on which lenis is instanced
    */
    get rootElement() {
      return this.options.wrapper === window ? document.documentElement : this.options.wrapper;
    }
    /**
    * The limit which is the maximum scroll value
    */
    get limit() {
      if (this.options.naiveDimensions) {
        if (this.isHorizontal) return this.rootElement.scrollWidth - this.rootElement.clientWidth;
        return this.rootElement.scrollHeight - this.rootElement.clientHeight;
      }
      return this.dimensions.limit[this.isHorizontal ? "x" : "y"];
    }
    /**
    * Whether or not the scroll is horizontal
    */
    get isHorizontal() {
      return this.options.orientation === "horizontal";
    }
    /**
    * The actual scroll value
    */
    get actualScroll() {
      const wrapper = this.options.wrapper;
      return this.isHorizontal ? wrapper.scrollX ?? wrapper.scrollLeft : wrapper.scrollY ?? wrapper.scrollTop;
    }
    /**
    * The current scroll value
    */
    get scroll() {
      return this.options.infinite ? modulo(this.animatedScroll, this.limit) : this.animatedScroll;
    }
    /**
    * The progress of the scroll relative to the limit
    */
    get progress() {
      return this.limit === 0 ? 1 : this.scroll / this.limit;
    }
    /**
    * Current scroll state
    */
    get isScrolling() {
      return this._isScrolling;
    }
    set isScrolling(value) {
      if (this._isScrolling !== value) {
        this._isScrolling = value;
        this.updateClassName();
      }
    }
    /**
    * Check if lenis is stopped
    */
    get isStopped() {
      return this._isStopped;
    }
    set isStopped(value) {
      if (this._isStopped !== value) {
        this._isStopped = value;
        this.updateClassName();
      }
    }
    /**
    * Check if lenis is locked
    */
    get isLocked() {
      return this._isLocked;
    }
    set isLocked(value) {
      if (this._isLocked !== value) {
        this._isLocked = value;
        this.updateClassName();
      }
    }
    /**
    * Check if lenis is smooth scrolling
    */
    get isSmooth() {
      return this.isScrolling === "smooth";
    }
    /**
    * Whether the user prefers reduced motion and lenis is honoring it (see `respectReducedMotion` option)
    */
    get prefersReducedMotion() {
      return this.options.respectReducedMotion && this.reducedMotionMediaQuery.matches;
    }
    /**
    * The class name applied to the wrapper element
    */
    get className() {
      let className = "lenis";
      if (this.options.autoToggle) className += " lenis-autoToggle";
      if (this.isStopped) className += " lenis-stopped";
      if (this.isLocked) className += " lenis-locked";
      if (this.isScrolling) className += " lenis-scrolling";
      if (this.isScrolling === "smooth") className += " lenis-smooth";
      return className;
    }
    updateClassName() {
      this.cleanUpClassName();
      this.className.split(" ").forEach((className) => {
        this.rootElement.classList.add(className);
      });
    }
    cleanUpClassName() {
      for (const className of Array.from(this.rootElement.classList)) if (className === "lenis" || className.startsWith("lenis-")) this.rootElement.classList.remove(className);
    }
  };

  // src/components/smooth.ts
  function createSmooth() {
    const state = { y: window.scrollY, velocity: 0 };
    if (prefersReducedMotion) {
      window.addEventListener("scroll", () => {
        state.velocity = window.scrollY - state.y;
        state.y = window.scrollY;
      }, { passive: true });
      return {
        state,
        stop: () => {
          document.body.style.overflow = "hidden";
        },
        start: () => {
          document.body.style.overflow = "";
        },
        scrollTo: (target, immediate) => {
          if (typeof target === "number") window.scrollTo({ top: target, behavior: immediate ? "auto" : "smooth" });
          else if (typeof target === "string") document.querySelector(target)?.scrollIntoView();
          else target.scrollIntoView();
        }
      };
    }
    const lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.95 });
    lenis.on("scroll", (e) => {
      state.y = e.scroll;
      state.velocity = e.velocity;
    });
    const raf = (time) => {
      lenis.raf(time);
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
    return {
      state,
      stop: () => lenis.stop(),
      start: () => lenis.start(),
      scrollTo: (target, immediate = false) => lenis.scrollTo(target, { immediate })
    };
  }

  // src/components/text.ts
  function splitChars(el) {
    const text = el.textContent ?? "";
    el.setAttribute("aria-label", text);
    el.textContent = "";
    let index = 0;
    for (const ch of text) {
      const span = document.createElement("span");
      if (ch === " ") {
        span.className = "sp";
      } else {
        span.className = "char";
        span.style.setProperty("--i", String(index++));
        span.textContent = ch;
        span.setAttribute("aria-hidden", "true");
      }
      el.appendChild(span);
    }
  }
  function prepareSplits(root = document) {
    for (const el of qsa("[data-split]", root)) {
      if (el.hasAttribute("data-thin")) el.classList.add("thin");
      splitChars(el);
    }
    for (const group of qsa("[data-split-lines], .section-title", root)) {
      qsa(".split", group).forEach((line, i) => line.style.setProperty("--d", `${i * 140}ms`));
    }
  }
  function createScrub(root = document) {
    const scrubs = qsa(".scrub", root).map((el) => {
      const label = (el.textContent ?? "").trim();
      el.setAttribute("aria-label", label);
      el.innerHTML = label.split(/\s+/).map((w) => `<span class="w" aria-hidden="true">${w}</span>`).join(" ");
      return { el, words: qsa(".w", el) };
    });
    return {
      update(vh) {
        for (const { el, words } of scrubs) {
          const r = el.getBoundingClientRect();
          const progress = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.25), 0, 1);
          const lit = Math.round(progress * words.length * 1.08);
          words.forEach((w, i) => w.classList.toggle("on", i < lit));
        }
      }
    };
  }

  // src/components/menu.ts
  function initMenu(smooth2) {
    const button = must("#menuBtn");
    const menu = must("#menu");
    const links = qsa(".menu__link a", menu);
    const frames = qsa(".menu__frame", menu);
    const nav = must(".menu__links", menu);
    const clock = qs("[data-clock]", menu);
    const restingIndex = Math.max(0, links.findIndex((a) => a.hasAttribute("aria-current")));
    const showFrame = (index) => {
      frames.forEach((frame, i) => frame.classList.toggle("is-active", i === index));
    };
    showFrame(restingIndex);
    for (const link of links) {
      const index = Number(link.dataset.index);
      link.addEventListener("pointerenter", () => showFrame(index));
      link.addEventListener("focus", () => showFrame(index));
    }
    nav.addEventListener("pointerleave", () => showFrame(restingIndex));
    const formatter = new Intl.DateTimeFormat("en-ZA", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Africa/Harare"
    });
    let clockTimer = 0;
    const tick = () => {
      if (clock) clock.textContent = formatter.format(/* @__PURE__ */ new Date());
    };
    const setOpen = (open, viaKeyboard = false) => {
      document.body.classList.toggle("menu-open", open);
      button.setAttribute("aria-expanded", String(open));
      button.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      menu.setAttribute("aria-hidden", String(!open));
      menu.toggleAttribute("inert", !open);
      window.clearInterval(clockTimer);
      if (open) {
        smooth2.stop();
        showFrame(restingIndex);
        tick();
        clockTimer = window.setInterval(tick, 15e3);
        if (viaKeyboard) links[restingIndex]?.focus({ preventScroll: true });
      } else {
        smooth2.start();
        if (menu.contains(document.activeElement)) button.focus({ preventScroll: true });
      }
    };
    const isOpen = () => document.body.classList.contains("menu-open");
    button.addEventListener("click", (e) => setOpen(!isOpen(), e.detail === 0));
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isOpen()) setOpen(false);
    });
    const here = location.pathname.split("/").pop() || "index.html";
    menu.addEventListener("click", (e) => {
      const link = e.target.closest("a[href]");
      if (link && link.getAttribute("href") === here) {
        e.preventDefault();
        setOpen(false);
      }
    });
  }

  // src/components/cursor.ts
  function initCursor() {
    if (!hasFinePointer) return;
    document.documentElement.classList.add("has-cursor");
    const root = must(".cursor");
    const dot = must(".cursor__dot", root);
    const ring = must(".cursor__ring", root);
    let mx = innerWidth / 2;
    let my = innerHeight / 2;
    let rx = mx;
    let ry = my;
    window.addEventListener("mousemove", (e) => {
      mx = e.clientX;
      my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px)`;
    }, { passive: true });
    const loop = () => {
      rx = lerp(rx, mx, 0.16);
      ry = lerp(ry, my, 0.16);
      ring.style.transform = `translate(${rx}px, ${ry}px)`;
      requestAnimationFrame(loop);
    };
    loop();
    document.addEventListener("mouseover", (e) => {
      const target = e.target;
      const view = target.closest('[data-cursor="view"]');
      const hover = target.closest("a, button, summary, input, select, textarea, [data-cursor]");
      root.classList.toggle("is-view", view !== null);
      root.classList.toggle("is-hover", hover !== null && view === null);
    });
    document.addEventListener("mouseleave", () => {
      root.style.opacity = "0";
    });
    document.addEventListener("mouseenter", () => {
      root.style.opacity = "1";
    });
  }

  // src/components/loader.ts
  var VISITED_KEY = "arc-visited";
  var NAV_KEY = "arc-nav";
  function markInternalNavigation() {
    sessionStorage.setItem(NAV_KEY, "1");
  }
  function reveal() {
    document.documentElement.classList.add("is-ready");
    document.body.classList.remove("is-locked");
    document.dispatchEvent(new CustomEvent("arc:ready"));
  }
  async function runLoader() {
    const loader = document.getElementById("loader");
    if (!loader || prefersReducedMotion) {
      loader?.classList.add("is-gone");
      reveal();
      return;
    }
    const viaLink = sessionStorage.getItem(NAV_KEY) === "1";
    const visited = sessionStorage.getItem(VISITED_KEY) === "1";
    sessionStorage.removeItem(NAV_KEY);
    sessionStorage.setItem(VISITED_KEY, "1");
    document.body.classList.add("is-locked");
    if (viaLink) {
      loader.classList.add("is-nav");
      await sleep(60);
    } else {
      const num = must("#loaderNum", loader);
      const bar = must("#loaderBar", loader);
      const from = visited ? 78 : 0;
      const duration = visited ? 380 : 1100;
      await new Promise((resolve) => {
        const t0 = performance.now();
        const tick = (now) => {
          const p = clamp((now - t0) / duration, 0, 1);
          const value = from + (100 - from) * easeOutCubic(p);
          num.textContent = String(Math.round(value));
          bar.style.width = `${value}%`;
          if (p < 1) requestAnimationFrame(tick);
          else resolve();
        };
        requestAnimationFrame(tick);
      });
    }
    loader.classList.add("is-done");
    await sleep(viaLink ? 220 : 280);
    reveal();
    await sleep(500);
    loader.classList.add("is-gone");
  }

  // src/components/transition.ts
  function initPageTransitions() {
    if (prefersReducedMotion) return;
    document.addEventListener("click", async (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target.closest("a[href]");
      if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
      const url = new URL(link.href, location.href);
      const sameSite = url.origin === location.origin;
      const samePage = url.pathname === location.pathname && url.search === location.search;
      if (!sameSite || samePage || url.protocol.startsWith("mailto") || url.protocol.startsWith("tel")) return;
      if (!/\.html?$|\/$/.test(url.pathname)) return;
      e.preventDefault();
      document.documentElement.classList.add("is-leaving");
      markInternalNavigation();
      await sleep(480);
      location.href = url.href;
    });
    window.addEventListener("pageshow", (e) => {
      if (e.persisted) document.documentElement.classList.remove("is-leaving");
    });
  }

  // src/components/motion.ts
  var REVEAL_SELECTOR = "[data-split-lines], [data-reveal], .panel, .svc, .section-title, .pcard, .stat, .step, .row, .gallery, .firm, .craft__item, .journey__item, .work-head";
  function createReveals() {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("in-view");
          io.unobserve(entry.target);
        }
      },
      { threshold: 0.18, rootMargin: "0px 0px -8% 0px" }
    );
    for (const el of qsa("[data-reveal]")) {
      const siblings = qsa("[data-reveal]", el.parentElement ?? document);
      el.style.setProperty("--d", `${Math.min(siblings.indexOf(el), 6) * 0.1}s`);
    }
    return {
      observe(root = document) {
        for (const el of qsa(REVEAL_SELECTOR, root)) {
          if (!el.classList.contains("in-view")) io.observe(el);
        }
      }
    };
  }
  function initCounters() {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target;
          io.unobserve(el);
          const end = Number(el.dataset.count ?? 0);
          const suffix = el.dataset.suffix ?? "";
          const t0 = performance.now();
          const tick = (now) => {
            const p = clamp((now - t0) / 1800, 0, 1);
            el.textContent = String(Math.round(end * easeOutCubic(p))) + (p === 1 ? suffix : "");
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.6 }
    );
    qsa("[data-count]").forEach((el) => io.observe(el));
  }
  function initMagnetic() {
    if (!hasFinePointer || prefersReducedMotion) return;
    for (const el of qsa("[data-magnetic]")) {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) * 0.25;
        const y = (e.clientY - (r.top + r.height / 2)) * 0.35;
        el.style.transition = "transform .2s ease-out";
        el.style.transform = `translate(${x}px, ${y}px)`;
      });
      el.addEventListener("mouseleave", () => {
        el.style.transition = "transform .8s cubic-bezier(.19, 1, .22, 1)";
        el.style.transform = "";
      });
    }
  }
  function initHeroPointer() {
    const hero = qs(".hero");
    if (!hero || !hasFinePointer || prefersReducedMotion) return;
    hero.addEventListener("mousemove", (e) => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty("--mx", String(((e.clientX - r.left) / r.width - 0.5) * 2));
      hero.style.setProperty("--my", String(((e.clientY - r.top) / r.height - 0.5) * 2));
    }, { passive: true });
  }
  function createMarquees() {
    return qsa(".band__track").map((track) => {
      track.innerHTML += track.innerHTML;
      let x = 0;
      return (velocity) => {
        const half = track.scrollWidth / 2;
        x -= 0.6 + Math.abs(velocity) * 0.18;
        if (x <= -half) x += half;
        const skew = clamp(velocity * -0.25, -8, 8);
        track.style.transform = `translate3d(${x}px, 0, 0) skewX(${skew}deg)`;
      };
    });
  }
  function createMotion(smooth2) {
    const targets = [];
    const scrub = createScrub();
    const marquees = createMarquees();
    const progress = qs(".progress span");
    let lastY = -1;
    let smoothVelocity = 0;
    const add = (el, speed = Number(el.dataset.parallax) || 0.1) => {
      targets.push({ el, speed });
    };
    qsa("[data-parallax]").forEach((el) => add(el));
    const frame = () => {
      const vh = innerHeight;
      const y = smooth2.state.y;
      smoothVelocity = lerp(smoothVelocity, smooth2.state.velocity, 0.12);
      if (y !== lastY) {
        lastY = y;
        const max = document.documentElement.scrollHeight - vh;
        if (progress) progress.style.transform = `scaleX(${max > 0 ? clamp(y / max, 0, 1) : 0})`;
        for (const { el, speed } of targets) {
          const host = el.parentElement;
          if (!host) continue;
          const r = host.getBoundingClientRect();
          if (r.bottom < -200 || r.top > vh + 200) continue;
          const offset = r.top + r.height / 2 - vh / 2;
          el.style.transform = `translate3d(0, ${(-offset * speed).toFixed(1)}px, 0)`;
        }
        scrub.update(vh);
      }
      if (!prefersReducedMotion) marquees.forEach((tick) => tick(smoothVelocity));
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    return { add };
  }

  // src/components/quotes.ts
  var INTERVAL_MS = 7e3;
  function initQuotes() {
    const stage = qs("[data-quotes]");
    const nav = qs("[data-quotes-nav]");
    if (!stage || !nav) return;
    const slides = qsa(".quote", stage);
    if (slides.length < 2) return;
    const dots = slides.map((_, i) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "quotes__dot";
      dot.setAttribute("aria-label", `Show testimonial ${i + 1}`);
      dot.addEventListener("click", () => {
        show(i);
        restart();
      });
      nav.appendChild(dot);
      return dot;
    });
    let current = 0;
    let timer = 0;
    let paused = false;
    let visible = false;
    function show(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => slide.classList.toggle("is-active", i === current));
      dots.forEach((dot, i) => {
        dot.classList.toggle("is-active", i === current);
        if (i === current) dot.setAttribute("aria-current", "true");
        else dot.removeAttribute("aria-current");
      });
    }
    function stop() {
      window.clearInterval(timer);
      timer = 0;
    }
    function restart() {
      stop();
      if (prefersReducedMotion || paused || !visible) return;
      timer = window.setInterval(() => show(current + 1), INTERVAL_MS);
    }
    stage.addEventListener("pointerenter", () => {
      paused = true;
      restart();
    });
    stage.addEventListener("pointerleave", () => {
      paused = false;
      restart();
    });
    new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      restart();
    }, { threshold: 0.3 }).observe(stage);
    show(0);
  }

  // src/components/topbar.ts
  var DARK_SURFACES = ".hero, .page-hero, .proj-hero, .cta, .footer, .next, .firm__box, .menu, .loader";
  function initTopbarTone() {
    const bar = qs(".topbar");
    if (!bar) return;
    const items = Array.from(bar.children);
    let queued = false;
    const update = () => {
      queued = false;
      for (const item of items) {
        const r = item.getBoundingClientRect();
        const under = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2).find((el) => !bar.contains(el));
        item.classList.toggle("on-dark", !!under?.closest(DARK_SURFACES) || !under);
      }
    };
    const queue = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(update);
    };
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    document.addEventListener("arc:ready", queue, { once: true });
    new MutationObserver(queue).observe(document.body, { attributes: true, attributeFilter: ["class"] });
    queue();
  }

  // src/components/plans.ts
  var SELF = document.currentScript instanceof HTMLScriptElement ? document.currentScript.src : "";
  var HOUSE_URL = SELF ? new URL(`house.js${new URL(SELF).search}`, SELF).href : "assets/js/house.js";
  function loadHouse() {
    return new Promise((resolve, reject) => {
      if (window.ArcHouse) {
        resolve(window.ArcHouse);
        return;
      }
      const script = document.createElement("script");
      script.src = HOUSE_URL;
      script.async = true;
      script.onload = () => window.ArcHouse ? resolve(window.ArcHouse) : reject(new Error("house.js did not register"));
      script.onerror = () => reject(new Error("house.js failed to load"));
      document.head.appendChild(script);
    });
  }
  var TILT = 52;
  var TURN = -38;
  var ORBIT_Z = 34;
  var ORBIT_X = 10;
  var SHRINK = 0.2;
  var smooth = (t) => t * t * (3 - 2 * t);
  var pointerDriven = () => innerWidth > 900 && matchMedia("(any-hover: hover) and (any-pointer: fine)").matches;
  async function ensureSheet(model, planUrl) {
    const existing = qs(".firm__sheet", model);
    if (existing) return existing;
    if (!planUrl) return null;
    const res = await fetch(planUrl);
    if (!res.ok) throw new Error(`Plan SVG missing: ${planUrl}`);
    model.insertAdjacentHTML("afterbegin", await res.text());
    const svg = qs("svg", model);
    if (!svg) return null;
    svg.classList.add("firm__sheet");
    svg.setAttribute("role", "img");
    return svg;
  }
  function initPlanHover() {
    const section = qs("[data-plan-3d]") ?? qs(".firm");
    const stage = qs(".firm__stage", section ?? document);
    const model = qs(".firm__model", section ?? document);
    if (!section || !stage || !model || prefersReducedMotion) return;
    const needsButton = section.classList.contains("is-idle") || section.hasAttribute("hidden");
    let flatPlan = qs(".firm__sheet", model);
    let scene = null;
    let stageWidth = stage.getBoundingClientRect().width;
    let ready = false;
    let illustrated = !needsButton;
    let autoRise = 0;
    new ResizeObserver(([entry]) => {
      if (!entry) return;
      stageWidth = entry.contentRect.width;
      scene?.resize(stageWidth);
    }).observe(stage);
    const boot2 = async () => {
      if (ready) return;
      try {
        flatPlan = await ensureSheet(model, section.dataset.plan);
      } catch (err) {
        console.warn("[northpoint] plan drawing unavailable:", err);
      }
      try {
        const api = await loadHouse();
        const kind = section.dataset.kind ?? "apartment";
        scene = api.create({
          kind,
          projectSlug: section.dataset.project,
          textureUrl: section.dataset.texture,
          sheetHeight: kind === "apartment" ? void 0 : 700
        });
        stage.appendChild(scene.canvas);
        scene.resize(stageWidth);
      } catch (err) {
        scene = null;
        console.warn("[northpoint] 3D house unavailable:", err);
      }
      ready = true;
      kick();
    };
    if (!needsButton) {
      const loader = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          loader.disconnect();
          void boot2();
        },
        { rootMargin: "600px 0px" }
      );
      loader.observe(section);
    }
    let rise = 0;
    let targetRise = 0;
    let x = 0;
    let y = 0;
    let targetX = 0;
    let targetY = 0;
    let raf = 0;
    let onScreen = false;
    const render = (now = performance.now()) => {
      if (illustrated && autoRise < 1) {
        autoRise = Math.min(1, autoRise + 0.018);
        targetRise = autoRise;
      } else if (!pointerDriven() && illustrated) {
        targetRise = onScreen ? 1 : Math.max(targetRise, 0.85);
        targetX = onScreen ? Math.sin(now / 2600) * 0.9 : targetX;
        targetY = onScreen ? Math.cos(now / 3400) * 0.35 : targetY;
      } else if (!pointerDriven() && !needsButton) {
        targetRise = onScreen ? 1 : 0;
        targetX = onScreen ? Math.sin(now / 2600) * 0.9 : 0;
        targetY = onScreen ? Math.cos(now / 3400) * 0.35 : 0;
      }
      rise = lerp(rise, targetRise, 0.06);
      x = lerp(x, targetX, 0.08);
      y = lerp(y, targetY, 0.08);
      const e = smooth(clamp(rise, 0, 1));
      const tilt = e * (TILT - y * ORBIT_X);
      const turn = -1.2 * (1 - e) + e * (TURN + x * ORBIT_Z);
      const scale = 1 - e * SHRINK;
      stage.style.setProperty("--p", e.toFixed(4));
      stage.style.setProperty("--ax", `${tilt.toFixed(3)}deg`);
      stage.style.setProperty("--az", `${turn.toFixed(3)}deg`);
      stage.style.setProperty("--sc", scale.toFixed(4));
      if (flatPlan) flatPlan.style.opacity = (1 - e * 0.97).toFixed(3);
      stage.classList.toggle("is-3d", e > 0.05);
      try {
        scene?.render({ rise: e, tiltDeg: tilt, turnDeg: turn, scale });
      } catch (err) {
        scene?.dispose();
        scene = null;
        console.warn("[northpoint] 3D house stopped:", err);
      }
      const settled = autoRise >= 1 && !(onScreen && !pointerDriven()) && Math.abs(rise - targetRise) < 8e-4 && Math.abs(x - targetX) < 1e-3 && Math.abs(y - targetY) < 1e-3;
      raf = settled ? 0 : requestAnimationFrame(render);
    };
    function kick() {
      if (!ready) return;
      if (!raf) raf = requestAnimationFrame(render);
    }
    new IntersectionObserver(
      ([entry]) => {
        onScreen = !!entry && entry.isIntersecting;
        kick();
      },
      { threshold: 0.25 }
    ).observe(stage);
    addEventListener("resize", kick);
    section.addEventListener("pointermove", (e) => {
      if (!pointerDriven() || !illustrated || autoRise < 0.95) return;
      const r = stage.getBoundingClientRect();
      const nx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      const ny = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      const over = Math.abs(nx) <= 1.05 && Math.abs(ny) <= 1.1;
      if (!needsButton) targetRise = over ? 1 : 0;
      else targetRise = 1;
      targetX = over ? clamp(nx, -1, 1) : 0;
      targetY = over ? clamp(ny, -1, 1) : 0;
      kick();
    });
    section.addEventListener("pointerleave", () => {
      if (!pointerDriven() || !illustrated) return;
      if (!needsButton) {
        targetRise = 0;
        targetX = 0;
        targetY = 0;
      }
      kick();
    });
    const illustrate = async () => {
      section.hidden = false;
      section.classList.remove("is-idle");
      section.removeAttribute("hidden");
      illustrated = true;
      autoRise = 0;
      targetRise = 0;
      await boot2();
      section.scrollIntoView({ behavior: "smooth", block: "center" });
      kick();
    };
    document.addEventListener("arc:illustrate", () => {
      void illustrate();
    });
  }

  // src/data/projects.ts
  var SEEDS = [
    {
      slug: "turf-warehouse",
      name: "Turf Warehouse",
      category: "commercial",
      service: "Architectural Design",
      location: "Harare",
      status: "Under Construction",
      image: "turf-warehouse.jpg",
      description: "An agile building that is multi-faceted, it is a warehouse that has offices on the first floor to house the administrative arm of the company. The building combines the fundamentals of office and industrial design to come up with a hybrid building that showcases both these facets. The facade for the administrative arm showcases modern architectural principles through the use of glass and recessed surfaces. The warehouse arm takes use of portal frames to make a functional industrial area. This building when completed will show a flexible approach to industrial and office design."
    },
    {
      slug: "nash-paints-hq",
      name: "Nash Paints HQ",
      category: "commercial",
      service: "Architectural Design",
      location: "Graniteside, Harare",
      status: "Complete",
      image: "nash-paints-hq.jpg",
      description: "The project provided a facelift to the architectural fabric of Graniteside industrial area. The Nash Paints Headquarters set a precedence in the industrial area on how to facelift an existing building and give it elements that transcended it into modern times."
    },
    {
      slug: "arlington-residence",
      name: "Arlington Private Residence",
      category: "residential",
      service: "Architectural Design",
      location: "Harare",
      status: "Complete",
      image: "arlington-residence.jpg",
      description: "The aim of the design was to achieve a modern family home. The house inspired by the H plan allows the setup to be split into two wings and the center of the house allows the merger of space in the interior. The exterior architectural build allows light in whilst the use of white and timber cladding allows the house to have an array of saturated colors."
    },
    {
      slug: "nash-furnishers",
      name: "Nash Furnishers",
      category: "commercial",
      service: "Architectural Design",
      location: "Simon Mazorodze, Harare",
      status: "Under Construction",
      image: "nash-furnishers.jpg",
      description: "Located along Simon Mazorodze, this building is set to become a part of the architectural fabric that welcomes people who are coming from the South of the capital. The main purpose of the building is to be a showroom for furniture hence the facades have a huge composition of glass. The showroom will be showcasing the catalog furniture that will be in stock hence the necessity for high volumes of light. The facade, however, is also punctuated by grey solid elements which give the showroom some character."
    },
    {
      slug: "borrowdale-residence",
      name: "Borrowdale Private Residence",
      category: "residential",
      service: "Architectural Design",
      location: "Borrowdale, Harare",
      status: "Complete",
      image: "borrowdale-residence.jpg",
      description: "Located in the lustrous residential suburb of Borrowdale the Mutarisi residence is the epitome of design elegance. Built on top of a hill, the house presented a design challenge that we managed to tackle successfully. Sitting on 10000 square metres of land, the house has a combination of indoor and outdoor spaces that interact with each other well. The lounges tend to open up into the outdoor spaces giving views of the hill whilst also allowing for the easy hosting of functions."
    },
    {
      slug: "chisi-mall",
      name: "Chisi Mall",
      category: "commercial",
      service: "Architectural Design",
      location: "Chisipite, Harare",
      status: "Under Construction",
      image: "chisi-mall.jpg",
      description: "The mall is located in close proximity to the Chisipite shops. It is set to redefine and reinvigorate the urban space of Chisipite Shopping center. Equipped with state-of-the-art architectural elements, it pushes the bounds of architectural design in Harare. The mall is set to reserve space for the flea market in one wing and the other wing is set to accommodate traditional shops and restaurants."
    }
  ];
  function journeyFor(slug) {
    return {
      plan: `${slug}-plan.svg`,
      model: `${slug}-3d.jpg`,
      outcome: `${slug}-outcome.jpg`
    };
  }
  var PROJECTS = SEEDS.map((seed) => ({
    ...seed,
    journey: journeyFor(seed.slug)
  }));
  function findProject(slug) {
    const index = Math.max(0, PROJECTS.findIndex((p) => p.slug === slug));
    const project = PROJECTS[index];
    const next = PROJECTS[(index + 1) % PROJECTS.length];
    return { project, next };
  }

  // src/pages/work.ts
  var card = (p, i) => html`
  <a class="pcard" href="project.html?p=${p.slug}" data-category="${p.category}" data-cursor="view">
    <div class="pcard__img"><img src="assets/img/${p.image}" alt="${p.name}" loading="lazy" decoding="async"></div>
    <div class="pcard__meta">
      <div><h3>${p.name}</h3><p>${p.location} &middot; ${p.status}</p></div>
      <span>0${i + 1}</span>
    </div>
  </a>`;
  function initPicks(featured = 3) {
    const host = qs("#picks");
    if (!host) return;
    host.innerHTML = PROJECTS.slice(featured, featured + 3).map((p, i) => card(p, featured + i)).join("");
  }
  function initWork() {
    const grid = qs("#workGrid");
    if (!grid) return;
    grid.innerHTML = PROJECTS.map(card).join("");
    const chips = qsa(".chip");
    for (const chip of chips) {
      chip.addEventListener("click", () => {
        const filter = chip.dataset.filter ?? "all";
        chips.forEach((c) => {
          c.classList.toggle("is-active", c === chip);
          c.setAttribute("aria-selected", String(c === chip));
        });
        for (const card2 of qsa(".pcard", grid)) {
          const hide = filter !== "all" && card2.dataset.category !== filter;
          card2.classList.toggle("is-hidden", hide);
          if (!hide) card2.classList.add("in-view");
        }
      });
    }
  }

  // src/pages/project.ts
  function designCaption(project) {
    return project.status === "Under Construction" ? "In progress" : "Built";
  }
  function initJourneyStage(root) {
    const stage = qs("[data-journey-3d]", root);
    const scene = qs(".journey__scene", stage ?? root);
    if (!stage || !scene || prefersReducedMotion) return;
    let tx = -22;
    let ty = 12;
    let x = tx;
    let y = ty;
    let hovering = false;
    let raf = 0;
    let t0 = performance.now();
    const paint = (now) => {
      if (!hovering) {
        const w = (now - t0) / 1e3;
        tx = -22 + Math.sin(w * 0.55) * 16;
        ty = 12 + Math.cos(w * 0.4) * 4;
      }
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      scene.style.transform = `rotateX(${y.toFixed(2)}deg) rotateY(${x.toFixed(2)}deg)`;
      raf = requestAnimationFrame(paint);
    };
    raf = requestAnimationFrame(paint);
    if (!hasFinePointer) return;
    stage.addEventListener("pointerenter", () => {
      hovering = true;
    });
    stage.addEventListener("pointerleave", () => {
      hovering = false;
      t0 = performance.now();
    });
    stage.addEventListener("pointermove", (e) => {
      const r = stage.getBoundingClientRect();
      const nx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      const ny = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      tx = clamp(nx, -1, 1) * 28;
      ty = 10 + clamp(ny, -1, 1) * 10;
    });
    stage.addEventListener(
      "arc:dispose",
      () => cancelAnimationFrame(raf),
      { once: true }
    );
  }
  function initProject() {
    const host = qs("#project");
    if (!host) return;
    const { project, next } = findProject(new URLSearchParams(location.search).get("p"));
    document.title = `${project.name} | North Point Consultants`;
    const { plan, model, outcome } = project.journey;
    host.innerHTML = html`
    <section class="proj-hero">
      <img src="assets/img/${project.image}" alt="${project.name}" data-parallax="0.12">
      <h1 data-split-lines><span class="split" id="projTitle">${project.name}</span></h1>
    </section>
    <section class="meta">
      <div><h6>Location</h6><p>${project.location}</p></div>
      <div><h6>Status</h6><p>${project.status}</p></div>
      <div><h6>Service</h6><p>${project.service}</p></div>
      <div class="desc-wrap"><h6>The brief</h6><p class="desc">${project.description}</p></div>
    </section>

    <section class="section craft journey-craft" id="journey">
      <div class="section-title">
        <p class="small"><span class="split" data-split>From idea</span></p>
        <h2><span class="split" data-split>to design</span></h2>
        <p data-reveal>Plan, visualisation and the finished design for ${project.name}.</p>
      </div>
      <div class="craft__grid">
        <article class="craft__item">
          <div class="craft__img journey__plan"><img src="assets/img/${plan}" alt="${project.name} floor plan" loading="lazy"></div>
          <span class="craft__n">01</span>
          <h3>Plan</h3>
          <p>The drawing that settles rooms, structure and circulation on paper.</p>
        </article>
        <article class="craft__item">
          <div class="craft__img journey__stage" data-journey-3d>
            <div class="journey__scene">
              <div class="journey__floor" aria-hidden="true"></div>
              <div class="journey__build">
                <img src="assets/img/${model}" alt="${project.name} 3D visualisation" loading="lazy">
              </div>
              <div class="journey__build journey__build--side" aria-hidden="true">
                <img src="assets/img/${outcome}" alt="">
              </div>
            </div>
            <span class="journey__orbit-hint">Move to orbit</span>
          </div>
          <span class="craft__n">02</span>
          <h3>3D</h3>
          <p>A spatial model of the building — orbit the form in place.</p>
        </article>
        <article class="craft__item">
          <div class="craft__img"><img src="assets/img/${outcome}" alt="${project.name} design" loading="lazy"></div>
          <span class="craft__n">03</span>
          <h3>Design</h3>
          <p>${designCaption(project)} — the form and material language of the project.</p>
        </article>
      </div>
    </section>

    <a class="next" href="project.html?p=${next.slug}" data-cursor="view">
      <small>Next project</small>
      <h2>${next.name}</h2>
    </a>`;
    splitChars(must("#projTitle", host));
    const title = must(".proj-hero h1", host);
    whenReady(() => title.classList.add("in-view"));
    initJourneyStage(host);
  }

  // src/pages/contact.ts
  var CONTACT_PHONE = "+263772462198";
  var isEmail = (value) => /^\S+@\S+\.\S+$/.test(value);
  function initContact() {
    const form = qs("#contactForm");
    const note = qs("#formNote");
    if (!form || !note) return;
    const required = qsa("input[required], textarea[required]", form);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let valid = true;
      for (const field of required) {
        const bad = !field.value.trim() || field.type === "email" && !isEmail(field.value);
        field.classList.toggle("is-invalid", bad);
        if (bad) valid = false;
      }
      if (!valid) {
        note.textContent = "Please complete the highlighted fields.";
        return;
      }
      const data = new FormData(form);
      note.textContent = `Thank you, ${String(data.get("name"))}. Call us on +263 77 246 2198 and we will take it from there.`;
      location.href = `tel:${CONTACT_PHONE}`;
      form.reset();
    });
    for (const field of required) field.addEventListener("input", () => field.classList.remove("is-invalid"));
  }

  // src/main.ts
  function boot() {
    const page = document.body.dataset.page ?? "home";
    mountShell(page, document.body.dataset.cta !== "false");
    initWork();
    initPicks();
    initProject();
    initContact();
    prepareSplits();
    const smooth2 = createSmooth();
    smooth2.stop();
    initMenu(smooth2);
    initCursor();
    initTopbarTone();
    initMagnetic();
    initHeroPointer();
    initCounters();
    initQuotes();
    initPlanHover();
    initPageTransitions();
    createMotion(smooth2);
    const reveals = createReveals();
    document.addEventListener("arc:ready", () => {
      smooth2.start();
      reveals.observe();
    }, { once: true });
    must("#toTop").addEventListener("click", () => smooth2.scrollTo(0));
    void runLoader();
  }
  boot();
})();
//# sourceMappingURL=main.js.map
