type CameraProps = {
  isTouch?: boolean; // (CAMERA.touch)
  isFixed?: boolean; // (TOUCH_BATTLE_CAMERA: one zoom, on the player, nothing else)
  viewWidth: number; // the visible box, in screen pixels
  viewHeight: number;
  worldWidth: number; // the whole level, in world pixels
  worldHeight: number;
  zoom: number;
};

type Point = { x: number; y: number };

export const CAMERA = {
  // the camera leans toward the mouse, so the player can look ahead
  lookPan: 0.3, // with the mouse at the edge of the view, how far the view shifts, as a fraction of the view
  lookZoomStart: 0.7, // how far from the middle of the view the mouse gets before the camera eases out, from 0 to 1
  lookZoomOut: 0.2, // with the mouse at the edge of the view, how much of the zoom is given up
  maxLean: 0.38, // how far from the player the view can shift in all, as a fraction of the view
  chaseMaxLean: 0.3, // a ghost or a sea creature after the player: the view's middle no further than this from the player
  // (a fraction of the view), so the player stays in the shot however far off it was cast
  maxZoomStep: 0.03, // the most the zoom changes in one update, as a fraction of the zoom, so it glides
  // the camera eases out to keep the closest enemy in view
  enemyZoomOut: 0.82, // it stops at this fraction of the level's zoom. past that, the enemy's caret takes over.
  enemyViewMargin: 0.14, // room kept around the player and the enemy, as a fraction of the view
  edgeMargin: 0.42, // how close to the edge of the view a piece gets before the view pans, as a fraction of the view
  minMouseTilePx: 20, // with a mouse, zoom in until tiles are at least this wide
  minTouchTilePx: 30, // on touch screens, zoom in until tiles are at least this wide (Jamie, mobile playtest 1: too tight; was 50)
  panTransitionMs: 200, // smooths the pan between game ticks
  // tense (a sea creature after the player, Jamie): in closer than the usual zoom, the zoom changing quicker, and the
  // view keeping the player near its middle, so it pans with them sooner
  // (Jamie: further in still) it stays in close, not easing out to fit the creature in: it only leans its way
  tense: { zoomIn: 1.6, maxZoomStep: 0.07, edgeMargin: 0.47 },
  /*
    On a touch screen (Jamie, mobile playtest 1): the player kept near the middle as much as it can be, while the Kaiju
    still shows; a little above the middle, clear of the stick and the buttons along the bottom ('lift': the view's
    share); more room round the player and the enemy ('enemyViewMargin'), less lean toward the enemy ('leanShare'), and
    the zoom changing more slowly ('maxZoomStep'), so it doesn't bump about as the Kaiju come and go.
  */
  touch: { edgeMargin: 0.47, enemyViewMargin: 0.24, leanShare: 0.45, lift: 0.1, maxZoomStep: 0.012 },
  /*
    (Jamie, playtest 43) the teammate and the recruits kept in the shot as best it can: the view eases out for them, no
    further than 'zoomOut' of the usual, and slides to take them in with 'margin' of room. Those further off than 'reach'
    views from the player are left to their carets.
  */
  allies: { zoomOut: 0.8, margin: 0.08, reach: 1.4 }
};

// the camera pulling out to show the whole scene at a key moment
export const WIDE_SHOT = {
  pullMs: 700 // the move out, and the move back in
};

export const EDGE_CARET = {
  margin: 0.03, // from the edge of the view, as a fraction of the view's width
  minSize: 0.018, // as a fraction of the view's width
  maxSize: 0.04,
  nearTiles: 16, // at this distance from the player, or closer, a caret is at its largest
  farTiles: 40 // at this distance, or further, a caret is at its smallest
};

/*
    Keeps the player in view. The view only moves when the player nears its edge,
    and it stops at the edges of the level.
*/
/*
  A touch screen's fights (Jamie, playtest 44: the camera's moves slowed the phone down): one fixed zoom, the view's top
  and bottom 'tilesToEdge' tile rows from the player, and the player in the middle (but at the level's edges, where the
  view stops and they walk on toward its side). No easing out for an enemy, no looks at a portal, the stairs or a
  sea creature, no ring's medium shot. A level too small for it shows as much of itself as it can.
*/
export const TOUCH_BATTLE_CAMERA = { tilesToEdge: 10 };

