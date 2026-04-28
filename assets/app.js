 function qs(sel, root = document) { return root.querySelector(sel); }
 function qsa(sel, root = document) { return Array.from(root.querySelectorAll(sel)); }
 
 function initTabs() {
   qsa("[data-tabs]").forEach((tabs) => {
     const key = tabs.getAttribute("data-tabs") || "tabs";
     const buttons = qsa("[data-tab]", tabs);
     const panels = qsa(`[data-tab-panel="${key}"]`);
 
     function activate(name, syncUrl = true) {
       buttons.forEach((b) => b.classList.toggle("active", b.getAttribute("data-tab") === name));
       panels.forEach((p) => p.hidden = p.getAttribute("data-tab-name") !== name);
       if (syncUrl) {
         const url = new URL(location.href);
         url.searchParams.set(key, name);
         history.replaceState({}, "", url.toString());
       }
     }
 
     const url = new URL(location.href);
     const fromUrl = url.searchParams.get(key);
     const initial = fromUrl || buttons[0]?.getAttribute("data-tab");
     if (initial) activate(initial, false);
 
     buttons.forEach((b) => {
       b.addEventListener("click", () => activate(b.getAttribute("data-tab")));
     });
   });
 }
 
 function initDialogs() {
   qsa("[data-open]").forEach((btn) => {
     const target = btn.getAttribute("data-open");
     const dialog = qs(target);
     if (!dialog) return;
     btn.addEventListener("click", () => dialog.showModal());
   });
 
   qsa("dialog.modal").forEach((d) => {
     qsa("[data-close]", d).forEach((btn) => btn.addEventListener("click", () => d.close()));
     d.addEventListener("click", (e) => {
       const rect = d.getBoundingClientRect();
       const inDialog = rect.top <= e.clientY && e.clientY <= rect.top + rect.height &&
                        rect.left <= e.clientX && e.clientX <= rect.left + rect.width;
       if (!inDialog) d.close();
     });
   });
 }
 
 function initSeg() {
   qsa("[data-seg]").forEach((seg) => {
     const buttons = qsa("button", seg);
     const name = seg.getAttribute("data-seg");
     function activate(value) {
       buttons.forEach((b) => b.classList.toggle("active", b.getAttribute("data-value") === value));
       const out = qs(`[data-seg-out="${name}"]`);
       if (out) out.value = value;
     }
     const initial = buttons[0]?.getAttribute("data-value");
     if (initial) activate(initial);
     buttons.forEach((b) => b.addEventListener("click", () => activate(b.getAttribute("data-value"))));
   });
 }
 
 function initFakeActions() {
   qsa("[data-action='export']").forEach((btn) => {
     btn.addEventListener("click", () => {
       const name = btn.getAttribute("data-export-name") || "export";
       const csv = "id,name,status\n1,示例,OK\n";
       const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
       const a = document.createElement("a");
       a.href = URL.createObjectURL(blob);
       a.download = `${name}.csv`;
       document.body.appendChild(a);
       a.click();
       a.remove();
       setTimeout(() => URL.revokeObjectURL(a.href), 0);
     });
   });
 
   qsa("form[data-toast]").forEach((form) => {
     form.addEventListener("submit", (e) => {
       e.preventDefault();
       toast(form.getAttribute("data-toast") || "已提交");
     });
   });
 
   qsa("[data-toast]").forEach((el) => {
     if (el.tagName.toLowerCase() === "form") return;
     el.addEventListener("click", () => toast(el.getAttribute("data-toast") || "已操作"));
   });
 }
 
 function toast(text) {
   let host = qs("#toast-host");
   if (!host) {
     host = document.createElement("div");
     host.id = "toast-host";
     host.style.position = "fixed";
     host.style.right = "16px";
     host.style.bottom = "16px";
     host.style.zIndex = "999";
     host.style.display = "flex";
     host.style.flexDirection = "column";
     host.style.gap = "10px";
     document.body.appendChild(host);
   }
   const item = document.createElement("div");
   item.className = "card pad";
   item.style.padding = "10px 12px";
   item.style.borderRadius = "14px";
  item.style.background = "var(--surface)";
  item.style.borderColor = "var(--line)";
  item.style.color = "var(--text)";
   item.textContent = text;
   host.appendChild(item);
   setTimeout(() => item.remove(), 2400);
 }
 
function initNavCollapse() {
  qsa("[data-collapse]").forEach((btn) => {
    const key = btn.getAttribute("data-collapse");
    const panel = qs(`[data-collapse-panel="${key}"]`);
    if (!key || !panel) return;
    const storeKey = `nav:${key}`;
    const saved = localStorage.getItem(storeKey);
    const initialOpen = saved === null ? true : saved === "1";

    setOpen(initialOpen, false);

    btn.addEventListener("click", () => {
      const open = !btn.classList.contains("open");
      setOpen(open, true);
    });

    function setOpen(open, persist) {
      btn.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      panel.hidden = !open;
      if (persist) localStorage.setItem(storeKey, open ? "1" : "0");
    }
  });
}

 function highlightSidebar() {
   const path = location.pathname.split("/").pop() || "index.html";
   qsa(".nav-item").forEach((a) => {
     const href = a.getAttribute("href") || "";
     a.classList.toggle("active", href.endsWith(path));
   });

  qsa("[data-collapse-panel]").forEach((panel) => {
    const key = panel.getAttribute("data-collapse-panel");
    const btn = key ? qs(`[data-collapse="${key}"]`) : null;
    const hasActive = !!qs(".nav-item.active", panel);
    if (hasActive) panel.hidden = false;
    if (btn) {
      btn.classList.toggle("active", hasActive);
      if (hasActive) {
        btn.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
      }
    }
  });
 }
 
 document.addEventListener("DOMContentLoaded", () => {
   initTabs();
   initDialogs();
   initSeg();
   initFakeActions();
  initNavCollapse();
   highlightSidebar();
 });
