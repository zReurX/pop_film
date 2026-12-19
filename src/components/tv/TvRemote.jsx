"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { pick } from "@/lib/tvNav";

// TV only (mounted under isTV): arrow keys + OK through norigin spatial navigation;
// the Magic Remote pointer is hidden and not used (globals.css).
// Instead of wrapping every component in a hook, every visible link, button and
// field in the page is registered with norigin's core service, so the existing
// components stay as they are.
const SELECTOR =
  'a[href], button, select, input:not([type="hidden"]), textarea, [tabindex]:not([tabindex="-1"]):not([data-media-player])';
const BACK = [461, 27]; // webOS Indietro; Esc to try it from a PC keyboard
const LEFT_RIGHT = [37, 39];

// focused element per URL, so Indietro lands where you left (sessionStorage:
// it survives a full reload too)
const saved = {
  all: () => JSON.parse(sessionStorage.getItem("tv-focus") || "{}"),
  get: (url) => saved.all()[url],
  set: (url, d) => sessionStorage.setItem("tv-focus", JSON.stringify({ ...saved.all(), [url]: d })),
};

const visible = (el) =>
  !el.closest("[inert], [aria-hidden='true']") &&
  el.getClientRects().length > 0 &&
  getComputedStyle(el).visibility !== "hidden";

// off screen sideways only inside a scroller (rail cards past the edge);
// anything else out there is closed (the phone sidebar parked at left:-384px)
const onScreen = (el) => {
  const r = el.getBoundingClientRect();
  return (r.right > 0 && r.left < innerWidth) || !!el.closest(".rail, .overflow-x-auto, .overflow-x-scroll");
};

const usable = (el) => !el.disabled && visible(el) && onScreen(el);

// an open overlay keeps the focus inside it
const openModal = () =>
  [...document.querySelectorAll("[data-tv-modal], [role='dialog'], [role='menu']")].find(visible);

// stable description of an element: its link (or label) and which occurrence it is
const id = (e) => e.getAttribute("href") || e.getAttribute("aria-label") || e.textContent.trim().slice(0, 40);
const describe = (el, all) => ({ key: id(el), n: all.filter((e) => id(e) === id(el)).indexOf(el) });
const find = (d, all) => d && all.filter((e) => id(e) === d.key)[d.n];

