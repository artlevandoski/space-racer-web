/*
 * The BoardFlight in-game feedback layer, for a Board web app (docs/feedback-plan.md section 5).
 *
 * GENERATED FILE -- every doubled-at placeholder below is filled in by
 * `patcher/generate_config.py` from `packages/shared/src/feedback.ts` and `layer-look.ts`, and from
 * the fonts beside this template, at patch time, per build.
 * Do not edit the generated copy, and do not type a number into this template: the dashboard
 * preview, the Android layer and this file all have to agree about what "medium" means, and the
 * only way three renderers stay in agreement is that none of them owns the number.
 *
 * ## Why this runs first, and not deferred
 *
 * `canvas.toDataURL()` on a WebGL canvas returns a blank image, because the drawing buffer is
 * cleared after compositing unless the context was created with `preserveDrawingBuffer: true`.
 * By the time an overlay script runs, the game has already created its context, and there is no
 * way to change the flag afterwards. So this wraps `HTMLCanvasElement.prototype.getContext`
 * before the game's bundle loads, which is only possible from the first script in `<head>`.
 *
 * That has a real cost -- the driver can no longer discard the buffer -- so it happens only when
 * the settings this build was patched with have both switches on. The dashboard says so, once,
 * next to the screenshot toggle.
 *
 * ## What it must never do
 *
 * Break the game. Every entry point here is wrapped: a layer that throws during startup would
 * take somebody's game down with it, and a missing feedback button is a far smaller failure than
 * a black screen. The overlay lives in a shadow root so the game's CSS cannot restyle it and its
 * own cannot leak; the text field is a real `<textarea>` and the keyboard is the system's.
 *
 * ## Why there is not one non-ASCII byte in this file
 *
 * An external classic script with no charset of its own is decoded in the *document's* encoding.
 * This one is injected into a stranger's entry HTML, served by a device whose headers are not
 * documented here, and a bundle whose page never declared UTF-8 is perfectly legal. Measured, in
 * a browser, before this note was written: an em dash in a status message came out as three
 * mojibake characters in front of a player.
 *
 * So every character a player reads is written as a `\u` escape and every comment is
 * plain ASCII, which makes the property one grep can check -- and `patcher/test/run_webapp.py`
 * does. Setting `charset` on the injected tag would fix the same problem in one browser's
 * interpretation of one spec; this fixes it in every browser's.
 */
/*
 * The update card's two fonts are carried in this file as base64 (FONT_DISPLAY_WOFF2 and
 * FONT_TEXT_WOFF2, below): Gabarito and Instrument Sans, the BoardFlight library's own, each cut to
 * one weight and to Latin-1 by `patcher/scripts/subset_fonts.py` and registered under names no game
 * uses (docs/update-button-plan.md section 8.3). Both are under the SIL Open Font License 1.1, and
 * their notices follow.
 *
 * Copyright 2023 The Gabarito Project Authors (https://github.com/naipefoundry/gabarito)
 *
 * This Font Software is licensed under the SIL Open Font License, Version 1.1.
 * This license is copied below, and is also available with a FAQ at:
 * https://scripts.sil.org/OFL
 *
 *
 * -----------------------------------------------------------
 * SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
 * -----------------------------------------------------------
 *
 * PREAMBLE
 * The goals of the Open Font License (OFL) are to stimulate worldwide
 * development of collaborative font projects, to support the font creation
 * efforts of academic and linguistic communities, and to provide a free and
 * open framework in which fonts may be shared and improved in partnership
 * with others.
 *
 * The OFL allows the licensed fonts to be used, studied, modified and
 * redistributed freely as long as they are not sold by themselves. The
 * fonts, including any derivative works, can be bundled, embedded,
 * redistributed and/or sold with any software provided that any reserved
 * names are not used by derivative works. The fonts and derivatives,
 * however, cannot be released under any other type of license. The
 * requirement for fonts to remain under this license does not apply
 * to any document created using the fonts or their derivatives.
 *
 * DEFINITIONS
 * "Font Software" refers to the set of files released by the Copyright
 * Holder(s) under this license and clearly marked as such. This may
 * include source files, build scripts and documentation.
 *
 * "Reserved Font Name" refers to any names specified as such after the
 * copyright statement(s).
 *
 * "Original Version" refers to the collection of Font Software components as
 * distributed by the Copyright Holder(s).
 *
 * "Modified Version" refers to any derivative made by adding to, deleting,
 * or substituting -- in part or in whole -- any of the components of the
 * Original Version, by changing formats or by porting the Font Software to a
 * new environment.
 *
 * "Author" refers to any designer, engineer, programmer, technical
 * writer or other person who contributed to the Font Software.
 *
 * PERMISSION & CONDITIONS
 * Permission is hereby granted, free of charge, to any person obtaining
 * a copy of the Font Software, to use, study, copy, merge, embed, modify,
 * redistribute, and sell modified and unmodified copies of the Font
 * Software, subject to the following conditions:
 *
 * 1) Neither the Font Software nor any of its individual components,
 * in Original or Modified Versions, may be sold by itself.
 *
 * 2) Original or Modified Versions of the Font Software may be bundled,
 * redistributed and/or sold with any software, provided that each copy
 * contains the above copyright notice and this license. These can be
 * included either as stand-alone text files, human-readable headers or
 * in the appropriate machine-readable metadata fields within text or
 * binary files as long as those fields can be easily viewed by the user.
 *
 * 3) No Modified Version of the Font Software may use the Reserved Font
 * Name(s) unless explicit written permission is granted by the corresponding
 * Copyright Holder. This restriction only applies to the primary font name as
 * presented to the users.
 *
 * 4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
 * Software shall not be used to promote, endorse or advertise any
 * Modified Version, except to acknowledge the contribution(s) of the
 * Copyright Holder(s) and the Author(s) or with their explicit written
 * permission.
 *
 * 5) The Font Software, modified or unmodified, in part or in whole,
 * must be distributed entirely under this license, and must not be
 * distributed under any other license. The requirement for fonts to
 * remain under this license does not apply to any document created
 * using the Font Software.
 *
 * TERMINATION
 * This license becomes null and void if any of the above conditions are
 * not met.
 *
 * DISCLAIMER
 * THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
 * EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
 * MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
 * OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
 * COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
 * INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
 * DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
 * FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
 * OTHER DEALINGS IN THE FONT SOFTWARE.
 *
 * Copyright 2022 The Instrument Sans Project Authors (https://github.com/Instrument/instrument-sans)
 *
 * This Font Software is licensed under the SIL Open Font License, Version 1.1.
 * This license is copied below, and is also available with a FAQ at:
 * https://scripts.sil.org/OFL
 *
 *
 * -----------------------------------------------------------
 * SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
 * -----------------------------------------------------------
 *
 * PREAMBLE
 * The goals of the Open Font License (OFL) are to stimulate worldwide
 * development of collaborative font projects, to support the font creation
 * efforts of academic and linguistic communities, and to provide a free and
 * open framework in which fonts may be shared and improved in partnership
 * with others.
 *
 * The OFL allows the licensed fonts to be used, studied, modified and
 * redistributed freely as long as they are not sold by themselves. The
 * fonts, including any derivative works, can be bundled, embedded,
 * redistributed and/or sold with any software provided that any reserved
 * names are not used by derivative works. The fonts and derivatives,
 * however, cannot be released under any other type of license. The
 * requirement for fonts to remain under this license does not apply
 * to any document created using the fonts or their derivatives.
 *
 * DEFINITIONS
 * "Font Software" refers to the set of files released by the Copyright
 * Holder(s) under this license and clearly marked as such. This may
 * include source files, build scripts and documentation.
 *
 * "Reserved Font Name" refers to any names specified as such after the
 * copyright statement(s).
 *
 * "Original Version" refers to the collection of Font Software components as
 * distributed by the Copyright Holder(s).
 *
 * "Modified Version" refers to any derivative made by adding to, deleting,
 * or substituting -- in part or in whole -- any of the components of the
 * Original Version, by changing formats or by porting the Font Software to a
 * new environment.
 *
 * "Author" refers to any designer, engineer, programmer, technical
 * writer or other person who contributed to the Font Software.
 *
 * PERMISSION & CONDITIONS
 * Permission is hereby granted, free of charge, to any person obtaining
 * a copy of the Font Software, to use, study, copy, merge, embed, modify,
 * redistribute, and sell modified and unmodified copies of the Font
 * Software, subject to the following conditions:
 *
 * 1) Neither the Font Software nor any of its individual components,
 * in Original or Modified Versions, may be sold by itself.
 *
 * 2) Original or Modified Versions of the Font Software may be bundled,
 * redistributed and/or sold with any software, provided that each copy
 * contains the above copyright notice and this license. These can be
 * included either as stand-alone text files, human-readable headers or
 * in the appropriate machine-readable metadata fields within text or
 * binary files as long as those fields can be easily viewed by the user.
 *
 * 3) No Modified Version of the Font Software may use the Reserved Font
 * Name(s) unless explicit written permission is granted by the corresponding
 * Copyright Holder. This restriction only applies to the primary font name as
 * presented to the users.
 *
 * 4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
 * Software shall not be used to promote, endorse or advertise any
 * Modified Version, except to acknowledge the contribution(s) of the
 * Copyright Holder(s) and the Author(s) or with their explicit written
 * permission.
 *
 * 5) The Font Software, modified or unmodified, in part or in whole,
 * must be distributed entirely under this license, and must not be
 * distributed under any other license. The requirement for fonts to
 * remain under this license does not apply to any document created
 * using the Font Software.
 *
 * TERMINATION
 * This license becomes null and void if any of the above conditions are
 * not met.
 *
 * DISCLAIMER
 * THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
 * EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
 * MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
 * OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
 * COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
 * INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
 * DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
 * FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
 * OTHER DEALINGS IN THE FONT SOFTWARE.
 */