// the phone's smooth follow (Jamie, mobile playtest 2, M26): the view eases toward the camera's spot every frame, this
// time constant its pace (most of the way there in about three times it)
export const TOUCH_FOLLOW = { tauMs: 140 };

/*
  The steady camera (Jamie, playtest 45: still jerky): how fast the camera's wanted zoom and lean are changing is kept as
  a running average ('agitation': shares of the view, and of the zoom, a second, smoothed over about 'windowMs'). Past
  'enterAt' it steadies: on the player, in the middle, zoomed out to 'zoomOut' of the usual (not as far as it can go),
  easing there; once below 'leaveAt' for 'holdMs', it goes back to its usual ways.
*/
export const STEADY_CAMERA = { windowMs: 700, enterAt: 1.6, leaveAt: 0.6, holdMs: 1500, zoomOut: 0.85, ease: 0.06 };

export class Camera {
  x = 0; // top-left corner of the view, in world pixels
  y = 0;
  zoom: number;
  private baseZoom: number;
  private minZoom: number;
  private viewPxWidth: number;
  private viewPxHeight: number;
  private viewWidth: number;
  private viewHeight: number;
  private worldWidth: number;
  private worldHeight: number;
  private isTouch: boolean;
  private isFixed: boolean;
  private agitation = 0; // (STEADY_CAMERA)
  private isSteady = false;
  private calmSinceMs = 0;
  private lastWant: { zoom: number; leanX: number; leanY: number; atMs: number } | undefined;

  constructor({ viewWidth, viewHeight, worldWidth, worldHeight, zoom, isTouch = false, isFixed = false }: CameraProps) {
    this.isTouch = isTouch;
    this.isFixed = isFixed;
    this.baseZoom = zoom;
    // the level always fills the view: no easing out past its edges
    this.minZoom = Math.min(zoom, Math.max(viewWidth / worldWidth, viewHeight / worldHeight));
    this.viewPxWidth = viewWidth;
    this.viewPxHeight = viewHeight;
    this.viewWidth = viewWidth / zoom;
    this.viewHeight = viewHeight / zoom;
    this.worldWidth = worldWidth;
    this.worldHeight = worldHeight;
    this.zoom = zoom;
  }

  // a level smaller than the view sits in the middle of it
  private getClamped(position: number, viewSize: number, worldSize: number) {
    if (worldSize <= viewSize) return (worldSize - viewSize) / 2;
    return Math.max(Math.min(position, worldSize - viewSize), 0);
  }

  centerOn({ x, y }: Point) {
    this.x = this.getClamped(x - this.viewWidth / 2, this.viewWidth, this.worldWidth);
    this.y = this.getClamped(y - this.viewHeight / 2, this.viewHeight, this.worldHeight);
  }

  follow({ x, y }: Point, edgeMargin = CAMERA.edgeMargin) {
    const marginX = this.viewWidth * edgeMargin;
    const marginY = this.viewHeight * edgeMargin;
    let nextX = this.x;
    let nextY = this.y;
    if (x < nextX + marginX) nextX = x - marginX;
    if (x > nextX + this.viewWidth - marginX) nextX = x - this.viewWidth + marginX;
    if (y < nextY + marginY) nextY = y - marginY;
    if (y > nextY + this.viewHeight - marginY) nextY = y - this.viewHeight + marginY;
    this.x = this.getClamped(nextX, this.viewWidth, this.worldWidth);
    this.y = this.getClamped(nextY, this.viewHeight, this.worldHeight);
  }

  private setZoom(zoom: number) {
    this.zoom = zoom;
    this.viewWidth = this.viewPxWidth / zoom;
    this.viewHeight = this.viewPxHeight / zoom;
  }

