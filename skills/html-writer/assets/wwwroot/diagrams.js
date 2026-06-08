/*
 * MedGuide docs · diagrams (classic script — NOT a module)
 *
 * Initialises Mermaid with the Anthropic-style theme, then wires
 * svg-pan-zoom + a floating toolbar + fullscreen onto every `.diagram`.
 *
 * Markup contract:
 *   <div class="diagram">
 *     <div class="mermaid [is-tall]">… mermaid source …</div>
 *   </div>
 *
 * Why classic (non-module): browsers block ES-module loading from `file://`
 * origins (treated as null-origin → CORS-blocked). Docs are opened directly
 * via `file://`, so this file must work without a local web server.
 *
 * Required globals — load these BEFORE this script in the host HTML:
 *   <script src="https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js"></script>
 *   <script src="https://cdn.jsdelivr.net/npm/svg-pan-zoom@3.6.1/dist/svg-pan-zoom.min.js"></script>
 *   <script src="../wwwroot/diagrams.js"></script>
 */

(function () {
  "use strict";

  var MERMAID_THEME = {
    background:          "#FFFFFF",
    primaryColor:        "#FAF9F5",
    primaryTextColor:    "#141413",
    primaryBorderColor:  "#3D3D3A",
    lineColor:           "#87867F",
    secondaryColor:      "#F0EEE6",
    tertiaryColor:       "#FFFFFF",
    clusterBkg:          "#F0EEE6",
    clusterBorder:       "#D1CFC5",
    fontFamily:          'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    fontSize:            "13px",
    edgeLabelBackground: "#FAF9F5",
    actorBkg:            "#FFFFFF",
    actorBorder:         "#3D3D3A",
    actorTextColor:      "#141413",
    actorLineColor:      "#87867F",
    signalColor:         "#3D3D3A",
    signalTextColor:     "#141413",
    labelBoxBkgColor:    "#FFFFFF",
    labelBoxBorderColor: "#D1CFC5",
    labelTextColor:      "#141413",
    noteBorderColor:     "#D97757",
    noteBkgColor:        "#FAF9F5",
    noteTextColor:       "#3D3D3A"
  };

  var TOOLBAR_HTML =
    '<div class="diagram-toolbar" role="toolbar" aria-label="Diagram controls">' +
      '<button class="diag-btn btn-out"   title="Zoom out">−</button>' +
      '<button class="diag-btn btn-in"    title="Zoom in">+</button>' +
      '<span class="diag-sep"></span>' +
      '<button class="diag-btn btn-reset" title="Reset view">⟳</button>' +
      '<button class="diag-btn btn-full"  title="Fullscreen">⛶</button>' +
    '</div>' +
    '<div class="diag-hint">scroll to zoom · drag to pan</div>';

  function showError(message) {
    if (window.console && console.error) console.error("[diagrams.js]", message);
    var diagrams = document.querySelectorAll(".diagram");
    for (var i = 0; i < diagrams.length; i++) {
      diagrams[i].insertAdjacentHTML(
        "afterbegin",
        '<div style="padding:12px 16px;background:#FDECE6;border-bottom:1px solid #D1CFC5;color:#B85C3E;font-family:ui-monospace,monospace;font-size:11px;letter-spacing:0.02em;">' +
          "⚠ diagram setup failed — " + message +
        "</div>"
      );
    }
  }

  function setupDiagram(container, svgPanZoom) {
    var svg = container.querySelector("svg");
    if (!svg) return;

    // Mermaid bakes width/height onto the SVG; strip so the host element controls size.
    svg.removeAttribute("style");
    svg.removeAttribute("width");
    svg.removeAttribute("height");
    svg.style.width = "100%";
    svg.style.height = "100%";
    svg.style.maxWidth = "none";

    container.insertAdjacentHTML("beforeend", TOOLBAR_HTML);

    var pz = svgPanZoom(svg, {
      zoomEnabled:               true,
      controlIconsEnabled:       false,
      panEnabled:                true,
      dblClickZoomEnabled:       true,
      mouseWheelZoomEnabled:     true,
      preventMouseEventsDefault: true,
      fit:                       true,
      contain:                   false,
      center:                    true,
      minZoom:                   0.3,
      maxZoom:                   8,
      zoomScaleSensitivity:      0.35
    });

    container.querySelector(".btn-in").addEventListener("click", function () { pz.zoomIn(); });
    container.querySelector(".btn-out").addEventListener("click", function () { pz.zoomOut(); });
    container.querySelector(".btn-reset").addEventListener("click", function () {
      pz.resetZoom();
      pz.resetPan();
      pz.fit();
      pz.center();
    });
    container.querySelector(".btn-full").addEventListener("click", function () {
      var fs = document.fullscreenElement || document.webkitFullscreenElement;
      if (!fs) {
        (container.requestFullscreen || container.webkitRequestFullscreen).call(container);
      } else {
        (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      }
    });

    function refit() { pz.resize(); pz.fit(); pz.center(); }
    window.addEventListener("resize", refit);
    document.addEventListener("fullscreenchange", refit);
    document.addEventListener("webkitfullscreenchange", refit);

    // First-interaction hint fade.
    var hint = container.querySelector(".diag-hint");
    function fade() { if (hint) hint.classList.add("fade"); }
    container.addEventListener("wheel", fade, { once: true, passive: true });
    container.addEventListener("mousedown", fade, { once: true });
    setTimeout(fade, 6000);
  }

  function run() {
    if (typeof window.mermaid === "undefined") {
      return showError("mermaid global not found — include the mermaid CDN script before diagrams.js");
    }
    if (typeof window.svgPanZoom !== "function") {
      return showError("svg-pan-zoom global not found — include the svg-pan-zoom CDN script before diagrams.js");
    }

    window.mermaid.initialize({
      startOnLoad:    false,
      securityLevel:  "loose",
      theme:          "base",
      themeVariables: MERMAID_THEME,
      flowchart:      { curve: "basis", padding: 16, htmlLabels: true, useMaxWidth: false },
      sequence:       { actorMargin: 50, boxMargin: 10, messageMargin: 35, useMaxWidth: false }
    });

    var runPromise;
    try {
      runPromise = window.mermaid.run({ querySelector: ".mermaid" });
    } catch (err) {
      return showError(err && err.message ? err.message : String(err));
    }

    Promise.resolve(runPromise)
      .then(function () {
        var diagrams = document.querySelectorAll(".diagram");
        for (var i = 0; i < diagrams.length; i++) {
          setupDiagram(diagrams[i], window.svgPanZoom);
        }
      })
      .catch(function (err) {
        showError(err && err.message ? err.message : String(err));
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run);
  } else {
    run();
  }
})();
