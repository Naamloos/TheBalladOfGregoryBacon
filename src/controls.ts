import "./controls.css";
import { castList } from "./cast";

export type StartMode = "continue" | "new" | "tutorial";
export type TouchState = {
  mainLabel: string;
  mainAction: "use" | "grab" | "throw";
  mainTone: "use" | "grab" | "throw" | "karate";
  mainReady: boolean;
  altLabel: string;
  altAction: "use" | "grab" | "";
};
type Action =
  | "phone" | "left" | "right"
  | "primary"
  | "jump"
  | "use"
  | "grab"
  | "throw"
  | "note"
  | "notes"
  | "switch"
  | "manage";

export class Controls {
  // First start from the title: continue the save, a new game, or the tutorial (fresh world), in
  // Career or Endless.
  onStart?: (mode: StartMode, kind: "endless" | "career") => void;
  // Every return to play, including the first.
  onResume?: () => void;
  private started = false;
  rightClick: "use" | "right" = "use";
  private hasSave = { endless: false, career: false };
  onNotes?: () => void;
  onUnstuck?: () => void;
  onQuit?: () => void;
  onWipe?: () => void;
  active = false;
  // A gameplay panel (fridge, shift report) is open: the world keeps running but input is suspended.
  panel = false;
  x = 0;
  forward = 0;
  yaw = Math.PI;
  pitch = 0;
  crouch = false;
  private mainButton?: HTMLButtonElement;
  private altButton?: HTMLButtonElement;
  private crouchButton?: HTMLButtonElement;
  private mainAction: "use" | "grab" | "throw" = "use";
  private altAction: "use" | "grab" | "" = "";
  setTouchState(state: TouchState): void {
    this.mainAction = state.mainAction;
    this.altAction = state.altAction;
    if (this.mainButton) {
      if (this.mainButton.textContent !== state.mainLabel)
        this.mainButton.textContent = state.mainLabel;
      this.mainButton.dataset.tone = state.mainTone;
      this.mainButton.classList.toggle("idle", !state.mainReady);
    }
    if (this.altButton) {
      const show = !!state.altAction;
      this.altButton.hidden = !show;
      if (show && this.altButton.textContent !== state.altLabel)
        this.altButton.textContent = state.altLabel;
    }
    if (this.crouchButton) {
      this.crouchButton.classList.toggle("active", this.crouch);
      this.crouchButton.setAttribute("aria-pressed", String(this.crouch));
    }
  }
  get sprint() {
    return (
      this.keys.has("ShiftLeft") ||
      this.keys.has("ShiftRight") ||
      Math.hypot(this.moveTouch.x, this.moveTouch.y) > 0.96
    );
  }
  private keys = new Set<string>();
  private pressed = new Set<Action>();
  private pointers = new Map<
    number,
    { x: number; y: number; zone: "move" | "look" }
  >();
  private moveTouch = { x: 0, y: 0 };
  private sensitivity = 1.75;
  reach = 1.48;
  private stick = document.createElement("div");
  private readonly noLock =
    window.self !== window.top ||
    new URLSearchParams(location.search).has("testing");
  private fallback = false;
  private mouseDrag?: { x: number; y: number; moved: boolean };
  private requestLook = async () => {
    if (this.noLock) {
      this.dragLook();
      return;
    }
    try {
      await this.canvas.requestPointerLock();
    } catch {
      this.dragLook();
    }
  };
  private dragLook = () => {
    if (this.active || document.querySelector("dialog[open]")) return;
    this.resumed();
    this.fallback = true;
    this.active = true;
    this.overlay.classList.add("hidden");
  };
  private overlay: HTMLDivElement;
  private readonly cast = castList();
  private locked = false;
  private touchStart = false;