  // the zoom that fits the player and the enemy in the view, as far as the camera will go
  private getZoomToShow(player: Point, enemy: Point, maxZoom = this.baseZoom) {
    const usedView = 1 - (this.isTouch ? CAMERA.touch.enemyViewMargin : CAMERA.enemyViewMargin) * 2;
    const zoom = Math.min(
      (this.viewPxWidth * usedView) / Math.max(Math.abs(enemy.x - player.x), 1),
      (this.viewPxHeight * usedView) / Math.max(Math.abs(enemy.y - player.y), 1)
    );
    return Math.max(Math.min(zoom, maxZoom), this.baseZoom * CAMERA.enemyZoomOut);
  }

  // 'aim' is where the mouse is in the view: from -1 to 1 across, and down, with 0 in the middle
  // 'enemy' is the closest enemy, if there is one
  // 'isTense': in closer and quicker (CAMERA.tense)
  // 'zoomShare': the zoom as a share of the usual one (the Rooftop's ghost ring: a medium shot, Jamie, playtest 18)
  // 'isWay': 'enemy' is a way across (a portal's end, a stairway): looked at as a sea creature is (CAMERA.tense)
  // 'allies': the teammate's and the recruits' spots, kept in view as best it can (CAMERA.allies)
  // ('isTense' a number: its own zoom in, in place of CAMERA.tense.zoomIn: the Rooftop's ghosts, Jamie 2026-12-04)
  lookToward(player: Point, aim: Point, enemy?: Point, isTense: boolean | number = false, zoomShare = 1, isWay = false, allies: Array<Point> = []) {
    if (this.isFixed) {
      if (this.zoom != this.baseZoom) this.setZoom(this.baseZoom);
      this.centerOn(player);
      return;
    }
    const reach = Math.min(Math.max(Math.abs(aim.x), Math.abs(aim.y)), 1);
    const easeOut = Math.max((reach - CAMERA.lookZoomStart) / (1 - CAMERA.lookZoomStart), 0);
    const baseZoom = this.baseZoom * zoomShare;
    const isClose = isTense || (isWay && !!enemy); // (a way across: the sea creature's close, quick look. Jamie, playtest 39)
    const topZoom = baseZoom * (isClose ? (typeof isTense == 'number' ? isTense : CAMERA.tense.zoomIn) : 1);
    const lookZoom = topZoom * (1 - CAMERA.lookZoomOut * easeOut);
    // (one coming for the player, a ghost or a sea creature: still in close, but never so close it's out of the shot, and
    // the view between the two. Jamie, playtest 46: the Rooftop's ghost was off screen in the extreme zoom)
    const isChased = isTense && !!enemy && !isWay;
    const enemyZoom = enemy && isChased ? this.getZoomToShow(player, enemy, topZoom) : enemy && isClose ? topZoom : enemy ? this.getZoomToShow(player, enemy, topZoom) : baseZoom;
    // (the team: those within reach, fitted with the player, the enemy too if there is one)
    // (not on touch: there it stays on the player, the leash keeping the team near. Jamie, playtest 43)
    // (a phone's too now: Jamie, mobile playtest 6, M98)
    const near = isClose ? [] : allies.filter(ally => Math.abs(ally.x - player.x) < (this.viewPxWidth / this.baseZoom) * CAMERA.allies.reach && Math.abs(ally.y - player.y) < (this.viewPxHeight / this.baseZoom) * CAMERA.allies.reach);
    const team = [player, ...near, ...(enemy && !isClose ? [enemy] : [])];
    const spanX = Math.max(...team.map(({ x }) => x)) - Math.min(...team.map(({ x }) => x));
    const spanY = Math.max(...team.map(({ y }) => y)) - Math.min(...team.map(({ y }) => y));
    const usedTeamView = 1 - CAMERA.allies.margin * 2;
    const allyZoom = near.length ? Math.max(Math.min((this.viewPxWidth * usedTeamView) / Math.max(spanX, 1), (this.viewPxHeight * usedTeamView) / Math.max(spanY, 1), topZoom), baseZoom * CAMERA.allies.zoomOut) : topZoom;
    let targetZoom = Math.max(Math.min(lookZoom, enemyZoom, allyZoom), this.minZoom);
    // (how fast what it wants is changing: STEADY_CAMERA)
    const nowMs = typeof performance != 'undefined' ? performance.now() : Date.now();
    const wantLeanX = enemy && !isClose ? (enemy.x - player.x) / 2 : 0;
    const wantLeanY = enemy && !isClose ? (enemy.y - player.y) / 2 : 0;
    if (this.lastWant && nowMs > this.lastWant.atMs) {
      const seconds = Math.max((nowMs - this.lastWant.atMs) / 1000, 1 / 60); // (no less than a frame: updates close together aren't a jolt)
      const rate = (Math.abs(wantLeanX - this.lastWant.leanX) / this.viewWidth + Math.abs(wantLeanY - this.lastWant.leanY) / this.viewHeight + Math.abs(targetZoom - this.lastWant.zoom) / this.zoom) / seconds;
      const keep = Math.exp(-(nowMs - this.lastWant.atMs) / STEADY_CAMERA.windowMs);
      this.agitation = this.agitation * keep + rate * (1 - keep);
    }
    this.lastWant = { zoom: targetZoom, leanX: wantLeanX, leanY: wantLeanY, atMs: nowMs };
    if (!this.isSteady && !isClose && this.agitation > STEADY_CAMERA.enterAt) {
      this.isSteady = true;
      this.calmSinceMs = 0;
    } else if (this.isSteady) {
      if (this.agitation >= STEADY_CAMERA.leaveAt || isClose) this.calmSinceMs = 0;
      else if (!this.calmSinceMs) this.calmSinceMs = nowMs;
      else if (nowMs - this.calmSinceMs >= STEADY_CAMERA.holdMs) this.isSteady = false;
    }
    if (this.isSteady && !isClose) {
      targetZoom = Math.max(this.baseZoom * zoomShare * STEADY_CAMERA.zoomOut, this.minZoom);
      this.setZoom(this.zoom + (targetZoom - this.zoom) * STEADY_CAMERA.ease);
      const toX = this.getClamped(player.x - this.viewWidth / 2, this.viewWidth, this.worldWidth);
      const toY = this.getClamped(player.y - this.viewHeight / 2, this.viewHeight, this.worldHeight);
      this.x += (toX - this.x) * STEADY_CAMERA.ease * 2;
      this.y += (toY - this.y) * STEADY_CAMERA.ease * 2;
      return;
    }
    const maxStep = this.zoom * (isClose ? CAMERA.tense.maxZoomStep : this.isTouch ? CAMERA.touch.maxZoomStep : CAMERA.maxZoomStep);
    this.setZoom(this.zoom + Math.max(Math.min(targetZoom - this.zoom, maxStep), -maxStep));

    const getLean = (axis: 'x' | 'y', viewSize: number) => {
      const toEnemy = enemy ? (enemy[axis] - player[axis]) / 2 : 0;
      const lean = aim[axis] * viewSize * CAMERA.lookPan + Math.max(Math.min(toEnemy, viewSize * CAMERA.lookPan), -viewSize * CAMERA.lookPan);
      const share = this.isTouch ? CAMERA.touch.leanShare : 1;
      return Math.max(Math.min(lean * share, viewSize * CAMERA.maxLean), -viewSize * CAMERA.maxLean);
    };
    const lift = this.isTouch ? CAMERA.touch.lift * this.viewHeight : 0; // (the view a little below the player: they sit higher)
    const margin = isClose ? CAMERA.tense.edgeMargin : this.isTouch ? CAMERA.touch.edgeMargin : CAMERA.edgeMargin;
    // (the view between the two, but never so far from the player that they leave the shot: Jamie, 2026-12-09, the Lab
    // fight, the catwalk Agent's Haunt cast from far off: the view jumped to halfway, the player off its left side)
    if (isChased && enemy) {
      const toward = (axis: 'x' | 'y', viewSize: number) => Math.max(Math.min((enemy[axis] - player[axis]) / 2, viewSize * CAMERA.chaseMaxLean), -viewSize * CAMERA.chaseMaxLean);
      this.follow({ x: player.x + toward('x', this.viewWidth), y: player.y + toward('y', this.viewHeight) + lift }, margin);
    }
    else this.follow({ x: player.x + getLean('x', this.viewWidth), y: player.y + lift + getLean('y', this.viewHeight) }, margin);
    // then slid, if need be, to take the team in too, when they fit (the player stays in: they're one of them)
    if (near.length) {
      const fit = (lo: number, hi: number, at: number, view: number) => {
        const room = view * CAMERA.allies.margin;
        if (hi - lo > view - 2 * room) return at;
        return Math.min(Math.max(at, hi + room - view), lo - room);
      };
      const xs = [player.x, ...near.map(({ x }) => x)];
      const ys = [player.y, ...near.map(({ y }) => y)];
      // (eased, a share each frame, so one coming into reach doesn't jolt the view)
      const ease = 0.08;
      const toX = this.getClamped(fit(Math.min(...xs), Math.max(...xs), this.x, this.viewWidth), this.viewWidth, this.worldWidth);
      const toY = this.getClamped(fit(Math.min(...ys), Math.max(...ys), this.y, this.viewHeight), this.viewHeight, this.worldHeight);
      this.x += (toX - this.x) * ease;
      this.y += (toY - this.y) * ease;
    }
  }

