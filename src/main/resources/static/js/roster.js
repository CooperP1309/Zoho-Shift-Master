/*  Roster grid enhancements for the shift dashboard
 *
 *  - Gives every staff member a consistent colour and tints
 *    the roster cells they're assigned to.
 *  - Keeps the per-person slot counts in the staff list live.
 *  - Flags unsaved changes and warns before leaving the page.
 *
 *  Purely cosmetic: the form posts exactly as it would without JS.
 */
(function () {
    "use strict";

    var form = document.getElementById("roster-form");
    if (!form) return;

    var selects = form.querySelectorAll("select");
    var saveBar = document.getElementById("save-bar");
    var status = document.getElementById("save-status");
    var dirty = false;

    // Spread hues around the wheel, starting at the brand teal
    function colourFor(id) {
        var hue = (182 + Number(id) * 137.508) % 360;
        return {
            solid: "hsl(" + hue + ", 62%, 50%)",
            tint: "hsl(" + hue + ", 70%, 95%)"
        };
    }

    function paint(select) {
        var value = select.value;
        if (value) {
            var c = colourFor(value);
            select.classList.remove("is-empty");
            select.style.backgroundColor = c.tint;
            select.style.borderLeftColor = c.solid;
        } else {
            select.classList.add("is-empty");
            select.style.backgroundColor = "";
            select.style.borderLeftColor = "";
        }
    }

    function updateCounts() {
        var counts = {};
        selects.forEach(function (s) {
            if (s.value) counts[s.value] = (counts[s.value] || 0) + 1;
        });
        document.querySelectorAll(".staff-list li[data-staff-id]").forEach(function (li) {
            var id = li.getAttribute("data-staff-id");
            var n = counts[id] || 0;
            li.querySelector(".swatch").style.background = colourFor(id).solid;
            li.querySelector(".count").textContent = n + (n === 1 ? " slot" : " slots");
        });
    }

    function markDirty() {
        if (dirty) return;
        dirty = true;
        saveBar.classList.add("dirty");
        status.textContent = "Unsaved changes";
    }

    selects.forEach(function (s) {
        paint(s);
        s.addEventListener("change", function () {
            paint(s);
            updateCounts();
            markDirty();
        });
    });
    updateCounts();

    form.addEventListener("submit", function () { dirty = false; });

    window.addEventListener("beforeunload", function (e) {
        if (!dirty) return;
        e.preventDefault();
        e.returnValue = "";
    });
})();