  constructor(private canvas: HTMLCanvasElement) {
    this.overlay = document.createElement("div");
    this.overlay.className = "slop-screen title";
    this.overlay.innerHTML = `
      <section class="slop-card"><p class="slop-kicker">THE BALLAD OF</p><h1>GREGORY <br>BACON</h1>
      <nav class="slop-menu" data-page="main"><div class="slop-mode"><button class="slop-career">CAMPAIGN</button><button type="button" class="slop-career-new" hidden aria-label="New campaign">NEW</button></div><div class="slop-mode"><button class="slop-start">ENDLESS</button><button type="button" class="slop-new" hidden aria-label="New endless">NEW</button></div><button type="button" class="slop-tutorial">TUTORIAL</button><button type="button" class="slop-notes" hidden>NOTES</button><button type="button" class="slop-unstuck" hidden>UNSTUCK (BACK LOT)</button><div class="slop-extras"><button type="button" data-open="settings">SETTINGS</button><button type="button" data-open="controls">HOW TO PLAY</button><button type="button" data-open="cast">CAST</button><button type="button" data-open="credits">CREDITS</button></div><button type="button" class="slop-title" hidden>QUIT TO TITLE</button></nav>
      <div class="slop-page" data-page="settings" hidden><h2>Settings</h2><label class="sensitivity">Look speed <input id="look" type="range" min="35" max="350" value="175"></label><label class="sensitivity">Speech <input id="speech" type="range" min="0" max="100" value="100"></label><label class="sensitivity">Effects <input id="effects" type="range" min="0" max="100" value="55"></label><label class="sensitivity">Ambience <input id="ambience" type="range" min="0" max="100" value="45"></label><label class="sensitivity">Music <input id="music" type="range" min="0" max="100" value="18"></label><button type="button" class="slop-wipe">DELETE ALL SAVE DATA</button><button type="button" data-open="main">BACK</button></div>
      <div class="slop-page" data-page="controls" hidden><h2>How to play</h2><p class="slop-howto">Campaign • P or Tab opens the phone, Z punches left, X or right-click punches right when empty-handed. On touch use P, L and R. Meet contacts empty-handed. Orders arrive automatically. Beat each timer. Toss ingredients onto either grill, grab to undo, use to cook, serve at the teal counter or teal drive-through window. Single items are served raw. Doors close at 20:00, then deliver at night and sleep in your bag.</p><div class="slop-guide"><b>WASD</b> move <b>MOUSE</b> look <b>SPACE</b> jump <b>SHIFT</b> sprint <b>C</b> crouch<br><b>E</b> use (also RMB outside Campaign) <b>LMB</b> grab / throw <b>G</b> drop <b>F</b> throw <b>Q</b> ticket <b>M</b> shift <b>Wheel</b> reach <b>N</b> note <b>TAB</b> phone <b>ESC</b> pause</div><button type="button" data-open="main">BACK</button></div>
      <div class="slop-page" data-page="cast" hidden><h2>Cast</h2><button type="button" data-open="main">BACK</button></div>
      <div class="slop-page" data-page="credits" hidden><h2>Credits</h2><p class="credits">Made by <a target="_blank" rel="noopener" href="https://github.com/naamloos">github.com/naamloos</a> · Source <a target="_blank" rel="noopener" href="https://github.com/naamloos/john-porks-slopperia">github.com/naamloos/john-porks-slopperia</a><br><span class="songs"></span><br>FX ·<a target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:Sad_Trombone-Joe_Lamb-665429450.ogg">Sad Trombone</a> by Joe Lamb · <a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a></p><button type="button" data-open="main">BACK</button></div></section>
      <p class="slop-hint"><b>↑</b><b>↓</b> Move <b>ENTER</b> Select</p>`;
    // The cast is a card rail: the wheel scrolls it sideways and the arrow keys work once it is focused.
    const rail = this.cast.list;
    rail.tabIndex = 0;
    rail.addEventListener(
      "wheel",
      (e) => {
        if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
        rail.scrollLeft += e.deltaY;
        e.preventDefault();
      },
      { passive: false },
    );
    // Mouse drag scrolls the rail too; touch already swipes natively.
    let grab: { x: number; left: number } | undefined;
    rail.addEventListener("pointerdown", (e) => {
      if (e.target instanceof Element && e.target.closest("button")) return;
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      grab = { x: e.clientX, left: rail.scrollLeft };
      rail.setPointerCapture(e.pointerId);
      rail.classList.add("dragging");
    });
    rail.addEventListener("pointermove", (e) => {
      if (grab) rail.scrollLeft = grab.left - (e.clientX - grab.x);
    });
    const drop = () => {
      grab = undefined;
      rail.classList.remove("dragging");
    };
    rail.addEventListener("pointerup", drop);
    rail.addEventListener("pointercancel", drop);
    this.overlay.querySelector('[data-page="cast"] h2')!.after(rail);
    // Arrow keys walk the menu rows like a console menu; Enter presses the focused row.
    this.overlay.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      if (e.target instanceof HTMLInputElement) return; // sliders keep their arrow keys
      const rows = [
        ...this.overlay.querySelectorAll<HTMLButtonElement>(
          "[data-page]:not([hidden]) button",
        ),
      ].filter((b) => !b.hidden && b.offsetParent);
      if (!rows.length) return;
      e.preventDefault();
      const at = rows.indexOf(document.activeElement as HTMLButtonElement);
      const next = e.key === "ArrowDown" ? at + 1 : at - 1;
      rows[(next + rows.length) % rows.length].focus();
    });
    // Menu pages swap in place: main list, settings, how to play, cast and credits.
    for (const button of this.overlay.querySelectorAll<HTMLButtonElement>(
      "[data-open]",
    ))
      button.onclick = () => this.page(button.dataset.open!);
    if (this.noLock)
      this.overlay.querySelector(".slop-guide")!.textContent =
        "WASD move · Drag to look · Shift sprint · C crouch · Click grab / throw · E use · G drop · Q ticket · M shift · N note · Esc pause";
    this.stick.className = "stick";
    this.stick.innerHTML = "<i></i>";
    this.stick.hidden = true;
    document.body.append(this.overlay, this.stick);
    const settingsKey = "slopperia.settings.v1";
    const sliders = ["look", "speech", "effects", "ambience", "music"]
      .map((id) => this.overlay.querySelector<HTMLInputElement>("#" + id)!)
      .filter(Boolean);
    try {
      const saved = JSON.parse(localStorage.getItem(settingsKey) ?? "{}") as Record<string, unknown>;
      for (const s of sliders) {
        const v = Number(saved[s.id]);
        if (Number.isFinite(v) && v >= Number(s.min) && v <= Number(s.max)) s.value = String(v);
      }
    } catch {
      /* Ignore storage failures. */
    }
    const saveSettings = () => {
      try {
        localStorage.setItem(
          settingsKey,
          JSON.stringify(Object.fromEntries(sliders.map((s) => [s.id, Number(s.value)]))),
        );
      } catch {
        /* Ignore storage failures. */
      }
    };
    for (const s of sliders) s.addEventListener("input", saveSettings);
    const lookSlider = this.overlay.querySelector<HTMLInputElement>("#look")!;
    this.sensitivity = Number(lookSlider.value) / 100;
    lookSlider.addEventListener("input", () => {
      this.sensitivity = Number(lookSlider.value) / 100;
    });
    document.addEventListener("pointerlockerror", this.dragLook);
    canvas.addEventListener(
      "wheel",
      (e) => {
        if (!this.active) return;
        e.preventDefault();
        this.reach = Math.max(
          0.95,
          Math.min(2.45, this.reach - Math.sign(e.deltaY) * 0.16),
        );
      },
      { passive: false },
    );
    // Starting fresh over an existing save asks twice before replacing it.
    for (const [selector, mode, kind] of [
      [".slop-career", "continue", "career"],
      [".slop-career-new", "new", "career"],
      [".slop-start", "continue", "endless"],
      [".slop-new", "new", "endless"],
      [".slop-tutorial", "tutorial", "endless"],
    ] as const) {
      const button = this.overlay.querySelector<HTMLButtonElement>(selector)!;
      button.addEventListener("click", (e) => {
        if (
          !this.started &&
          mode !== "continue" &&
          this.hasSave[kind] &&
          !button.dataset.armed
        ) {
          button.dataset.armed = "1";
          button.textContent = "REPLACE SAVE?";
          return;
        }
        if (!this.started) {
          this.started = true;
          this.onStart?.(mode, kind);
        }
        this.onResume?.();
        this.touchStart =
          (e as PointerEvent).pointerType === "touch" ||
          matchMedia("(pointer:coarse)").matches;
        if (this.touchStart) {
          this.fullscreen();
          this.startTouch();
        } else void this.requestLook();
      });
    }
    this.overlay.querySelector<HTMLButtonElement>(".slop-notes")!.onclick =
      () => this.onNotes?.();
    this.overlay.querySelector<HTMLButtonElement>(".slop-unstuck")!.onclick =
      (e) => {
        this.onUnstuck?.();
        this.onResume?.();
        this.touchStart =
          (e as PointerEvent).pointerType === "touch" ||
          matchMedia("(pointer:coarse)").matches;
        if (this.touchStart) this.startTouch();
        else void this.requestLook();
      };
    this.overlay.querySelector<HTMLButtonElement>(".slop-title")!.onclick =
      () => this.onQuit?.();
    // Deleting every save asks twice; leaving Settings disarms it.
    const wipe = this.overlay.querySelector<HTMLButtonElement>(".slop-wipe")!;
    wipe.onclick = () => {
      if (wipe.dataset.armed) this.onWipe?.();
      else {
        wipe.dataset.armed = "1";
        wipe.textContent = "DELETE CAMPAIGN AND ENDLESS? CAN'T UNDO";
      }
    };
    if (matchMedia("(pointer:coarse)").matches) {
      this.overlay.querySelector(".slop-guide")!.textContent =
        "Drag left to move (push far to sprint) · Drag right to look · Tap tickets to switch · Crouch toggles";
    }
    document.addEventListener("keydown", (e) => {
      if (e.code === "Escape" && this.active) this.pause();
    });
    document.addEventListener("pointerlockchange", this.onLock);
    document.addEventListener("keydown", this.onKeyDown);
    document.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("blur", this.onBlur);
    document.addEventListener("visibilitychange", this.onVisibility);
    canvas.addEventListener("contextmenu", (e) => e.preventDefault());
    canvas.addEventListener("click", this.onCanvasClick);
    canvas.addEventListener("pointerdown", this.onPointerDown);
    canvas.addEventListener("pointermove", this.onPointerMove);
    canvas.addEventListener("pointerup", this.onPointerUp);
    canvas.addEventListener("pointercancel", this.onPointerUp);
    document.addEventListener("mousemove", this.onMouseMove);
    this.addTouchActions();
  }

  private addTouchActions(): void {
    // Bottom-right contextual thumb cluster: 4 ergonomic controls, zero duplicate buttons.
    const pad = document.createElement("nav");
    pad.className = "slop-touch";
    pad.setAttribute("aria-label", "Actions");

    const bind = (
      button: HTMLButtonElement,
      onPress: () => void,
    ) => {
      button.type = "button";
      button.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (this.active) onPress();
      });
    };

    const jump = document.createElement("button");
    jump.className = "touch-jump";
    jump.textContent = "JUMP";
    bind(jump, () => this.pressed.add("jump"));

    const crouch = document.createElement("button");
    crouch.className = "touch-crouch";
    crouch.textContent = "CROUCH";
    crouch.setAttribute("aria-pressed", "false");
    bind(crouch, () => {
      this.crouch = !this.crouch;
      crouch.classList.toggle("active", this.crouch);
      crouch.setAttribute("aria-pressed", String(this.crouch));
    });
    this.crouchButton = crouch;

    const alt = document.createElement("button");
    alt.className = "touch-alt";
    alt.textContent = "DROP";
    alt.hidden = true;
    bind(alt, () => {
      if (this.altAction) this.pressed.add(this.altAction);
    });
    this.altButton = alt;

    const main = document.createElement("button");
    main.className = "touch-main idle";
    main.dataset.tone = "use";
    main.textContent = "USE";
    bind(main, () => this.pressed.add(this.mainAction));
    this.mainButton = main;

    pad.append(crouch, jump, alt, main);

    // Compact bottom-center utility bar: Shift report, Leave note, Pause (no duplicate Notes/Ticket).
    const bar = document.createElement("nav");
    bar.className = "slop-touch-bar";
    bar.setAttribute("aria-label", "Utilities");
    for (const [label, aria, handler] of [
      ["PHONE", "Phone", () => this.pressed.add("phone")],
      ["L", "Left punch", () => this.pressed.add("left")],
      ["R", "Right punch", () => this.pressed.add("right")],
      ["SHIFT", "Shift report and prices", () => this.pressed.add("manage")],
      ["NOTE", "Leave note on target", () => this.pressed.add("note")],
      ["❚❚", "Pause menu", () => this.pause()],
    ] as const) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = label;
      btn.setAttribute("aria-label", aria);
      btn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (this.active) handler();
      });
      if (label.length === 1) btn.className = 'story-key';
      if (label === 'SHIFT') btn.className = 'shift-key';
      bar.append(btn);
    }

    this.overlay.after(pad, bar);
  }

  take(action: Action): boolean {
    const had = this.pressed.has(action);
    this.pressed.delete(action);
    return had;
  }
  suspend = (): void => {
    this.clearInput();
    this.active = false;
    this.panel = true;
    if (document.pointerLockElement === this.canvas) document.exitPointerLock();
  };
  // panel stays set until look control is back, so the world (and its audio) never counts as paused.
  private releasing = false;
  release = (): void => {
    if (this.releasing) return;
    this.releasing = true;
    if (this.touchStart) this.startTouch();
    else void this.requestLook();
  };
  clearInput(): void {
    this.mouseDrag = undefined;
    this.keys.clear();
    this.pressed.clear();
    this.pointers.clear();
    this.stick.hidden = true;
    this.stick.classList.remove("sprint");
    this.moveTouch = { x: 0, y: 0 };
    this.crouch = false;
    this.crouchButton?.classList.remove("active");
    this.crouchButton?.setAttribute("aria-pressed", "false");
  }
  // Title labels for an existing save (day number), or none.
  // Career is null without a save, else a short progress label such as "CH 2".
  titleFor(day: number | null, inTutorial: boolean, career: string | null) {
    this.hasSave = { endless: day !== null, career: career !== null };
    const label = (selector: string, text: string, hidden?: boolean) => {
      const button = this.overlay.querySelector<HTMLButtonElement>(selector)!;
      button.textContent = text;
      if (hidden !== undefined) button.hidden = hidden;
    };
    label(".slop-career", career === null ? "CAMPAIGN" : "CONTINUE CAMPAIGN · " + career);
    label(".slop-career-new", "NEW", career === null);
    label(
      ".slop-start",
      day === null ? "ENDLESS" : inTutorial ? "CONTINUE TUTORIAL" : "CONTINUE ENDLESS · DAY " + day,
    );
    label(".slop-new", "NEW", day === null);
  }
  private page(name: string) {
    if (name !== "cast") this.cast.stopPreview();
    for (const node of this.overlay.querySelectorAll<HTMLElement>(
      "[data-page]",
    ))
      node.hidden = node.dataset.page !== name;
    const wipe = this.overlay.querySelector<HTMLButtonElement>(".slop-wipe")!;
    delete wipe.dataset.armed;
    wipe.textContent = "DELETE ALL SAVE DATA";
  }
  // The title screen becomes a sidebar pause menu once the shift has started.
  private resumed(): void {
    this.cast.stopPreview();
    this.panel = false;
    this.releasing = false;
  }
  pause = (): void => {
    this.resumed();
    this.page("main");
    this.overlay.classList.replace("title", "paused");
    this.overlay.querySelector(".slop-start")!.textContent = "RESUME";
    this.overlay.querySelector(".slop-kicker")!.textContent =
      "PAUSED · THE BALLAD OF";
    this.overlay.querySelector<HTMLElement>(".slop-new")!.hidden = true;
    this.overlay.querySelector<HTMLElement>(".slop-career")!.hidden = true;
    this.overlay.querySelector<HTMLElement>(".slop-career-new")!.hidden = true;
    this.overlay.querySelector<HTMLElement>(".slop-tutorial")!.hidden = true;
    this.overlay.querySelector<HTMLElement>(".slop-notes")!.hidden = false;
    this.overlay.querySelector<HTMLElement>(".slop-unstuck")!.hidden = false;
    this.overlay.querySelector<HTMLElement>(".slop-title")!.hidden = false;
    this.active = false;
    this.clearInput();
    this.fallback = false;
    if (document.pointerLockElement === this.canvas) document.exitPointerLock();
    this.overlay.classList.remove("hidden");
  };
  // Losing focus during a cutscene waits until the scene ends, then pauses only if focus is still gone.
  private pendingPause = false;
  private onBlur = (): void => {
    // The title screen is already a menu; losing focus there must not turn it into the pause menu.
    if (this.overlay.classList.contains("title")) return;
    if (document.querySelector("dialog.movie[open]")) this.pendingPause = true;
    else this.pause();
  };
  flushPause = (): void => {
    if (!this.pendingPause || document.querySelector("dialog.movie[open]")) return;
    this.pendingPause = false;
    if (document.hidden || !document.hasFocus()) this.pause();
  };
  private onVisibility = (): void => {
    if (document.hidden) this.onBlur();
  };
  // Touch devices play full screen in landscape where the browser allows it (not iPhone Safari).
  private fullscreen(): void {
    if (!document.fullscreenEnabled || document.fullscreenElement) return;
    const orientation = screen.orientation as ScreenOrientation & {
      lock?: (o: string) => Promise<void>;
    };
    document.documentElement
      .requestFullscreen({ navigationUI: "hide" })
      .then(() => orientation.lock?.("landscape"))
      .catch(() => undefined);
  }
  private startTouch(): void {
    this.resumed();
    this.active = true;
    document.body.classList.add("touch-play");
    this.overlay.classList.add("hidden");
  }
  private onLock = (): void => {
    this.locked = document.pointerLockElement === this.canvas;
    if (this.locked) {
      this.resumed();
      document.body.classList.remove("touch-play");
      this.fallback = false;
      this.active = true;
      this.overlay.classList.add("hidden");
    } else if (this.active) this.pause();
  };
  private onCanvasClick = (): void => {
    if (!this.active && !this.locked) void this.requestLook();
    else this.relock();
  };
  // A cutscene ends without a click, so the browser may refuse the first lock. The next click or
  // key press is a real gesture and takes the mouse back.
  private relock(): void {
    if (this.fallback && !this.noLock && !this.locked && this.active) void this.canvas.requestPointerLock().catch(() => undefined);
  }
  private onMouseMove = (e: MouseEvent): void => {
    if (!this.locked || !this.active) return;
    this.yaw -= e.movementX * this.sensitivity * 0.002;
    this.pitch = Math.max(
      -1.45,
      Math.min(1.45, this.pitch - e.movementY * this.sensitivity * 0.002),
    );
  };
  private onKeyDown = (e: KeyboardEvent): void => {
    if (!this.active) return;
    if (e.code !== "Escape") this.relock();
    if (
      [
        "Tab",
        "Space",
        "ArrowUp",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight",
      ].includes(e.code)
    )
      e.preventDefault();
    if (e.repeat) return;
    const map: Record<string, Action> = {
      Space: "jump",
      KeyP: "phone", KeyZ: "left", KeyX: "right",
      KeyE: "use",
      KeyQ: "switch",
      KeyM: "manage",
      KeyG: "grab",
      KeyF: "throw",
      KeyN: "note",
      Tab: "phone",
    };
    if (map[e.code]) this.pressed.add(map[e.code]);
    this.keys.add(e.code);
    this.crouch = this.keys.has("KeyC");
  };
  private onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
    this.crouch = this.keys.has("KeyC");
  };
  private onPointerDown = (e: PointerEvent): void => {
    if (!this.active) return;
    if (e.pointerType === "mouse" && this.fallback) {
      if (e.button === 2) {
        this.pressed.add(this.rightClick);
        return;
      }
      if (e.button !== 0) return;
      this.mouseDrag = { x: e.clientX, y: e.clientY, moved: false };
    }
    if (e.pointerType === "mouse" && !this.fallback) {
      if (e.button === 0) this.pressed.add("primary");
      if (e.button === 2) this.pressed.add(this.rightClick);
      return;
    }
    const zone =
      !this.fallback && e.clientX < innerWidth * 0.45 ? "move" : "look";
    if ([...this.pointers.values()].some((p) => p.zone === zone)) return;
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, zone });
    this.canvas.setPointerCapture(e.pointerId);
    if (zone === "move") {
      this.stick.hidden = false;
      this.stick.style.left = e.clientX + "px";
      this.stick.style.top = e.clientY + "px";
      this.stick.firstElementChild!.setAttribute("style", "");
    }
  };
  private onPointerMove = (e: PointerEvent) => {
    const p = this.pointers.get(e.pointerId);
    if (!p) return;
    if (
      this.mouseDrag &&
      e.pointerType === "mouse" &&
      Math.hypot(e.clientX - this.mouseDrag.x, e.clientY - this.mouseDrag.y) > 4
    )
      this.mouseDrag.moved = true;
    const dx = e.clientX - p.x,
      dy = e.clientY - p.y;
    if (p.zone === "look") {
      p.x = e.clientX;
      p.y = e.clientY;
      this.yaw -= dx * 0.004 * this.sensitivity;
      this.pitch = Math.max(
        -1.45,
        Math.min(1.45, this.pitch - dy * 0.004 * this.sensitivity),
      );
    } else {
      const length = Math.hypot(dx, dy);
      const strength =
        Math.min(1, Math.max(0, (length - 6) / 48)) / Math.max(length, 1);
      this.moveTouch = { x: dx * strength, y: dy * strength };
      this.stick.classList.toggle(
        "sprint",
        Math.hypot(this.moveTouch.x, this.moveTouch.y) > 0.94,
      );
      this.stick.firstElementChild!.setAttribute(
        "style",
        "transform:translate(" +
          this.moveTouch.x * 43 +
          "px," +
          this.moveTouch.y * 43 +
          "px)",
      );
    }
  };
  private onPointerUp = (e: PointerEvent) => {
    if (e.pointerType === "mouse" && this.mouseDrag) {
      if (e.type === "pointerup" && !this.mouseDrag.moved)
        this.pressed.add("primary");
      this.mouseDrag = undefined;
    }
    if (this.pointers.get(e.pointerId)?.zone === "move") {
      this.moveTouch = { x: 0, y: 0 };
      this.stick.hidden = true;
      this.stick.classList.remove("sprint");
    }
    this.pointers.delete(e.pointerId);
  };
  update(): void {
    const kx = Number(this.keys.has("KeyD")) - Number(this.keys.has("KeyA"));
    const ky = Number(this.keys.has("KeyW")) - Number(this.keys.has("KeyS"));
    this.x = Math.max(-1, Math.min(1, kx + this.moveTouch.x));
    this.forward = Math.max(-1, Math.min(1, ky - this.moveTouch.y));
  }
}