(function () {
  'use strict';

  /* ---- baked at patch time ------------------------------------------------------------ */

  var BAKED = {
    enabled: false,
    allowScreenshot: true,
    appearance: {
      backgroundColor: '#FFFEF1',
      backgroundOpacity: 0.92,
      iconColor: '#000000',
      borderColor: '#0000001F',
      size: 'medium',
      position: 'bottom-right'
    }
  };

  var SIZE_DP = { small: 48, medium: 64, large: 80 };
  var MARGIN_DP = {
    small: 12,
    medium: 16,
    large: 20
  };
  var CONSOLE_WIDTH_DP = 960.0;
  /* Beside the Board's menu button: the menu button's own size and corners, which a button there
     takes whatever size the channel picked, and where each of the two positions sits. */
  var BESIDE_MENU = {"sizeDp":40,"radiusDp":12,"positions":{"top-right-menu-left":{"top":8,"right":52},"top-right-menu-below":{"top":54,"right":6}}};
  var MAX_MESSAGE_CHARS = 4000;
  var MAX_SCREENSHOT_BYTES = 2097152;

  /* Public by construction -- it is inside every copy of this build. It names a game and
     authorizes nothing but "submit a report"; the server rate-limits it as though a stranger
     held it, because one does. */
  var INGEST_KEY = 'bf_ing_jgxuKSb4CitSTf8cW-qzTqE3';
  var REPORT_URL = 'https://api.boardflight.app/v1/feedback';
  var CONFIG_URL = 'https://api.boardflight.app/v1/feedback-layer/config';
  /* The page a phone opens instead of typing on a Board's screen, already carrying this
     build's key and id. Empty for a build patched before the code existed, which the
     sheet reads as "there is nothing to scan". */
  var FORM_URL = 'https://boardflight.app/say/bf_ing_jgxuKSb4CitSTf8cW-qzTqE3/01M80QFEYFQSPGCNVTPH3XABJB';
  /* Read back by the copy of this layer that was running before this build was installed over it
     (`checkInstalled`, the update card's Restart): every version of the layer keeps this declaration
     on one line, in this shape, so that an older copy can still find the id in a newer file. */
  var BUILD_ID = '01M80QFEYFQSPGCNVTPH3XABJB';

  /*
   * The update notice (docs/feedback-plan.md section 14): whether this build was patched with it
   * on, and how often it asks for a newer build while the page is visible. The runtime config's
   * `update` block overrides the switch, the way it overrides the button's.
   */
  var UPDATE_NOTICE = true;
  var UPDATE_CHECK_MS = 60 * 1000;

  /*
   * Update from the game (docs/update-button-plan.md sections 3 to 7): how long the card waits to
   * learn whether BoardFlight on the player's computer can install the update, how often it writes
   * its line meanwhile, the line itself, and the clocks of an install once Update is pressed. All
   * from `packages/shared/src/update-ask.ts`, which the Worker and the desktop app read too.
   */
  var UPDATE_ASK_MS = 30 * 1000;
  var UPDATE_LOG_MS = 3 * 1000;
  var UPDATE_CHECK_LINE = "[BoardFlight] update-check ";
  var UPDATE_STATUS_POLL_MS = 500;
  var UPDATE_START_TIMEOUT_MS = 30000;
  var UPDATE_INSTALL_TIMEOUT_MS = 300000;
  var UPDATE_FILE_CONFIRM_MS = 10000;

  /*
   * Whose Board a report came from (docs/feedback-plan.md section 6.3): the line the feedback sheet
   * writes while it asks, when it stops writing it (the moment the Worker answers), how long it waits
   * for the answer, and how long the answer can name a report. From
   * `packages/shared/src/feedback-ask.ts`, which the Worker and the desktop app read too. The line
   * goes out as often as the update card's, every UPDATE_LOG_MS.
   */
  var FEEDBACK_CHECK_LINE = "[BoardFlight] feedback-check ";
  var FEEDBACK_ASK_SERVER_MS = 27000;
  var FEEDBACK_ASK_MS = 30 * 1000;
  var FEEDBACK_SEAL_MS = 1800000;

  /*
   * Play sessions (docs/analytics-plan.md section 6): whether this build was patched to report
   * them, where to, and how often to say a session is still going. The runtime config's
   * `analytics` block overrides the switch and the interval; the grace window it cannot.
   */
  var ANALYTICS_ENABLED = true;
  var ANALYTICS_URL = 'https://api.boardflight.app/v1/analytics/sessions';
  var HEARTBEAT_MS = 300 * 1000;
  var RESUME_GRACE_MS = 60 * 1000;

  /*
   * Custom game events (docs/game-events-plan.md section 7): whether this build was patched to
   * collect them, where to, and the game's salt. The runtime config's `events` block overrides the
   * switch. The salt is not a secret -- it is in every copy of this build -- and its only job is
   * that one Board profile becomes a different code in every game.
   */
  var EVENTS_ENABLED = false;
  var EVENTS_URL = 'https://api.boardflight.app/v1/analytics/events';
  var EVENTS_SALT = 'a1acf1ffa9cd381cd03f65569cf7f65e339b501d89f9361a5cd273c33d0579c7';
  var EVENTS_MAX_BATCH = 50;
  var EVENTS_FLUSH_MS = 10 * 1000;
  var EVENTS_FLUSH_AT = 25;
  var EVENTS_QUEUE_MAX = 500;

  /*
   * Achievements and leaderboards (docs/achievements-plan.md section 7): whether this build was
   * patched with each service on, and the three routes. The runtime config's `play` block overrides
   * both switches -- and its absence says both are off. A player's code is made with EVENTS_SALT:
   * one per-game code for one Board profile, in both modules.
   */
  var PLAY_ACHIEVEMENTS = false;
  var PLAY_LEADERBOARDS = false;
  var PLAY_RECORDS_URL = 'https://api.boardflight.app/v1/play/records';
  var PLAY_QUERY_URL = 'https://api.boardflight.app/v1/play/query';
  var PLAY_MAX_BATCH = 50;
  var PLAY_COALESCE_MS = 250;
  var PLAY_QUEUE_MAX = 500;
  var PLAY_CATALOG_URL = 'https://api.boardflight.app/v1/play/catalog';
  /* Linking a Board player to a BoardFlight profile (section 4.3): the code route, whose poll is
     the same path plus the code. Empty in a build patched before linking existed. */
  var PLAY_LINKS_URL = 'https://api.boardflight.app/v1/play/links';

  /*
   * The unlock moment (docs/achievements-plan.md section 7.4): its spec, the whole of
   * `packages/shared/src/unlock-moment.ts` as one object for the renderer below -- which owns no
   * number of its own -- and, in a build patched with achievements on, its four sound files as
   * base64, which the generator checked against the spec's digests. `null` is a moment with no
   * sound: every build with achievements off, which never draws one anyway.
   */
  var UNLOCK_MOMENT = {"time":{"appear":0,"appearMs":100,"dip":100,"dipMs":80,"lift":180,"liftMs":60,"turn":240,"impact":300,"ringMs":420,"text":[360,420,480,540],"textMs":160,"countFrom":480,"countTo":620,"settled":620,"exitMs":220,"exitAt":{"unlocked":4000,"rare":4000,"ultra":5000,"mastered":6000},"shimmer":380,"shimmerMs":600,"frame":360,"frameMs":320,"reducedMs":200,"foldShare":0.55,"wordsShare":0.5,"countPower":3},"spring":{"damping":0.9,"stiffness":700,"settle":0.001,"samples":24},"ease":[0.2,0.8,0.25,1],"easeIn":[0.4,0,1,1],"mark":{"size":64,"startScale":0.6,"dipScale":0.92,"tile":0.44776119402985076,"gap":0.1044776119402985,"radius":0.25,"liftX":10,"liftY":-16,"liftTurn":12,"frame":9,"perspective":600},"sparks":{"count":3,"countUltra":6,"size":8,"reach":44,"ms":360,"fromDeg":15,"spreadDeg":90,"shortReach":0.7,"endScale":0.4},"shimmer":{"width":0.45,"overhang":0.2,"angle":100,"from":-1.3,"to":3.3},"card":{"width":520,"maxWidthPercent":92,"top":24,"side":24,"padY":18,"padX":22,"radius":24,"gap":18,"icon":88,"iconRadius":22,"ringScale":1.55,"ringWidth":3,"ringOpacity":0.9,"hairline":1,"edgeWidth":2,"shadowY":18,"shadowBlur":48},"type":{"eyebrow":{"size":17,"weight":400,"lineHeight":1.25},"name":{"size":28,"weight":800,"tracking":-0.02,"lineHeight":1.15},"meta":{"size":19,"weight":400,"lineHeight":1.3},"points":{"size":17,"weight":800,"height":28,"padX":11},"rise":6,"lineGap":2,"metaTop":4,"metaGap":10},"color":{"surface":"#17141F","hairline":"#FFFEF124","shadow":"#0000008C","text":"#FFFEF1","textSoft":"#FFFEF1BD","brand":"#7815FF","onBrand":"#FFFEF1","markTile":"#FFFEF1","markLift":"#7815FF","ring":"#7815FF8C","spark":"#B98BFF","gold":"#E8B64C","shimmer":"#FFFEF18C","iconEmpty":"#2A2338"},"locked":{"saturate":0,"brightness":0.4},"burst":{"gapMs":1200,"cards":3},"fallbackMs":3000,"holdMaxMs":30000,"sound":{"hitMs":280,"earlyMs":45,"lateMs":125},"words":{"eyebrow":"Achievement unlocked","mastered":"Game mastered","guest":"Guest: not kept","more":"+{n} more achievements","moreOne":"+1 more achievement","rarity":"{word} \u00b7 {percent} of players","common":"{percent} of players"},"rarity":{"bands":[{"word":"Common","from":0.5},{"word":"Rare","from":0.15},{"word":"Very rare","from":0.05},{"word":"Ultra rare","from":0}]}};
  var UNLOCK_SOUNDS = null;

  var STYLESHEET = './boardflight-feedback.css';

  /*
   * The browser's own `console.log`, saved while this script runs -- as the first child of `<head>`,
   * before any of the game's scripts (`patch_webapp.py`) -- so that a game that replaces or silences
   * the console later cannot swallow the two lines this layer writes: the update card's code
   * (docs/update-button-plan.md section 4.3) and the feedback sheet's (docs/feedback-plan.md
   * section 6.3). Nothing else in the layer writes to the console.
   */
  var CONSOLE_LOG = (function () {
    try {
      var sink = typeof console !== 'undefined' ? console : window.console;
      return sink && typeof sink.log === 'function' ? sink.log.bind(sink) : null;
    } catch (ignored) {
      return null;
    }
  })();

  /*
   * The browser's own `fetch`, saved at the same moment, for the feedback sheet's ask and its report
   * (docs/feedback-plan.md section 6.3): a game that wraps or replaces `fetch` later does not stand
   * between the sheet and BoardFlight. It does not stop a hostile game -- the page is the game's, and
   * so is everything typed into it -- and it is not meant to.
   */
  var SAVED_FETCH = (function () {
    try {
      return typeof fetch === 'function' ? fetch.bind(window) : null;
    } catch (ignored) {
      return null;
    }
  })();

  /*
   * This file's own address, for reading it again (the update card's Restart, below). Taken while the
   * script first runs, when `currentScript` is this file: a game that moves its page's address later
   * -- `history.pushState` -- moves every relative URL with it, and this one must keep pointing here.
   */
  var SELF_URL = (function () {
    try {
      var self = document.currentScript;
      if (self && self.src) return String(self.src);
    } catch (ignored) {
      // An older browser. The relative address is right for every page that never moves.
    }
    return './boardflight-feedback.js';
  })();

  /*
   * How the update card looks (docs/update-button-plan.md section 8): the tokens of
   * `packages/shared/src/layer-look.ts` that the script needs. The stylesheet takes the rest from the
   * same module. The fonts are the library's, cut to what the card uses; empty only in a test.
   */
  var LOOK_FONT_DISPLAY = 'BoardFlight Display';
  var LOOK_FONT_TEXT = 'BoardFlight Text';
  var LOOK_DISPLAY_WEIGHT = '800';
  var LOOK_TEXT_WEIGHT = '400';
  var LOOK_EXIT_MS = 160;
  var FONT_DISPLAY_WOFF2 = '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';
  var FONT_TEXT_WOFF2 = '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';

  /* ---- the drawing buffer, before anything else -------------------------------------- */

  /**
   * Force `preserveDrawingBuffer` into every WebGL context this page creates.
   *
   * Done against the *baked* settings rather than the refreshed ones, deliberately: by the time a
   * network answer arrives the game has long since made its context, so a runtime value could
   * never switch this on. Turning the screenshot toggle off therefore costs one more build to
   * take the frame-time hit away, and the dashboard says so.
   */
  if (BAKED.enabled && BAKED.allowScreenshot) {
    try {
      var nativeGetContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (kind, attributes) {
        if (kind === 'webgl' || kind === 'webgl2' || kind === 'experimental-webgl') {
          var merged = {};
          if (attributes) {
            for (var key in attributes) {
              if (Object.prototype.hasOwnProperty.call(attributes, key)) {
                merged[key] = attributes[key];
              }
            }
          }
          merged.preserveDrawingBuffer = true;
          return nativeGetContext.call(this, kind, merged);
        }
        return nativeGetContext.call(this, kind, attributes);
      };
    } catch (ignored) {
      // A page that has frozen the prototype keeps its game and loses its screenshots.
    }
  }

  /* ---- the settings, cached and refreshed -------------------------------------------- */

  /*
   * Keyed by build, because the answer is: the config endpoint resolves everything from the build
   * id. Every bundle on a Board runs from the same origin (`appassets.androidplatform.net`), and
   * whether Board Browser gives each web app its own storage is not something anybody has
   * checked -- so an unkeyed cache could be another game's answer, or an older build's, deciding
   * this one's. The Android layer learned the second half of that the hard way
   * (docs/analytics-plan.md section 14.25).
   */
  var CACHE_KEY = 'boardflight.feedback.config.' + BUILD_ID;
  var ETAG_KEY = 'boardflight.feedback.etag.' + BUILD_ID;
  var FETCHED_KEY = 'boardflight.feedback.fetchedAt.' + BUILD_ID;
  var TTL_MS = 15 * 60 * 1000;

  /*
   * Everything this layer writes, kept in memory as well, and read from there when the browser's
   * own store has nothing to say.
   *
   * On a Board the browser's stores work inside one launch and are empty at the start of every
   * launch -- measured, 2026-10-11 (docs/board-api.md, "Launch, update, storage and quit,
   * measured"). So nothing this layer keeps outlives the run it was kept in: the config is
   * fetched again at each launch, and a *Later* pressed on the update card lasts for this run
   * only. Do not write anything here that counts on more.
   *
   * The copy in memory is for everywhere that is not so kind -- a browser whose store throws, or
   * takes a write and forgets it. There, without this, the config this layer just fetched would
   * never be there to read back: no update card, no answer to a game asking about its own
   * version, and a *Later* that lasted until the next poll instead of for the run.
   *
   * The browser's store still wins when it answers, so nothing changes where it works.
   */
  var MEMORY = {};

  function readStorage(key) {
    var stored = null;
    try {
      stored = window.localStorage.getItem(key);
    } catch (ignored) {
      // Private mode, or a device that has disabled it. The baked values are valid.
    }
    if (stored !== null && stored !== undefined) return stored;
    return Object.prototype.hasOwnProperty.call(MEMORY, key) ? MEMORY[key] : null;
  }

  function writeStorage(key, value) {
    MEMORY[key] = String(value);
    try {
      window.localStorage.setItem(key, value);
    } catch (ignored) {
      // A full or unavailable store costs a request per launch, and nothing else.
    }
  }

  /** The config to draw with right now: the cached one if there is one, the baked one otherwise. */
  function currentConfig() {
    var cached = readStorage(CACHE_KEY);
    if (!cached) return BAKED;
    try {
      var parsed = JSON.parse(cached);
      if (parsed && parsed.appearance) return parsed;
    } catch (ignored) {
      // A corrupt cache is not worth a broken button.
    }
    return BAKED;
  }

  /**
   * Re-read the settings, at most once per TTL.
   *
   * `If-None-Match` because the answer almost never changes and the endpoint is public: a playtest
   * with fifty Boards should cost fifty 304s an hour, not fifty payloads. This is also the kill
   * switch -- `enabled: false` here removes the button from a build already on Boards, which for a
   * playtest in progress is the difference between a fixable mistake and an unfixable one.
   *
   * `ttlMs` is shorter for the update notice's poll. Still one cache and one ETag: the notice asks
   * the question the button asks, only more often, and every answer is the button's too.
   * `no-store` keeps the browser's own HTTP cache out of it -- the ETag is this code's, and a
   * `max-age` answer served from disk would hide a new build for five minutes.
   *
   * One request at a time. `onSettled` is called once the read is over, however it ended -- an
   * answer, a 304, a refusal, no network, or nothing to do because the last one is recent enough
   * -- which is what lets a game's question (the reply path, below) wait for the read already in
   * the air instead of starting a second.
   *
   * "At a time" has a limit, because a browser's `fetch` has no timeout of its own: a request
   * still in the air a whole poll interval later is treated as one that is not coming back, and
   * the next read goes ahead without it. Otherwise one server that accepted a connection and said
   * nothing would stop this layer ever reading its settings again -- kill switch included.
   */
  var configBusy = false;
  var configBusySince = 0;
  /* Counts requests, so a late answer to an abandoned one does not mark a newer one as over. */
  var configRequest = 0;
  var configWaiting = [];
  /* When a read last ended in this run, whatever its outcome. Zero: none has yet. */
  var configSettledAt = 0;

  function configSettled(request) {
    if (request === configRequest) configBusy = false;
    configSettledAt = Date.now();
    var waiting = configWaiting;
    configWaiting = [];
    for (var i = 0; i < waiting.length; i++) {
      try {
        waiting[i]();
      } catch (ignored) {
        // One waiter's trouble is not the next one's.
      }
    }
  }

  function refreshConfig(onChanged, ttlMs, onSettled) {
    if (configBusy && Date.now() - configBusySince < UPDATE_CHECK_MS) {
      if (onSettled) configWaiting.push(onSettled);
      return;
    }

    var fetchedAt = Number(readStorage(FETCHED_KEY) || 0);
    if (Date.now() - fetchedAt < (typeof ttlMs === 'number' ? ttlMs : TTL_MS)) {
      if (onSettled) onSettled();
      return;
    }

    var url =
      CONFIG_URL +
      '?key=' + encodeURIComponent(INGEST_KEY) +
      '&build=' + encodeURIComponent(BUILD_ID);
    var headers = {};
    var etag = readStorage(ETAG_KEY);
    if (etag) headers['if-none-match'] = etag;

    configBusy = true;
    configBusySince = Date.now();
    configRequest += 1;
    var mine = configRequest;
    if (onSettled) configWaiting.push(onSettled);

    var request;
    try {
      request = fetch(url, { headers: headers, credentials: 'omit', cache: 'no-store' });
    } catch (ignored) {
      // No `fetch` at all. Everybody waiting is told, and the baked values stand.
      configSettled(mine);
      return;
    }

    request
      .then(function (response) {
        writeStorage(FETCHED_KEY, String(Date.now()));
        if (response.status === 304) return null;
        if (!response.ok) return null;
        var tag = response.headers.get('etag');
        if (tag) writeStorage(ETAG_KEY, tag);
        return response.text();
      })
      .then(function (body) {
        if (!body) return;
        var parsed = JSON.parse(body);
        if (!parsed || !parsed.appearance) return;
        writeStorage(CACHE_KEY, body);
        if (onChanged) onChanged(parsed);
      })
      .catch(function () {
        // Offline is the normal state of a Board in somebody's living room during a playtest.
      })
      .then(function () {
        configSettled(mine);
      });
  }

  /* ---- geometry ---------------------------------------------------------------------- */

  /**
   * Design dp to CSS pixels, scaled from the window's own width against a 960 dp console -- the
   * same arithmetic `FeedbackOverlay.px` does on Android, and for the same reason: a Board
   * reports its 1920x1080 panel at density 1, so anything density-based draws this button at
   * half the size it was designed at, on the one device this exists for.
   */
  function px(designDp) {
    var width = window.innerWidth || CONSOLE_WIDTH_DP;
    var scale = width / CONSOLE_WIDTH_DP;
    if (scale < 1) scale = 1;
    if (scale > 4) scale = 4;
    return Math.round(designDp * scale);
  }

  /** Where a position beside the Board's menu button sits, in design dp, or null for any other. */
  function besideMenu(position) {
    return Object.prototype.hasOwnProperty.call(BESIDE_MENU.positions, position)
      ? BESIDE_MENU.positions[position]
      : null;
  }

  /**
   * The four corners and four edge centres, as the CSS that puts a fixed box in one -- or the two
   * places beside the Board's menu button, which are offsets of their own rather than a margin.
   */
  function placement(position, margin) {
    var style = { top: 'auto', right: 'auto', bottom: 'auto', left: 'auto', transform: 'none' };
    var beside = besideMenu(position);
    if (beside) {
      style.top = px(beside.top) + 'px';
      style.right = px(beside.right) + 'px';
      return style;
    }
    var parts = String(position).split('-');
    var vertical = parts[0];
    var horizontal = parts[1];

    if (vertical === 'top') style.top = margin + 'px';
    else if (vertical === 'bottom') style.bottom = margin + 'px';
    else {
      style.top = '50%';
      style.transform = 'translateY(-50%)';
    }

    if (horizontal === 'left') style.left = margin + 'px';
    else if (horizontal === 'right') style.right = margin + 'px';
    else {
      style.left = '50%';
      style.transform = style.transform === 'none' ? 'translateX(-50%)' : 'translate(-50%, -50%)';
    }

    return style;
  }

  /* ---- the overlay ------------------------------------------------------------------- */

  var host = null;
  var root = null;
  var button = null;
  var buttonSize = 0;
  var celebrating = 0;

  /* How long the check stays up. Long enough to catch out of the corner of an eye, short enough
     that a player who has gone back to the game never wonders what the green square is. */
  var CELEBRATE_MS = 1400;

  function ensureRoot() {
    if (root) return root;
    host = document.createElement('div');
    host.setAttribute('data-boardflight-feedback', '');
    // The game's CSS cannot reach into a shadow root, and this one's cannot leak out. The host
    // itself is the one thing the page can see, so it carries its own layout inline rather than
    // trusting a class the game might also use.
    host.style.cssText =
      'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483646;';
    root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : null;
    if (!root) return null;

    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = STYLESHEET;
    root.appendChild(link);

    document.body.appendChild(host);
    return root;
  }

  function drawButton(config) {
    var shadow = ensureRoot();
    if (!shadow) return;

    if (button && button.parentNode) button.parentNode.removeChild(button);
    window.clearTimeout(celebrating);
    button = null;
    if (!config.enabled) return;

    var appearance = config.appearance;
    var nextToMenu = Boolean(besideMenu(appearance.position));
    var size = px(nextToMenu ? BESIDE_MENU.sizeDp : SIZE_DP[appearance.size] || SIZE_DP.medium);
    var margin = px(MARGIN_DP[appearance.size] || MARGIN_DP.medium);
    var spot = placement(appearance.position, margin);

    button = document.createElement('button');
    button.type = 'button';
    button.className = 'bf-button';
    // The only name this control will ever have for anyone who cannot see it.
    button.setAttribute('aria-label', 'Send feedback');
    button.title = 'Send feedback';
    button.style.width = size + 'px';
    button.style.height = size + 'px';
    button.style.borderRadius = (nextToMenu ? px(BESIDE_MENU.radiusDp) : size / 4) + 'px';
    button.style.background = appearance.backgroundColor;
    button.style.opacity = String(appearance.backgroundOpacity);
    button.style.color = appearance.iconColor;
    button.style.border = appearance.borderColor ? '1px solid ' + appearance.borderColor : 'none';
    button.style.top = spot.top;
    button.style.right = spot.right;
    button.style.bottom = spot.bottom;
    button.style.left = spot.left;
    /*
     * Placement travels as a custom property rather than as `transform` itself, because two other
     * things want that property: the hover lift, and the pop `celebrate` plays. An inline
     * `transform` beats any rule in this stylesheet, so setting it here is what has been quietly
     * cancelling the hover scale on every button since it was written -- and it would cancel the
     * pop the same way. Composed through `--bf-place`, a centred button keeps its half-width
     * offset while it scales, and the rules below get to do their job.
     */
    button.style.setProperty('--bf-place', spot.transform);

    buttonSize = size;
    button.innerHTML = markSvg(size, false);

    button.addEventListener('click', function () {
      try {
        openSheet(config);
      } catch (ignored) {
        // A sheet that fails to open must not take the game with it.
      }
    });

    shadow.appendChild(button);
  }

  /**
   * The mark on the button: BoardFlight's four tiles with the lifted one turned into a speech
   * bubble, or the check that replaces it for a moment once a report has landed. The same two the
   * Android layer's `FeedbackIcon` draws, on the same 24-unit grid -- its comment has the reasons,
   * and a number changed here is a number to change there and in the dashboard's preview.
   */
  function markSvg(size, sent) {
    var open =
      '<svg viewBox="0 0 24 24" width="' + size * 0.5 + '" height="' + size * 0.5 +
      '" aria-hidden="true" focusable="false">';

    if (sent) {
      // Drawn on rather than shown whole -- `.bf-check` in the stylesheet owns the dash offset
      // that does it.
      return open +
        '<path class="bf-check" d="M5 12.5 10 17 19 7" fill="none" stroke="currentColor" ' +
        'stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"></path></svg>';
    }

    // One colour, because the channel picks it: the three tiles still on the board at 38% of it,
    // the speaking one -- out of its slot, its tail pointing back at the board -- at all of it.
    // A bubble and not a beetle: the button is for a bug report *and* a feature request.
    return open +
      '<g fill="currentColor" fill-opacity="0.38">' +
      '<rect x="3.7" y="3.7" width="7.4" height="7.4" rx="1.85"></rect>' +
      '<rect x="3.7" y="12.9" width="7.4" height="7.4" rx="1.85"></rect>' +
      '<rect x="12.9" y="12.9" width="7.4" height="7.4" rx="1.85"></rect></g>' +
      '<path d="M15.55 2.9H19.25A1.85 1.85 0 0 1 21.1 4.75V8.45A1.85 1.85 0 0 1 19.25 10.3' +
      'H16.2L12.6 11.9 13.7 8.2V4.75A1.85 1.85 0 0 1 15.55 2.9Z" fill="currentColor"></path></svg>';
  }

  /**
   * The report landed: the button says so, because nothing else is left to.
   *
   * The sheet closes the instant a report is accepted rather than holding a line of text up for a
   * second and a half -- a modal over a game is a modal over a game, and the player is already
   * back in it. That leaves nowhere to confirm anything, which is what this is for: the button
   * goes green, the mark is replaced by a check drawing itself on, the whole thing pops once,
   * and a second later it is a feedback button again.
   *
   * The colours are the layer's and not the channel's, deliberately. The button wears whatever
   * background was configured for it, and a success flash in that same colour is not a flash.
   */
  function celebrate() {
    if (!button) return;
    var mine = button;

    window.clearTimeout(celebrating);
    mine.innerHTML = markSvg(buttonSize, true);

    // Off, reflow, on: a second report sent while the first is still being celebrated restarts
    // the animation, where re-adding a class the element already has does nothing at all.
    mine.classList.remove('is-sent');
    void mine.offsetWidth;
    mine.classList.add('is-sent');

    celebrating = window.setTimeout(function () {
      // Not `button`: a settings refresh may have replaced it, and that one is already at rest.
      mine.classList.remove('is-sent');
      mine.innerHTML = markSvg(buttonSize, false);
    }, CELEBRATE_MS);
  }

  /* ---- whose Board ------------------------------------------------------------------- */

  /*
   * Naming a report typed on a Board (docs/feedback-plan.md section 6.3).
   *
   * The sheet asks BoardFlight the update card's question in a second form -- is the BoardFlight
   * that paired this Board here? -- and proves which Board it is on the way the card does: a fresh
   * code written to this game's own log, which BoardFlight on the computer that paired the Board
   * finds there. It asks when somebody starts typing, on the message field's first focus, and not
   * when the sheet opens: a sheet opened to scan the code reads no log.
   *
   * **The answer is blind.** The Worker answers every ask alike, at its deadline, with a seal this
   * page cannot open -- whether one account answered, none did, or nobody was asked. So the sheet
   * says nothing about whether a name will go, and could not: it does not know.
   *
   * **Send never waits for it.** A report sent before the seal carries the code and one sent after
   * carries the seal; the Worker files it at once, anonymous, and names it afterwards if it can. With
   * *Send anonymously* on, a report carries neither, nothing is asked and no line is written.
   *
   * The switch and the seal last for this run, in memory and never in storage. A run with a seal
   * names its later reports with it and does not ask again. None of it is anything the game calls;
   * off a Board -- a desktop browser, the playground's preview -- there is no row, ask or line.
   */
  var nameAnonymous = false;
  var nameSeal = '';
  var nameSealAt = 0;
  /* The latest ask: its code, when it went, and whether its answer is still to come. */
  var nameAsk = null;
  /* Whether the line is being written, and which round of writing it is. */
  var nameLogging = false;
  var nameRound = 0;
  var nameTimer = 0;

  function canName() {
    return canAsk() && !!SAVED_FETCH;
  }

  function sealValid() {
    return !!nameSeal && Date.now() - nameSealAt < FEEDBACK_SEAL_MS;
  }

  /** Write the line once, if it is still wanted; false once it is not. */
  function logName() {
    var ask = nameAsk;
    if (!nameLogging || nameAnonymous || !ask || !ask.out) return false;
    if (Date.now() - ask.at >= FEEDBACK_ASK_SERVER_MS) return false;
    writeLine(FEEDBACK_CHECK_LINE + ask.code);
    return true;
  }

  function stopNaming() {
    nameLogging = false;
    nameRound += 1;
    window.clearInterval(nameTimer);
    nameTimer = 0;
  }

  /**
   * Make sure an ask is out, and write its line every UPDATE_LOG_MS until its deadline. An ask still
   * out -- a sheet closed and opened again, a switch turned on and off -- is carried on rather than
   * asked again; a new one goes only if `mayAsk`, which is once per sheet.
   */
  function startNaming(mayAsk) {
    if (nameAnonymous || sealValid()) return;
    if (!nameAsk || !nameAsk.out) {
      if (!mayAsk) return;
      var code = randomCode();
      if (!code) return;
      nameAsk = { code: code, at: Date.now(), out: true };
      sendAsk(nameAsk);
    }
    stopNaming();
    nameLogging = true;
    if (!logName()) return;
    var round = nameRound;
    var timer = window.setInterval(function () {
      if (round !== nameRound || !logName()) window.clearInterval(timer);
    }, UPDATE_LOG_MS);
    nameTimer = timer;
  }

  /** The ask. Whatever it comes to -- a seal, an older Worker's 404, nothing -- it is then over. */
  function sendAsk(ask) {
    postJson(
      UPDATE_ROUTES.feedbackAsk,
      { key: INGEST_KEY, build: BUILD_ID, code: ask.code },
      FEEDBACK_ASK_MS,
      SAVED_FETCH
    ).then(function (answer) {
      ask.out = false;
      var seal = answer && answer.status === 200 && answer.body ? answer.body.seal : null;
      if (typeof seal === 'string' && seal.length >= 16 && seal.length <= 2048) {
        nameSeal = seal;
        nameSealAt = Date.now();
      }
    });
  }

  /** What a report sent now carries to be named: the seal, else the code; nothing if anonymous. */
  function nameProof() {
    if (nameAnonymous || !canName()) return null;
    if (sealValid()) return { seal: nameSeal };
    if (nameAsk) return { code: nameAsk.code };
    return null;
  }

  /* ---- the modal --------------------------------------------------------------------- */

  var sheet = null;

  function openSheet(config) {
    if (sheet) return;
    var shadow = ensureRoot();
    if (!shadow) return;

    var kind = 'bug';
    var submitting = false;

    var scrim = document.createElement('div');
    scrim.className = 'bf-scrim';

    var panel = document.createElement('div');
    panel.className = 'bf-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-label', 'Send feedback');

    var title = document.createElement('h2');
    title.className = 'bf-title';
    title.textContent = 'Send feedback';

    var kinds = document.createElement('div');
    kinds.className = 'bf-kinds';
    var bug = chip('Bug', true);
    var feature = chip('Feature request', false);
    kinds.appendChild(bug);
    kinds.appendChild(feature);

    var message = document.createElement('textarea');
    message.className = 'bf-message';
    message.rows = 4;
    message.maxLength = MAX_MESSAGE_CHARS;
    message.placeholder = 'What went wrong?';

    var counter = document.createElement('div');
    counter.className = 'bf-counter';

    /*
     * BoardFlight's switch, not the browser's checkbox.
     *
     * A real `input` underneath, moved off-screen rather than hidden, so the control keeps its
     * keyboard behaviour and its label association -- the pill and its "On"/"Off" are drawn by
     * the stylesheet on the span beside it. The state is written in words for the same reason
     * the client's own switch writes it: from across the table, a green pill and a grey one
     * are the same shape.
     */
    var shotRow = document.createElement('label');
    shotRow.className = 'bf-shot-row';
    var shotLabel = document.createElement('span');
    shotLabel.className = 'bf-shot-label';
    shotLabel.textContent = 'Include a screenshot';
    var shotBox = document.createElement('input');
    shotBox.type = 'checkbox';
    shotBox.className = 'bf-toggle-input';
    shotBox.checked = true;
    var shotPill = document.createElement('span');
    shotPill.className = 'bf-toggle';
    shotPill.setAttribute('aria-hidden', 'true');
    shotRow.appendChild(shotLabel);
    shotRow.appendChild(shotBox);
    shotRow.appendChild(shotPill);

    /*
     * *Send anonymously* (docs/feedback-plan.md section 6.3), on a Board and nowhere else: the same
     * switch, its state in words, and under the label one quieter line that says what the switch
     * does -- never whether a name will go, which this page does not know (`whose Board`, above).
     */
    var nameRow = null;
    var nameBox = null;
    var nameNote = null;
    if (canName()) {
      nameRow = document.createElement('label');
      nameRow.className = 'bf-shot-row bf-name-row';
      var nameText = document.createElement('span');
      nameText.className = 'bf-name-text';
      var nameLabel = document.createElement('span');
      nameLabel.className = 'bf-shot-label';
      nameLabel.textContent = 'Send anonymously';
      nameNote = document.createElement('span');
      nameNote.className = 'bf-name-note';
      nameText.appendChild(nameLabel);
      nameText.appendChild(nameNote);
      nameBox = document.createElement('input');
      nameBox.type = 'checkbox';
      nameBox.className = 'bf-toggle-input';
      nameBox.checked = nameAnonymous;
      var namePill = document.createElement('span');
      namePill.className = 'bf-toggle';
      namePill.setAttribute('aria-hidden', 'true');
      nameRow.appendChild(nameText);
      nameRow.appendChild(nameBox);
      nameRow.appendChild(namePill);
    }
    /* Whether this sheet's field has been focused, and whether this sheet has asked. */
    var typing = false;
    var askedHere = false;

    var status = document.createElement('div');
    status.className = 'bf-status';
    status.hidden = true;

    var actions = document.createElement('div');
    actions.className = 'bf-actions';
    var cancel = chip('Cancel', false);
    var send = chip('Send', true);
    actions.appendChild(cancel);
    actions.appendChild(send);

    /*
     * The two ways to file this report, side by side, split by a rule.
     *
     * Stacked, the code read as a footnote to the form -- something to look at *after* deciding
     * to type -- and it made the sheet tall enough that Send needed scrolling to. Beside each
     * other they are what they actually are: two ways to do the same thing, offered at the same
     * moment, neither the fallback of the other.
     */
    var columns = document.createElement('div');
    columns.className = 'bf-columns';

    var form = document.createElement('div');
    form.className = 'bf-form';
    form.appendChild(kinds);
    form.appendChild(message);
    form.appendChild(counter);
    if (config.allowScreenshot) form.appendChild(shotRow);
    if (nameRow) form.appendChild(nameRow);
    columns.appendChild(form);

    var qr = qrColumn();
    if (qr) {
      columns.appendChild(qr);
      panel.classList.add('has-qr');
    }

    panel.appendChild(title);
    panel.appendChild(columns);
    panel.appendChild(status);
    panel.appendChild(actions);
    scrim.appendChild(panel);
    shadow.appendChild(scrim);

    sheet = { scrim: scrim, close: close };

    function chip(label, on) {
      var node = document.createElement('button');
      node.type = 'button';
      node.className = 'bf-chip' + (on ? ' is-on' : '');
      node.textContent = label;
      return node;
    }

    function chooseKind(next) {
      kind = next;
      bug.className = 'bf-chip' + (kind === 'bug' ? ' is-on' : '');
      feature.className = 'bf-chip' + (kind === 'feature' ? ' is-on' : '');
      message.placeholder = kind === 'bug' ? 'What went wrong?' : 'What would you like to see?';
    }

    function updateCounter() {
      counter.textContent = MAX_MESSAGE_CHARS - message.value.length + ' left';
      send.disabled = submitting || message.value.trim().length === 0;
    }

    function say(text) {
      status.textContent = text;
      status.hidden = false;
    }

    function sayName() {
      nameNote.textContent = nameAnonymous
        ? 'Anonymous'
        : 'With this Board\u2019s BoardFlight name, if the game\u2019s team knows it';
    }

    /* Somebody is typing here with the switch off: ask, once per sheet, and write the line. */
    function nameNow() {
      if (!nameRow || !typing || nameAnonymous) return;
      startNaming(!askedHere);
      askedHere = true;
    }

    function close() {
      if (!sheet) return;
      stopNaming();
      document.removeEventListener('keydown', onKey, true);
      if (scrim.parentNode) scrim.parentNode.removeChild(scrim);
      sheet = null;
      if (button) button.focus();
    }

    /**
     * Escape closes the sheet, and it is captured on the document rather than on the panel.
     *
     * A game that listens for keys on `window` would otherwise see the player's Escape as its own
     * -- pausing, or quitting -- while a modal it does not know about is open. The same reasoning
     * `FeedbackSheet` applies to Android's Back key.
     */
    function onKey(event) {
      if (event.key === 'Escape' || event.keyCode === 27) {
        event.stopPropagation();
        event.preventDefault();
        close();
      }
    }

    bug.addEventListener('click', function () { chooseKind('bug'); });
    feature.addEventListener('click', function () { chooseKind('feature'); });
    cancel.addEventListener('click', close);
    message.addEventListener('input', updateCounter);
    // The first focus, not the sheet opening: a sheet opened to scan the code reads no log.
    message.addEventListener('focus', function () {
      if (typing) return;
      typing = true;
      nameNow();
    });
    if (nameBox) {
      nameBox.addEventListener('change', function () {
        nameAnonymous = !!nameBox.checked;
        sayName();
        if (nameAnonymous) stopNaming();
        else nameNow();
      });
    }
    document.addEventListener('keydown', onKey, true);
    scrim.addEventListener('click', function (event) {
      if (event.target === scrim) close();
    });

    send.addEventListener('click', function () {
      var text = message.value.trim();
      if (submitting || text.length === 0) return;
      submitting = true;
      // Whatever the ask has come to, the report goes now and the line stops (section 6.3).
      stopNaming();
      updateCounter();
      say('Sending\u2026');

      var wantsScreenshot = config.allowScreenshot && shotBox.checked;
      if (!wantsScreenshot) {
        submit(kind, text, null, done);
        return;
      }

      // The ordering the whole screenshot feature exists for: the sheet goes away and the button
      // hides *first*, so the picture is of what the player was looking at rather than of the
      // overlay complaining about it. Two frames, because one is not enough for the removal to
      // reach the compositor.
      //
      // The sheet is hidden separately from the host, and that is the difference between the two:
      // the host comes back the moment the picture is taken, because the button lives in it and
      // has a check to draw. The sheet only comes back if the send fails.
      scrim.style.visibility = 'hidden';
      host.style.visibility = 'hidden';
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          capture(function (blob) {
            host.style.visibility = 'visible';
            submit(kind, text, blob, done);
          });
        });
      });
    });

    function done(ok, detail) {
      submitting = false;

      if (ok) {
        // Gone the moment it lands, and -- on the screenshot path, where it is already hidden --
        // never put back on screen to be closed again. A sheet that returns for a second and a
        // half to say "thanks" is a sheet the player has to watch go away twice, over a game they
        // are already back in.
        //
        // Which leaves the confirmation with nowhere to live but the button, which is where it
        // goes. `detail` -- a send that dropped the screenshot says so here -- is deliberately not
        // shown: it is a distinction between two successes, and it is not worth reopening a modal
        // over somebody's game to draw it.
        close();
        celebrate();
        return;
      }

      // The one case the sheet does come back for. The typed text is still in the field,
      // deliberately: a failed send that eats what somebody wrote is worse than no button at all.
      scrim.style.visibility = '';
      say(detail);
      updateCounter();
    }

    chooseKind('bug');
    updateCounter();
    if (nameNote) sayName();

    /*
     * Nothing is focused when it opens, and no keyboard comes up.
     *
     * The field used to take focus here, which meant a sheet whose whole point is offering an
     * alternative to typing opened with a system keyboard across half of it -- over the QR code,
     * and over Send. The keyboard now arrives when somebody presses the field, and leaves again
     * the moment they press anything that is not it: a press on the panel is a way of saying the
     * typing is over, and `blur` is what puts a soft keyboard away in a browser.
     */
    panel.addEventListener('click', function (event) {
      if (event.target !== message) message.blur();
    });
  }

  /* ---- qr: begin ---------------------------------------------------------------------- */

  /*
   * A QR encoder: byte mode, error correction M, versions 1 to 20.
   *
   * This is a second copy of `patcher/android-layer/.../FeedbackQr.java`, step for step, and that
   * is deliberate rather than lazy. The two layers share no runtime -- one is a DEX inside
   * somebody's APK, the other is a script inside somebody's HTML -- and the patcher may only
   * *add*, so neither may pull in a library. What keeps them honest is that
   * `patcher/test/qr_web.mjs` holds this to the same four fixture hashes the Java test does, and
   * those were verified by decoding with ZXing. Edit one of these files without the other and a
   * test fails rather than a phone.
   *
   * Everything between the qr markers is pure algorithm: no placeholders, no DOM, no config. The
   * test slices it out on those markers and evaluates it alone, so keep it that way.
   */

  var QR_TOTAL = [
    0, 26, 44, 70, 100, 134, 172, 196, 242, 292, 346,
    404, 466, 532, 581, 655, 733, 815, 901, 991, 1085
  ];

  /* { ecPerBlock, blocks1, data1, blocks2, data2 } at error correction M. */
  var QR_BLOCKS = [
    [0, 0, 0, 0, 0],
    [10, 1, 16, 0, 0], [16, 1, 28, 0, 0], [26, 1, 44, 0, 0], [18, 2, 32, 0, 0],
    [24, 2, 43, 0, 0], [16, 4, 27, 0, 0], [18, 4, 31, 0, 0], [22, 2, 38, 2, 39],
    [22, 3, 36, 2, 37], [26, 4, 43, 1, 44], [30, 1, 50, 4, 51], [22, 6, 36, 2, 37],
    [22, 8, 37, 1, 38], [24, 4, 40, 5, 41], [24, 5, 41, 5, 42], [28, 7, 45, 3, 46],
    [28, 10, 46, 1, 47], [26, 9, 43, 4, 44], [26, 3, 44, 11, 45], [26, 3, 41, 13, 42]
  ];

  var QR_ALIGNMENT = [
    [], [],
    [6, 18], [6, 22], [6, 26], [6, 30], [6, 34],
    [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50],
    [6, 30, 54], [6, 32, 58], [6, 34, 62],
    [6, 26, 46, 66], [6, 26, 48, 70], [6, 26, 50, 74],
    [6, 30, 54, 78], [6, 30, 56, 82], [6, 30, 58, 86], [6, 34, 62, 90]
  ];

  var QR_EXP = [];
  var QR_LOG = [];

  (function () {
    var value = 1;
    for (var i = 0; i < 255; i++) {
      QR_EXP[i] = value;
      QR_LOG[value] = i;
      value <<= 1;
      if (value & 0x100) value ^= 0x11D;
    }
    for (var j = 255; j < 512; j++) QR_EXP[j] = QR_EXP[j - 255];
  }());

  function qrMultiply(a, b) {
    if (a === 0 || b === 0) return 0;
    return QR_EXP[QR_LOG[a] + QR_LOG[b]];
  }

  /* The character-count field is eight bits up to version 9 and sixteen from version 10. */
  function qrCountBits(version) {
    return version < 10 ? 8 : 16;
  }

  function qrDataCodewords(version) {
    var spec = QR_BLOCKS[version];
    return spec[1] * spec[2] + spec[3] * spec[4];
  }

  /* The bytes of a string, UTF-8, without assuming TextEncoder exists on this device. */
  function qrBytes(text) {
    var escaped = encodeURIComponent(text);
    var out = [];
    for (var i = 0; i < escaped.length; i++) {
      if (escaped.charAt(i) === '%') {
        out.push(parseInt(escaped.substr(i + 1, 2), 16));
        i += 2;
      } else {
        out.push(escaped.charCodeAt(i));
      }
    }
    return out;
  }

  /**
   * Encode `text`, or null when it will not fit or cannot be encoded.
   *
   * Returns `{ size: modulesAcross, dark: [] }`, one boolean per module, row by row. Null rather
   * than a throw: this decorates a sheet whose real content is the form beside it, and a player
   * losing the ability to report a bug because a QR could not be drawn would be absurd.
   */
  function qrEncode(text) {
    if (!text) return null;
    try {
      var data = qrBytes(text);
      var version = 0;
      for (var v = 1; v <= 20; v++) {
        if (((qrDataCodewords(v) * 8 - 4 - qrCountBits(v)) / 8 | 0) >= data.length) {
          version = v;
          break;
        }
      }
      if (!version) return null;
      return qrDraw(version, qrInterleave(version, qrCodewords(version, data)));
    } catch (ignored) {
      return null;
    }
  }

  /* Mode, length, the bytes, the terminator, and the alternating pad the standard names. */
  function qrCodewords(version, data) {
    var capacity = qrDataCodewords(version) * 8;
    var bytes = [];
    var length = 0;

    function append(value, count) {
      for (var i = count - 1; i >= 0; i--) {
        if (!(length & 7)) bytes.push(0);
        if ((value >>> i) & 1) bytes[length >> 3] |= 0x80 >>> (length & 7);
        length++;
      }
    }

    append(0x4, 4);
    append(data.length, qrCountBits(version));
    for (var i = 0; i < data.length; i++) append(data[i], 8);

    append(0, Math.min(4, capacity - length));
    while (length & 7) append(0, 1);
    /* 0xEC, 0x11, 0xEC, ... -- not arbitrary, and not zeroes: a long run of one value is exactly
       what the mask penalty rules exist to avoid. */
    var first = true;
    while (length < capacity) {
      append(first ? 0xEC : 0x11, 8);
      first = !first;
    }
    return bytes;
  }

  /* Reed-Solomon remainder: the block divided by the generator polynomial of that degree. */
  function qrErrorCorrection(block, ecLength) {
    var generator = [1];
    for (var i = 0; i < ecLength; i++) {
      var next = [];
      for (var n = 0; n <= generator.length; n++) next.push(0);
      for (var j = 0; j < generator.length; j++) {
        next[j] ^= generator[j];
        next[j + 1] ^= qrMultiply(generator[j], QR_EXP[i]);
      }
      generator = next;
    }

    var remainder = [];
    for (var k = 0; k < block.length + ecLength; k++) {
      remainder.push(k < block.length ? block[k] : 0);
    }
    for (var d = 0; d < block.length; d++) {
      var factor = remainder[d];
      if (!factor) continue;
      for (var g = 0; g < generator.length; g++) {
        remainder[d + g] ^= qrMultiply(generator[g], factor);
      }
    }
    return remainder.slice(block.length);
  }

  /**
   * Split into blocks, compute each block's error correction, then interleave both halves.
   *
   * The interleaving is what makes a scratch across the symbol survivable: consecutive codewords
   * on the page belong to different blocks, so damage is spread over all of them rather than
   * destroying one beyond its correction budget.
   */
  function qrInterleave(version, raw) {
    var spec = QR_BLOCKS[version];
    var ecPerBlock = spec[0];
    var blocks1 = spec[1];
    var data1 = spec[2];
    var blocks2 = spec[3];
    var data2 = spec[4];
    var blocks = blocks1 + blocks2;

    var dataBlocks = [];
    var ecBlocks = [];
    var offset = 0;
    for (var i = 0; i < blocks; i++) {
      var length = i < blocks1 ? data1 : data2;
      var block = raw.slice(offset, offset + length);
      offset += length;
      dataBlocks.push(block);
      ecBlocks.push(qrErrorCorrection(block, ecPerBlock));
    }

    var out = [];
    var longest = Math.max(data1, data2);
    for (var c = 0; c < longest; c++) {
      for (var b = 0; b < blocks; b++) {
        if (c < dataBlocks[b].length) out.push(dataBlocks[b][c]);
      }
    }
    for (var e = 0; e < ecPerBlock; e++) {
      for (var f = 0; f < blocks; f++) out.push(ecBlocks[f][e]);
    }
    return out;
  }

  function qrDraw(version, codewords) {
    var size = version * 4 + 17;
    var modules = [];
    var fixed = [];
    for (var i = 0; i < size * size; i++) {
      modules.push(false);
      fixed.push(false);
    }

    function put(x, y, dark) {
      if (x < 0 || y < 0 || x >= size || y >= size) return;
      modules[y * size + x] = dark;
      fixed[y * size + x] = true;
    }

    /* The 7x7 eye at (left, top), and the light separator around it. */
    function finder(left, top) {
      for (var dy = -1; dy <= 7; dy++) {
        for (var dx = -1; dx <= 7; dx++) {
          var distance = Math.max(Math.abs(dx - 3), Math.abs(dy - 3));
          put(left + dx, top + dy, distance !== 2 && distance <= 3);
        }
      }
    }

    finder(0, 0);
    finder(size - 7, 0);
    finder(0, size - 7);

    for (var t = 8; t < size - 8; t++) {
      put(t, 6, (t & 1) === 0);
      put(6, t, (t & 1) === 0);
    }

    var centres = QR_ALIGNMENT[version];
    for (var ai = 0; ai < centres.length; ai++) {
      for (var aj = 0; aj < centres.length; aj++) {
        var cx = centres[aj];
        var cy = centres[ai];
        /* The three that would sit on a finder eye are simply not drawn. */
        if ((cx === 6 && cy === 6) ||
            (cx === 6 && cy === size - 7) ||
            (cx === size - 7 && cy === 6)) {
          continue;
        }
        for (var ady = -2; ady <= 2; ady++) {
          for (var adx = -2; adx <= 2; adx++) {
            put(cx + adx, cy + ady, Math.max(Math.abs(adx), Math.abs(ady)) !== 1);
          }
        }
      }
    }

    /* Claim the two format strips before the data is placed; the values go in once per mask. */
    for (var r = 0; r <= 8; r++) {
      if (r !== 6) {
        put(8, r, false);
        put(r, 8, false);
      }
    }
    for (var q = 0; q < 8; q++) {
      put(size - 1 - q, 8, false);
      put(8, size - 1 - q, false);
    }
    put(8, size - 8, true);

    /* Two copies of the version, from version 7, in the corners opposite the format strips. */
    if (version >= 7) {
      var vremainder = version;
      for (var vi = 0; vi < 12; vi++) {
        vremainder = (vremainder << 1) ^ ((vremainder >>> 11) * 0x1F25);
      }
      var vbits = (version << 12) | vremainder;
      for (var vb = 0; vb < 18; vb++) {
        var vbit = ((vbits >>> vb) & 1) === 1;
        put(size - 11 + vb % 3, (vb / 3) | 0, vbit);
        put((vb / 3) | 0, size - 11 + vb % 3, vbit);
      }
    }

    /* The codewords, snaking up and down two-column strips from the right edge. */
    var bit = 0;
    var total = codewords.length * 8;
    for (var right = size - 1; right >= 1; right -= 2) {
      /* Column 6 is the vertical timing pattern; the strips step over it entirely. */
      if (right === 6) right = 5;
      for (var vertical = 0; vertical < size; vertical++) {
        for (var side = 0; side < 2; side++) {
          var x = right - side;
          var upward = ((right + 1) & 2) === 0;
          var y = upward ? size - 1 - vertical : vertical;
          if (fixed[y * size + x] || bit >= total) continue;
          modules[y * size + x] = ((codewords[bit >>> 3] >>> (7 - (bit & 7))) & 1) === 1;
          bit++;
        }
      }
      /* Anything past the last codeword stays light. Those are the standard's remainder bits,
         they carry nothing, and the mask below still runs over them. */
    }

    /* XOR the chosen pattern over everything that is not a function module. */
    function mask(pattern) {
      for (var y = 0; y < size; y++) {
        for (var x = 0; x < size; x++) {
          if (fixed[y * size + x]) continue;
          var invert;
          switch (pattern) {
            case 0: invert = (x + y) % 2 === 0; break;
            case 1: invert = y % 2 === 0; break;
            case 2: invert = x % 3 === 0; break;
            case 3: invert = (x + y) % 3 === 0; break;
            case 4: invert = (((x / 3) | 0) + ((y / 2) | 0)) % 2 === 0; break;
            case 5: invert = (x * y) % 2 + (x * y) % 3 === 0; break;
            case 6: invert = ((x * y) % 2 + (x * y) % 3) % 2 === 0; break;
            default: invert = ((x + y) % 2 + (x * y) % 3) % 2 === 0; break;
          }
          if (invert) modules[y * size + x] = !modules[y * size + x];
        }
      }
    }

    /* Error correction M and the mask, BCH-protected, written into both strips. */
    function format(pattern) {
      var remainder = pattern;
      for (var i = 0; i < 10; i++) {
        remainder = (remainder << 1) ^ ((remainder >>> 9) * 0x537);
      }
      var bits = ((pattern << 10) | remainder) ^ 0x5412;

      function at(index) {
        return ((bits >>> index) & 1) === 1;
      }

      for (var a = 0; a <= 5; a++) put(8, a, at(a));
      put(8, 7, at(6));
      put(8, 8, at(7));
      put(7, 8, at(8));
      for (var b = 9; b < 15; b++) put(14 - b, 8, at(b));
      for (var c = 0; c < 8; c++) put(size - 1 - c, 8, at(c));
      for (var d = 8; d < 15; d++) put(8, size - 15 + d, at(d));
      put(8, size - 8, true);
    }

    function along(line, index, row) {
      return row ? modules[line * size + index] : modules[index * size + line];
    }

    /* Rule 1: five in a row costs three, and every module beyond that costs one more. */
    function runs(line, row) {
      var score = 0;
      var length = 1;
      for (var i = 1; i < size; i++) {
        if (along(line, i, row) === along(line, i - 1, row)) {
          length++;
          if (length === 5) score += 3;
          else if (length > 5) score++;
        } else {
          length = 1;
        }
      }
      return score;
    }

    /**
     * Rule 3: the 1:1:3:1:1 finder ratio with four light modules on one side of it.
     *
     * Read as a literal eleven-module window rather than as a run-length history, which is the
     * same thing everywhere except within four modules of an edge. That difference can only
     * change which mask wins a tie, and every mask produces a symbol a reader accepts.
     */
    function finderLike(line, row) {
      var score = 0;
      for (var i = 0; i + 11 <= size; i++) {
        var pattern = 0;
        for (var j = 0; j < 11; j++) {
          pattern = (pattern << 1) | (along(line, i + j, row) ? 1 : 0);
        }
        if (pattern === 0x5D0 || pattern === 0x05D) score += 40;
      }
      return score;
    }

    /**
     * How hard this arrangement is to read, by the specification's four rules: long runs of one
     * colour, solid two-by-two blocks, anything that looks like a finder pattern, and an overall
     * balance far from half dark.
     */
    function penalty() {
      var score = 0;
      for (var line = 0; line < size; line++) {
        score += runs(line, true) + finderLike(line, true);
      }
      for (var col = 0; col < size; col++) {
        score += runs(col, false) + finderLike(col, false);
      }
      for (var y = 0; y < size - 1; y++) {
        for (var x = 0; x < size - 1; x++) {
          var value = modules[y * size + x];
          if (value === modules[y * size + x + 1] &&
              value === modules[(y + 1) * size + x] &&
              value === modules[(y + 1) * size + x + 1]) {
            score += 3;
          }
        }
      }
      var dark = 0;
      for (var m = 0; m < modules.length; m++) if (modules[m]) dark++;
      var all = size * size;
      var deviation = (((Math.abs(dark * 20 - all * 10) + all - 1) / all) | 0) - 1;
      return score + deviation * 10;
    }

    /*
     * Every mask is a valid symbol; the penalty only decides which one a camera has an easier
     * time with. Eight passes over a few thousand booleans is nothing, and picking badly is the
     * difference between a code that reads at arm's length and one that does not.
     */
    var best = 0;
    var bestPenalty = Infinity;
    for (var candidate = 0; candidate < 8; candidate++) {
      mask(candidate);
      format(candidate);
      var score = penalty();
      if (score < bestPenalty) {
        bestPenalty = score;
        best = candidate;
      }
      mask(candidate); /* XOR is its own inverse */
    }
    mask(best);
    format(best);

    return { size: size, dark: modules };
  }

  /* ---- qr: end ------------------------------------------------------------------------- */

  /* Modules of white around the symbol. Four is what the specification asks for, and it is part
     of the symbol rather than a margin in the layout -- outside the SVG, what shows through is
     whatever the game happens to be rendering. */
  var QR_QUIET = 4;

  /**
   * The code as inline SVG: a white field, then one path holding every dark module.
   *
   * One path rather than a rectangle per module, because a version 6 symbol is 1681 of them and a
   * shadow root full of elements is a shadow root the game's next layout pass has to walk.
   */
  function qrSvg(code) {
    var span = code.size + QR_QUIET * 2;
    var d = '';
    for (var y = 0; y < code.size; y++) {
      for (var x = 0; x < code.size; x++) {
        if (!code.dark[y * code.size + x]) continue;
        d += 'M' + (x + QR_QUIET) + ' ' + (y + QR_QUIET) + 'h1v1h-1z';
      }
    }

    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'bf-qr');
    svg.setAttribute('viewBox', '0 0 ' + span + ' ' + span);
    svg.setAttribute('aria-hidden', 'true');

    var field = document.createElementNS(ns, 'rect');
    field.setAttribute('width', String(span));
    field.setAttribute('height', String(span));
    field.setAttribute('fill', '#ffffff');

    var path = document.createElementNS(ns, 'path');
    path.setAttribute('d', d);
    path.setAttribute('fill', '#000000');

    svg.appendChild(field);
    svg.appendChild(path);
    return svg;
  }

  /**
   * "Or send this from your phone" -- a code, and one sentence telling somebody what it is for.
   *
   * Null when there is nothing to offer, and there are two honest ways to get there: a build
   * patched before this existed carries no form URL, and a URL too long for the largest symbol
   * the encoder supports does not encode. Neither is worth a placeholder -- the sheet simply has
   * one fewer row, and the form it is an alternative to is untouched.
   */
  function qrColumn() {
    if (!FORM_URL) return null;
    var code = qrEncode(FORM_URL);
    if (!code) return null;

    var column = document.createElement('div');
    column.className = 'bf-qr-col';

    var lead = document.createElement('div');
    lead.className = 'bf-qr-lead';
    lead.textContent = 'Use your phone';

    var body = document.createElement('div');
    body.className = 'bf-qr-body';
    body.textContent = 'Scan this to write the report there instead of on the Board.';

    /* The copy leads, so the eye reaches the question before the picture it is about. */
    column.appendChild(lead);
    column.appendChild(body);
    column.appendChild(qrSvg(code));
    return column;
  }

  /* ---- the screenshot ---------------------------------------------------------------- */

  /**
   * The largest canvas on the page, as a JPEG.
   *
   * The largest rather than the first: an engine may keep an offscreen or a one-pixel canvas
   * around, and the one the player is looking at is the big one. No canvases, a tainted one, or
   * a picture over the size limit all end the same way -- the report goes without a picture and
   * says so, which is the truth.
   */
  function capture(onDone) {
    try {
      var canvases = document.getElementsByTagName('canvas');
      var best = null;
      for (var i = 0; i < canvases.length; i++) {
        var area = canvases[i].width * canvases[i].height;
        if (!best || area > best.width * best.height) best = canvases[i];
      }
      if (!best || best.width === 0 || best.height === 0) {
        onDone(null);
        return;
      }

      var url = best.toDataURL('image/jpeg', 0.8);
      var comma = url.indexOf(',');
      if (comma < 0) {
        onDone(null);
        return;
      }
      var binary = window.atob(url.slice(comma + 1));
      if (binary.length > MAX_SCREENSHOT_BYTES) {
        onDone(null);
        return;
      }
      var bytes = new Uint8Array(binary.length);
      for (var j = 0; j < binary.length; j++) bytes[j] = binary.charCodeAt(j);
      onDone(new Blob([bytes], { type: 'image/jpeg' }));
    } catch (ignored) {
      // A tainted canvas throws. Nothing to be done, and nothing worth telling the player about
      // beyond "sent without the picture".
      onDone(null);
    }
  }

  /* ---- the wire ---------------------------------------------------------------------- */

  /**
   * Create, upload the picture, finalize -- the same three calls the Android layer makes and the
   * same three a build upload makes, so the bytes go straight to storage rather than through the
   * API.
   *
   * Everything below the report's creation is best-effort. Once the report exists, nothing may
   * turn into a failure the player reads as "your report was lost", because it was not.
   */
  function submit(kind, text, screenshot, onDone) {
    var body = {
      key: INGEST_KEY,
      buildId: BUILD_ID,
      kind: kind,
      message: text,
      hasScreenshot: screenshot !== null,
      // Declared, stored verbatim, trusted for nothing -- a build's version name gets exactly the
      // same treatment. A report from an app that cannot describe itself is still a report.
      deviceModel: navigator.userAgent ? String(navigator.userAgent).slice(0, 200) : null,
      osVersion: navigator.platform ? String(navigator.platform).slice(0, 200) : null,
      locale: navigator.language || null
    };
    // Whose Board it was typed on (section 6.3), unless the person chose to send anonymously.
    var proof = nameProof();
    if (proof) body.nameProof = proof;

    sheetFetch(REPORT_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      credentials: 'omit',
      body: JSON.stringify(body)
    })
      .then(function (response) {
        return response.text().then(function (payload) {
          if (!response.ok) throw new Error(serverMessage(payload, response.status));
          return JSON.parse(payload);
        });
      })
      .then(function (created) {
        if (!screenshot) {
          onDone(true, 'Thanks \u2014 sent.');
          return;
        }
        if (!created.uploadUrl || !created.finalizeUrl) {
          onDone(true, 'Sent \u2014 without the screenshot.');
          return;
        }
        return sheetFetch(created.uploadUrl, {
          method: 'PUT',
          headers: { 'content-type': 'image/jpeg' },
          credentials: 'omit',
          body: screenshot
        })
          .then(function () {
            return sheetFetch(created.finalizeUrl, { method: 'POST', credentials: 'omit' });
          })
          .then(function () {
            onDone(true, 'Thanks \u2014 sent with a screenshot.');
          })
          .catch(function () {
            onDone(true, 'Sent \u2014 the screenshot did not upload.');
          });
      })
      .catch(function (failure) {
        onDone(false, failure && failure.message ? failure.message : 'Could not send. Try again.');
      });
  }

  /** The sheet's `fetch`: the one saved at load, never one a game put in its place later. */
  function sheetFetch(url, options) {
    try {
      return (SAVED_FETCH || fetch)(url, options);
    } catch (ignored) {
      return Promise.reject(new Error('Could not send. Try again.'));
    }
  }

  /**
   * The server's own words where there are any.
   *
   * A rate limit and a message that is too long are both 4xx and they need different behaviour
   * from the player -- "wait a moment" against "shorten this". Rewriting them into one generic
   * sentence here would throw away the only thing that distinguishes them.
   */
  function serverMessage(payload, statusCode) {
    try {
      var parsed = JSON.parse(payload);
      if (parsed && parsed.error && parsed.error.message) return parsed.error.message;
    } catch (ignored) {
      // Not JSON. Fall through to the status.
    }
    if (statusCode === 429) return 'Too many reports just now. Try again in a minute.';
    return 'Could not send (' + statusCode + '). Try again.';
  }

  /* ---- the update card --------------------------------------------------------------- */

  /*
   * The layer's third subsystem (docs/feedback-plan.md section 14; docs/update-button-plan.md): when
   * a newer build of this game is out, a card at the top of the screen says so, in one of five
   * states (the plan's section 1):
   *
   *   get       Nothing here can install it. "Hexbound 0.0.14 is ready", one line saying what the
   *             code is for, the code that opens the game's page on a phone (the config's
   *             `update.url`), Later and Quit.
   *   restart   The newer build is already on this Board. "Hexbound 0.0.14 is installed", Restart
   *             and Later. Found out by reading this file again (`checkInstalled`), asking nobody.
   *   update    The desktop app that paired this Board can install it: Update and Later.
   *   updating  It is being installed: a progress bar, and the mark's purple tile lifting.
   *   failed    It was not: Try again and Later.
   *
   * The last three are written down and styled, and nothing draws them yet: asking the desktop app
   * is stage UC6 of the plan. Until then every card that is not Restart is the one with the code.
   *
   * Quit closes the game through the Board SDK's own bridge (`window.BoardSDK.quit()`, which Board
   * Browser puts on every web app's page and `Board.application.quit()` calls). Measured on a
   * Board, 2026-10-11: the app closes and whatever was under it shows, with no dialog
   * (docs/board-api.md, "Launch, update, storage and quit, measured").
   *
   * Restart is `location.reload()`. Measured on a Board, 2026-10-16: after an install, a reload loads
   * the new build in 50-70 ms and keeps everything the run had stored, since a reload is not a launch
   * (docs/board-api.md, "What a page on screen reads after the swap").
   *
   * Later puts the card away for that build for the rest of this run, and only that, whatever state
   * it is in. It is remembered in the browser's store, and on a Board that store is empty again at
   * every launch -- so the card is back the next time the game is started, for as long as the build
   * is still behind. Inside a run it stays away for that build and returns for an even newer one.
   *
   * Everything that decides whether there is an update is the server's; this only draws what the
   * config's `update` block says. Not a modal: the player may simply keep playing, so the card takes
   * clicks on itself and nowhere else.
   *
   * Two things put it on screen. The layer itself, when the channel's switch says so -- and the
   * game, by asking for it (`version.notice` on the reply path, below). A game that has asked
   * whether there is an update (`version`), or for the card, is handling updates itself, so from
   * then on only the second does. Reading its own version (`version.current`) is not that, and
   * changes nothing. Restart follows exactly the same rules: it is the same card, knowing more.
   */

  var DISMISSED_KEY = 'boardflight.update.dismissed';
  var notice = null;
  var noticeBuild = null;
  /* Which of the five states the card on screen is in. */
  var noticeKind = null;
  /* Whether the card on screen is there because the game asked for it. */
  var noticeRequested = false;
  /* The Updating card's bar, which an install's progress moves. */
  var noticeBar = null;
  /*
   * Set by the game's first `version` or `version.notice` question: for the rest of this run it
   * handles updates. Not by `version.current`, which only reads.
   */
  var gameAsked = false;

  /**
   * What the notice should say now: the cached config's `update` block over the baked switch, and
   * the game's name from beside it. `latest` is only ever a build other than this one.
   */
  function updateState() {
    var state = { enabled: UPDATE_NOTICE, latest: null, changes: [], url: '', game: '' };
    var cached = readStorage(CACHE_KEY);
    if (!cached) return state;
    try {
      var parsed = JSON.parse(cached);
      var update = parsed.update;
      if (update && typeof update === 'object') {
        if (typeof update.enabled === 'boolean') state.enabled = update.enabled;
        if (update.latest && typeof update.latest.id === 'string' && update.latest.id !== BUILD_ID) {
          state.latest = update.latest;
          // What each build up to it changed: only ever beside a `latest`, as the server sends it.
          if (Array.isArray(update.changes)) state.changes = update.changes;
        }
        if (typeof update.url === 'string') state.url = update.url;
      }
      if (parsed.game && typeof parsed.game.name === 'string') state.game = parsed.game.name;
    } catch (ignored) {
      // A corrupt cache says nothing; the baked switch still stands.
    }
    return state;
  }

  /** Off a Board -- a desktop browser opening the bundle -- there is no bridge to quit through. */
  function canQuit() {
    return !!(window.BoardSDK && typeof window.BoardSDK.quit === 'function');
  }

  /* ---- card: begin -------------------------------------------------------------------- */

  /*
   * What each state says and offers, as data. Nothing in here touches the page, the store or a
   * baked value, so `web_version.mjs` slices it out on these markers and holds all five states to
   * the plan's words -- the three nothing reaches yet included.
   *
   * The game's name and the build's version are the team's words, shown as they were given. Either
   * may be missing -- a config cached before the name was in it, a build declared with no version
   * name, a newer build on the Board that is not the one the config names -- and the line is still
   * a line without them. Less text than the card used to carry, on purpose: one loud action and no
   * explanations, and a body only where a code needs one line to say what it is for.
   *
   * It names no app. Without a BoardFlight to install it, the one thing a player can do is open the
   * game's page on the website, and the one for a computer is not what every player has.
   */
  function readyTitle(game, version) {
    if (game && version) return game + ' ' + version + ' is ready';
    if (game) return game + ' is ready';
    if (version) return 'Version ' + version + ' is ready';
    return 'An update is ready';
  }

  function installedTitle(game, version) {
    if (game && version) return game + ' ' + version + ' is installed';
    if (game) return 'An update to ' + game + ' is installed';
    if (version) return 'Version ' + version + ' is installed';
    return 'An update is installed';
  }

  /**
   * One state of the card: `{ title, body, progress, code, buttons: [{ label, tone, act }] }`.
   *
   * `scannable` is whether there is a code to scan, `quit` whether there is a Board to quit
   * through. The loud button comes first -- except on the card with the code, whose only action
   * is Quit, and where Later leads as it always has.
   */
  function cardSpec(kind, game, version, scannable, quit) {
    var later = { label: 'Later', tone: 'glass', act: 'later' };
    if (kind === 'restart') {
      return {
        title: installedTitle(game, version),
        body: '',
        progress: false,
        code: false,
        buttons: [{ label: 'Restart', tone: 'brand', act: 'restart' }, later]
      };
    }
    if (kind === 'update') {
      return {
        title: readyTitle(game, version),
        body: '',
        progress: false,
        code: false,
        buttons: [{ label: 'Update', tone: 'brand', act: 'update' }, later]
      };
    }
    if (kind === 'updating') {
      return {
        title: game ? 'Updating ' + game : 'Updating the game',
        body: '',
        progress: true,
        code: false,
        buttons: []
      };
    }
    if (kind === 'failed') {
      return {
        title: game ? 'Couldn\u2019t update ' + game : 'Couldn\u2019t update the game',
        body: '',
        progress: false,
        code: false,
        buttons: [{ label: 'Try again', tone: 'brand', act: 'retry' }, later]
      };
    }
    var buttons = [later];
    if (quit) buttons.push({ label: 'Quit', tone: 'light', act: 'quit' });
    return {
      title: readyTitle(game, version),
      body: scannable
        ? 'Scan to get it, or open the game on boardflight.app.'
        : 'Open the game on boardflight.app to get it.',
      progress: false,
      code: !!scannable,
      buttons: buttons
    };
  }

  /* ---- card: end ---------------------------------------------------------------------- */

  /*
   * BoardFlight's mark, as `BrandMark` draws it (apps/web/src/kit/primitives.tsx): four tiles on a
   * 148-unit board, the top-right one purple. On the desktop app's page's wider view box
   * (apps/desktop/fallback/fallback.css), which leaves the purple tile room to stand lifted off the
   * board, as the stylesheet draws it.
   */
  var MARK_VIEWBOX = '60 50 168 168';
  var MARK_TILES = [
    'M92,77 H122 A15,15 0 0 1 137,92 V122 A15,15 0 0 1 122,137 H92 A15,15 0 0 1 77,122 V92 A15,15 0 0 1 92,77 Z',
    'M92,151 H122 A15,15 0 0 1 137,166 V196 A15,15 0 0 1 122,211 H92 A15,15 0 0 1 77,196 V166 A15,15 0 0 1 92,151 Z',
    'M166,151 H196 A15,15 0 0 1 211,166 V196 A15,15 0 0 1 196,211 H166 A15,15 0 0 1 151,196 V166 A15,15 0 0 1 166,151 Z'
  ];
  var MARK_LIFT =
    'M166,77 H196 A15,15 0 0 1 211,92 V122 A15,15 0 0 1 196,137 H166 A15,15 0 0 1 151,122 V92 A15,15 0 0 1 166,77 Z';

  function markSvgNode() {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'bf-update-mark');
    svg.setAttribute('viewBox', MARK_VIEWBOX);
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    for (var i = 0; i < MARK_TILES.length; i++) {
      var tile = document.createElementNS(ns, 'path');
      tile.setAttribute('class', 'bf-mark-tile');
      tile.setAttribute('d', MARK_TILES[i]);
      svg.appendChild(tile);
    }
    var lift = document.createElementNS(ns, 'path');
    lift.setAttribute('class', 'bf-mark-tile bf-mark-lift');
    lift.setAttribute('d', MARK_LIFT);
    svg.appendChild(lift);
    return svg;
  }

  /*
   * The library's fonts, added to the page's own font set the first time a card is wanted, under
   * names no game uses -- not with an `@font-face` rule in the shadow root, which Chromium does not
   * dependably honour there. A game that never shows a card never pays for decoding them. Where the
   * browser has no `FontFace`, or a font will not load, the card is drawn in `system-ui`.
   */
  var fontsAdded = false;

  function addFont(family, data, weight) {
    if (!data) return;
    var binary = window.atob(data);
    var bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    var face = new FontFace(family, bytes.buffer, { weight: weight, style: 'normal' });
    document.fonts.add(face);
    if (face.loaded && typeof face.loaded.then === 'function') {
      face.loaded.then(null, function () {
        // A font that will not load leaves the fallback drawing, which is all it would do anyway.
      });
    }
  }

  function addFonts() {
    if (fontsAdded) return;
    fontsAdded = true;
    try {
      if (typeof FontFace !== 'function' || typeof window.atob !== 'function') return;
      if (!document.fonts || typeof document.fonts.add !== 'function') return;
      addFont(LOOK_FONT_DISPLAY, FONT_DISPLAY_WOFF2, LOOK_DISPLAY_WEIGHT);
      addFont(LOOK_FONT_TEXT, FONT_TEXT_WOFF2, LOOK_TEXT_WEIGHT);
    } catch (ignored) {
      // The card in `system-ui` is still the card.
    }
  }

  /* ---- the build on the Board --------------------------------------------------------- */

  /*
   * Restart without asking (docs/update-button-plan.md section 7.2).
   *
   * From the moment an install over a running web game answers, the page's own requests get the new
   * build's files -- measured on a Board, 2026-10-16 (docs/board-api.md, "What a page on screen
   * reads after the swap"). So this file, read again, names the build that is on the Board now, and
   * a build id that is not the one running means the newer build is installed: the player needs a
   * reload, and nobody has to be asked.
   *
   * Read before the card is drawn and at every poll while it is wanted, so a build that goes on while
   * the card is up -- by the desktop app's auto-update, or from the game's page through the code --
   * turns it into Restart within a minute. That is also what limits the damage of auto-update to a
   * game that loads its files later: once its update is in, every file only the old build had is a
   * 404, and this is the card that says the new build is there and offers the one thing that fixes
   * it.
   *
   * Only a file that names another build counts. One that does not answer, answers anything but 2xx,
   * or carries no build id this can find leaves the card as it was: Restart is never a guess. Once
   * seen it is kept for the run, since this page is the old build until it reloads.
   */
  var SELF_READ_TIMEOUT_MS = 5000;
  var SELF_BUILD = /var BUILD_ID = '([0-9A-Za-z_-]+)';/;
  /* The build the file on disk names, once that is not this one. Empty: not seen. */
  var installedBuild = '';
  var selfReading = false;
  var selfWaiting = [];

  function checkInstalled(done) {
    if (installedBuild) {
      done();
      return;
    }
    selfWaiting.push(done);
    if (selfReading) return;
    selfReading = true;

    var over = false;
    function finish(text) {
      if (over) return;
      over = true;
      selfReading = false;
      var found = typeof text === 'string' ? SELF_BUILD.exec(text) : null;
      if (found && found[1] !== BUILD_ID) installedBuild = found[1];
      var waiting = selfWaiting;
      selfWaiting = [];
      for (var i = 0; i < waiting.length; i++) {
        try {
          waiting[i]();
        } catch (ignored) {
          // One waiter's trouble is not the next one's.
        }
      }
    }

    // A browser's fetch has no timeout of its own, and a card must not wait on one for ever.
    window.setTimeout(function () {
      finish(null);
    }, SELF_READ_TIMEOUT_MS);
    try {
      fetch(SELF_URL, { cache: 'no-store' })
        .then(function (response) {
          return response.ok ? response.text() : null;
        })
        .then(finish, function () {
          finish(null);
        });
    } catch (ignored) {
      finish(null);
    }
  }

  /* ---- asking the computer ----------------------------------------------------------- */

  /*
   * Update from the game (docs/update-button-plan.md sections 3 and 4).
   *
   * Only BoardFlight on the computer that paired this Board can install a build -- it holds the
   * Board's token, and nothing this page can reach does. So before a card is drawn on a Board, the
   * layer asks BoardFlight whether that computer is there, and draws *Update* only when it is.
   *
   * **The proof is a line in this game's own log.** The layer writes a fresh random code to the
   * console and sends it with the ask. Board Browser files a page's console under this game's tag,
   * and BoardFlight on the computer finds the code there, in the live log of a Board it paired: that
   * is how it knows the card is on its Board, without this page knowing anything about the Board.
   * The page learns only yes or no; a yes comes with a ticket it cannot read.
   *
   * **Nothing is drawn while it asks**, for at most UPDATE_ASK_MS (the owner's 30 s). No answer in
   * that time means there is no BoardFlight to ask, and the card is drawn without Update -- and a
   * late answer does not change it for the rest of the run. A Worker that knows nobody is there
   * answers at once. Off a Board -- a desktop browser, the playground's preview -- nobody is asked.
   *
   * One ask per run per newer build. A ticket names this Board and this game, not a build, so a yes
   * stays a yes when an even newer build lands.
   */
  var UPDATE_ROUTES = (function () {
    var suffix = '/config';
    if (CONFIG_URL.slice(-suffix.length) !== suffix) return null;
    var base = CONFIG_URL.slice(0, -suffix.length);
    return {
      ask: base + '/update-ask',
      press: base + '/update',
      status: base + '/update-status',
      // The feedback sheet's one route, beside them (docs/feedback-plan.md section 6.3).
      feedbackAsk: base + '/feedback-ask'
    };
  })();

  /* The build the last ask was for, and what it came to: 'asking', 'yes' (with a ticket) or 'no'. */
  var askBuild = null;
  var askState = null;
  var askTicket = '';
  var askWaiting = [];

  function canAsk() {
    try {
      return (
        !!UPDATE_ROUTES &&
        window.location.hostname === BOARD_HOST &&
        typeof fetch === 'function' &&
        !!(window.crypto && typeof window.crypto.getRandomValues === 'function')
      );
    } catch (ignored) {
      return false;
    }
  }

  /** 128 random bits as 32 lowercase hex characters, or '' where there is no source of them. */
  function randomCode() {
    try {
      var bytes = new Uint8Array(16);
      window.crypto.getRandomValues(bytes);
      var out = '';
      for (var i = 0; i < bytes.length; i++) out += (bytes[i] < 16 ? '0' : '') + bytes[i].toString(16);
      return out;
    } catch (ignored) {
      return '';
    }
  }

  function writeLine(line) {
    try {
      if (CONSOLE_LOG) CONSOLE_LOG(line);
    } catch (ignored) {
      // A console that throws is a code nobody will find, and so a card without Update.
    }
  }

  /**
   * POST a JSON body as `text/plain`, which needs no preflight, and resolve `{ status, body }`, with
   * a null body for one that is not JSON -- or null for no network or no answer within `timeoutMs`.
   * Never rejects. Through `send` when it is given -- the feedback sheet's saved `fetch` -- and the
   * page's `fetch` otherwise.
   */
  function postJson(url, payload, timeoutMs, send) {
    return new Promise(function (resolve) {
      var over = false;
      function done(value) {
        if (over) return;
        over = true;
        resolve(value);
      }
      var controller = null;
      try {
        controller = typeof AbortController === 'function' ? new AbortController() : null;
      } catch (ignored) {
        controller = null;
      }
      window.setTimeout(function () {
        try {
          if (controller) controller.abort();
        } catch (ignored) {
          // Abandoned either way.
        }
        done(null);
      }, timeoutMs);
      try {
        var options = {
          method: 'POST',
          body: JSON.stringify(payload),
          headers: { 'content-type': 'text/plain;charset=UTF-8' },
          credentials: 'omit',
          cache: 'no-store'
        };
        if (controller) options.signal = controller.signal;
        (send || fetch)(url, options)
          .then(function (response) {
            return response.text().then(function (text) {
              var parsed = null;
              try {
                parsed = text ? JSON.parse(text) : null;
              } catch (ignored) {
                parsed = null;
              }
              return { status: response.status, body: parsed };
            });
          })
          .then(done, function () {
            done(null);
          });
      } catch (ignored) {
        done(null);
      }
    });
  }

  /**
   * The card for `latest`, as far as asking goes: 'update', 'get', or null while it has still to
   * be asked -- or is being asked.
   */
  function askedKind(latest) {
    if (!canAsk()) return 'get';
    if (askState === 'yes') return 'update';
    if (askState === 'no' && askBuild === latest.id) return 'get';
    return null;
  }

  /** Ask, unless an ask is already out, and call `done` once it has come to yes or no. */
  function startAsk(latest, done) {
    askWaiting.push(done);
    if (askState === 'asking') return;
    var code = randomCode();
    askBuild = latest.id;
    if (!code) {
      finishAsk('');
      return;
    }
    askState = 'asking';
    var line = UPDATE_CHECK_LINE + code;
    writeLine(line);
    var logging = window.setInterval(function () {
      if (askState === 'asking') writeLine(line);
    }, UPDATE_LOG_MS);
    var over = false;
    function settle(ticket) {
      if (over) return;
      over = true;
      window.clearInterval(logging);
      finishAsk(ticket);
    }
    window.setTimeout(function () {
      settle('');
    }, UPDATE_ASK_MS);
    postJson(UPDATE_ROUTES.ask, { key: INGEST_KEY, build: BUILD_ID, code: code }, UPDATE_ASK_MS).then(
      function (answer) {
        var body = answer && answer.status === 200 ? answer.body : null;
        settle(body && body.canUpdate === true && typeof body.ticket === 'string' ? body.ticket : '');
      }
    );
  }

  function finishAsk(ticket) {
    askState = ticket ? 'yes' : 'no';
    askTicket = ticket || '';
    var waiting = askWaiting;
    askWaiting = [];
    for (var i = 0; i < waiting.length; i++) {
      try {
        waiting[i]();
      } catch (ignored) {
        // One waiter's trouble is not the next one's.
      }
    }
  }

  /**
   * Which card `latest` gets now: Restart when the newer build is already on the Board, otherwise
   * whatever asking says -- asking first, if it has not been asked. `then(kind)` is called once.
   */
  function decideKind(latest, then) {
    if (installedBuild) {
      then('restart');
      return;
    }
    var known = askedKind(latest);
    if (known) {
      then(known);
      return;
    }
    startAsk(latest, function () {
      then(installedBuild ? 'restart' : askedKind(latest) || 'get');
    });
  }

  /* ---- updating ------------------------------------------------------------------------ */

  /*
   * After Update is pressed (docs/update-button-plan.md section 7.3). The press becomes an ordinary
   * install on the computer, and the card watches it twice a second, so the old page runs against
   * the new build's files for about a second before it reloads into it. It reloads only once the
   * install has said `installed` **and** this file, read again, names another build: Board's answer
   * to the install is the last moment anybody can see, and the second read is what stops a reload
   * into a directory that is only partly there.
   *
   * The card in Updating and Couldn't update is the player's: no poll redraws it, and only *Later*
   * or *Try again* moves it on.
   */
  function playerOwned() {
    return noticeKind === 'updating' || noticeKind === 'failed';
  }

  function cardState(latest) {
    var state = updateState();
    if (!state.latest) state.latest = latest;
    return state;
  }

  function setProgress(fraction) {
    if (!noticeBar || typeof fraction !== 'number') return;
    noticeBar.style.width = Math.round(Math.max(0, Math.min(1, fraction)) * 100) + '%';
  }

  function failUpdate(latest) {
    drawUpdate(cardState(latest), noticeRequested, 'failed');
  }

  function startUpdate(latest) {
    drawUpdate(cardState(latest), noticeRequested, 'updating');
    pressUpdate(latest, false);
  }

  /** *Try again*: ask again, then press, with the card saying Updating all the while. */
  function retryUpdate(latest) {
    drawUpdate(cardState(latest), noticeRequested, 'updating');
    askState = null;
    askTicket = '';
    startAsk(latest, function () {
      if (askState === 'yes') pressUpdate(latest, true);
      else drawUpdate(cardState(latest), noticeRequested, 'get');
    });
  }

  function pressUpdate(latest, askedAgain) {
    var ticket = askTicket;
    postJson(UPDATE_ROUTES.press, { key: INGEST_KEY, build: BUILD_ID, ticket: ticket }, UPDATE_START_TIMEOUT_MS).then(
      function (answer) {
        var body = answer ? answer.body : null;
        if (answer && answer.status === 200 && body && typeof body.job === 'string') {
          watchUpdate(latest, body.job, ticket);
          return;
        }
        var expired = answer && answer.status === 409 && body && body.error && body.error.code === 'ticket_expired';
        if (expired && !askedAgain) {
          // A ticket lasts half an hour, and a card can stay up longer than that.
          askState = null;
          askTicket = '';
          startAsk(latest, function () {
            if (askState === 'yes') pressUpdate(latest, true);
            else failUpdate(latest);
          });
          return;
        }
        failUpdate(latest);
      }
    );
  }

  function watchUpdate(latest, job, ticket) {
    var pressedAt = Date.now();
    var installing = false;
    function tick() {
      if (noticeKind !== 'updating') return;
      var waited = Date.now() - pressedAt;
      if ((!installing && waited > UPDATE_START_TIMEOUT_MS) || waited > UPDATE_INSTALL_TIMEOUT_MS) {
        failUpdate(latest);
        return;
      }
      postJson(
        UPDATE_ROUTES.status,
        { key: INGEST_KEY, build: BUILD_ID, ticket: ticket, job: job },
        SELF_READ_TIMEOUT_MS
      ).then(function (answer) {
        if (noticeKind !== 'updating') return;
        var body = answer && answer.status === 200 ? answer.body : null;
        var state = body && typeof body.state === 'string' ? body.state : '';
        if (state === 'failed') {
          failUpdate(latest);
          return;
        }
        if (state === 'installing') {
          installing = true;
          setProgress(body.progress);
        }
        if (state === 'installed') {
          setProgress(1);
          confirmInstalled(latest);
          return;
        }
        // Waiting, installing, or a read that did not get through: look again shortly.
        window.setTimeout(tick, UPDATE_STATUS_POLL_MS);
      });
    }
    tick();
  }

  function confirmInstalled(latest) {
    var since = Date.now();
    (function look() {
      checkInstalled(function () {
        if (noticeKind !== 'updating') return;
        if (installedBuild) {
          try {
            window.location.reload();
          } catch (ignored) {
            failUpdate(latest);
          }
          return;
        }
        if (Date.now() - since > UPDATE_FILE_CONFIRM_MS) {
          failUpdate(latest);
          return;
        }
        window.setTimeout(look, UPDATE_STATUS_POLL_MS);
      });
    })();
  }

  /* ---- drawing it --------------------------------------------------------------------- */

  /** Take the card away. It fades and rises, and leaves the tree once that is over. */
  function removeUpdate() {
    var leaving = notice;
    notice = null;
    noticeBuild = null;
    noticeKind = null;
    noticeRequested = false;
    noticeBar = null;
    if (!leaving) return;
    leaving.className += ' is-leaving';
    window.setTimeout(function () {
      if (leaving.parentNode) leaving.parentNode.removeChild(leaving);
    }, LOOK_EXIT_MS);
  }

  /** What a press on one of the card's buttons does. */
  function press(act, latest) {
    try {
      if (act === 'later') {
        writeStorage(DISMISSED_KEY, latest.id);
        removeUpdate();
      } else if (act === 'quit') {
        window.BoardSDK.quit();
      } else if (act === 'restart') {
        // The new build is on the Board: the page reloads into it, where it was.
        window.location.reload();
      } else if (act === 'update') {
        startUpdate(latest);
      } else if (act === 'retry') {
        retryUpdate(latest);
      }
    } catch (ignored) {
      // The bridge refused, or the page would not reload. The card stays, and still says what to do.
    }
  }

  /**
   * Put the card on screen for `latest`, in state `kind`. True when it is there afterwards.
   *
   * `requested` is the game having asked for it. A requested card is not held back by *Later* or
   * by the channel's switch -- the player or the game just asked to see it -- and it is not taken
   * away by the automatic path while it is up. A card already up is replaced where it stands, with
   * no second entrance: it is the same card, saying something new.
   */
  function drawUpdate(state, requested, kind) {
    var shadow = ensureRoot();
    if (!shadow) return false;

    var latest = state.latest;
    var game = String(state.game || '').trim();
    var version = typeof latest.versionName === 'string' ? latest.versionName.trim() : '';
    // Restart names a version only when the build on the Board is the one the config names.
    if (kind === 'restart' && installedBuild !== latest.id) version = '';
    // The same encoder the feedback sheet's code comes from. Null when there is no page to send a
    // phone to, or it will not fit: the card then says to open the page, and draws no code.
    var code = kind === 'get' && state.url ? qrEncode(state.url) : null;
    var spec = cardSpec(kind, game, version, !!code, canQuit());

    var card = document.createElement('div');
    card.className =
      'bf-update is-' + kind + (spec.code ? ' has-qr' : '') + (notice ? ' is-settled' : '');
    card.setAttribute('role', 'status');
    card.setAttribute('aria-live', 'polite');

    var main = document.createElement('div');
    main.className = 'bf-update-main';

    var title = document.createElement('div');
    title.className = 'bf-update-title';
    title.textContent = spec.title;
    main.appendChild(title);

    if (spec.body) {
      var body = document.createElement('div');
      body.className = 'bf-update-body';
      body.textContent = spec.body;
      main.appendChild(body);
    }

    var bar = null;
    if (spec.progress) {
      var track = document.createElement('div');
      track.className = 'bf-update-progress';
      track.setAttribute('role', 'progressbar');
      bar = document.createElement('div');
      bar.className = 'bf-update-progress-bar';
      track.appendChild(bar);
      main.appendChild(track);
    }

    if (spec.buttons.length) {
      var actions = document.createElement('div');
      actions.className = 'bf-update-actions';
      for (var i = 0; i < spec.buttons.length; i++) {
        actions.appendChild(cardButton(spec.buttons[i], latest));
      }
      main.appendChild(actions);
    }

    card.appendChild(markSvgNode());
    card.appendChild(main);

    if (spec.code) {
      var symbol = qrSvg(code);
      // Both classes: the sheet's rules make it a crisp white square, the card's put it on a tile.
      symbol.setAttribute('class', 'bf-qr bf-update-qr');
      card.appendChild(symbol);
    }

    if (notice && notice.parentNode) notice.parentNode.removeChild(notice);
    shadow.appendChild(card);
    notice = card;
    noticeBuild = latest.id;
    noticeKind = kind;
    noticeRequested = !!requested;
    noticeBar = bar;
    return true;
  }

  function cardButton(spec, latest) {
    var node = document.createElement('button');
    node.type = 'button';
    node.className = 'bf-pill is-' + spec.tone;
    node.textContent = spec.label;
    node.addEventListener('click', function () {
      press(spec.act, latest);
    });
    return node;
  }

  /** What should be on screen for the config held now: `{ state, requested }`, or null for nothing. */
  function wantedCard() {
    var state = updateState();
    var latest = state.latest;
    if (!latest) return null;
    // The game asked for this one, so it stays until the player sends it away. It follows a newer
    // build, and it goes if there turns out to be nothing newer after all.
    if (notice && noticeRequested) return { state: state, requested: true };
    if (gameAsked || !state.enabled || latest.id === readStorage(DISMISSED_KEY)) return null;
    return { state: state, requested: false };
  }

  /**
   * Put on screen what is wanted, with what is known about the Board now. The same card for the
   * same build in the same state is left alone, so a poll never redraws it under a finger.
   */
  function placeCard() {
    if (playerOwned()) return;
    var want = wantedCard();
    if (!want) {
      removeUpdate();
      return;
    }
    // Nothing is drawn while BoardFlight is being asked; `decideKind` answers at once otherwise.
    decideKind(want.state.latest, function (kind) {
      if (playerOwned()) return;
      var now = wantedCard();
      if (!now) {
        removeUpdate();
        return;
      }
      if (notice && noticeBuild === now.state.latest.id && noticeKind === kind) return;
      drawUpdate(now.state, now.requested, kind);
    });
  }

  /**
   * The automatic path, and every poll: the card to match what the config says now, once this file
   * has been read again to see whether the newer build is already here.
   */
  function showUpdate() {
    if (playerOwned()) return;
    if (!wantedCard()) {
      removeUpdate();
      return;
    }
    addFonts();
    checkInstalled(placeCard);
  }

  /**
   * The game's path: the standard card, now, if there is anything to say. `done(true)` once it is
   * up. One already up for this build is kept and becomes the game's; the polls keep it current.
   */
  function showRequestedUpdate(done) {
    var held = updateState();
    if (!held.latest) {
      done(false);
      return;
    }
    if (notice && noticeBuild === held.latest.id) {
      noticeRequested = true;
      done(true);
      return;
    }
    addFonts();
    checkInstalled(function () {
      var state = updateState();
      if (!state.latest) {
        done(false);
        return;
      }
      if (notice && playerOwned()) {
        noticeRequested = true;
        done(true);
        return;
      }
      decideKind(state.latest, function (kind) {
        var now = updateState();
        if (!now.latest) {
          done(false);
          return;
        }
        if (notice && playerOwned()) {
          noticeRequested = true;
          done(true);
          return;
        }
        if (notice && noticeBuild === now.latest.id) {
          noticeRequested = true;
          if (noticeKind !== kind) drawUpdate(now, true, kind);
          done(true);
          return;
        }
        done(drawUpdate(now, true, kind));
      });
    });
  }

  /** A newer config: the button and the notice both redraw from it. */
  function applyConfig(next) {
    drawButton(next);
    showUpdate();
  }

  /**
   * How stale the settings may be: the notice's minute while it is on, the button's quarter hour
   * otherwise -- which is also how a notice switched back on reaches a build already on Boards.
   */
  function refreshTtl() {
    return updateState().enabled ? UPDATE_CHECK_MS : TTL_MS;
  }

  /*
   * Only from the front. A hidden page is a game somebody has switched away from, and a Board
   * asleep with a game open must not keep asking the network for it once a minute.
   *
   * However the read ends -- a newer config, a 304, no network, or nothing to do yet -- the card is
   * checked against the Board once it has: that is the poll Restart rides on.
   */
  function pollUpdate() {
    if (document.visibilityState && document.visibilityState !== 'visible') return;
    refreshConfig(applyConfig, refreshTtl(), showUpdate);
  }

  function startUpdateNotice() {
    showUpdate();
    window.setInterval(pollUpdate, UPDATE_CHECK_MS);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') pollUpdate();
    });
  }

  /* ---- the reply path ---------------------------------------------------------------- */

  /*
   * The layer answers the game when asked, through the surface the game already has
   * (docs/achievements-leaderboards-plan.md section 7.6; CLAUDE.md, "exactly one inbound
   * surface"). A message pushed onto `__bfEvents` with a `q` is a question, and `push` hands back
   * a promise for its answer. Everything else pushed there is an event, and `push` returns 0 for
   * it, as it always has.
   *
   * It is pull, never push: nothing here calls into the game. And an answer carries only what
   * BoardFlight knows about the calling game -- its own build, the newer one its library would
   * offer, the page a person updates from -- read out of the config this layer already fetches
   * for itself. No key, no route and no request exists for the game's benefit that the layer was
   * not already making.
   *
   * Four questions (docs/off-board-plan.md section 7.2; docs/feedback-plan.md section 14.9;
   * docs/meshy-models-architecture.md section 11):
   *
   *   { q: 'version.current' } -> { supported: true,
   *                                 current: { versionName, versionCode, channel } | null }
   *   { q: 'version' }         -> { supported: true,
   *                                 current: { versionName, versionCode, channel } | null,
   *                                 latest: { id, versionName, versionCode } | null,
   *                                 changes: [{ versionName, versionCode, notes }],
   *                                 updateAvailable: boolean,
   *                                 url: string | null }
   *   { q: 'version.notice' }  -> { shown: boolean }
   *   { q: 'figures' }         -> { url: string | null }
   *
   * `version.current` is for a game that only wants to print its own version, and it changes
   * nothing: the layer goes on drawing its card by itself. `version` is a game asking whether
   * there is an update, and `version.notice` is a game having the card drawn when it chooses --
   * either way a game that means to tell its player itself, so from the first of those on the
   * layer holds its automatic card (see `gameAsked`). `figures` is where this game's printed
   * figures are sold -- its own library page, at the shelf -- or null when there is nothing to buy;
   * the game shows it as it likes, and the layer draws nothing for it.
   *
   * Anything else with a `q` resolves to null: an SDK newer than this layer asks a question this
   * layer has never heard of, and gets the answer "nothing", not an error. No promise made here is
   * ever rejected.
   */

  /* How long a question waits for the network before it is answered with what is already held. */
  var ASK_TIMEOUT_MS = 8000;

  function isQuestion(entry) {
    return !!entry && typeof entry === 'object' && entry.q !== undefined && entry.q !== null;
  }

  /** This build as the held config names it -- `{ versionName, versionCode, channel }` -- or null. */
  function currentBuild() {
    var build = null;
    try {
      build = JSON.parse(readStorage(CACHE_KEY) || 'null');
      build = build && build.build;
    } catch (ignored) {
      build = null;
    }
    if (!build || typeof build !== 'object' || typeof build.versionCode !== 'number') return null;
    return {
      versionName: typeof build.versionName === 'string' ? build.versionName : '',
      versionCode: build.versionCode,
      channel: typeof build.channel === 'string' ? build.channel : ''
    };
  }

  /** `{ supported, current }`: which build this is, and nothing about any other. */
  function currentAnswer() {
    return { supported: true, current: currentBuild() };
  }

  /**
   * `{ url }`: where this game's printed figures are sold, as the held config names it, or null.
   * Only an http(s) address is handed on, by name and by type.
   */
  function figuresAnswer() {
    var figures = null;
    try {
      figures = JSON.parse(readStorage(CACHE_KEY) || 'null');
      figures = figures && figures.figures;
    } catch (ignored) {
      figures = null;
    }
    var url = figures && typeof figures === 'object' && typeof figures.url === 'string' ? figures.url : '';
    return { url: /^https?:\/\//.test(url) ? url : null };
  }

  /** At most this many builds' notes are handed on: the server's own cap, `UPDATE_CHANGES_MAX`. */
  var CHANGES_MAX = 10;

  /**
   * `{ supported, current, latest, changes, updateAvailable, url }`, from the config held right
   * now. `changes` is what each build up to `latest` changed, newest first -- the release notes
   * BoardFlight already shows in the library -- read field by field, and empty with no `latest`.
   */
  function versionAnswer() {
    var answer = {
      supported: true,
      current: currentBuild(),
      latest: null,
      changes: [],
      updateAvailable: false,
      url: null
    };

    var state = updateState();
    if (state.latest) {
      answer.latest = {
        id: state.latest.id,
        versionName: typeof state.latest.versionName === 'string' ? state.latest.versionName : '',
        versionCode: typeof state.latest.versionCode === 'number' ? state.latest.versionCode : 0
      };
      answer.updateAvailable = true;
      for (var i = 0; i < state.changes.length && answer.changes.length < CHANGES_MAX; i++) {
        var change = state.changes[i];
        if (!change || typeof change !== 'object' || typeof change.versionCode !== 'number') continue;
        answer.changes.push({
          versionName: typeof change.versionName === 'string' ? change.versionName : '',
          versionCode: change.versionCode,
          notes: typeof change.notes === 'string' ? change.notes : ''
        });
      }
    }
    if (state.url) answer.url = state.url;
    return answer;
  }

  /**
   * Run `done` once this layer's config is no older than the notice's own poll would leave it.
   *
   * A read has already ended in this run and recently: at once. Otherwise the layer does the read
   * it would have done anyway -- the same request, the same ETag, joined if one is in the air --
   * and answers when it lands or when the clock runs out, whichever is first. So a game asking in
   * a loop costs the network what the update notice costs it and no more: one read per
   * UPDATE_CHECK_MS. A hidden page asks nothing, for the reason `pollUpdate` gives, and is
   * answered with what is held.
   */
  function whenFresh(done) {
    var hidden = !!document.visibilityState && document.visibilityState !== 'visible';
    if (hidden || (configSettledAt && Date.now() - configSettledAt < UPDATE_CHECK_MS)) {
      done();
      return;
    }
    var finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      done();
    }
    window.setTimeout(finish, ASK_TIMEOUT_MS);
    refreshConfig(applyConfig, 0, finish);
  }

  /** One question from the game. Always a promise, never a rejected one. */
  function ask(message) {
    return new Promise(function (resolve) {
      function answerWith(make) {
        var value = null;
        try {
          value = make();
        } catch (ignored) {
          value = null;
        }
        resolve(value);
      }

      try {
        if (message.q === 'version.current') {
          // Only a read. A game printing its version in a corner has not offered to tell anybody
          // about updates, so nothing about the card changes.
          whenFresh(function () {
            answerWith(currentAnswer);
          });
        } else if (message.q === 'version') {
          // From here on the game is the one telling its player. An automatic card already up
          // comes down; one the game asked for stays.
          gameAsked = true;
          showUpdate();
          whenFresh(function () {
            answerWith(versionAnswer);
          });
        } else if (message.q === 'version.notice') {
          // A game that has the card drawn when it chooses is choosing when its player hears, so
          // this holds the automatic card too. One already up for this build is kept and becomes
          // the game's; it is not taken down to be drawn again. Answered once the card is drawn,
          // which waits for this file to be read again (Restart, above).
          gameAsked = true;
          whenFresh(function () {
            try {
              showRequestedUpdate(function (shown) {
                resolve({ shown: !!shown });
              });
            } catch (ignored) {
              resolve({ shown: false });
            }
          });
        } else if (message.q === 'figures') {
          // Only a read, like `version.current`: nothing about the card or the button changes.
          whenFresh(function () {
            answerWith(figuresAnswer);
          });
        } else {
          resolve(null);
        }
      } catch (ignored) {
        resolve(null);
      }
    });
  }

  /* ---- the layer's own reports, and when to stop sending them -------------------------- */

  /*
   * Play sessions and game events are both reports this layer makes on its own, to two public
   * routes rate-limited as though a stranger held the key -- which one does. The two share how they
   * are sent and what an answer means, and nothing else: each has its own lane, because each route
   * has its own limits.
   *
   * What an answer means:
   *  - 2xx: delivered. Forget it.
   *  - 400, 403, 404: an answer that will not change -- not this shape, switched off, no such key.
   *    Sending it again asks the same question; it is dropped.
   *  - 429: delivered to a server that wants less of it. Kept, and nothing more goes on that route
   *    until the wait it named (`Retry-After`) is over -- or, when it named none, 30 seconds,
   *    doubling to a quarter of an hour.
   *  - anything else, a 5xx or no answer at all: kept. The first in a row may go again at once,
   *    because a dropped connection usually is just that; after that, the same wait as a 429.
   */
  var BACKOFF_MIN_MS = 30 * 1000;
  var BACKOFF_MAX_MS = 15 * 60 * 1000;

  /*
   * A `fetch` has no timeout of its own, so a request with no answer this long after it was made is
   * treated as one that is not coming back, as the config read treats its own: one server that
   * accepted a connection and said nothing must not stop this layer reporting for the rest of a run.
   */
  var SEND_STALL_MS = 60 * 1000;

  /*
   * What a browser lets a page keep alive past its own end: 64 KiB of request bodies in flight at
   * once, across every `keepalive` request the document has made. A request over that is refused
   * outright -- not sent without the flag, refused -- so this layer counts its own and keeps under
   * it. Events leaving with the page stop at 60 KiB, which leaves room for the session heartbeat
   * that goes with them.
   */
  var KEEPALIVE_LIMIT = 64 * 1024 - 512;
  var EVENTS_KEEPALIVE_BUDGET = 60 * 1024;
  var keepaliveBytes = 0;

  /** One route's sending: one request in the air at a time, and how long to wait before the next. */
  function Lane() {
    this.busy = false;
    this.since = 0;
    this.request = 0;
    this.until = 0;
    this.failures = 0;
    this.backoffs = 0;
  }

  /** Backing off: the one rule a page that is going away still honours. */
  Lane.prototype.waiting = function (now) {
    return now < this.until;
  };

  /** Free to send: not backing off, and nothing in the air -- or nothing that is coming back. */
  Lane.prototype.open = function (now) {
    if (this.waiting(now)) return false;
    return !this.busy || now - this.since >= SEND_STALL_MS;
  };

  Lane.prototype.take = function (now) {
    this.busy = true;
    this.since = now;
    this.request += 1;
    return this.request;
  };

  /** True when `mine` is still the request this lane is waiting on, rather than an abandoned one. */
  Lane.prototype.release = function (mine) {
    if (mine !== this.request) return false;
    this.busy = false;
    return true;
  };

  /** The server answered, whatever it said: it is up, so the next failure starts the count again. */
  Lane.prototype.answered = function () {
    this.until = 0;
    this.failures = 0;
    this.backoffs = 0;
  };

  /**
   * Not delivered. `retryAfterMs` is the server's own wait, when it named one; `quick` lets the
   * first failure in a row go again without waiting. True when the caller may try again now.
   */
  Lane.prototype.failed = function (now, retryAfterMs, quick) {
    this.failures += 1;
    if (retryAfterMs === null && quick && this.failures === 1) {
      this.until = 0;
      return true;
    }
    var delay = retryAfterMs !== null
      ? retryAfterMs
      : Math.min(BACKOFF_MIN_MS * Math.pow(2, Math.min(this.backoffs, 10)), BACKOFF_MAX_MS);
    this.backoffs += 1;
    this.until = now + delay;
    return false;
  };

  /** 'ok', 'final', 'wait' (a 429) or 'retry' (anything else) -- the list above, as code. */
  function verdict(status) {
    if (status >= 200 && status < 300) return 'ok';
    if (status === 400 || status === 403 || status === 404) return 'final';
    if (status === 429) return 'wait';
    return 'retry';
  }

  /**
   * The wait a 429 named, in milliseconds, or null. Seconds only: the API sends nothing else, and
   * an HTTP date would be read against this device's clock, which is the clock least worth trusting
   * here. Never longer than the longest wait this layer would choose for itself.
   */
  function retryAfterMs(response) {
    try {
      var value = response && response.headers ? response.headers.get('retry-after') : null;
      if (value === null || value === undefined) return null;
      var text = String(value).replace(/^\s+|\s+$/g, '');
      if (!/^[0-9]+(\.[0-9]+)?$/.test(text)) return null;
      return Math.min(Math.max(Number(text) * 1000, 1000), BACKOFF_MAX_MS);
    } catch (ignored) {
      return null;
    }
  }

  /** Bytes, not characters: the browser's keep-alive limit counts what goes on the wire. */
  function utf8Length(text) {
    var bytes = 0;
    for (var i = 0; i < text.length; i++) {
      var code = text.charCodeAt(i);
      if (code < 0x80) bytes += 1;
      else if (code < 0x800) bytes += 2;
      else if (code >= 0xd800 && code <= 0xdbff) {
        bytes += 4;
        i += 1;
      } else bytes += 3;
    }
    return bytes;
  }

  /**
   * One report, posted. Always a promise, and null instead when `mustKeepAlive` and it will not fit.
   *
   * `text/plain` rather than JSON on purpose: it keeps this a CORS "simple" request, so there is no
   * preflight to make before a `keepalive` send from a page that is going away -- one round trip
   * instead of two, and no question of whether the browser will preflight a request it is only
   * keeping alive. The routes parse the body as JSON whatever it is labelled.
   *
   * Kept alive whenever it fits under `limit` with everything else already in the air; a report
   * from a page that is still on screen goes without the flag when it does not, rather than not at
   * all, and one from a page going away (`mustKeepAlive`) is not sent.
   */
  function postReport(url, body, limit, mustKeepAlive) {
    var size = utf8Length(body);
    var keepalive = keepaliveBytes + size <= limit;
    if (!keepalive && mustKeepAlive) return null;
    if (keepalive) keepaliveBytes += size;

    function settle() {
      if (keepalive) {
        keepaliveBytes = Math.max(0, keepaliveBytes - size);
        keepalive = false;
      }
    }

    var request;
    try {
      request = fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'text/plain;charset=UTF-8' },
        credentials: 'omit',
        keepalive: keepalive,
        body: body
      });
    } catch (failure) {
      settle();
      return Promise.reject(failure);
    }
    return request.then(
      function (response) {
        settle();
        return response;
      },
      function (failure) {
        settle();
        throw failure;
      }
    );
  }

  /* ---- play sessions ----------------------------------------------------------------- */

  /*
   * How long the game is actually played -- the web half of docs/analytics-plan.md section 6, and
   * the same answer the Android layer gives: a session starts when the page is on screen, survives
   * a detour shorter than the grace window, says it is still going once per heartbeat, and ends at
   * the moment the game went away rather than the moment anybody noticed.
   *
   * What it never does: no input, no screen contents, no reading anything of the game's.
   * Timestamps, the build id, and what the browser declares about the device. Nothing else.
   */

  /* ---- sessions: begin -- no placeholders, no DOM, no config: patcher/test/web_sessions.mjs
     evaluates this region alone and holds it to SessionMachineTest.java's cases. */

  /**
   * `SessionMachine.java`, ported: one decider, and the lifecycle only records.
   *
   * A page has one visibility rather than a count of activities, so `show`/`hide` stand in for
   * `onStart`/`onStop`; everything else is the Java, line for line, including the ordering in
   * `poll` that a test caught there first -- a page that comes back *after* the grace window ends
   * the old session at the moment it went away before a new one starts, rather than carrying on
   * with the whole gap counted as play.
   */
  function SessionMachine(graceMs, heartbeatMs) {
    this.graceMs = graceMs;
    this.heartbeatMs = heartbeatMs;
    this.visible = false;
    this.inSession = false;
    this.startedAt = 0;
    this.lastHeartbeatAt = 0;
    this.hiddenAt = null;
    this.endedAt = null;
    /* Whether this session's start has been reported. A session runs whatever the switch says. */
    this.reported = false;
  }

  /*
   * How long after a session really began a switch that comes on may still report it from then.
   * Long enough for the config read at launch to land; short enough that a switch turned on in the
   * middle of somebody's evening never files a session hours back.
   */
  var START_CATCH_UP_MS = 2 * 60 * 1000;

  SessionMachine.prototype.setHeartbeatMs = function (value) {
    if (value > 0) this.heartbeatMs = value;
  };

  SessionMachine.prototype.show = function () {
    this.visible = true;
  };

  /* A second `hidden` without a `visible` between them must not move the moment it went away. */
  SessionMachine.prototype.hide = function (now) {
    if (!this.visible) return;
    this.visible = false;
    this.hiddenAt = now;
  };

  /** 'start', 'heartbeat', 'end' or 'nothing'. Called after every signal and on a timer. */
  SessionMachine.prototype.poll = function (now) {
    if (!this.inSession) {
      if (this.visible) {
        this.inSession = true;
        this.startedAt = now;
        this.lastHeartbeatAt = now;
        this.endedAt = null;
        this.reported = false;
        return 'start';
      }
      return 'nothing';
    }

    if (this.hiddenAt !== null) {
      if (now - this.hiddenAt >= this.graceMs) {
        this.endedAt = this.hiddenAt;
        this.inSession = false;
        this.hiddenAt = null;
        return 'end';
      }
      if (!this.visible) return 'nothing';
      this.hiddenAt = null;
    }

    if (this.visible && now - this.lastHeartbeatAt >= this.heartbeatMs) {
      this.lastHeartbeatAt = now;
      return 'heartbeat';
    }
    return 'nothing';
  };

  /**
   * The start to report now that the switch is on, or null when there is none to report.
   *
   * A session is counted whatever the switch says and reported only while it says on, so the two
   * can disagree about when a session began. Inside START_CATCH_UP_MS of the real start, the
   * switch coming on is the config read at launch catching up, and the session is reported from
   * its real start. Past it, from the moment the switch came on -- which is `now` -- so a switch
   * turned on mid-play never invents the hours before it. A session that ended before that moment
   * was played wholly while off, and is not reported at all.
   */
  SessionMachine.prototype.reportStart = function (now) {
    if (this.reported) return null;
    if (!this.inSession && this.endedAt === null) return null;
    var stamp = now - this.startedAt <= START_CATCH_UP_MS ? this.startedAt : now;
    if (!this.inSession && stamp > this.endedAt) return null;
    this.reported = true;
    return stamp;
  };

  /*
   * Web only: carry on a session the page was already in before it reloaded (`resumeSession`
   * below). The Java has no equivalent, because nothing on Android reloads a process and keeps
   * its state.
   */
  SessionMachine.prototype.resume = function (startedAt, now, reported) {
    this.inSession = true;
    this.startedAt = startedAt;
    this.lastHeartbeatAt = now;
    this.hiddenAt = null;
    this.endedAt = null;
    this.reported = !!reported;
  };

  /* ---- sessions: end */

  /*
   * Where a bundle runs on a Board, observed on hardware (docs/board-api.md, "Origin, visibility
   * and background work"). Nowhere else is a Board: the playground's preview, a desktop browser
   * opening the bundle and a developer's own test page all run from some other origin, and none of
   * them is anybody playing the game.
   */
  var BOARD_HOST = 'appassets.androidplatform.net';

  /* How often the machine is asked what to do. Short against the grace window, which is what it
     has to resolve promptly; it is not the heartbeat. */
  var SESSION_POLL_MS = 5000;

  var sessions = null;
  var sessionId = null;
  var installId = null;

  /** The switch and the interval to report with right now: the cached config's, or the baked. */
  function analyticsConfig() {
    var config = { enabled: ANALYTICS_ENABLED, heartbeatMs: HEARTBEAT_MS };
    var cached = readStorage(CACHE_KEY);
    if (!cached) return config;
    try {
      var block = JSON.parse(cached).analytics;
      if (block && typeof block === 'object') {
        if (typeof block.enabled === 'boolean') config.enabled = block.enabled;
        if (typeof block.heartbeatSeconds === 'number' && block.heartbeatSeconds > 0) {
          config.heartbeatMs = block.heartbeatSeconds * 1000;
        }
      }
    } catch (ignored) {
      // A corrupt cache says nothing; the baked values stand.
    }
    return config;
  }

  /** A v4 UUID, which is the shape the ingest route takes for both ids. */
  function uuid() {
    var cryptoApi = window.crypto;
    if (cryptoApi && typeof cryptoApi.randomUUID === 'function') return cryptoApi.randomUUID();
    var bytes = [];
    if (cryptoApi && typeof cryptoApi.getRandomValues === 'function') {
      bytes = Array.prototype.slice.call(cryptoApi.getRandomValues(new Uint8Array(16)));
    } else {
      for (var i = 0; i < 16; i++) bytes.push(Math.floor(Math.random() * 256));
    }
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    var hex = bytes.map(function (b) {
      return (b < 16 ? '0' : '') + b.toString(16);
    }).join('');
    return (
      hex.slice(0, 8) + '-' + hex.slice(8, 12) + '-' + hex.slice(12, 16) + '-' +
      hex.slice(16, 20) + '-' + hex.slice(20)
    );
  }

  /*
   * A random id per copy of this game, kept until its storage is cleared. Anonymous by
   * construction. Keyed by the game's ingest key for the reason the config cache is keyed by
   * build: if every web app on a Board shares one storage, an unkeyed id would make two games one
   * install.
   */
  function sessionInstallId() {
    var key = 'boardflight.analytics.install.' + INGEST_KEY;
    var existing = readStorage(key);
    if (existing && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(existing)) {
      return existing;
    }
    var minted = uuid();
    writeStorage(key, minted);
    return minted;
  }

  /**
   * What the browser declares about the device, trimmed to the ingest route's limits. Stored as-is
   * and trusted for nothing, exactly like the Android layer's `Build.MODEL`.
   */
  function sessionMeta(at) {
    // Minutes *ahead* of UTC, the Android layer's sign. `getTimezoneOffset` is the other way round.
    var meta = { tzOffsetMin: -new Date(at).getTimezoneOffset() };
    var agent = String(navigator.userAgent || '');
    var android = /Android ([0-9][0-9.]*)/.exec(agent);
    if (android) meta.osVersion = ('Android ' + android[1]).slice(0, 64);
    var model = /Android [^;)]*; ([^;)]+?)(?: Build\/[^;)]*)?[;)]/.exec(agent);
    if (model && model[1] !== 'wv') meta.deviceModel = model[1].slice(0, 64);
    if (navigator.language) meta.locale = String(navigator.language).slice(0, 32);
    return meta;
  }

  /*
   * What has not been delivered yet, per session: its `start`, its `end`, and only its latest
   * `heartbeat` -- a heartbeat says "still going at this moment", and a newer one says everything
   * an older one did. Oldest session first, and at most SESSION_PENDING_MAX of them: a Board that
   * has been offline for eight sessions loses the oldest one's last words, and nothing else.
   *
   * A session's pending events go together, as one request, whenever that session next reports;
   * sessions with something pending go one at a time, each answered before the next. A session
   * nobody delivers anything for is still closed by the server's stale sweep at its last heartbeat,
   * and a heartbeat or end that arrives after the sweep extends it again -- so delivering late is
   * always better than not delivering.
   */
  var SESSION_PENDING_MAX = 8;
  var sessionOutbox = [];
  var sessionLane = new Lane();

  /* Where a page that reloads finds the session it was in (`resumeSession`). */
  var SESSION_STATE_KEY = 'boardflight.analytics.session.' + INGEST_KEY;

  function queueSession(id, type, at, endReason) {
    if (!id) return;
    var entry = null;
    for (var i = 0; i < sessionOutbox.length; i++) {
      if (sessionOutbox[i].id === id) entry = sessionOutbox[i];
    }
    if (!entry) {
      entry = { id: id, start: null, heartbeat: null, end: null };
      sessionOutbox.push(entry);
      if (sessionOutbox.length > SESSION_PENDING_MAX) {
        sessionOutbox.splice(0, sessionOutbox.length - SESSION_PENDING_MAX);
      }
    }
    var event = { type: type, at: at };
    if (endReason) event.endReason = endReason;
    entry[type] = event;
  }

  function pendingOf(entry) {
    var events = [];
    if (entry.start) events.push(entry.start);
    if (entry.heartbeat) events.push(entry.heartbeat);
    if (entry.end) events.push(entry.end);
    return events;
  }

  function forgetSession(entry) {
    for (var i = 0; i < sessionOutbox.length; i++) {
      if (sessionOutbox[i] === entry) {
        sessionOutbox.splice(i, 1);
        return;
      }
    }
  }

  /**
   * Send the oldest session's pending events, if this route is free to send.
   *
   * The whole session's identity rides every request, not only the one with `start` in it: a
   * heartbeat can arrive before its start, and the row it creates has columns nothing else could
   * fill. `sentAt` is this device's clock as the request leaves -- made again for every attempt --
   * so the server can tell how wrong that clock is and move every `at` in it by as much.
   */
  function deliverSessions() {
    var now = Date.now();
    if (!sessionLane.open(now)) return;

    var entry = null;
    var events = null;
    for (var i = 0; i < sessionOutbox.length && !entry; i++) {
      var pending = pendingOf(sessionOutbox[i]);
      if (pending.length) {
        entry = sessionOutbox[i];
        events = pending;
      }
    }
    if (!entry) return;

    var body = JSON.stringify({
      key: INGEST_KEY,
      buildId: BUILD_ID,
      sessionId: entry.id,
      installId: installId,
      platform: 'web',
      meta: sessionMeta(events[0].at),
      events: events,
      sentAt: now
    });
    var mine = sessionLane.take(now);
    postReport(ANALYTICS_URL, body, KEEPALIVE_LIMIT, false).then(
      function (response) {
        sessionAnswered(mine, entry, events, response.status, retryAfterMs(response));
      },
      function () {
        sessionAnswered(mine, entry, events, 0, null);
      }
    );
  }

  function sessionAnswered(mine, entry, events, status, waitMs) {
    try {
      var current = sessionLane.release(mine);
      var outcome = status ? verdict(status) : 'retry';
      if (outcome === 'ok') {
        // Only what was sent: a newer heartbeat that took the slot meanwhile is still to go.
        for (var i = 0; i < events.length; i++) {
          if (entry[events[i].type] === events[i]) entry[events[i].type] = null;
        }
        if (!pendingOf(entry).length) forgetSession(entry);
        sessionLane.answered();
      } else if (outcome === 'final') {
        forgetSession(entry);
        sessionLane.answered();
      } else if (outcome === 'wait') {
        sessionLane.failed(Date.now(), waitMs, false);
        return;
      } else if (!sessionLane.failed(Date.now(), null, true)) {
        return;
      }
      if (current) deliverSessions();
    } catch (ignored) {
      // Nothing about analytics is worth an exception in somebody's game.
    }
  }

  /** The start, once the switch is on: at its real moment, or at this one (`reportStart`). */
  function reportStart(now) {
    var stamp = sessions.reportStart(now);
    if (stamp !== null) queueSession(sessionId, 'start', stamp, null);
  }

  /**
   * Ask the machine what happened, and report it. The only place a session's state is decided.
   *
   * A session is counted whatever the switch says, and that includes its id: it is minted at the
   * start and cleared at the end either way, so a switch that comes on mid-session reports the
   * session that is really going on, and a heartbeat can never extend one that ended while off.
   * Only the reporting waits for the switch. Re-read every time, so the kill switch -- and
   * switching it back on -- lands inside a session.
   */
  function driveSessions(now) {
    var config = analyticsConfig();
    sessions.setHeartbeatMs(config.heartbeatMs);

    var action = sessions.poll(now);
    if (action === 'start') sessionId = uuid();
    if (config.enabled && sessionId) reportStart(now);

    if (action === 'heartbeat') {
      if (config.enabled && sessions.reported) queueSession(sessionId, 'heartbeat', now, null);
    } else if (action === 'end') {
      // When the page went away, not when the timer noticed.
      if (config.enabled && sessions.reported) {
        queueSession(sessionId, 'end', sessions.endedAt, 'background');
      }
      // An attempt still open when the session ends was abandoned: say so, before the id goes.
      closeOpenAttempts(sessions.endedAt);
      sessionId = null;
    }

    keepSessionState(now);
    deliverSessions();
  }

  /*
   * The session this page is in, kept where a reload finds it: `sessionStorage`, which on a Board
   * keeps what a page wrote across that page's own `location.reload()` and is empty at the start of
   * every launch (docs/board-api.md, "Launch, update, storage and quit, measured"). So a reload
   * carries the play on; a Board launching the game again -- even over itself -- starts a new
   * session, because nothing at all survives a launch, and the old one is closed by the server's
   * sweep at its last heartbeat. Off a Board this does nothing that matters, and where the store
   * throws or forgets it does nothing at all.
   */
  function readSessionState() {
    try {
      var saved = JSON.parse(window.sessionStorage.getItem(SESSION_STATE_KEY) || 'null');
      if (
        saved && typeof saved.id === 'string' &&
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(saved.id) &&
        typeof saved.startedAt === 'number' && typeof saved.seenAt === 'number'
      ) {
        return saved;
      }
    } catch (ignored) {
      // No store, or nothing sensible in it: there is nothing to carry on.
    }
    return null;
  }

  function writeSessionState(state) {
    try {
      if (state) window.sessionStorage.setItem(SESSION_STATE_KEY, JSON.stringify(state));
      else window.sessionStorage.removeItem(SESSION_STATE_KEY);
    } catch (ignored) {
      // A reload then starts a new session, which is what every reload did before this.
    }
  }

  /* `seenAt` is the last moment the page was known to be on screen in this session. */
  function keepSessionState(now) {
    if (!sessionId || !sessions.inSession) {
      writeSessionState(null);
      return;
    }
    writeSessionState({
      id: sessionId,
      startedAt: sessions.startedAt,
      seenAt: sessions.visible || sessions.hiddenAt === null ? now : sessions.hiddenAt,
      reported: sessions.reported
    });
  }

  /**
   * A page that was in a session before it reloaded. Back inside the grace: the same session, its
   * start said again and a heartbeat for now -- whatever the page that went away had not delivered
   * went with it, and the server takes a start twice without minding. Gone longer: that session
   * ended when the page was last seen, and a new one starts as on any load.
   */
  function resumeSession(now) {
    var saved = readSessionState();
    if (!saved) return;
    var enabled = analyticsConfig().enabled;
    if (now - saved.seenAt < RESUME_GRACE_MS) {
      sessionId = saved.id;
      sessions.resume(saved.startedAt, now, saved.reported === true);
      if (enabled && sessions.reported) {
        queueSession(sessionId, 'start', saved.startedAt, null);
        queueSession(sessionId, 'heartbeat', now, null);
      }
      return;
    }
    if (enabled && saved.reported === true) {
      queueSession(saved.id, 'end', saved.seenAt, 'background');
    }
    writeSessionState(null);
  }

  function onVisibility() {
    try {
      var now = Date.now();
      if (document.visibilityState === 'hidden') {
        sessions.hide(now);
        /*
         * A heartbeat stamped with the moment the page went away. The session is not over -- the
         * player may be back inside the grace -- but if Board freezes or tears the page down before
         * the grace runs out, no end will ever be sent, and the server's stale sweep closes a
         * session at its last heartbeat. This makes that heartbeat the right moment rather than
         * one up to an interval earlier.
         */
        if (sessions.inSession && sessionId && analyticsConfig().enabled) {
          reportStart(now);
          if (sessions.reported) queueSession(sessionId, 'heartbeat', now, null);
        }
      } else {
        sessions.show();
      }
      driveSessions(now);
    } catch (ignored) {
      // Same rule as every other entry point.
    }
  }

  /**
   * Start counting, if this build is meant to and this is a Board.
   *
   * The baked flag OR the cached one, never the cached one alone: a cache written before the switch
   * was flipped must not stop a build that was patched to report from ever starting
   * (docs/analytics-plan.md section 14.25). A build patched without sessions, with nothing cached
   * saying otherwise, never adds a listener or a timer.
   */
  function startSessions() {
    if (!ANALYTICS_URL || !window.location || window.location.hostname !== BOARD_HOST) return;
    if (!ANALYTICS_ENABLED && !analyticsConfig().enabled) return;

    installId = installId || sessionInstallId();
    sessions = new SessionMachine(RESUME_GRACE_MS, analyticsConfig().heartbeatMs);
    var now = Date.now();
    resumeSession(now);
    if (document.visibilityState !== 'hidden') {
      sessions.show();
    } else if (sessions.inSession) {
      // Reloaded behind something else: the session carries on, and the grace starts now.
      sessions.show();
      sessions.hide(now);
    }

    document.addEventListener('visibilitychange', onVisibility);
    window.setInterval(function () {
      try {
        driveSessions(Date.now());
      } catch (ignored) {
        // Same rule.
      }
    }, SESSION_POLL_MS);
    driveSessions(now);
  }

  /* ---- game events -------------------------------------------------------------------- */

  /*
   * What this layer does with a game's own events. They arrive through the queue -- the one place
   * a game's code calls this layer, installed at the bottom of this file (`installSink`) -- and
   * only on a build that collects them: with events off the sink takes the push and drops it.
   *
   * What it does with an event, and nothing else:
   *  - numbers it (`seq`, per install, kept across restarts), because the server orders a device's
   *    events by it and trusts the clock for nothing;
   *  - replaces a Board player's id with a one-way code: SHA-256 of the game's salt and the id for
   *    a profile, of the session and the id for a guest (whose id Board renews every session), and
   *    nothing for an AI. The raw id never reaches the queue that is sent. A device without
   *    `crypto.subtle` sends the seat without a code rather than the id;
   *  - remembers which play session it happened in (`_s`, never sent as such): an event belongs
   *    to the session it happened in, not to whichever one is on when it is sent;
   *  - batches: every EVENTS_FLUSH_MS, at EVENTS_FLUSH_AT events, and when the page is hidden.
   *    A request carries one session's events, at most EVENTS_MAX_BATCH of them; a flush sends
   *    what was queued when it began page after page, each answered before the next;
   *  - keeps what it could not send, up to EVENTS_QUEUE_MAX, for later -- the server stores
   *    nothing twice, so sending again is safe -- and counts what it had to throw away to stay
   *    under that (`dropped`), so a game that outruns its queue is a number on the Events tab
   *    rather than a silence.
   *
   * It never reads the game's state, screen or input, and never sends a value the game did not
   * pass in (docs/game-events-plan.md section 7.4).
   */
  var EVENTS_QUEUE_PREFIX = 'boardflight.events.queue.';
  var EVENTS_QUEUE_KEY = EVENTS_QUEUE_PREFIX + BUILD_ID;
  var EVENTS_SEQ_KEY = 'boardflight.events.seq.' + INGEST_KEY;
  var EVENT_ACTORS = { profile: true, guest: true, ai: true };

  /*
   * A queue: its storage key, the build its events were collected under, the events in `seq`
   * order, how many it threw away since the server last took a request (`dropped`), and how many of
   * those a request in the air is already reporting (`carried`).
   *
   * This build's, and -- in `olderQueues` -- any other build's this storage still holds: the key
   * names a build, so after an update an older build's unsent events would otherwise never be read
   * again. They go under their own build id. On a Board nothing in this storage outlives a launch,
   * so there they are only ever this launch's; a browser that keeps its storage keeps them longer.
   */
  var eventsQueue = { key: EVENTS_QUEUE_KEY, buildId: BUILD_ID, events: [], dropped: 0, carried: 0 };
  var olderQueues = [];
  var eventsLane = new Lane();
  /* Events in a request with no answer yet, by queue key and seq: never put in a second one. */
  var eventsInAir = {};
  /* Undefined until the SDK says which channel the build was stamped with (section 6.4). */
  var eventsStamp;
  /* Attempts the SDK opened and has not ended, by its attempt id: the start, and when. */
  var openAttempts = {};
  /* Attempts this layer closed as quit at a session's end; a late end for one is dropped. */
  var closedAttempts = {};

  /** The switch to send with right now: the cached config's, or the baked one. */
  function eventsEnabledNow() {
    var enabled = EVENTS_ENABLED;
    var cached = readStorage(CACHE_KEY);
    if (!cached) return enabled;
    try {
      var block = JSON.parse(cached).events;
      if (block && typeof block.enabled === 'boolean') enabled = block.enabled;
    } catch (ignored) {
      // A corrupt cache says nothing; the baked value stands.
    }
    return enabled;
  }

  function nextEventSeq() {
    var seq = Number(readStorage(EVENTS_SEQ_KEY) || 0);
    if (!(seq >= 0)) seq = 0;
    seq += 1;
    writeStorage(EVENTS_SEQ_KEY, String(seq));
    return seq;
  }

  function sha256Hex(text) {
    var cryptoApi = window.crypto;
    if (!cryptoApi || !cryptoApi.subtle || typeof TextEncoder === 'undefined') return Promise.resolve(null);
    return cryptoApi.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(function (buffer) {
      var bytes = new Uint8Array(buffer);
      var hex = '';
      for (var i = 0; i < bytes.length; i++) hex += (bytes[i] < 16 ? '0' : '') + bytes[i].toString(16);
      return hex;
    });
  }

  /** `{ id, type, seat }` from the SDK to `{ k, t, s }` on the wire. Never the id itself. */
  function seatOf(player) {
    if (!player || typeof player !== 'object') return Promise.resolve(null);
    var type = EVENT_ACTORS[player.type] ? player.type : 'profile';
    var seat = { t: type };
    if (typeof player.seat === 'number' && player.seat >= 0 && player.seat <= 15 && player.seat % 1 === 0) {
      seat.s = player.seat;
    }
    if (type === 'ai' || typeof player.id !== 'string' || !player.id) return Promise.resolve(seat);
    var input = type === 'guest' ? (sessionId || installId || '') + ':' + player.id : EVENTS_SALT + ':' + player.id;
    return sha256Hex(input).then(
      function (hex) {
        if (hex) seat.k = hex;
        return seat;
      },
      function () {
        return seat;
      }
    );
  }

  function removeStorage(key) {
    delete MEMORY[key];
    try {
      window.localStorage.removeItem(key);
    } catch (ignored) {
      // Then it is read again next time, and sent again: the server stores nothing twice.
    }
  }

  /* A queue as it was kept: an array from a layer older than `dropped`, an object since. */
  function readQueue(raw) {
    var kept = null;
    try {
      kept = JSON.parse(raw || 'null');
    } catch (ignored) {
      // A corrupt store costs what was in it.
      return null;
    }
    var events = Object.prototype.toString.call(kept) === '[object Array]' ? kept : kept && kept.events;
    if (Object.prototype.toString.call(events) !== '[object Array]') return null;
    var valid = [];
    for (var i = 0; i < events.length; i++) {
      var event = events[i];
      if (event && typeof event.seq === 'number' && typeof event.name === 'string') valid.push(event);
    }
    valid.sort(function (a, b) {
      return a.seq - b.seq;
    });
    var dropped = kept && typeof kept.dropped === 'number' && kept.dropped > 0 ? Math.floor(kept.dropped) : 0;
    return { events: valid, dropped: dropped };
  }

  function keepEvents(queue) {
    if (queue !== eventsQueue && !queue.events.length) {
      // An older build's queue, all delivered or refused: nothing left of it to read again.
      removeStorage(queue.key);
      return;
    }
    writeStorage(queue.key, JSON.stringify({ events: queue.events, dropped: queue.dropped }));
  }

  function enqueueEvent(wire) {
    var events = eventsQueue.events;
    events.push(wire);
    // Hashing finishes in its own time, so an AI seat (nothing to hash) can overtake a profile.
    // The server orders by seq either way; keeping the queue in that order keeps batches honest.
    events.sort(function (a, b) {
      return a.seq - b.seq;
    });
    if (events.length > EVENTS_QUEUE_MAX) {
      // The oldest go, and the next request the server takes says how many.
      var over = events.length - EVENTS_QUEUE_MAX;
      events.splice(0, over);
      eventsQueue.dropped += over;
    }
    if (events.length >= EVENTS_FLUSH_AT) {
      try {
        flushEvents(false);
      } catch (ignored) {
        // Kept; the timer's flush tries again. Nothing about it is worth an error in the game.
      }
    }
  }

  /** One event from the game, numbered and made safe to send. */
  function acceptEvent(entry) {
    if (!entry || typeof entry !== 'object' || typeof entry.name !== 'string') return;
    if (entry.stamp !== undefined) eventsStamp = entry.stamp;

    var aid = typeof entry.aid === 'number' ? entry.aid : null;
    if (aid !== null && entry.phase !== 'start' && closedAttempts[aid]) return;

    var wire = {
      seq: nextEventSeq(),
      at: typeof entry.at === 'number' ? Math.floor(entry.at) : Date.now(),
      name: entry.name,
      props: entry.props && typeof entry.props === 'object' ? entry.props : {}
    };
    if (typeof entry.phase === 'string') wire.phase = entry.phase;
    if (typeof entry.durationMs === 'number') wire.durationMs = Math.max(0, Math.floor(entry.durationMs));
    if (typeof entry.attempt === 'number') wire.attempt = entry.attempt;
    if (entry.ctx && typeof entry.ctx === 'object') wire.ctx = entry.ctx;
    // The session it happened in, for the request it goes in; taken off before it is sent. None
    // yet -- the game's first events, pushed before the page counted as played -- is the session
    // that is on when it is sent.
    if (sessionId) wire._s = sessionId;

    if (aid !== null) {
      if (entry.phase === 'start') openAttempts[aid] = { entry: entry, at: wire.at };
      else delete openAttempts[aid];
    }

    seatOf(entry.player).then(
      function (seat) {
        if (seat) wire.player = seat;
        enqueueEvent(wire);
      },
      function () {
        enqueueEvent(wire);
      }
    );
  }

  /** Every attempt still open, ended as `quit` at the moment the session ended. */
  function closeOpenAttempts(at) {
    for (var aid in openAttempts) {
      if (!Object.prototype.hasOwnProperty.call(openAttempts, aid)) continue;
      var open = openAttempts[aid];
      delete openAttempts[aid];
      closedAttempts[aid] = true;
      acceptEvent({
        name: open.entry.name,
        at: at,
        phase: 'quit',
        player: open.entry.player,
        attempt: open.entry.attempt,
        ctx: open.entry.ctx,
        props: open.entry.props,
        durationMs: Math.max(0, at - open.at)
      });
    }
  }

  /** Whether an event of `queue` is in a request with no answer yet. */
  function inAir(queue, event) {
    return eventsInAir[queue.key + ':' + event.seq] === true;
  }

  /*
   * The session an event goes under. Its own, when it had one; one queued before any session --
   * this build's, waiting for the page to count as played -- the session on now; an older build's
   * that never said, none.
   */
  function eventSession(queue, event) {
    if (typeof event._s === 'string') return event._s;
    return queue === eventsQueue ? sessionId : null;
  }

  /**
   * The next request's worth of `queue`: its oldest event not already in the air, and the ones of
   * the same session after it, up to a batch. With `upTo`, only events numbered no higher -- what
   * was queued when the flush began, so a game still pushing cannot keep one flush going forever.
   */
  function pageOf(queue, upTo) {
    var events = [];
    var session = null;
    for (var i = 0; i < queue.events.length && events.length < EVENTS_MAX_BATCH; i++) {
      var event = queue.events[i];
      if (upTo !== null && event.seq > upTo) break;
      if (inAir(queue, event)) continue;
      var own = eventSession(queue, event);
      if (!events.length) session = own;
      else if (own !== session) continue;
      events.push(event);
    }
    return events.length ? { queue: queue, events: events, sessionId: session } : null;
  }

  /* Older builds' events first: they are older. */
  function nextEventPage(upTo) {
    for (var i = 0; i < olderQueues.length; i++) {
      var older = pageOf(olderQueues[i], null);
      if (older) return older;
    }
    return pageOf(eventsQueue, upTo);
  }

  /**
   * A page's body. Everything starting `_` is this layer's and stays here. The channel stamp is
   * only ever this build's, so an older build's events go without one rather than with the wrong
   * one. `dropped` rides one request at a time per queue, so concurrent pages never count a loss
   * twice; `sentAt` is this device's clock as the request leaves (see `deliverSessions`).
   */
  function eventBody(page, now, dropped) {
    var events = [];
    for (var i = 0; i < page.events.length; i++) {
      var wire = {};
      for (var field in page.events[i]) {
        if (Object.prototype.hasOwnProperty.call(page.events[i], field) && field.charAt(0) !== '_') {
          wire[field] = page.events[i][field];
        }
      }
      events.push(wire);
    }
    var body = {
      key: INGEST_KEY,
      buildId: page.queue.buildId,
      installId: installId,
      platform: 'web',
      events: events,
      sentAt: now
    };
    if (page.sessionId) body.sessionId = page.sessionId;
    if (page.queue === eventsQueue && eventsStamp !== undefined) body.channelStamp = eventsStamp;
    if (dropped > 0) body.dropped = Math.min(dropped, 1000000);
    return JSON.stringify(body);
  }

  /**
   * Post one page, and settle it when the answer comes: `done(outcome)` with `verdict`'s word, or
   * 'retry' for no answer. False, and nothing sent, when it had to be kept alive and would not fit.
   */
  function sendEventPage(page, now, mustKeepAlive, done) {
    var queue = page.queue;
    var dropped = Math.max(0, queue.dropped - queue.carried);
    var body = eventBody(page, now, dropped);
    var request = postReport(EVENTS_URL, body, EVENTS_KEEPALIVE_BUDGET, mustKeepAlive);
    if (!request) return false;

    for (var i = 0; i < page.events.length; i++) eventsInAir[queue.key + ':' + page.events[i].seq] = true;
    queue.carried += dropped;

    function settle(status, waitMs) {
      try {
        settled(status ? verdict(status) : 'retry', waitMs);
      } catch (ignored) {
        // Same rule as every other entry point.
      }
    }

    function settled(outcome, waitMs) {
      for (var j = 0; j < page.events.length; j++) delete eventsInAir[queue.key + ':' + page.events[j].seq];
      queue.carried = Math.max(0, queue.carried - dropped);

      if (outcome === 'ok' || outcome === 'final') {
        // Stored, or refused for good: either way these are done with. A refusal does not say the
        // queue overflowed any less, so the count waits for a request the server takes.
        var sent = {};
        for (var k = 0; k < page.events.length; k++) sent[page.events[k].seq] = true;
        queue.events = queue.events.filter(function (event) {
          return !sent[event.seq];
        });
        if (outcome === 'ok') queue.dropped = Math.max(0, queue.dropped - dropped);
        eventsLane.answered();
        if (queue !== eventsQueue && !queue.events.length) {
          olderQueues = olderQueues.filter(function (other) {
            return other !== queue;
          });
        }
      } else if (outcome === 'wait') {
        eventsLane.failed(Date.now(), waitMs, false);
      } else {
        // The first in a row is tried again by the next flush; after that, the lane waits.
        eventsLane.failed(Date.now(), null, true);
      }
      keepEvents(queue);
      done(outcome);
    }

    request.then(
      function (response) {
        settle(response.status, retryAfterMs(response));
      },
      function () {
        settle(0, null);
      }
    );
    return true;
  }

  /**
   * The flush's pages, one by one: each answered before the next is sent, until every event that
   * was queued when the flush began has gone, an answer is anything but a 2xx, or the lane starts
   * waiting. A queue that filled up again meanwhile is the next flush's.
   */
  function sendEventPages(upTo) {
    var now = Date.now();
    if (!eventsLane.open(now)) return;
    var page = nextEventPage(upTo);
    if (!page) return;
    var mine = eventsLane.take(now);
    var sent = sendEventPage(page, now, false, function (outcome) {
      try {
        if (!eventsLane.release(mine) || outcome !== 'ok') return;
        if (nextEventPage(upTo)) sendEventPages(upTo);
        else if (eventsQueue.events.length >= EVENTS_FLUSH_AT) flushEvents(false);
      } catch (ignored) {
        // Same rule as every other entry point.
      }
    });
    if (!sent) eventsLane.release(mine);
  }

  /**
   * The page is going away, and there may be no later -- the visibility send is the one analytics
   * section 13 Q3 proved is delivered from a backgrounded Board page. So every page at once rather
   * than one by one, each kept alive, for as many as the browser will keep alive
   * (EVENTS_KEEPALIVE_BUDGET); the rest stay queued for the next flush, if there is one.
   */
  function sendLeavingPages(now) {
    for (var guard = 0; guard < 64; guard++) {
      var page = nextEventPage(null);
      if (!page || !sendEventPage(page, now, true, function () {})) return;
    }
  }

  /**
   * Send what is queued. `leaving` is the page being hidden. Nothing goes while the lane waits on
   * the server, not even then: a server that asked for less gets less.
   */
  function flushEvents(leaving) {
    if (!eventsQueue.events.length && !olderQueues.length) return;
    if (!eventsEnabledNow()) {
      // The kill switch, inside the config TTL: what was collected under it is dropped, not sent.
      // An older build's queue is not this build's to drop; it waits for the switch.
      eventsQueue.events = [];
      keepEvents(eventsQueue);
      return;
    }
    var now = Date.now();
    if (eventsLane.waiting(now)) return;
    if (leaving) {
      sendLeavingPages(now);
      return;
    }
    var events = eventsQueue.events;
    sendEventPages(events.length ? events[events.length - 1].seq : 0);
  }

  /* Every other build's queue this storage holds -- see `olderQueues`. */
  function findOlderQueues() {
    var keys = [];
    try {
      var store = window.localStorage;
      for (var i = 0; i < store.length; i++) keys.push(store.key(i));
    } catch (ignored) {
      // A store that cannot be listed has nothing to find in it.
    }
    var found = [];
    for (var j = 0; j < keys.length; j++) {
      var key = keys[j];
      if (typeof key !== 'string' || key.indexOf(EVENTS_QUEUE_PREFIX) !== 0 || key === EVENTS_QUEUE_KEY) continue;
      var build = key.slice(EVENTS_QUEUE_PREFIX.length);
      if (!/^[0-9A-Za-z_-]{1,64}$/.test(build)) continue;
      var kept = readQueue(readStorage(key));
      if (!kept || !kept.events.length) {
        removeStorage(key);
        continue;
      }
      found.push({
        key: key,
        buildId: build,
        events: kept.events.slice(-EVENTS_QUEUE_MAX),
        dropped: kept.dropped + Math.max(0, kept.events.length - EVENTS_QUEUE_MAX),
        carried: 0
      });
    }
    return found;
  }

  /* Whether this build collects events here. Until `startEvents` says so, the sink drops them. */
  var collectingEvents = false;

  /**
   * Start collecting, if this build collects events and this is a Board. Run at once, not on
   * DOMContentLoaded: the game's bundle may push its first event before then.
   *
   * The baked flag OR the cached one, as sessions start (analytics-plan section 14.25). Off and
   * nothing cached saying on: no timer, no listener, and every event the sink is handed is dropped
   * on the spot -- which is what "events are off" has always meant on the wire.
   */
  function startEvents() {
    if (!EVENTS_URL || !window.location || window.location.hostname !== BOARD_HOST) return;
    if (!EVENTS_ENABLED && !eventsEnabledNow()) return;

    installId = installId || sessionInstallId();
    var kept = readQueue(readStorage(EVENTS_QUEUE_KEY));
    if (kept) {
      eventsQueue.events = kept.events.slice(-EVENTS_QUEUE_MAX);
      eventsQueue.dropped = kept.dropped + Math.max(0, kept.events.length - EVENTS_QUEUE_MAX);
    }
    olderQueues = findOlderQueues();
    collectingEvents = true;

    window.setInterval(function () {
      try {
        flushEvents(false);
      } catch (ignored) {
        // Same rule as every other entry point.
      }
    }, EVENTS_FLUSH_MS);
    document.addEventListener('visibilitychange', function () {
      try {
        if (document.visibilityState === 'hidden') flushEvents(true);
      } catch (ignored) {
        // Same rule.
      }
    });

    // An older build's events go now, page by page; this build's wait for the first flush, by when
    // the page is in a session they can join.
    if (olderQueues.length && eventsEnabledNow()) sendEventPages(0);
  }

  try {
    startEvents();
  } catch (ignored) {
    // A layer that cannot collect events still draws its button and counts its sessions.
  }

  /* ---- moment: begin -- one function, no placeholders and nothing of this layer's: the
     playground's dev sink and the dashboard's Preview run this section as it is ---------- */

  /**
   * The unlock moment (docs/achievements-plan.md section 7.4): BoardFlight's purple tile lifts off
   * the grid, turns over and lands as the achievement, with the one sound every BoardFlight game
   * makes then. Nobody can turn it off, restyle it or replace it, and no game draws its own.
   *
   * **One web renderer** (section 7.4.6). It is written once, here, and three things run this one
   * section: this layer on a Board, the playground's dev sink in the preview, and the dashboard's
   * Preview button -- `packages/shared/src/unlock-moment-renderer.ts` is generated from it, and a
   * test fails when the two differ. So it reaches nothing outside itself: every number is the
   * spec's (`packages/shared/src/unlock-moment.ts`), handed in as `spec`, and everything it draws
   * with is handed in as `options`:
   *
   *   var moment = UnlockMoment(spec, {
   *     root: function () { return shadowRoot; },  // where to draw; null draws nothing
   *     sounds: { unlocked: base64, rare: ..., ultra: ..., mastered: ... },  // null is silent
   *     contentType: 'audio/mp4',
   *     side: function () { return 'right'; },     // or 'left', clear of the feedback button
   *     fonts: { display: "...", text: "..." }
   *   });
   *   moment.show({ id, name, points, tier, icon, rarity, guest });
   *   moment.hold(); moment.release(); moment.sound(false); moment.clear();
   *
   * What it promises (section 7.4.5, 7.4.7):
   *
   *  - **Never in the way.** `pointer-events: none` on everything, `role=status` and
   *    `aria-live=polite`, nothing focusable. It takes no touch from the game.
   *  - **One card at a time**, `burst.gapMs` apart while more are waiting. The first of a burst
   *    plays at its tier with its sound -- the burst's rarest goes first -- the next two are silent
   *    and plain, and then one card says how many more.
   *  - **Held when the game asks.** Cards that arrive while held wait, and play in order on release;
   *    a hold lets go by itself after `holdMaxMs`.
   *  - **The sound's hit on the impact frame**, scheduled for it; later than `sound.lateMs` past
   *    impact the card plays silently, and it never waits for the sound. Silent after
   *    `sound(false)`, and it never touches any other audio on the page.
   *  - **No flashing**: the ring and the shimmer are each one sweep. **Reduced motion** fades the
   *    card in with the icon already in place, and the sound still plays.
   *
   * Drawn with the Web Animations API, every animation of a card started at once with its own
   * delay, so `frame(t)` can stop a card at any time on its timeline -- which is how its frames are
   * compared with the spec's key times. Where the page has no `animate`, the card simply appears.
   */
  function UnlockMoment(spec, options) {
    var T = spec.time;
    var M = spec.mark;
    var C = spec.card;
    var K = spec.color;
    var TIER_RANK = { unlocked: 0, rare: 1, ultra: 2, mastered: 3 };

    var queue = [];
    var current = null;
    /* When the last card left the screen, on the page's clock: a card after a quiet gap starts a burst. */
    var lastEnded = -1e12;
    var inBurst = 0;
    var held = false;
    var heldTimer = null;
    var soundOn = true;
    var audio = null;
    var stage = null;
    var stageRoot = null;

    var now =
      typeof performance !== 'undefined' && performance && typeof performance.now === 'function'
        ? function () {
            return performance.now();
          }
        : function () {
            return Date.now();
          };

    function hex(color) {
      // `#RRGGBBAA` is CSS already; nothing to convert. Kept as a function so every colour this
      // draws passes through one place.
      return String(color);
    }

    function cubic(points) {
      return 'cubic-bezier(' + points.join(', ') + ')';
    }

    /*
     * Material's spatial spring, sampled into `linear()` where the browser takes it, and its
     * nearest cubic where it does not: x(t) = 1 - e^(-z w t) (cos(wd t) + z / sqrt(1 - z^2) sin(wd t)).
     */
    var springMs = 0;
    var springEase = cubic(spec.ease);
    (function () {
      var zeta = spec.spring.damping;
      var omega = Math.sqrt(spec.spring.stiffness);
      var damped = omega * Math.sqrt(1 - zeta * zeta);
      // Settled where the envelope e^(-z w t) falls below the spec's `settle`.
      var seconds = -Math.log(spec.spring.settle) / (zeta * omega);
      springMs = Math.round(seconds * 1000);
      var count = spec.spring.samples;
      var steps = [];
      for (var i = 0; i <= count; i++) {
        var t = (seconds * i) / count;
        var x = 1 - Math.exp(-zeta * omega * t) * (Math.cos(damped * t) + (zeta / Math.sqrt(1 - zeta * zeta)) * Math.sin(damped * t));
        steps.push(Math.round(x * 10000) / 10000);
      }
      steps[count] = 1;
      try {
        if (typeof CSS !== 'undefined' && CSS.supports && CSS.supports('animation-timing-function', 'linear(0, 1)')) {
          springEase = 'linear(' + steps.join(', ') + ')';
        }
      } catch (ignored) {
        // The cubic stands in.
      }
    })();

    function reduced() {
      if (options.reducedMotion !== undefined) return !!options.reducedMotion;
      try {
        return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      } catch (ignored) {
        return false;
      }
    }

    /* The mark's geometry, in pixels from the icon slot's centre. */
    var TILE = M.size * M.tile;
    var STEP = (M.size * (M.tile + M.gap)) / 2;
    var HOME = { tl: [-STEP, -STEP], tr: [STEP, -STEP], bl: [-STEP, STEP], br: [STEP, STEP] };
    var SHRUNK = TILE / C.icon;
    var LIFTED = [STEP + M.liftX, -STEP + M.liftY];
    var HEIGHT = C.padY * 2 + C.icon;
    /* Mastered: where a tile's centre sits once it frames the icon, from the slot's centre. */
    var FRAMED = C.icon / 2 - TILE / 2 + M.frame;

    function css() {
      var fonts = options.fonts || {};
      var display = fonts.display || 'system-ui, sans-serif';
      var text = fonts.text || 'system-ui, sans-serif';
      var y = spec.type;
      var shine = spec.shimmer;
      return [
        '.bf-moment-stage { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }',
        '.bf-moment-stage * { pointer-events: none; box-sizing: border-box; }',
        '.bf-moment { position: absolute; top: ' + C.top + 'px; width: min(' + C.width + 'px, ' + C.maxWidthPercent + '%); height: ' + HEIGHT + 'px; font-family: ' + text + '; color: ' + hex(K.text) + '; -webkit-user-select: none; user-select: none; }',
        '.bf-moment.is-right { right: ' + C.side + 'px; } .bf-moment.is-left { left: ' + C.side + 'px; }',
        '.bf-moment-card { position: absolute; inset: 0; border-radius: ' + C.radius + 'px; background: ' + hex(K.surface) + '; box-shadow: inset 0 0 0 ' + C.hairline + 'px ' + hex(K.hairline) + ', 0 ' + C.shadowY + 'px ' + C.shadowBlur + 'px ' + hex(K.shadow) + '; }',
        '.bf-moment-edge { position: absolute; inset: 0; border-radius: ' + C.radius + 'px; box-shadow: inset 0 0 0 ' + C.edgeWidth + 'px ' + hex(K.gold) + '; }',
        '.bf-moment-slot { position: absolute; left: ' + C.padX + 'px; top: ' + C.padY + 'px; width: ' + C.icon + 'px; height: ' + C.icon + 'px; perspective: ' + M.perspective + 'px; }',
        '.bf-moment-tile { position: absolute; left: 50%; top: 50%; width: ' + TILE + 'px; height: ' + TILE + 'px; margin: ' + -TILE / 2 + 'px 0 0 ' + -TILE / 2 + 'px; border-radius: ' + TILE * M.radius + 'px; background: ' + hex(K.markTile) + '; }',
        '.bf-moment-flip { position: absolute; inset: 0; transform-style: preserve-3d; }',
        '.bf-moment-face { position: absolute; inset: 0; border-radius: ' + C.iconRadius + 'px; overflow: hidden; -webkit-backface-visibility: hidden; backface-visibility: hidden; }',
        '.bf-moment-front { background: ' + hex(K.markLift) + '; border-radius: ' + C.icon * M.radius + 'px; }',
        '.bf-moment-back { transform: rotateY(180deg); background: ' + hex(K.iconEmpty) + '; }',
        '.bf-moment-back img { display: block; width: 100%; height: 100%; object-fit: cover; }',
        '.bf-moment-shimmer { position: absolute; top: ' + -shine.overhang * 100 + '%; bottom: ' + -shine.overhang * 100 + '%; left: 0; width: ' + shine.width * 100 + '%; background: linear-gradient(' + shine.angle + 'deg, transparent, ' + hex(K.shimmer) + ', transparent); transform: translateX(' + shine.from * 100 + '%); }',
        '.bf-moment-ring { position: absolute; inset: 0; border-radius: ' + C.iconRadius + 'px; box-shadow: 0 0 0 ' + C.ringWidth + 'px ' + hex(K.ring) + '; opacity: 0; }',
        '.bf-moment-spark { position: absolute; left: 50%; top: 50%; width: ' + spec.sparks.size + 'px; height: ' + spec.sparks.size + 'px; margin: ' + -spec.sparks.size / 2 + 'px 0 0 ' + -spec.sparks.size / 2 + 'px; border-radius: 50%; background: ' + hex(K.spark) + '; opacity: 0; }',
        '.bf-moment-words { position: absolute; left: ' + (C.padX + C.icon + C.gap) + 'px; right: ' + C.padX + 'px; top: 0; bottom: 0; display: flex; flex-direction: column; justify-content: center; gap: ' + y.lineGap + 'px; min-width: 0; }',
        '.bf-moment-eyebrow { font-size: ' + y.eyebrow.size + 'px; font-weight: ' + y.eyebrow.weight + '; line-height: ' + y.eyebrow.lineHeight + '; color: ' + hex(K.textSoft) + '; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
        '.bf-moment-name { font-family: ' + display + '; font-size: ' + y.name.size + 'px; font-weight: ' + y.name.weight + '; letter-spacing: ' + y.name.tracking + 'em; line-height: ' + y.name.lineHeight + '; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
        '.bf-moment-meta { display: flex; align-items: center; gap: ' + y.metaGap + 'px; margin-top: ' + y.metaTop + 'px; font-size: ' + y.meta.size + 'px; font-weight: ' + y.meta.weight + '; line-height: ' + y.meta.lineHeight + '; color: ' + hex(K.textSoft) + '; white-space: nowrap; min-width: 0; }',
        '.bf-moment-points { flex: none; height: ' + y.points.height + 'px; padding: 0 ' + y.points.padX + 'px; border-radius: ' + y.points.height / 2 + 'px; background: ' + hex(K.brand) + '; color: ' + hex(K.onBrand) + '; font-family: ' + display + '; font-size: ' + y.points.size + 'px; font-weight: ' + y.points.weight + '; line-height: ' + y.points.height + 'px; font-variant-numeric: tabular-nums; }',
        '.bf-moment-rarity { overflow: hidden; text-overflow: ellipsis; }'
      ].join('\n');
    }

    function ensureStage() {
      var root = null;
      try {
        root = options.root ? options.root() : null;
      } catch (ignored) {
        root = null;
      }
      if (!root) return null;
      if (stage && stageRoot === root && stage.parentNode) return stage;
      var doc = root.ownerDocument || document;
      var style = doc.createElement('style');
      style.textContent = css();
      root.appendChild(style);
      stage = doc.createElement('div');
      stage.className = 'bf-moment-stage';
      root.appendChild(stage);
      stageRoot = root;
      return stage;
    }

    function node(doc, tag, className, text) {
      var made = doc.createElement(tag);
      if (className) made.className = className;
      if (text) made.textContent = text;
      return made;
    }

    function words(template, values) {
      return String(template).replace(/\{(\w+)\}/g, function (all, key) {
        return values[key] !== undefined ? String(values[key]) : all;
      });
    }

    /* `rarity.ts`'s words, from the spec's bands: the same line on every surface. */
    function rarityLine(share) {
      if (typeof share !== 'number' || !(share >= 0)) return '';
      var percent = share * 100;
      var shown = percent > 0 && percent < 1 ? '< 1%' : Math.round(percent) + '%';
      var bands = spec.rarity.bands;
      var band = bands[bands.length - 1];
      for (var i = 0; i < bands.length; i++) {
        if (share >= bands[i].from) {
          band = bands[i];
          break;
        }
      }
      if (band === bands[0]) return words(spec.words.common, { percent: shown });
      return words(spec.words.rarity, { word: band.word, percent: shown });
    }

    function pose(x, y, turn, flip, scale) {
      return 'translate(' + x + 'px, ' + y + 'px) rotate(' + turn + 'deg) rotateY(' + flip + 'deg) scale(' + scale + ')';
    }

    /**
     * One animation of a card, started now, `at` ms into the card's own timeline. An entrance fills
     * both ways, so an element waits in its first frame until its turn; an exit fills forwards only,
     * or its first frame would hold over the whole entrance.
     */
    function play(entry, element, keyframes, timing, at) {
      if (!element || typeof element.animate !== 'function') return null;
      var animation = null;
      try {
        animation = element.animate(keyframes, {
          duration: Math.max(1, timing.duration),
          delay: Math.max(0, (timing.delay || 0) - at),
          easing: timing.easing || 'linear',
          fill: timing.fill || 'both'
        });
      } catch (ignored) {
        return null;
      }
      animation.bfAt = at;
      entry.animations.push(animation);
      return animation;
    }

    /** The card's DOM, before anything moves. */
    function build(entry) {
      var root = ensureStage();
      if (!root) return false;
      var doc = root.ownerDocument || document;
      var card = entry.card;
      var box = node(doc, 'div', 'bf-moment ' + (options.side && options.side() === 'left' ? 'is-left' : 'is-right'));
      box.setAttribute('role', 'status');
      box.setAttribute('aria-live', 'polite');
      box.setAttribute('data-moment', card.id || '');
      box.setAttribute('data-tier', entry.tier);

      var parts = { box: box };
      parts.card = node(doc, 'div', 'bf-moment-card');
      box.appendChild(parts.card);
      if (entry.tier === 'ultra' || entry.tier === 'mastered') {
        parts.edge = node(doc, 'div', 'bf-moment-edge');
        box.appendChild(parts.edge);
      }

      var slot = node(doc, 'div', 'bf-moment-slot');
      parts.tiles = {};
      var keys = ['tl', 'bl', 'br'];
      for (var i = 0; i < keys.length; i++) {
        var tile = node(doc, 'div', 'bf-moment-tile');
        tile.style.transform = 'translate(' + HOME[keys[i]][0] + 'px, ' + HOME[keys[i]][1] + 'px)';
        slot.appendChild(tile);
        parts.tiles[keys[i]] = tile;
      }
      parts.ring = node(doc, 'div', 'bf-moment-ring');
      slot.appendChild(parts.ring);
      parts.flip = node(doc, 'div', 'bf-moment-flip');
      parts.front = node(doc, 'div', 'bf-moment-face bf-moment-front');
      parts.flip.appendChild(parts.front);
      if (!entry.summary) {
        var back = node(doc, 'div', 'bf-moment-face bf-moment-back');
        if (card.icon) {
          var image = node(doc, 'img');
          image.alt = '';
          image.setAttribute('draggable', 'false');
          image.decoding = 'async';
          image.onerror = function () {
            image.style.visibility = 'hidden';
          };
          image.src = String(card.icon);
          back.appendChild(image);
        }
        if (entry.tier !== 'unlocked') {
          parts.shimmer = node(doc, 'div', 'bf-moment-shimmer');
          back.appendChild(parts.shimmer);
        }
        parts.flip.appendChild(back);
      }
      // At rest the tile has landed: a page with no `animate` shows the card as it settles.
      parts.flip.style.transform = pose(0, 0, 0, entry.summary ? 0 : 180, 1);
      slot.appendChild(parts.flip);
      parts.sparks = [];
      var sparks = entry.summary ? 0 : entry.tier === 'ultra' || entry.tier === 'mastered' ? spec.sparks.countUltra : spec.sparks.count;
      for (var s = 0; s < sparks; s++) {
        var spark = node(doc, 'div', 'bf-moment-spark');
        slot.appendChild(spark);
        parts.sparks.push(spark);
      }
      box.appendChild(slot);

      var column = node(doc, 'div', 'bf-moment-words');
      if (entry.summary) {
        parts.name = node(doc, 'div', 'bf-moment-name', card.name);
        column.appendChild(parts.name);
      } else {
        parts.eyebrow = node(doc, 'div', 'bf-moment-eyebrow', entry.tier === 'mastered' ? spec.words.mastered : spec.words.eyebrow);
        parts.name = node(doc, 'div', 'bf-moment-name', card.name);
        parts.meta = node(doc, 'div', 'bf-moment-meta');
        parts.points = node(doc, 'span', 'bf-moment-points', '+0');
        parts.meta.appendChild(parts.points);
        var line = card.guest ? spec.words.guest : entry.plain ? '' : rarityLine(card.rarity);
        if (line) {
          parts.rarity = node(doc, 'span', 'bf-moment-rarity', line);
          parts.meta.appendChild(parts.rarity);
        }
        column.appendChild(parts.eyebrow);
        column.appendChild(parts.name);
        column.appendChild(parts.meta);
      }
      box.appendChild(column);

      entry.parts = parts;
      root.appendChild(box);
      return true;
    }

    /** Everything from the first frame to the moment it is settled, `at` ms into its timeline. */
    function enter(entry, at) {
      var p = entry.parts;
      var ease = cubic(spec.ease);
      var easeIn = cubic(spec.easeIn);
      var W = p.box.getBoundingClientRect ? p.box.getBoundingClientRect().width || C.width : C.width;
      // The slot, as an inset of the whole card: where the card unfolds from.
      var slotClip =
        'inset(' + C.padY + 'px ' + Math.max(0, W - C.padX - C.icon) + 'px ' + C.padY + 'px ' + C.padX + 'px round ' + C.iconRadius + 'px)';
      var fullClip = 'inset(0px 0px 0px 0px round ' + C.radius + 'px)';

      if (reduced()) {
        // The icon already in place, the card fading in, every line with it. The sound still plays.
        p.flip.style.transform = pose(0, 0, 0, entry.summary ? 0 : 180, 1);
        var all = [p.card, p.edge, p.eyebrow, p.name, p.meta, p.rarity];
        for (var r = 0; r < all.length; r++) {
          if (all[r]) play(entry, all[r], [{ opacity: 0 }, { opacity: 1 }], { delay: 0, duration: T.reducedMs, easing: ease }, at);
        }
        for (var key in p.tiles) if (Object.prototype.hasOwnProperty.call(p.tiles, key)) p.tiles[key].style.opacity = '0';
        return;
      }

      // 0 -> appear: the mark at the icon's place, small and fading in. Its three ivory tiles never
      // move again -- but for Mastered, where they slide out and frame the icon.
      var keys = ['tl', 'bl', 'br'];
      for (var i = 0; i < keys.length; i++) {
        var home = HOME[keys[i]];
        play(
          entry,
          p.tiles[keys[i]],
          [
            { opacity: 0, transform: 'translate(' + home[0] * M.startScale + 'px, ' + home[1] * M.startScale + 'px) scale(' + M.startScale + ')' },
            { opacity: 1, transform: 'translate(' + home[0] + 'px, ' + home[1] + 'px) scale(1)' }
          ],
          { delay: T.appear, duration: T.appearMs, easing: ease },
          at
        );
        if (entry.tier === 'mastered') {
          var out = FRAMED / STEP;
          play(
            entry,
            p.tiles[keys[i]],
            [
              { transform: 'translate(' + home[0] + 'px, ' + home[1] + 'px) scale(1)', backgroundColor: hex(K.markTile) },
              { transform: 'translate(' + home[0] * out + 'px, ' + home[1] * out + 'px) scale(1)', backgroundColor: hex(K.gold) }
            ],
            { delay: T.frame, duration: T.frameMs, easing: springEase },
            at
          );
        }
      }

      // The purple tile: appear, dip, lift, turn over and land as the icon, on `impact`. Its fade is
      // its face's, not its own: opacity on the turning element would flatten it, and the icon on
      // its back would never come round.
      var flipTo = entry.summary ? 0 : 180;
      play(entry, p.front, [{ opacity: 0 }, { opacity: 1 }], { delay: T.appear, duration: T.appearMs, easing: ease }, at);
      play(
        entry,
        p.flip,
        [
          { offset: 0, transform: pose(STEP * M.startScale, -STEP * M.startScale, 0, 0, SHRUNK * M.startScale), easing: ease },
          { offset: T.dip / T.impact, transform: pose(STEP, -STEP, 0, 0, SHRUNK), easing: easeIn },
          { offset: T.lift / T.impact, transform: pose(STEP, -STEP, 0, 0, SHRUNK * M.dipScale), easing: ease },
          { offset: T.turn / T.impact, transform: pose(LIFTED[0], LIFTED[1], M.liftTurn, 0, SHRUNK), easing: ease },
          { offset: 1, transform: pose(0, 0, 0, flipTo, 1) }
        ],
        { delay: 0, duration: T.impact },
        at
      );

      // The card unfolds from the mark on the spring, starting with the lift.
      play(
        entry,
        p.card,
        [
          { opacity: 0, clipPath: slotClip },
          { opacity: 1, clipPath: fullClip }
        ],
        { delay: T.lift, duration: springMs, easing: springEase },
        at
      );

      // Three sparks (six, rarer) off the lifted tile's corner.
      var corner = [LIFTED[0] + TILE / 2, LIFTED[1] - TILE / 2];
      for (var s = 0; s < p.sparks.length; s++) {
        var angle = ((spec.sparks.fromDeg + (spec.sparks.spreadDeg * s) / Math.max(1, p.sparks.length - 1)) * Math.PI) / 180;
        var reach = spec.sparks.reach * (s % 2 === 0 ? 1 : spec.sparks.shortReach);
        play(
          entry,
          p.sparks[s],
          [
            { opacity: 1, transform: 'translate(' + corner[0] + 'px, ' + corner[1] + 'px) scale(1)' },
            { opacity: 0, transform: 'translate(' + (corner[0] + Math.cos(angle) * reach) + 'px, ' + (corner[1] - Math.sin(angle) * reach) + 'px) scale(' + spec.sparks.endScale + ')' }
          ],
          { delay: T.lift, duration: spec.sparks.ms, easing: ease, fill: 'forwards' },
          at
        );
      }

      // Impact: one ring out from the icon -- a single sweep, never a flash.
      play(
        entry,
        p.ring,
        [
          { opacity: C.ringOpacity, transform: 'scale(1)' },
          { opacity: 0, transform: 'scale(' + C.ringScale + ')' }
        ],
        { delay: T.impact, duration: T.ringMs, easing: ease, fill: 'forwards' },
        at
      );

      if (p.shimmer) {
        play(
          entry,
          p.shimmer,
          [{ transform: 'translateX(' + spec.shimmer.from * 100 + '%)' }, { transform: 'translateX(' + spec.shimmer.to * 100 + '%)' }],
          { delay: T.shimmer, duration: T.shimmerMs, easing: ease },
          at
        );
      }
      if (p.edge) {
        play(entry, p.edge, [{ opacity: 0 }, { opacity: 1 }], { delay: T.impact, duration: T.textMs, easing: ease }, at);
      }

      // Reading order, one thing at a time.
      var lines = entry.summary ? [p.name] : [p.eyebrow, p.name, p.meta, p.rarity];
      for (var l = 0; l < lines.length; l++) {
        if (!lines[l]) continue;
        play(
          entry,
          lines[l],
          [
            { opacity: 0, transform: 'translateY(' + spec.type.rise + 'px)' },
            { opacity: 1, transform: 'translateY(0px)' }
          ],
          { delay: T.text[l], duration: T.textMs, easing: ease },
          at
        );
      }
    }

    /** The same story backwards, from `exitAt`, `at` ms into the timeline. */
    function leave(entry, exitAt, at) {
      var p = entry.parts;
      var easeIn = cubic(spec.easeIn);
      var fold = Math.round(T.exitMs * T.foldShare);
      var W = p.box.getBoundingClientRect ? p.box.getBoundingClientRect().width || C.width : C.width;
      var slotClip =
        'inset(' + C.padY + 'px ' + Math.max(0, W - C.padX - C.icon) + 'px ' + C.padY + 'px ' + C.padX + 'px round ' + C.iconRadius + 'px)';
      var fullClip = 'inset(0px 0px 0px 0px round ' + C.radius + 'px)';
      var exits = [];
      function exit(element, keyframes, delay, duration) {
        var made = play(entry, element, keyframes, { delay: exitAt + delay, duration: duration, easing: easeIn, fill: 'forwards' }, at);
        if (made) exits.push(made);
      }

      // The words go first, before the card folds out from under them.
      var lines = [p.eyebrow, p.name, p.meta, p.rarity, p.edge];
      for (var l = 0; l < lines.length; l++) if (lines[l]) exit(lines[l], [{ opacity: 1 }, { opacity: 0 }], 0, Math.round(fold * T.wordsShare));
      if (reduced()) {
        exit(p.box, [{ opacity: 1 }, { opacity: 0 }], 0, T.exitMs);
        return exits;
      }
      exit(
        p.card,
        [
          { opacity: 1, clipPath: fullClip },
          { opacity: 0, clipPath: slotClip }
        ],
        0,
        fold
      );
      // The icon turns back into the tile and drops into the grid; then the mark fades.
      exit(
        p.flip,
        [
          { offset: 0, transform: pose(0, 0, 0, entry.summary ? 0 : 180, 1) },
          { offset: T.foldShare, transform: pose(STEP, -STEP, 0, 0, SHRUNK) },
          { offset: 1, transform: pose(STEP * M.startScale, -STEP * M.startScale, 0, 0, SHRUNK * M.startScale) }
        ],
        0,
        T.exitMs
      );
      exit(p.front, [{ opacity: 1, offset: 0 }, { opacity: 1, offset: T.foldShare }, { opacity: 0, offset: 1 }], 0, T.exitMs);
      var keys = ['tl', 'bl', 'br'];
      for (var i = 0; i < keys.length; i++) {
        var home = HOME[keys[i]];
        var from = entry.tier === 'mastered' ? FRAMED / STEP : 1;
        exit(
          p.tiles[keys[i]],
          [
            { opacity: 1, transform: 'translate(' + home[0] * from + 'px, ' + home[1] * from + 'px) scale(1)' },
            { opacity: 1, transform: 'translate(' + home[0] + 'px, ' + home[1] + 'px) scale(1)', offset: T.foldShare },
            { opacity: 0, transform: 'translate(' + home[0] * M.startScale + 'px, ' + home[1] * M.startScale + 'px) scale(' + M.startScale + ')' }
          ],
          0,
          T.exitMs
        );
      }
      return exits;
    }

    /** The points, counted up from nothing between `countFrom` and `countTo`. */
    function count(entry, t) {
      var p = entry.parts;
      if (!p.points) return;
      var points = Math.max(0, Math.round(Number(entry.card.points) || 0));
      var share = reduced() ? 1 : Math.max(0, Math.min(1, (t - T.countFrom) / (T.countTo - T.countFrom)));
      // Eased out, so the last few points land slowly enough to read.
      var eased = 1 - Math.pow(1 - share, T.countPower);
      p.points.textContent = '+' + Math.round(points * eased);
    }

    function tick(entry) {
      if (current !== entry || entry.frozen) return;
      var t = now() - entry.started;
      count(entry, t);
      if (t < T.countTo && typeof window.requestAnimationFrame === 'function') {
        window.requestAnimationFrame(function () {
          tick(entry);
        });
      } else if (t < T.countTo) {
        window.setTimeout(function () {
          tick(entry);
        }, 16);
      }
    }

    /* ---- the sound ---- */

    function context() {
      if (audio) return audio;
      audio = { context: null, buffers: {}, waiting: {} };
      try {
        var Context = window.AudioContext || window.webkitAudioContext;
        if (Context) audio.context = new Context();
      } catch (ignored) {
        audio.context = null;
      }
      return audio;
    }

    /** One tier's file, decoded once -- at the first unlock that needs it, never at startup. */
    function decoded(tier, done) {
      var bank = context();
      if (!bank.context || !options.sounds || !options.sounds[tier]) return;
      if (bank.buffers[tier]) {
        done(bank.buffers[tier]);
        return;
      }
      if (bank.waiting[tier]) {
        bank.waiting[tier].push(done);
        return;
      }
      bank.waiting[tier] = [done];
      function settle(buffer) {
        var waiting = bank.waiting[tier] || [];
        delete bank.waiting[tier];
        if (buffer) bank.buffers[tier] = buffer;
        for (var i = 0; i < waiting.length && buffer; i++) {
          try {
            waiting[i](buffer);
          } catch (ignored) {
            // One listener's problem.
          }
        }
      }
      try {
        var binary = window.atob(options.sounds[tier]);
        var bytes = new Uint8Array(binary.length);
        for (var i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        var pending = bank.context.decodeAudioData(
          bytes.buffer,
          function (buffer) {
            settle(buffer);
          },
          function () {
            settle(null);
          }
        );
        if (pending && typeof pending.then === 'function') pending.then(null, function () {});
      } catch (ignored) {
        settle(null);
      }
    }

    /**
     * Start the tier's file so its hit lands on the card's impact frame. Later than `lateMs` past
     * impact it is not played at all: a card is never delayed for its sound, and a sound that
     * arrives after its picture is worse than none.
     */
    function sound(entry) {
      if (!soundOn || !options.sounds) return;
      var impactAt = entry.started + T.impact;
      decoded(entry.tier, function (buffer) {
        if (!soundOn || current !== entry || entry.frozen) return;
        var ctx = audio.context;
        function go() {
          if (!soundOn || current !== entry) return;
          var at = now();
          if (at - impactAt > spec.sound.lateMs) return;
          var startAt = impactAt - spec.sound.hitMs;
          try {
            var source = ctx.createBufferSource();
            source.buffer = buffer;
            source.connect(ctx.destination);
            if (at <= startAt) source.start(ctx.currentTime + (startAt - at) / 1000);
            else source.start(ctx.currentTime, (at - startAt) / 1000);
            entry.source = source;
          } catch (ignored) {
            // A context that will not play: the card is the whole message, as it always is.
          }
        }
        if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
          var resumed = null;
          try {
            resumed = ctx.resume();
          } catch (ignored) {
            resumed = null;
          }
          if (resumed && typeof resumed.then === 'function') resumed.then(go, function () {});
          else go();
        } else {
          go();
        }
      });
    }

    function hush(entry) {
      if (!entry || !entry.source) return;
      try {
        entry.source.stop();
      } catch (ignored) {
        // Not started yet, or already over.
      }
      entry.source = null;
    }

    /* ---- the queue ---- */

    function remove(entry) {
      for (var i = 0; i < entry.animations.length; i++) {
        try {
          entry.animations[i].cancel();
        } catch (ignored) {
          // Gone with its element.
        }
      }
      entry.animations = [];
      if (entry.timer) window.clearTimeout(entry.timer);
      entry.timer = null;
      hush(entry);
      if (entry.parts && entry.parts.box && entry.parts.box.parentNode) entry.parts.box.parentNode.removeChild(entry.parts.box);
    }

    function end(entry) {
      if (current !== entry) return;
      remove(entry);
      current = null;
      lastEnded = now();
      pump();
    }

    /** Leave at `exitAt` on the card's timeline, and go when that is over. */
    function schedule(entry, exitAt) {
      var at = now() - entry.started;
      var old = entry.exits;
      for (var i = 0; i < old.length; i++) {
        try {
          old[i].cancel();
        } catch (ignored) {
          // Already gone.
        }
      }
      // A cancelled animation set going again by `frame()` would be a stale exit on screen.
      entry.animations = entry.animations.filter(function (animation) {
        return old.indexOf(animation) < 0;
      });
      entry.exits = leave(entry, exitAt, at);
      entry.exitAt = exitAt;
      if (entry.timer) window.clearTimeout(entry.timer);
      entry.timer = window.setTimeout(function () {
        end(entry);
      }, Math.max(0, exitAt + T.exitMs - at));
    }

    /** With more waiting, the card on screen gives way `burst.gapMs` after it started. */
    function hurry() {
      if (!current || current.frozen || !queue.length) return;
      var at = now() - current.started;
      var soonest = Math.max(at, T.settled, spec.burst.gapMs - T.exitMs);
      if (current.exitAt > soonest) schedule(current, soonest);
    }

    function start(card, how) {
      var entry = {
        card: card,
        tier: how.plain ? 'unlocked' : card.tier && TIER_RANK[card.tier] !== undefined ? card.tier : 'unlocked',
        plain: !!how.plain,
        silent: !!how.silent,
        summary: !!how.summary,
        animations: [],
        exits: [],
        timer: null,
        source: null,
        started: now(),
        exitAt: 0,
        frozen: false
      };
      if (!build(entry)) return false;
      current = entry;
      enter(entry, 0);
      schedule(entry, spec.time.exitAt[entry.tier] || spec.time.exitAt.unlocked);
      count(entry, 0);
      tick(entry);
      if (!entry.silent) sound(entry);
      return true;
    }

    function pump() {
      if (current || held || !queue.length) return;
      var fresh = now() - lastEnded > spec.burst.gapMs;
      if (fresh) {
        inBurst = 0;
        // The burst's rarest goes first and plays its sound, once, for all of them.
        queue.sort(function (a, b) {
          return (TIER_RANK[b.tier] || 0) - (TIER_RANK[a.tier] || 0);
        });
      }
      if (inBurst >= spec.burst.cards) {
        var more = queue.length;
        queue = [];
        inBurst += 1;
        start(
          { id: '', name: more === 1 ? spec.words.moreOne : words(spec.words.more, { n: more }), points: 0, tier: 'unlocked', icon: null },
          { plain: true, silent: true, summary: true }
        );
        return;
      }
      var next = queue.shift();
      var first = inBurst === 0;
      inBurst += 1;
      if (!start(next, { plain: !first, silent: !first })) {
        current = null;
        return;
      }
      hurry();
    }

    function releaseHold() {
      held = false;
      if (heldTimer) window.clearTimeout(heldTimer);
      heldTimer = null;
      pump();
    }

    return {
      /** One unlock: `{ id, name, points, tier, icon, rarity?, guest? }`. */
      show: function (card) {
        if (!card || typeof card !== 'object') return;
        queue.push(card);
        if (current) hurry();
        else pump();
      },
      /** Keep new cards back until `release()`, or for `holdMaxMs` at most. */
      hold: function () {
        held = true;
        if (heldTimer) window.clearTimeout(heldTimer);
        heldTimer = window.setTimeout(releaseHold, spec.holdMaxMs);
      },
      release: releaseHold,
      /** The game's mute switch. Off stops a sound that has not finished, too. */
      sound: function (on) {
        soundOn = on !== false;
        if (!soundOn) hush(current);
      },
      /** Everything off the screen, nothing waiting, and the next card the start of a burst. */
      clear: function () {
        queue = [];
        if (current) remove(current);
        current = null;
        lastEnded = -1e12;
        inBurst = 0;
        if (stage && stage.parentNode) stage.parentNode.removeChild(stage);
        stage = null;
        stageRoot = null;
      },
      /**
       * Stop the card on screen `t` ms into its timeline and keep it there: how its frames are
       * compared with the spec's key times. Nothing calls it in a game.
       */
      frame: function (t) {
        if (!current) return false;
        current.frozen = true;
        if (current.timer) window.clearTimeout(current.timer);
        current.timer = null;
        hush(current);
        for (var i = 0; i < current.animations.length; i++) {
          var animation = current.animations[i];
          try {
            animation.pause();
            animation.currentTime = Math.max(0, t - animation.bfAt);
          } catch (ignored) {
            // An animation that cannot be stopped is one frame wrong, not a broken card.
          }
        }
        count(current, t);
        return true;
      },
      /** What is on screen and what is waiting, for a test or a log. */
      state: function () {
        return {
          showing: current ? current.card.id || null : null,
          tier: current ? current.tier : null,
          silent: current ? current.silent : null,
          queued: queue.length,
          held: held,
          sound: soundOn
        };
      }
    };
  }

  /* ---- moment: end */

  /* ---- achievements and leaderboards ------------------------------------------------- */

  /*
   * Play services (docs/achievements-plan.md section 7): what the game fires -- an unlock, a step
   * of progress, a score -- and what it asks, on the same queue as its events, told apart by
   * `bf: 'play'`.
   *
   * What this module does, and why it differs from the events module beside it:
   *
   *  - **Records flush at once.** A player is waiting to hear an achievement landed, so there is no
   *    ten-second timer: successive records within PLAY_COALESCE_MS share one request of at most
   *    PLAY_MAX_BATCH (section 7.3).
   *  - **They persist first.** A record is written to storage before it is sent and kept until the
   *    server answers 2xx or a refusal; a 5xx or no answer keeps it for the next try. The cap is
   *    PLAY_QUEUE_MAX, in a queue of its own -- a game's custom events never push a record out.
   *  - **The numbering is the install's**, shared with events (EVENTS_SEQ_KEY): with the install id
   *    it is what makes a retried batch change nothing on the server.
   *  - **The answer comes back.** A record the game awaits (its message has a `q`) resolves with its
   *    own result from the server -- `{ result: 'ok' }` -- or `{ queued: true }` when the network
   *    has not answered in ASK_TIMEOUT_MS and the record is still held, or `null` when it was
   *    refused or switched off. A question (`op: 'query'`) is posted to the query route and
   *    resolves with its answer or `null`. Nothing is ever rejected.
   *  - **Each service has its kill switch**, from the config's `play` block, read when the record is
   *    taken and again when it is sent. A record for a service that is off is dropped.
   *  - **The unlock moment plays for a confirmed new unlock** (section 7.4.5): when the server's
   *    answer to a record says `unlocked`, at the tier it names -- or, when no answer has come in
   *    UNLOCK_MOMENT.fallbackMs, at the plain tier from this layer's own copy of the catalog, if
   *    this run has never shown that achievement to that player. Never for an id the server
   *    refused, never twice, and for a guest the whole moment with *Guest -- not kept*, once a run.
   *    The game holds it back (`hold`, `release`) and silences it (`sound`) through messages on the
   *    same queue, which carry nothing anywhere.
   *
   * Like the events module, it starts only on a Board and only where a switch says so, never reads
   * the game's state, screen or storage, and never sends a value the game did not pass in
   * (section 7.7).
   */
  var PLAY_QUEUE_KEY = 'boardflight.play.queue.' + BUILD_ID;
  var PLAY_ACHIEVEMENT_OPS = { unlock: true, increment: true, set: true };
  /* Wire records in seq order, as kept in storage. */
  var playQueue = [];
  /* Records in a request with no answer yet, by seq: never put in a second one. */
  var playInAir = {};
  /* The game's waiting promises, by seq. */
  var playWaiting = {};
  var playLane = new Lane();
  var playTimer = null;
  /* Undefined until the SDK says which channel the build was stamped with. */
  var playStamp;
  /* Whether this build takes play messages here. Until `startPlay` says so, they are dropped. */
  var collectingPlay = false;

  /*
   * This layer's copy of the catalog (section 8.4): the player-facing half of it, which is what the
   * moment's card says -- the name, the points, the 128 px icon. Fetched at start and whenever the
   * config's `play.catalogVersion` moves past it, with its ETag, and kept, so a card can be drawn
   * offline. Never a `trigger`: the route does not send one.
   */
  var PLAY_CATALOG_KEY = 'boardflight.play.catalog.' + BUILD_ID;
  var playCatalog = null;
  var playCatalogAsking = null;
  /* Unlocks shown this run, by `<player code>|<id>`: what makes the moment play once. */
  var momentShown = {};
  /* An unlock record still waiting for its answer, by seq: what the fallback's timer looks at. */
  var momentWaiting = {};
  var moment = null;

  function heldPlayCatalog() {
    if (playCatalog) return playCatalog;
    try {
      var kept = JSON.parse(readStorage(PLAY_CATALOG_KEY) || 'null');
      if (kept && kept.body && typeof kept.body === 'object' && kept.body.achievements) playCatalog = kept.body;
    } catch (ignored) {
      playCatalog = null;
    }
    return playCatalog;
  }

  /** The catalog version the config says is current, or undefined when it says nothing. */
  function wantedCatalogVersion() {
    try {
      var block = JSON.parse(readStorage(CACHE_KEY) || 'null');
      block = block && block.play;
      if (block && (typeof block.catalogVersion === 'number' || block.catalogVersion === null)) return block.catalogVersion;
    } catch (ignored) {
      // Nothing to compare with: the copy held stands.
    }
    return undefined;
  }

  /** Read the catalog again if there is none, or the config names a newer one. `done` runs either way. */
  function refreshPlayCatalog(done) {
    var held = heldPlayCatalog();
    var wanted = wantedCatalogVersion();
    if (held && (wanted === undefined || held.version === wanted)) {
      if (done) done();
      return;
    }
    if (!PLAY_CATALOG_URL || !SAVED_FETCH) {
      if (done) done();
      return;
    }
    if (!playCatalogAsking) {
      var listeners = [];
      playCatalogAsking = listeners;
      var finish = function () {
        playCatalogAsking = null;
        for (var i = 0; i < listeners.length; i++) {
          try {
            listeners[i]();
          } catch (ignored) {
            // One listener's problem.
          }
        }
      };
      var etag = null;
      try {
        etag = (JSON.parse(readStorage(PLAY_CATALOG_KEY) || 'null') || {}).etag || null;
      } catch (ignored) {
        etag = null;
      }
      var url =
        PLAY_CATALOG_URL + (PLAY_CATALOG_URL.indexOf('?') < 0 ? '?' : '&') +
        'key=' + encodeURIComponent(INGEST_KEY) + '&build=' + encodeURIComponent(BUILD_ID);
      var headers = {};
      if (etag && held) headers['if-none-match'] = etag;
      var request;
      try {
        request = SAVED_FETCH(url, { headers: headers, credentials: 'omit', cache: 'no-store' });
      } catch (ignored) {
        finish();
        return;
      }
      request.then(
        function (response) {
          if (!response || response.status !== 200 || typeof response.text !== 'function') {
            finish();
            return;
          }
          var tag = response.headers && typeof response.headers.get === 'function' ? response.headers.get('etag') : null;
          response.text().then(
            function (text) {
              try {
                var body = JSON.parse(text);
                if (body && typeof body === 'object' && body.achievements && typeof body.achievements === 'object') {
                  playCatalog = body;
                  writeStorage(PLAY_CATALOG_KEY, JSON.stringify({ etag: tag, body: body }));
                }
              } catch (ignored) {
                // A catalog that does not parse is no catalog; the one held stands.
              }
              finish();
            },
            finish
          );
        },
        finish
      );
    }
    if (done) playCatalogAsking.push(done);
  }

  /** Top-right, unless the feedback button is there, beside the menu button included: then
      top-left (section 7.4.5). */
  function momentSide() {
    var config = currentConfig();
    var position = config && config.appearance ? String(config.appearance.position) : '';
    return config && config.enabled && position.indexOf('top-right') === 0 ? 'left' : 'right';
  }

  /** The renderer above, made once, the first time anything about the moment is asked. */
  function unlockMoment() {
    if (moment) return moment;
    moment = UnlockMoment(UNLOCK_MOMENT, {
      root: function () {
        addFonts();
        return ensureRoot();
      },
      sounds: UNLOCK_SOUNDS ? UNLOCK_SOUNDS.files : null,
      contentType: UNLOCK_SOUNDS ? UNLOCK_SOUNDS.contentType : null,
      side: momentSide,
      fonts: {
        display: "'" + LOOK_FONT_DISPLAY + "', system-ui, sans-serif",
        text: "'" + LOOK_FONT_TEXT + "', system-ui, sans-serif"
      }
    });
    return moment;
  }

  /**
   * Play the moment for one achievement, once a run per player: from the catalog this layer holds,
   * which is read again first when it does not name the id. An id it still cannot name is not shown.
   */
  function showMoment(id, seen, card) {
    if (seen && momentShown[seen]) return;
    if (seen) momentShown[seen] = true;
    function draw() {
      var catalog = heldPlayCatalog();
      var entry = catalog && catalog.achievements && catalog.achievements[id];
      if (!entry || typeof entry.name !== 'string') return;
      try {
        unlockMoment().show({
          id: id,
          name: entry.name,
          points: typeof entry.points === 'number' ? entry.points : 0,
          tier: card.tier || 'unlocked',
          icon: typeof entry.icon === 'string' ? entry.icon : null,
          rarity: typeof card.rarity === 'number' ? card.rarity : null,
          guest: !!card.guest
        });
      } catch (ignored) {
        // A moment that cannot draw is a moment missed, not a game broken.
      }
    }
    var held = heldPlayCatalog();
    if (held && held.achievements && held.achievements[id]) draw();
    else refreshPlayCatalog(draw);
  }

  /** What one answered record means for the moment: a new unlock, a guest's, or nothing. */
  function momentFor(record, outcome) {
    delete momentWaiting[record.seq];
    if (!outcome || !PLAY_ACHIEVEMENT_OPS[record.op]) return;
    var code = record.player && record.player.k ? record.player.k : null;
    var seen = code ? code + '|' + record.id : null;
    if (outcome.result === 'ok' && outcome.unlocked === true) {
      showMoment(record.id, seen, { tier: outcome.tier, rarity: outcome.rarity });
    } else if (outcome.result === 'guest' && record.op === 'unlock') {
      // A guest's unlock is kept nowhere, but a child who just won wants the moment (section 4.6).
      showMoment(record.id, seen, { tier: 'unlocked', guest: true });
    }
  }

  /**
   * An unlock nobody has answered in UNLOCK_MOMENT.fallbackMs: played at the plain tier from the
   * catalog held here, if this run never showed it to this player. Only `unlock`, only a profile and
   * only an id the catalog names -- a progress step cannot know it finished, and a flourish shown on
   * a guess is worse than none.
   */
  function awaitMoment(wire) {
    if (wire.op !== 'unlock' || !wire.player || wire.player.t !== 'profile' || !wire.player.k) return;
    var catalog = heldPlayCatalog();
    if (!catalog || !catalog.achievements || !catalog.achievements[wire.id]) return;
    momentWaiting[wire.seq] = true;
    window.setTimeout(function () {
      // Answered meanwhile: the answer decided, whatever it was.
      if (!momentWaiting[wire.seq]) return;
      delete momentWaiting[wire.seq];
      showMoment(wire.id, wire.player.k + '|' + wire.id, { tier: 'unlocked' });
    }, UNLOCK_MOMENT.fallbackMs);
  }

  function isPlay(entry) {
    return !!entry && typeof entry === 'object' && entry.bf === 'play';
  }

  /** Each service's switch right now: the cached config's `play` block -- absent is off -- or the baked ones. */
  function playOnNow() {
    var on = { achievements: PLAY_ACHIEVEMENTS, leaderboards: PLAY_LEADERBOARDS };
    var cached = readStorage(CACHE_KEY);
    if (!cached) return on;
    try {
      var block = JSON.parse(cached).play;
      on.achievements = !!(block && block.achievements === true);
      on.leaderboards = !!(block && block.leaderboards === true);
    } catch (ignored) {
      // A corrupt cache says nothing; the baked values stand.
    }
    return on;
  }

  /** Whether a wire record's service is on in `on`. */
  function playServiceOn(on, record) {
    return PLAY_ACHIEVEMENT_OPS[record.op] ? on.achievements : on.leaderboards;
  }

  function keepPlay() {
    writeStorage(PLAY_QUEUE_KEY, JSON.stringify({ records: playQueue }));
  }

  function readPlayQueue() {
    var kept = null;
    try {
      kept = JSON.parse(readStorage(PLAY_QUEUE_KEY) || 'null');
    } catch (ignored) {
      return [];
    }
    var records = kept && kept.records;
    if (Object.prototype.toString.call(records) !== '[object Array]') return [];
    var valid = [];
    for (var i = 0; i < records.length; i++) {
      var record = records[i];
      if (record && typeof record.seq === 'number' && typeof record.op === 'string' && typeof record.id === 'string') valid.push(record);
    }
    valid.sort(function (a, b) {
      return a.seq - b.seq;
    });
    return valid.slice(-PLAY_QUEUE_MAX);
  }

  /** Answer the game's promise for one record, once. */
  function answerPlay(seq, value) {
    var resolve = playWaiting[seq];
    if (!resolve) return;
    delete playWaiting[seq];
    resolve(value);
  }

  /** Records leave the queue: answered, refused or switched off. */
  function forgetPlay(seqs, value) {
    var gone = {};
    for (var i = 0; i < seqs.length; i++) {
      gone[seqs[i]] = true;
      answerPlay(seqs[i], value);
    }
    playQueue = playQueue.filter(function (record) {
      return !gone[record.seq];
    });
    keepPlay();
  }

  function schedulePlay() {
    if (playTimer !== null) return;
    playTimer = window.setTimeout(function () {
      playTimer = null;
      try {
        flushPlay(false);
      } catch (ignored) {
        // Same rule as every other entry point.
      }
    }, PLAY_COALESCE_MS);
  }

  function enqueuePlay(wire) {
    playQueue.push(wire);
    playQueue.sort(function (a, b) {
      return a.seq - b.seq;
    });
    if (playQueue.length > PLAY_QUEUE_MAX) {
      var over = playQueue.slice(0, playQueue.length - PLAY_QUEUE_MAX);
      playQueue = playQueue.slice(-PLAY_QUEUE_MAX);
      for (var i = 0; i < over.length; i++) answerPlay(over[i].seq, null);
    }
    // Kept before it is sent: a page that goes away now still has it next time.
    keepPlay();
    schedulePlay();
  }

  /** One record from the game, numbered and made safe to send. Resolves `resolve`, if given, later. */
  function acceptPlayRecord(entry, resolve) {
    if (typeof entry.id !== 'string' || !entry.id) {
      if (resolve) resolve(null);
      return;
    }
    if (!playServiceOn(playOnNow(), entry)) {
      if (resolve) resolve(null);
      return;
    }
    if (entry.stamp !== undefined) playStamp = entry.stamp;
    var wire = {
      seq: nextEventSeq(),
      at: typeof entry.at === 'number' ? Math.floor(entry.at) : Date.now(),
      op: entry.op,
      id: entry.id
    };
    if (typeof entry.value === 'number') wire.value = entry.value;
    if (entry.variant && typeof entry.variant === 'object') wire.variant = entry.variant;
    if (resolve) playWaiting[wire.seq] = resolve;

    var seats = Object.prototype.toString.call(entry.players) === '[object Array]' ? entry.players : null;
    var hashing = seats
      ? Promise.all(seats.map(seatOf)).then(function (made) {
          wire.players = made.filter(function (seat) {
            return !!seat;
          });
        })
      : seatOf(entry.player).then(function (seat) {
          if (seat) wire.player = seat;
        });
    hashing.then(
      function () {
        enqueuePlay(wire);
        if (playOnNow().achievements) awaitMoment(wire);
      },
      function () {
        enqueuePlay(wire);
      }
    );

    if (resolve) {
      // Not answered in time and still held: say so, and let the record go when it can.
      window.setTimeout(function () {
        answerPlay(wire.seq, { queued: true });
      }, ASK_TIMEOUT_MS);
    }
  }

  /** The records request's body for one page of records. */
  function playBody(records) {
    var wire = [];
    for (var i = 0; i < records.length; i++) {
      var record = records[i];
      var copy = { seq: record.seq, at: record.at, op: record.op, id: record.id };
      if (record.player) copy.player = record.player;
      if (record.players) copy.players = record.players;
      if (typeof record.value === 'number') copy.value = record.value;
      if (record.variant) copy.variant = record.variant;
      wire.push(copy);
    }
    var body = { key: INGEST_KEY, buildId: BUILD_ID, installId: installId, platform: 'web', records: wire, sentAt: Date.now() };
    if (sessionId) body.sessionId = sessionId;
    if (playStamp !== undefined) body.channelStamp = playStamp;
    return JSON.stringify(body);
  }

  /** The server's results, by the seq of the record each answers. */
  function playResults(text, page) {
    var results = {};
    try {
      var parsed = JSON.parse(text || 'null');
      var list = parsed && parsed.results;
      if (Object.prototype.toString.call(list) !== '[object Array]') return results;
      for (var i = 0; i < page.length && i < list.length; i++) {
        var one = list[i];
        if (one && typeof one === 'object' && typeof one.result === 'string') results[page[i].seq] = one;
      }
    } catch (ignored) {
      // An answer that does not parse answers nobody; the records are still delivered.
    }
    return results;
  }

  /** Send one page. False when there was nothing to send, or it would not fit a page going away. */
  function sendPlayPage(leaving, done) {
    var page = [];
    for (var i = 0; i < playQueue.length && page.length < PLAY_MAX_BATCH; i++) {
      if (!playInAir[playQueue[i].seq]) page.push(playQueue[i]);
    }
    if (!page.length) return false;
    var request = postReport(PLAY_RECORDS_URL, playBody(page), leaving ? EVENTS_KEEPALIVE_BUDGET : KEEPALIVE_LIMIT, leaving);
    if (!request) return false;
    for (var j = 0; j < page.length; j++) playInAir[page[j].seq] = true;
    var seqs = page.map(function (record) {
      return record.seq;
    });

    function settled(outcome, waitMs, text) {
      for (var k = 0; k < seqs.length; k++) delete playInAir[seqs[k]];
      if (outcome === 'ok') {
        var results = playResults(text, page);
        for (var m = 0; m < seqs.length; m++) answerPlay(seqs[m], results[seqs[m]] || null);
        for (var n = 0; n < page.length; n++) {
          try {
            momentFor(page[n], results[page[n].seq] || null);
          } catch (ignored) {
            // The moment is the moment's problem; the records are delivered.
          }
        }
        forgetPlay(seqs, null);
        playLane.answered();
      } else if (outcome === 'final') {
        // Refused for good -- switched off, no such key: these are done with, and nobody hears more,
        // and no moment plays for them from the cache either.
        for (var r = 0; r < seqs.length; r++) delete momentWaiting[seqs[r]];
        forgetPlay(seqs, null);
        playLane.answered();
      } else if (outcome === 'wait') {
        playLane.failed(Date.now(), waitMs, false);
      } else {
        playLane.failed(Date.now(), null, true);
      }
      done(outcome);
    }

    request.then(
      function (response) {
        var outcome = verdict(response.status);
        var wait = retryAfterMs(response);
        if (outcome !== 'ok') {
          settled(outcome, wait, '');
          return;
        }
        var read = response && typeof response.text === 'function' ? response.text() : Promise.resolve('');
        read.then(
          function (text) {
            settled('ok', null, text);
          },
          function () {
            settled('ok', null, '');
          }
        );
      },
      function () {
        settled('retry', null, '');
      }
    );
    return true;
  }

  /**
   * Send what is held: one page at a time while the server takes them, or -- `leaving` -- every page
   * at once, kept alive, for as many as the browser will keep alive. First the kill switch: a record
   * whose service went off since it was taken is dropped, not sent.
   */
  function flushPlay(leaving) {
    if (!playQueue.length) return;
    var on = playOnNow();
    if (on.achievements && !leaving) refreshPlayCatalog(null);
    var off = [];
    for (var i = 0; i < playQueue.length; i++) {
      if (!playServiceOn(on, playQueue[i]) && !playInAir[playQueue[i].seq]) off.push(playQueue[i].seq);
    }
    if (off.length) forgetPlay(off, null);
    if (!playQueue.length) return;

    var now = Date.now();
    if (leaving) {
      if (playLane.waiting(now)) return;
      for (var guard = 0; guard < 16; guard++) {
        if (!sendPlayPage(true, function () {})) return;
      }
      return;
    }
    if (!playLane.open(now)) return;
    var mine = playLane.take(now);
    var sent = sendPlayPage(false, function (outcome) {
      try {
        if (!playLane.release(mine) || outcome !== 'ok') return;
        if (playQueue.length) schedulePlay();
      } catch (ignored) {
        // Same rule as every other entry point.
      }
    });
    if (!sent) playLane.release(mine);
  }

  /** One ask, posted to the query route; `done` gets its answer, or null. Never throws. */
  function postAsk(wanted, done) {
    var request = postReport(
      PLAY_QUERY_URL,
      JSON.stringify({ key: INGEST_KEY, buildId: BUILD_ID, installId: installId, asks: [wanted] }),
      KEEPALIVE_LIMIT,
      false
    );
    if (!request) {
      done(null);
      return;
    }
    request.then(
      function (response) {
        if (verdict(response.status) !== 'ok' || typeof response.text !== 'function') {
          done(null);
          return;
        }
        response.text().then(
          function (text) {
            var answer = null;
            try {
              var answers = JSON.parse(text || 'null').answers;
              for (var i = 0; i < answers.length; i++) if (answers[i] && answers[i].q === wanted.q) answer = answers[i].answer;
            } catch (ignored) {
              answer = null;
            }
            done(answer === undefined ? null : answer);
          },
          function () {
            done(null);
          }
        );
      },
      function () {
        done(null);
      }
    );
  }

  /** What a list carries of one achievement: the player-facing fields of this layer's catalog copy. */
  var LISTED_FIELDS = ['name', 'description', 'earned', 'points', 'hidden', 'target', 'icon', 'rarity'];

  /**
   * The answer to `achievements.list` (section 6.5): this layer's copy of the catalog, in its order,
   * with the rarity the server's answer gave where it gave one, and the seat's own state beside it --
   * empty for a guest, whose nothing is kept. The SDK makes the list a trophy screen draws.
   */
  function achievementsAnswer(catalog, fresh, held) {
    var achievements = {};
    for (var id in catalog.achievements) {
      if (!Object.prototype.hasOwnProperty.call(catalog.achievements, id)) continue;
      var entry = catalog.achievements[id];
      if (!entry || typeof entry !== 'object') continue;
      var copy = {};
      for (var i = 0; i < LISTED_FIELDS.length; i++) {
        if (entry[LISTED_FIELDS[i]] !== undefined) copy[LISTED_FIELDS[i]] = entry[LISTED_FIELDS[i]];
      }
      var now = fresh && fresh[id];
      if (now && (typeof now.rarity === 'number' || now.rarity === null)) copy.rarity = now.rarity;
      achievements[id] = copy;
    }
    return { achievements: achievements, held: held && typeof held === 'object' ? held : {} };
  }

  /**
   * One question about this game. Always a promise, never a rejected one; `null` when there is no answer.
   *
   * A question about a seat names it as the game passed it -- `player` -- and this layer puts the
   * seat's per-game code in its place, as it does for a record: the game never hashes, and the
   * server never sees an id. A guest's or an AI seat's state is nobody's to ask about: its list is
   * the catalog with nothing held, and it has no profile.
   */
  function askPlay(entry) {
    return new Promise(function (resolve) {
      if (!PLAY_QUERY_URL || !entry.ask || typeof entry.ask !== 'object') {
        resolve(null);
        return;
      }
      var on = playOnNow();
      if (!on.achievements && !on.leaderboards) {
        resolve(null);
        return;
      }
      var q = typeof entry.q === 'string' && entry.q ? entry.q.slice(0, 64) : String(nextEventSeq());
      var finished = false;
      function finish(value) {
        if (finished) return;
        finished = true;
        resolve(value);
      }
      window.setTimeout(function () {
        finish(null);
      }, ASK_TIMEOUT_MS);

      var kind = entry.ask.kind;
      if (kind === 'achievements' || kind === 'profile') {
        if (kind === 'achievements' && !on.achievements) {
          finish(null);
          return;
        }
        seatOf(entry.player).then(
          function (seat) {
            var person = !!seat && seat.t === 'profile' && !!seat.k;
            if (kind === 'profile') {
              if (person) postAsk({ q: q, kind: 'profile', player: seat.k }, finish);
              else finish(null);
              return;
            }
            if (!seat) {
              finish(null);
              return;
            }
            refreshPlayCatalog(function () {
              var catalog = heldPlayCatalog();
              if (!catalog || !catalog.achievements) {
                finish(null);
                return;
              }
              if (!person) {
                finish(achievementsAnswer(catalog, null, {}));
                return;
              }
              postAsk({ q: q, kind: 'achievements', players: [seat.k] }, function (answer) {
                if (!answer || typeof answer !== 'object' || !answer.players || typeof answer.players !== 'object') {
                  finish(null);
                  return;
                }
                finish(achievementsAnswer(catalog, answer.achievements, answer.players[seat.k] || {}));
              });
            });
          },
          function () {
            finish(null);
          }
        );
        return;
      }

      var wanted = {};
      for (var key in entry.ask) {
        if (Object.prototype.hasOwnProperty.call(entry.ask, key)) wanted[key] = entry.ask[key];
      }
      wanted.q = q;
      postAsk(wanted, finish);
    });
  }

  /* ---- the link dialog (docs/achievements-plan.md section 7.5) ---------------------- */

  /* How often the dialog asks whether the phone has confirmed, as section 4.3 says. */
  var LINK_POLL_MS = 3000;
  /* How long *Added to @name* stays up before the dialog closes itself. */
  var LINK_DONE_MS = 2000;
  var linkDialog = null;

  /**
   * `profile.link({ player })`: ask the server for a ten-minute code for this seat, show it as a QR
   * code and as text, and poll until a phone confirms it, the code runs out, or the player closes
   * the dialog. Resolves `{ linked, username? }` when the dialog closes, or `null` when there was
   * nothing to show -- a guest or an AI seat, a build patched before linking, no answer.
   *
   * The seat is hashed here, as every record's is: the server only ever sees the per-game key, and
   * the code it hands back binds that key and nothing else (section 4.3).
   */
  function openLink(entry) {
    if (linkDialog || !PLAY_LINKS_URL) return Promise.resolve(null);
    var on = playOnNow();
    if (!on.achievements && !on.leaderboards) return Promise.resolve(null);
    return seatOf(entry.player).then(
      function (seat) {
        if (!seat || seat.t !== 'profile' || !seat.k) return null;
        return askLinkCode(seat.k).then(function (code) {
          return code ? showLinkDialog(code) : null;
        });
      },
      function () {
        return null;
      }
    );
  }

  /** JSON, or null for anything that is not. */
  function parseOr(text) {
    try {
      return JSON.parse(text || 'null');
    } catch (ignored) {
      return null;
    }
  }

  /** The code for one key, or null. Never throws. */
  function askLinkCode(key) {
    var request = postReport(
      PLAY_LINKS_URL,
      JSON.stringify({ key: INGEST_KEY, buildId: BUILD_ID, installId: installId, player: key }),
      KEEPALIVE_LIMIT,
      false
    );
    if (!request) return Promise.resolve(null);
    return request.then(
      function (response) {
        if (verdict(response.status) !== 'ok' || typeof response.text !== 'function') return null;
        return response.text().then(
          function (text) {
            var body = parseOr(text);
            var ok = body && typeof body.code === 'string' && typeof body.url === 'string' && typeof body.expiresAt === 'number';
            return ok ? body : null;
          },
          function () {
            return null;
          }
        );
      },
      function () {
        return null;
      }
    );
  }

  /** Whether the phone confirmed: 'waiting', 'linked' (with a username) or 'expired'; null when unsure. */
  function pollLinkCode(code) {
    var get = SAVED_FETCH;
    if (!get) return Promise.resolve(null);
    var url =
      PLAY_LINKS_URL + '/' + encodeURIComponent(code) +
      '?key=' + encodeURIComponent(INGEST_KEY) + '&installId=' + encodeURIComponent(installId || '');
    var request;
    try {
      request = get(url, { credentials: 'omit', cache: 'no-store' });
    } catch (ignored) {
      return Promise.resolve(null);
    }
    return request.then(
      function (response) {
        if (verdict(response.status) !== 'ok' || typeof response.text !== 'function') return null;
        return response.text().then(
          function (text) {
            var body = parseOr(text);
            return body && typeof body.status === 'string' ? body : null;
          },
          function () {
            return null;
          }
        );
      },
      function () {
        return null;
      }
    );
  }

  /**
   * The dialog: the code to scan, the same address as text for a phone without a camera, one
   * sentence, a line saying where it stands, and Close. Its own focused layer over the game, which
   * keeps playing underneath otherwise (section 7.5); Escape, a tap outside and Close all close it,
   * so it never traps a player.
   */
  function showLinkDialog(code) {
    var shadow = ensureRoot();
    var symbol = qrEncode(code.url);
    if (!shadow || !symbol) return Promise.resolve(null);

    return new Promise(function (resolve) {
      var result = { linked: false };
      var timer = 0;
      var closer = 0;

      var scrim = document.createElement('div');
      scrim.className = 'bf-scrim';
      var panel = document.createElement('div');
      panel.className = 'bf-panel bf-link';
      panel.setAttribute('role', 'dialog');
      panel.setAttribute('aria-modal', 'true');
      panel.setAttribute('aria-label', 'Add to my BoardFlight profile');

      var title = document.createElement('h2');
      title.className = 'bf-title';
      title.textContent = 'Add to my BoardFlight profile';

      var body = document.createElement('p');
      body.className = 'bf-link-body';
      body.textContent = 'Scan with your phone to add this game\u2019s achievements to your BoardFlight profile.';

      var picture = qrSvg(symbol);

      var typed = document.createElement('p');
      typed.className = 'bf-link-code';
      typed.textContent = 'No camera? Open ' + code.url.replace(/^https?:\/\//, '');

      var status = document.createElement('p');
      status.className = 'bf-status bf-link-status';
      status.setAttribute('role', 'status');
      status.textContent = 'Waiting for your phone\u2026';

      var actions = document.createElement('div');
      actions.className = 'bf-actions';
      var close = document.createElement('button');
      close.type = 'button';
      close.className = 'bf-chip is-on';
      close.textContent = 'Close';
      actions.appendChild(close);

      panel.appendChild(title);
      panel.appendChild(body);
      panel.appendChild(picture);
      panel.appendChild(typed);
      panel.appendChild(status);
      panel.appendChild(actions);
      scrim.appendChild(panel);
      shadow.appendChild(scrim);
      linkDialog = scrim;
      if (typeof close.focus === 'function') close.focus();

      function finish() {
        if (linkDialog !== scrim) return;
        window.clearTimeout(timer);
        window.clearTimeout(closer);
        document.removeEventListener('keydown', onKey, true);
        if (scrim.parentNode) scrim.parentNode.removeChild(scrim);
        linkDialog = null;
        resolve(result);
      }

      /* Escape is captured on the document, so a game listening on window never sees it as its own. */
      function onKey(event) {
        if (event.key === 'Escape' || event.keyCode === 27) {
          event.stopPropagation();
          event.preventDefault();
          finish();
        }
      }

      function poll() {
        if (linkDialog !== scrim) return;
        if (Date.now() >= code.expiresAt) {
          status.textContent = 'This code has expired. Close this and press the button again for a new one.';
          return;
        }
        pollLinkCode(code.code).then(function (answer) {
          if (linkDialog !== scrim) return;
          if (answer && answer.status === 'linked') {
            result = { linked: true };
            if (typeof answer.username === 'string' && answer.username) result.username = answer.username;
            status.textContent = result.username ? 'Added to @' + result.username : 'Added to your profile';
            closer = window.setTimeout(finish, LINK_DONE_MS);
            return;
          }
          if (answer && answer.status === 'expired') {
            status.textContent = 'This code has expired. Close this and press the button again for a new one.';
            return;
          }
          timer = window.setTimeout(poll, LINK_POLL_MS);
        });
      }

      close.addEventListener('click', finish);
      scrim.addEventListener('click', function (event) {
        if (event.target === scrim) finish();
      });
      document.addEventListener('keydown', onKey, true);
      timer = window.setTimeout(poll, LINK_POLL_MS);
    });
  }

  /**
   * A play message from the sink. A promise for one with a `q` -- the game is waiting -- and 0 for one
   * without, like an event. Linking (`op: 'link'`) opens the link dialog, and a waiting game hears how
   * it ended when it closes.
   */
  function acceptPlay(entry, answers) {
    var waits = answers && entry.q !== undefined && entry.q !== null;
    if (!collectingPlay) return waits ? Promise.resolve(null) : 0;
    // The game's say over the moment: keep it out of a cutscene, follow the mute switch. Nothing
    // here is sent anywhere, and nothing is answered.
    if (entry.op === 'hold' || entry.op === 'release' || entry.op === 'sound') {
      var player = unlockMoment();
      if (entry.op === 'hold') player.hold();
      else if (entry.op === 'release') player.release();
      else player.sound(entry.on !== false);
      return waits ? Promise.resolve(null) : 0;
    }
    if (entry.op === 'query') return waits ? askPlay(entry) : 0;
    if (entry.op === 'link') {
      var linking = openLink(entry);
      return waits ? linking : 0;
    }
    if (PLAY_ACHIEVEMENT_OPS[entry.op] || entry.op === 'submit') {
      if (!waits) {
        acceptPlayRecord(entry, null);
        return 0;
      }
      return new Promise(function (resolve) {
        acceptPlayRecord(entry, resolve);
      });
    }
    return waits ? Promise.resolve(null) : 0;
  }

  /**
   * Start taking play messages, if this build has a service on and this is a Board -- the baked
   * switch or the cached one, as events start. Run at once, not on DOMContentLoaded: a game may
   * unlock something before then.
   */
  function startPlay() {
    if (!PLAY_RECORDS_URL || !window.location || window.location.hostname !== BOARD_HOST) return;
    var on = playOnNow();
    if (!PLAY_ACHIEVEMENTS && !PLAY_LEADERBOARDS && !on.achievements && !on.leaderboards) return;

    installId = installId || sessionInstallId();
    playQueue = readPlayQueue();
    collectingPlay = true;
    // The moment's words and icons, before the first unlock needs them -- where achievements are on
    // now, not merely when the build was patched: a switched-off build asks nobody anything.
    if (on.achievements) refreshPlayCatalog(null);

    // Records a request could not deliver are tried again on the events module's beat; the lane
    // decides whether now is a time to try.
    window.setInterval(function () {
      try {
        flushPlay(false);
      } catch (ignored) {
        // Same rule as every other entry point.
      }
    }, EVENTS_FLUSH_MS);
    document.addEventListener('visibilitychange', function () {
      try {
        if (document.visibilityState === 'hidden') flushPlay(true);
      } catch (ignored) {
        // Same rule.
      }
    });
    if (playQueue.length) schedulePlay();
  }

  try {
    startPlay();
  } catch (ignored) {
    // A layer that cannot keep achievements still draws its button and counts its sessions.
  }

  /* ---- the queue: the game's one way in ---------------------------------------------- */

  /*
   * The one place a game's own code calls this layer (CLAUDE.md, "exactly one inbound surface").
   *
   * `@boardflight/game` pushes onto `globalThis.__bfEvents`. This layer is the first script in the
   * page, so before the game's bundle runs it replaces that array with a sink whose `push` takes
   * the message in -- and on a build without this layer the SDK's array simply fills to its bound
   * and is never read. A queue rather than a function call, so load order can never lose an event:
   * anything pushed before the sink existed is drained into it.
   *
   * On every patched build, on any page: a game may ask which version it is whether or not its
   * channel collects events, and whether or not this is a Board. What differs is only what the
   * sink does with an *event* -- collected where `startEvents` said so, dropped everywhere else.
   *
   * `push` returns a promise for a message with a `q` (the reply path, above) and 0 for anything
   * else, so nothing that pushes events sees a difference. `layer: true` together with that
   * promise is how the SDK knows something here answers.
   */
  function installSink() {
    var scope = typeof globalThis !== 'undefined' ? globalThis : window;
    var earlier = scope.__bfEvents;
    /* Without promises there is nothing to hand back, and the SDK reads a 0 as "no answer". */
    var answers = typeof Promise === 'function';

    scope.__bfEvents = {
      layer: true,
      push: function () {
        var reply = 0;
        for (var i = 0; i < arguments.length; i++) {
          try {
            var entry = arguments[i];
            if (isPlay(entry)) {
              // Before the question test: a play message the game awaits carries a `q` too.
              var answer = acceptPlay(entry, answers);
              if (answer) reply = answer;
            } else if (isQuestion(entry)) {
              if (answers) reply = ask(entry);
            } else if (collectingEvents) {
              acceptEvent(entry);
            }
          } catch (ignored) {
            // One bad message is that message's problem, not the game's.
          }
        }
        return reply;
      }
    };

    // A question pushed onto a plain array was answered with the array's length, and nobody is
    // waiting on it. Events pushed there are still events, and play records are still records --
    // only nobody is waiting on their answer either.
    if (earlier && Object.prototype.toString.call(earlier) === '[object Array]') {
      for (var j = 0; j < earlier.length; j++) {
        try {
          var early = earlier[j];
          if (isPlay(early)) {
            if (collectingPlay && early.op !== 'query' && early.op !== 'link') acceptPlay({ bf: 'play', op: early.op, id: early.id, player: early.player, players: early.players, value: early.value, variant: early.variant, on: early.on, at: early.at, stamp: early.stamp }, false);
          } else if (collectingEvents && !isQuestion(early)) {
            acceptEvent(early);
          }
        } catch (ignored) {
          // Same rule.
        }
      }
    }
  }

  try {
    installSink();
  } catch (ignored) {
    // A layer with no sink is a layer the SDK treats as absent: the game shows nothing.
  }

  /* ---- start ------------------------------------------------------------------------- */

  function start() {
    try {
      var config = currentConfig();
      drawButton(config);
      // Once drawn, look for newer settings -- for next time, and for now if they differ.
      refreshConfig(applyConfig, refreshTtl());
      // The button is sized against the window, so a resized one is a wrongly-sized button.
      window.addEventListener('resize', function () {
        drawButton(currentConfig());
      });
    } catch (ignored) {
      // Whatever went wrong here, the game keeps running.
    }
    // Its own try, so a failure in any of them never stops the others.
    try {
      startUpdateNotice();
    } catch (ignored) {
      // Same rule.
    }
    try {
      startSessions();
    } catch (ignored) {
      // Same rule.
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
