window.ETE_CONFIG = {
  supabaseUrl: "https://fisgkrmporzovogpmfpg.supabase.co",
  supabasePublishableKey: "sb_publishable_Wc3EyfhAQGbrf3n_NE0Clg_ermVC_Pq",
  authEmails: {
    adm: "adm@email.com",
    klenio: "klenio@email.com",
    miguel: "miguel@email.com",
    ronaldo: "ronaldo@email.com",
    monitor: "monitor@email.com",
    tayna: "tayna@email.com"
  }
};

(function initFirstPaintGuard(){
  "use strict";

  const root = document.documentElement;
  let initialTheme = "dark";
  try {
    const storedTheme = localStorage.getItem("control-ds-theme");
    if (storedTheme === "light" || storedTheme === "dark") initialTheme = storedTheme;
  } catch (_) {}

  root.dataset.theme = initialTheme;
  root.classList.toggle("theme-light", initialTheme === "light");
  root.classList.toggle("theme-dark", initialTheme === "dark");
  root.style.colorScheme = initialTheme;

  let released = false;
  root.classList.add("ete-first-paint");

  const guardStyle = document.createElement("style");
  guardStyle.id = "eteFirstPaintGuard";
  const firstPaintBackground = initialTheme === "light" ? "#e8e8e8" : "#0d0f11";
  guardStyle.textContent = "html.ete-first-paint{visibility:hidden!important;background:" + firstPaintBackground + "!important}";
  document.head.appendChild(guardStyle);

  function release(){
    if (released) return;
    released = true;
    root.classList.remove("ete-first-paint");
    guardStyle.remove();
  }

  function releaseAfterPaint(){
    requestAnimationFrame(function(){
      requestAnimationFrame(release);
    });
  }

  function waitForStylesheet(link){
    return new Promise(function(resolve){
      if (!link) {
        resolve();
        return;
      }
      try {
        if (link.sheet) {
          resolve();
          return;
        }
      } catch (_) {}
      const done = function(){ resolve(); };
      link.addEventListener("load", done, { once:true });
      link.addEventListener("error", done, { once:true });
    });
  }

  function finalizeLoginStyles(){
    const loginStyle = document.querySelector('link[href^="login-simple-v2.css"]');
    if (loginStyle && loginStyle.getAttribute("href") !== "login-simple-v2.css?v=12") {
      loginStyle.href = "login-simple-v2.css?v=12";
    }

    const paletteStyle = document.getElementById("controlLightPaletteSageStyles");
    const identityStyle = document.getElementById("controlCarbonMonoStudioStyles");
    const auditStyle = document.getElementById("controlCarbonMonoAuditStyles");
    const flatStyle = document.getElementById("controlCarbonMonoFlatStyles");
    Promise.all([
      waitForStylesheet(loginStyle),
      waitForStylesheet(paletteStyle),
      waitForStylesheet(identityStyle),
      waitForStylesheet(auditStyle),
      waitForStylesheet(flatStyle)
    ]).then(function(){
      if (paletteStyle && paletteStyle.parentNode === document.head) {
        document.head.appendChild(paletteStyle);
      }
      if (identityStyle && identityStyle.parentNode === document.head) {
        document.head.appendChild(identityStyle);
      }
      if (auditStyle && auditStyle.parentNode === document.head) {
        document.head.appendChild(auditStyle);
      }
      if (flatStyle && flatStyle.parentNode === document.head) {
        document.head.appendChild(flatStyle);
      }
      releaseAfterPaint();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", finalizeLoginStyles, { once:true });
  } else {
    finalizeLoginStyles();
  }

  setTimeout(release, 2200);
})();

(function initControlTheme(){
  "use strict";

  const STORAGE_KEY = "control-ds-theme";
  const THEME_TRANSITION_MS = 1000;
  const LIGHT_THEME_COLOR = "#e8e8e8";
  const DARK_THEME_COLOR = "#0d0f11";
  const root = document.documentElement;
  let observerQueued = false;
  let themeTransitionTimer = 0;
  let themeAssetsInitialized = false;

  function normalizeTheme(value){
    return value === "light" ? "light" : "dark";
  }

  function readStoredTheme(){
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === "light" || stored === "dark") return stored;
    } catch (_) {}
    return "dark";
  }

  function prefersReducedMotion(){
    try {
      return !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (_) {
      return false;
    }
  }

  function syncMetaThemeColor(theme){
    let schemeMeta = document.querySelector('meta[name="color-scheme"]');
    if (!schemeMeta) {
      schemeMeta = document.createElement("meta");
      schemeMeta.name = "color-scheme";
      document.head.appendChild(schemeMeta);
    }
    schemeMeta.content = "dark light";

    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "theme-color";
      document.head.appendChild(meta);
    }
    meta.content = theme === "light" ? LIGHT_THEME_COLOR : DARK_THEME_COLOR;
  }

  function applyRootTheme(theme){
    const next = normalizeTheme(theme);
    if (root.dataset.theme !== next) root.dataset.theme = next;
    root.classList.toggle("theme-light", next === "light");
    root.classList.toggle("theme-dark", next === "dark");
    root.style.colorScheme = next;
    syncMetaThemeColor(next);
    return next;
  }

  applyRootTheme(readStoredTheme());

  function ensureStylesheet(id, href){
    let link = document.getElementById(id);
    if (!link) {
      link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      document.head.appendChild(link);
    }
    if (link.getAttribute("href") !== href) link.href = href;
  }

  function ensureScript(id, src){
    let script = document.getElementById(id);
    if (!script) {
      script = document.createElement("script");
      script.id = id;
      script.src = src;
      script.async = false;
      script.defer = true;
      document.head.appendChild(script);
    } else if (script.getAttribute("src") !== src) {
      script.src = src;
    }
  }

  function ensureThemeStyles(){
    if (themeAssetsInitialized) return;
    ensureStylesheet("controlThemeStyles", "theme-light.css?v=8");
    ensureStylesheet("controlThemeRefineStyles", "theme-light-refine.css?v=3");
    ensureStylesheet("controlThemeSecondaryStyles", "theme-light-secondary.css?v=13");
    ensureStylesheet("controlLightPermissionsStyles", "theme-light-permissions.css?v=3");
    ensureStylesheet("controlPermissionCardsStyles", "permission-cards.css?v=3");
    ensureStylesheet("controlThemeTransitionStyles", "theme-transition.css?v=17");
    ensureStylesheet("controlHeaderPolishStyles", "header-polish.css?v=4");
    ensureStylesheet("controlMobileMenuStyles", "mobile-menu-enhance.css?v=4");
    ensureStylesheet("controlMobilePolishStyles", "mobile-polish.css?v=4");
    ensureStylesheet("controlMobileHeaderPolishStyles", "mobile-header-polish.css?v=3");
    ensureStylesheet("controlThemeParityStyles", "theme-light-parity.css?v=3");
    ensureStylesheet("controlVisualPrimeStyles", "visual-prime.css?v=3");
    ensureStylesheet("controlAccessibilityPrimeStyles", "accessibility-prime.css?v=2");
    ensureStylesheet("controlStudentLightPolishStyles", "student-light-polish.css?v=1");
    ensureStylesheet("controlStudentListOrganizerStyles", "student-list-organizer.css?v=5");
    ensureStylesheet("controlPermissionFormPickerStyles", "permission-form-picker-enhance.css?v=1");
    ensureStylesheet("controlActionModalStyles", "action-modal.css?v=1");
    ensureStylesheet("controlFinalPolishStyles", "final-polish.css?v=2");
    ensureStylesheet("controlContrastSweepStyles", "contrast-sweep.css?v=5");
    ensureStylesheet("controlTopbarFinalOverrideStyles", "topbar-final-override.css?v=13");
    ensureStylesheet("controlUserProfileStyles", "user-profile.css?v=3");
    ensureStylesheet("controlStudentCardActionsStyles", "student-card-actions.css?v=3");
    ensureStylesheet("controlStudentReputationStyles", "student-reputation.css?v=3");
    ensureStylesheet("controlRequestSortSizeStyles", "request-sort-size.css?v=1");
    ensureStylesheet("controlRequestCardLayoutFixStyles", "request-card-layout-fix.css?v=4");
    ensureStylesheet("controlHistoryFilterSizeStyles", "history-filter-size.css?v=3");
    ensureStylesheet("controlMobileFormReadabilityStyles", "mobile-form-readability.css?v=6");
    ensureStylesheet("controlMobileGroupPickerFlowStyles", "mobile-group-picker-flow.css?v=4");
    ensureStylesheet("controlMobileTextareaExpandStyles", "mobile-textarea-expand.css?v=2");
    ensureStylesheet("controlPortalStyles", "portal.css?v=13");
    ensureStylesheet("controlPortalAdminStyles", "portal-admin.css?v=4");
    ensureStylesheet("controlPortalAdminV2Styles", "portal-admin-v2.css?v=2");
    ensureStylesheet("controlPortalAdminIconFixStyles", "portal-admin-icon-fix.css?v=3");
    ensureStylesheet("controlVisualStabilityFinalStyles", "visual-stability-final.css?v=5");
    ensureStylesheet("controlLightPaletteSageStyles", "theme-light-palette-sage.css?v=7");
    ensureStylesheet("controlVisualAuditFixesStyles", "visual-audit-fixes.css?v=3");
    ensureStylesheet("controlSubtleMotionStyles", "subtle-motion.css?v=1");
    ensureStylesheet("controlCarbonMonoStudioStyles", "carbon-mono-studio.css?v=3");
    ensureStylesheet("controlCarbonMonoAuditStyles", "carbon-mono-audit.css?v=4");
    ensureStylesheet("controlCarbonMonoFlatStyles", "carbon-mono-flat.css?v=8");

    ensureScript("controlLoginUsabilityScript", "login-usability.js?v=2");
    ensureScript("controlMobileMenuScript", "mobile-menu-enhance.js?v=3");
    ensureScript("controlComputerIdScript", "computer-id-enhance.js?v=2");
    ensureScript("controlPermissionDetailsScript", "permission-details-enhance.js?v=3");
    ensureScript("controlRoleLabelFixScript", "role-label-fix.js?v=2");
    ensureScript("eteUserCapabilitiesScript", "user-capabilities.js?v=2");
    ensureScript("controlProfessorDirectorParityScript", "professor-director-parity.js?v=5");
    ensureScript("controlPermissionFormPickerScript", "permission-form-picker-enhance.js?v=1");
    ensureScript("controlActionModalScript", "action-modal.js?v=1");
    ensureScript("controlPermissionDeleteScript", "permission-delete-enhance.js?v=2");
    ensureScript("controlComputerDeleteScript", "computer-delete-enhance.js?v=4");
    ensureScript("controlUxPrimeScript", "ux-prime.js?v=4");
    ensureScript("controlFinalPolishScript", "final-polish.js?v=6");
    ensureScript("controlNavigationSimplifyScript", "navigation-simplify.js?v=1");
    ensureScript("controlStudentUseChoiceScript", "student-use-choice.js?v=2");
    ensureScript("controlUserProfileScript", "user-profile.js?v=1");
    ensureScript("controlStudentCardActionsScript", "student-card-actions.js?v=3");
    ensureScript("controlStudentReputationScript", "student-reputation.js?v=5");
    ensureScript("controlStudentListOrganizerScript", "student-list-organizer.js?v=10");
    ensureScript("controlPermissionFilterLabelFixScript", "permission-filter-label-fix.js?v=1");
    ensureScript("controlHistoryFilterPolishScript", "history-filter-polish.js?v=2");
    ensureScript("controlMobileLogoutIconScript", "mobile-logout-icon.js?v=2");
    ensureScript("controlMobileTextareaExpandScript", "mobile-textarea-expand.js?v=3");
    ensureScript("controlAtestadosOptionalLoaderScript", "atestados-optional-loader.js?v=6");
    ensureScript("controlPortalScript", "portal.js?v=23");
    ensureScript("controlAdminFunctionAuthFixScript", "admin-function-auth-fix.js?v=1");
    ensureScript("controlPortalAdminScript", "portal-admin.js?v=3");
    ensureScript("controlPortalAdminCornerScript", "portal-admin-corner.js?v=4");
    ensureScript("controlRelationalFrontendV2Script", "relational-frontend-v2.js?v=2");
    ensureScript("controlRegisteredStudentFlowScript", "registered-student-flow.js?v=6");
    ensureScript("controlRequestCreatorLabelScript", "request-creator-label.js?v=1");
    themeAssetsInitialized = true;
  }

  function updateButton(button){
    const light = root.dataset.theme === "light";
    const state = light ? "light" : "dark";
    if (button.dataset.themeState !== state) {
      button.innerHTML = '<span aria-hidden="true">' + (light ? '☾' : '☀') + '</span><span class="theme-label">' + (light ? 'Tema escuro' : 'Tema claro') + '</span>';
      button.dataset.themeState = state;
    }
    button.setAttribute("aria-pressed", String(light));
    button.setAttribute("aria-label", light ? "Mudar para tema escuro" : "Mudar para tema claro");
    button.title = light ? "Mudar para tema escuro" : "Mudar para tema claro";
  }

  let requestedTheme = null;
  let themeOverlay = null;
  let activeThemeAnimation = null;
  let themeChangeSerial = 0;

  function clearThemeTransition(){
    themeChangeSerial++;
    clearTimeout(themeTransitionTimer);
    themeTransitionTimer = 0;
    if (activeThemeAnimation) {
      try { activeThemeAnimation.cancel(); } catch (_) {}
      activeThemeAnimation = null;
    }
    if (themeOverlay) {
      themeOverlay.remove();
      themeOverlay = null;
    }
    requestedTheme = null;
    root.classList.remove("theme-transitioning");
  }

  function setTheme(theme, options){
    const target = normalizeTheme(theme);
    const skipTransition = !!(options && options.skipTransition);
    const current = requestedTheme || root.dataset.theme;
    const shouldAnimate = !skipTransition && !prefersReducedMotion() &&
      current !== target && document.visibilityState === "visible";
    const persist = !options || options.persist !== false;

    if (persist) {
      try { localStorage.setItem(STORAGE_KEY, target); } catch (_) {}
    }

    clearThemeTransition();
    const serial = themeChangeSerial;

    const commitTheme = function(){
      if (serial !== themeChangeSerial) return;
      requestedTheme = null;
      const next = applyRootTheme(target);
      document.querySelectorAll(".control-theme-toggle").forEach(updateButton);
      try { window.dispatchEvent(new CustomEvent("control-theme-change", { detail: { theme: next } })); } catch (_) {}
    };

    // Anima apenas a opacidade de UMA camada: custo constante e
    // independente da quantidade de cartões, campos ou módulos abertos.
    // Não depende dos CSS antigos que usam transition:none!important.
    if (shouldAnimate && document.body && typeof Element.prototype.animate === "function") {
      requestedTheme = target;
      const overlay = document.createElement("div");
      overlay.setAttribute("aria-hidden", "true");
      overlay.style.cssText = "position:fixed;inset:0;width:100%;height:100%;" +
        "z-index:2147483646;pointer-events:none;opacity:0;" +
        "background:" + (target === "light" ? LIGHT_THEME_COLOR : DARK_THEME_COLOR) + ";";
      themeOverlay = overlay;
      document.body.appendChild(overlay);

      const fadeIn = overlay.animate(
        [{ opacity:0 }, { opacity:.58 }],
        { duration:420, easing:"ease-in-out", fill:"forwards" }
      );
      activeThemeAnimation = fadeIn;
      fadeIn.finished.then(function(){
        if (serial !== themeChangeSerial) return;
        overlay.style.opacity = ".58";
        fadeIn.cancel();
        activeThemeAnimation = null;
        commitTheme();
        const fadeOut = overlay.animate(
          [{ opacity:.58 }, { opacity:0 }],
          { duration:580, easing:"ease-out", fill:"forwards" }
        );
        activeThemeAnimation = fadeOut;
        fadeOut.finished.then(function(){
          if (serial === themeChangeSerial) clearThemeTransition();
        }).catch(function(){
          if (serial === themeChangeSerial) clearThemeTransition();
        });
      }).catch(function(){
        if (serial !== themeChangeSerial) return;
        commitTheme();
        clearThemeTransition();
      });
    } else {
      commitTheme();
    }
    return target;
  }

  function toggleTheme(){
    const target = (requestedTheme || root.dataset.theme) === "light" ? "dark" : "light";
    return setTheme(target);
  }

  function makeButton(extraClass){
    const button = document.createElement("button");
    button.type = "button";
    button.className = "control-theme-toggle " + (extraClass || "");
    button.style.display = "inline-flex";
    button.style.alignItems = "center";
    button.style.justifyContent = "center";
    button.style.gap = "7px";
    button.style.minHeight = "42px";
    button.style.padding = "0 12px";
    button.style.font = "inherit";
    button.style.fontSize = "10px";
    button.style.fontWeight = "800";
    button.style.cursor = "pointer";
    button.style.visibility = "visible";
    button.style.opacity = "1";
    button.style.pointerEvents = "auto";
    button.addEventListener("click", function(event){ event.preventDefault(); event.stopPropagation(); toggleTheme(); });
    updateButton(button);
    return button;
  }

  function mountHeaderButton(){
    const header = document.querySelector(".topbar-right, .top-right");
    if (!header) return;
    let button = header.querySelector(".control-theme-toggle-header");
    if (!button) { button = makeButton("control-theme-toggle-header"); header.insertBefore(button, header.firstChild); }
    updateButton(button);
  }

  function mountFloatingButton(){
    if (!document.body) return;
    const header = document.querySelector(".topbar-right, .top-right");
    let button = document.querySelector(".control-theme-toggle-floating");

    // O cabeçalho já possui o controle de tema. O botão flutuante é apenas fallback
    // para telas sem cabeçalho, evitando cobrir filtros, cartões ou ações no rodapé.
    if (header) {
      if (button) button.remove();
      return;
    }

    if (!button) {
      button = makeButton("control-theme-toggle-floating");
      button.style.position = "fixed";
      button.style.right = "16px";
      button.style.bottom = "16px";
      button.style.zIndex = "2147483645";
      document.body.appendChild(button);
    }
    updateButton(button);
  }

  function removeLegacyControlColorStyles(){
    // Compatibilidade com páginas antigas mantidas em cache após a reversão visual.
    document.querySelectorAll('link[rel="stylesheet"][href*="control-primary-accents.css"],link[rel="stylesheet"][href*="portal-color-accents.css"]').forEach(function(link){
      link.remove();
    });
  }

  // Mantém a identidade visual por último mesmo quando módulos carregam CSS dinamicamente.
  // Observa somente inclusões de CSS no HEAD; não altera elementos funcionais.
  let visualOrderPending = false;
  const visualIds = [
    "controlCarbonMonoStudioStyles",
    "controlCarbonMonoAuditStyles",
    "controlCarbonMonoFlatStyles"
  ];
  function restoreVisualOrder(){
    visualOrderPending = false;
    const flat = document.getElementById(visualIds[2]);
    if(!flat || flat.parentNode !== document.head)return;
    const styles = Array.from(document.head.children)
      .filter(node=>node.matches?.('style,link[rel="stylesheet"]'));
    if(styles[styles.length-1] === flat)return;
    visualIds.forEach(id=>{
      const el=document.getElementById(id);
      if(el && el.parentNode === document.head)document.head.appendChild(el);
    });
  }
  function queueVisualOrder(){
    if(visualOrderPending)return;
    visualOrderPending=true;
    requestAnimationFrame(restoreVisualOrder);
  }
  const visualOrderObserver=new MutationObserver(mutations=>{
    if(mutations.some(record=>Array.from(record.addedNodes).some(node=>
      node.nodeType===1 && node.matches?.('style,link[rel="stylesheet"]')
    )))queueVisualOrder();
  });
  visualOrderObserver.observe(document.head,{childList:true});
  queueVisualOrder();

  function mountThemeControls(){
    observerQueued = false;
    removeLegacyControlColorStyles();
    ensureThemeStyles();
    mountHeaderButton();
    mountFloatingButton();
    document.querySelectorAll(".control-theme-toggle").forEach(updateButton);
  }

  function queueMount(){
    if (observerQueued) return;
    observerQueued = true;
    requestAnimationFrame(mountThemeControls);
  }

  ensureThemeStyles();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function(){
      mountThemeControls();
      if (document.body) {
        const observer = new MutationObserver(function(records){
          // Só reage à inclusão/remoção de cabeçalhos ou controles de tema.
          // Antes, qualquer alteração em qualquer cartão disparava nova busca global.
          const selector = ".topbar-right,.top-right,.control-theme-toggle";
          if (records.some(function(record){
            return Array.from(record.addedNodes).concat(Array.from(record.removedNodes))
              .some(function(node){
                return node.nodeType === 1 &&
                  (node.matches?.(selector) || node.querySelector?.(selector));
              });
          })) queueMount();
        });
        observer.observe(document.body,{childList:true,subtree:true});
      }
    }, { once:true});
  } else {
    mountThemeControls();
    if (document.body) {
      const observer = new MutationObserver(function(records){
          // Só reage à inclusão/remoção de cabeçalhos ou controles de tema.
          // Antes, qualquer alteração em qualquer cartão disparava nova busca global.
          const selector = ".topbar-right,.top-right,.control-theme-toggle";
          if (records.some(function(record){
            return Array.from(record.addedNodes).concat(Array.from(record.removedNodes))
              .some(function(node){
                return node.nodeType === 1 &&
                  (node.matches?.(selector) || node.querySelector?.(selector));
              });
          })) queueMount();
        });
      observer.observe(document.body,{childList:true,subtree:true});
    }
  }

  window.addEventListener("storage", function(event){
    if (event.key !== STORAGE_KEY) return;
    if (event.newValue === "light" || event.newValue === "dark") setTheme(event.newValue, { persist:false });
  });

  window.addEventListener("pageshow", function(){ setTheme(readStoredTheme(), { persist:false, skipTransition:true }); mountThemeControls(); });
  window.addEventListener("load", mountThemeControls, { once:true });

  window.ControlTheme = Object.freeze({
    get: function(){ return root.dataset.theme === "light" ? "light" : "dark"; },
    set: function(theme){ return setTheme(theme); },
    toggle: toggleTheme
  });
})();