  getTransform() {
    return `scale(${this.zoom}) translate(${-this.x}px, ${-this.y}px)`;
  }

  // a point on the edge of the view that points at something outside of it. undefined if it is in view.
  getEdgeCaret({ x, y }: Point, playerLocation: Point, tilePx: number) {
    const viewX = x - this.x;
    const viewY = y - this.y;
    if (viewX >= 0 && viewX <= this.viewWidth && viewY >= 0 && viewY <= this.viewHeight) return undefined;

    const margin = this.viewWidth * EDGE_CARET.margin;
    const clamp = (value: number, size: number) => Math.max(Math.min(value, size - margin), margin);
    const left = clamp(viewX, this.viewWidth);
    const top = clamp(viewY, this.viewHeight);
    const tiles = Math.hypot(x - playerLocation.x, y - playerLocation.y) / tilePx;
    const nearness = Math.max(Math.min((EDGE_CARET.farTiles - tiles) / (EDGE_CARET.farTiles - EDGE_CARET.nearTiles), 1), 0);
    const size = EDGE_CARET.minSize + (EDGE_CARET.maxSize - EDGE_CARET.minSize) * nearness;
    return {
      left: left * this.zoom,
      top: top * this.zoom,
      size: size * this.viewWidth * this.zoom,
      degrees: (Math.atan2(viewY - top, viewX - left) * 180) / Math.PI
    };
  }
}