export default function TvRemote() {
  const router = useRouter();
  const pathname = usePathname();
  const [exitOpen, setExitOpen] = useState(false);
  const state = useRef({ pathname, exitOpen });
  state.current.pathname = pathname;
  state.current.exitOpen = exitOpen;

  useEffect(() => {
    let SN, ROOT, seq = 0, timer = 0, dead = false, moving = null;
    const keys = new Map(); // element -> focusKey
    let lastUrl = "";
    let waitUntil = 0; // after a page change, how long to wait for the saved element
    const url = () => state.current.pathname + location.search;

    // focus set by code (page change, overlay, restore): scroll only if off screen
    // OK, the arrow moves: scroll so the row sits in the middle, and back to the
    // very top for the first row and the header
    const reveal = (el) => {
      const top = el.getBoundingClientRect().top + scrollY;
      if (el.closest("header") || top < innerHeight / 2) {
        window.scrollTo({ top: 0, behavior: "smooth" });
        el.scrollIntoView({ block: "nearest", inline: "nearest" });
      } else el.scrollIntoView({ block: "center", inline: "nearest", behavior: "smooth" });
    };
    const focusEl = (el) => {
      Promise.resolve(SN.setFocus(keys.get(el))).then(() =>
        el.scrollIntoView({ block: "nearest", inline: "nearest" })
      );
    };

    const move = (el, dir) => {
      sync(); // controls that appeared while hidden (the player's timeline)
      const modal = openModal();
      const all = [...keys.keys()].filter((x) => usable(x) && (!modal || modal.contains(x)));
      const next = pick(el, dir, all, !!modal);
      if (next) {
        moving = next;
        SN.setFocus(keys.get(next));
      }
    };

    const sync = () => {
      const modal = openModal();
      const all = [...document.querySelectorAll(SELECTOR)].filter(
        (el) => usable(el) && (!modal || modal.contains(el))
      );
      const live = new Set(all);
      keys.forEach((key, el) => {
        if (!live.has(el)) {
          SN.removeFocusable({ focusKey: key });
          keys.delete(el);
        }
      });
      for (const el of all) {
        if (keys.has(el)) continue;
        const focusKey = `tv-${++seq}`;
        keys.set(el, focusKey);
        SN.addFocusable({
          focusKey,
          node: el,
          parentFocusKey: ROOT,
          // inputs and selects keep their own OK (keyboard, picker)
          onEnterPress: () => el.tagName !== "SELECT" && el.click(),
          onEnterRelease() {},
          onArrowPress: (dir) => {
            // sliders (the player's timeline and volume) use left/right themselves
            if (!((dir === "left" || dir === "right") && el.getAttribute("role") === "slider")) move(el, dir);
            return false;
          },
          onArrowRelease() {},
          onFocus: () => {
            if (!openModal()) saved.set(url(), describe(el, [...document.querySelectorAll(SELECTOR)].filter((x) => keys.has(x))));
            if (moving === el) {
              moving = null;
              reveal(el);
            }
          },
          onBlur() {},
          onUpdateFocus() {},
          onUpdateHasFocusedChild() {},
          saveLastFocusedChild: false,
          trackChildren: false,
          autoRestoreFocus: false,
          forceFocus: false,
          focusable: true,
          isFocusBoundary: false,
        });
      }

      // nothing focused (new page, removed node, overlay opened or closed):
      // back to the saved element, else the overlay's default, else the first in the page
      if (url() !== lastUrl) {
        lastUrl = url();
        waitUntil = Date.now() + 2500;
      }
      const current = SN.getCurrentFocusKey();
      const has = [...keys.values()].includes(current);
      if (has && !(modal && !modal.contains(document.activeElement))) return;
      if (!all.length) return;
      const remembered = saved.get(url());
      const restored = !modal && find(remembered, all);
      // the player opens on play/pause, never on its back button
      const play = all.find((el) => el.matches(".vds-play-button"));
      // rows stream in after the page: give the saved element time to appear
      if (!modal && !play && remembered && !restored && Date.now() < waitUntil) {
        timer = setTimeout(sync, 200);
        return;
      }
      const target =
        (modal && (modal.querySelector("[data-tv-default]") || all[0])) ||
        play ||
        restored ||
        all.find((el) => el.closest("main")) ||
        all[0];
      if (target && keys.has(target)) focusEl(target);
    };
    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(sync, 80);
    };

    const back = () => {
      if (state.current.exitOpen) return setExitOpen(false);
      if (openModal()) {
        // Radix overlays and the episode panel close on Escape
        (document.activeElement || document).dispatchEvent(
          new KeyboardEvent("keydown", { key: "Escape", bubbles: true })
        );
        return;
      }
      if (state.current.pathname === "/") return setExitOpen(true);
      if (history.length > 1) router.back();
      else router.push("/");
    };

    // the volume slider is passed over by left/right like a button: OK unlocks it
    // to change the volume, OK or Indietro locks it again (so does leaving it)
    const lockedVolume = (t) =>
      t.classList?.contains("vds-volume-slider") && !t.hasAttribute("data-tv-editing");

    // a key released after the focus moved lands on the new element: the
    // player's timeline would read that keyup as a 10 s seek
    let downTarget = null;
    const onKeyUp = (e) =>
      (e.target !== downTarget || (lockedVolume(e.target) && LEFT_RIGHT.includes(e.keyCode))) &&
      e.stopPropagation();

    // capture phase: runs before norigin's window listener
    const onKey = (e) => {
      downTarget = e.target;
      const t = e.target;
      if (t.classList?.contains("vds-volume-slider")) {
        const editing = t.hasAttribute("data-tv-editing");
        if (e.keyCode === 13 || (editing && BACK.includes(e.keyCode))) {
          e.preventDefault();
          e.stopPropagation();
          return t.toggleAttribute("data-tv-editing", !editing && e.keyCode === 13);
        }
        if (!editing && LEFT_RIGHT.includes(e.keyCode)) {
          e.preventDefault();
          e.stopPropagation();
          return move(t, e.keyCode === 39 ? "right" : "left");
        }
      }
      if (BACK.includes(e.keyCode)) {
        e.preventDefault();
        e.stopPropagation();
        back();
        return;
      }
      // sliders take up/down as well (one step), so the focus would stay stuck
      if (t.getAttribute?.("role") === "slider" && (e.keyCode === 38 || e.keyCode === 40)) {
        e.preventDefault();
        e.stopPropagation();
        return move(t, e.keyCode === 38 ? "up" : "down");
      }
      // left/right move the caret inside text fields
      if ((t.tagName === "INPUT" || t.tagName === "TEXTAREA") && LEFT_RIGHT.includes(e.keyCode)) e.stopPropagation();
    };
    const onFocusIn = (e) => {
      const unlocked = document.querySelector("[data-tv-editing]");
      if (unlocked && unlocked !== e.target) unlocked.removeAttribute("data-tv-editing");
      if (!keys.has(e.target)) sync(); // shown a moment ago, not registered yet
      const key = keys.get(e.target);
      if (key && SN.getCurrentFocusKey() !== key) SN.setFocus(key);
    };
    const observer = new MutationObserver(schedule);
    import("@noriginmedia/norigin-spatial-navigation").then((mod) => {
      if (dead) return;
      SN = mod.SpatialNavigation;
      ROOT = mod.ROOT_FOCUS_KEY;
      mod.init({
        useGetBoundingClientRect: true,
        shouldFocusDOMNode: true,
        domNodeFocusOptions: { preventScroll: true },
      });
      window.addEventListener("keydown", onKey, true);
      window.addEventListener("keyup", onKeyUp, true);
      document.addEventListener("focusin", onFocusIn);
      observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "inert", "aria-hidden", "data-state", "disabled", "data-visible"] });
      sync();
    });

    return () => {
      dead = true;
      clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("keyup", onKeyUp, true);
      document.removeEventListener("focusin", onFocusIn);
      SN?.destroy();
    };
  }, [router]);

  if (!exitOpen) return null;
  return (
    <div data-tv-modal role="alertdialog" aria-modal="true" aria-labelledby="tv-exit" className="fixed inset-0 z-[100] grid place-items-center bg-black/85 text-white">
      <div className="rounded-3xl bg-neutral-900 px-12 py-10 text-center ring-1 ring-white/10">
        <h2 id="tv-exit" className="text-3xl font-bold">Vuoi uscire da PopFilm?</h2>
        <div className="mt-8 flex justify-center gap-4">
          <button type="button" data-tv-default onClick={() => setExitOpen(false)} className="h-14 rounded-full bg-white px-8 font-semibold text-black">
            Annulla
          </button>
          <button type="button" onClick={() => window.close()} className="h-14 rounded-full bg-white/10 px-8 font-semibold ring-1 ring-white/20">
            Esci
          </button>
        </div>
      </div>
    </div>
  );
}