// shows the whole level
export const getFitZoom = ({ viewWidth, viewHeight, worldWidth, worldHeight }: {
  viewWidth: number;
  viewHeight: number;
  worldWidth: number;
  worldHeight: number;
}) => Math.min(viewWidth / worldWidth, viewHeight / worldHeight);

// shows as much of the level as fits, then zooms in further if tiles would be too small to click or tap
export const getCameraZoom = ({ hexWidthPx, isTouch, minTouchTilePx, viewWidth, viewHeight, worldWidth, worldHeight }: {
  hexWidthPx: number;
  isTouch: boolean;
  minTouchTilePx?: number; // (a screen size's own: touchTuning.js)
  viewWidth: number;
  viewHeight: number;
  worldWidth: number;
  worldHeight: number;
}) => {
  const minTilePx = isTouch ? minTouchTilePx ?? CAMERA.minTouchTilePx : CAMERA.minMouseTilePx;
  return Math.max(getFitZoom({ viewWidth, viewHeight, worldWidth, worldHeight }), minTilePx / hexWidthPx);
};

// the view during play: the level's camera zoom, on top of fitting the whole level in the frame
export const getCloseZoom = ({ cameraZoom, ...props }: Parameters<typeof getCameraZoom>[0] & { cameraZoom: number }) =>
  Math.max(getCameraZoom(props), getFitZoom(props) * cameraZoom);
