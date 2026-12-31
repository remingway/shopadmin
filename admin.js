console.log("js verze 34.6.0");

/* pokud je dark theme */ const isDark = document.body.classList.contains('theme-dark');

/* procentuální sleva u akční ceny */

const injectPercentageInput = () => {
    const parsePrice = (val) => {
        if (!val) return NaN;
        const normalized = String(val)
            .replace(/[\s\u00A0\u202F]/g, '') // odstraní běžné i nedělitelné mezery
            .replace(',', '.');
        return parseFloat(normalized);
    };

    const actionPriceInputs = document.querySelectorAll('input[name^="actionPrice."]');
    
    actionPriceInputs.forEach((actionInput) => {
        if (actionInput.dataset.hasPercentInput) return;
        
        const row = actionInput.closest("tr");
        if (!row) return;

        const id = actionInput.name.split('.')[1];
        const standardInput = row.querySelector(`input[name="standardPrice.${id}"]`);
        if (!standardInput) return;

        const percentInput = document.createElement("input");
        percentInput.type = "text";
        percentInput.className = "numberField xs";
        percentInput.style.marginLeft = "6px";
        percentInput.style.background = "#fff3a320";
        percentInput.placeholder = "%";

        const updatePercent = () => {
            const act = parsePrice(actionInput.value);
            const std = parsePrice(standardInput.value);
            
            if (!std || isNaN(act)) {
                percentInput.value = "";
                return;
            }
            const res = Math.floor(100 - (act / std) * 100);
            percentInput.value = res + "%";
        };

        const updateActionPrice = () => {
            const rawValue = percentInput.value.trim();
            if (rawValue === "" || rawValue === "%") {
                actionInput.value = "";
                return;
            }

            const disc = parseFloat(rawValue.replace("%", "").replace(',', '.'));
            const std = parsePrice(standardInput.value);
            
            if (isNaN(disc) || !std) return;
            
            const newActionPrice = Math.floor(std * (1 - disc / 100));

            // 1. Nastavení hodnoty přes nativní setter prototypu (obchází překrytí)
            const nativeSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
            nativeSetter.call(actionInput, newActionPrice);
            
            // 2. Vyvolání událostí pro frameworky
            ['input', 'change', 'blur'].forEach(evt => {
                actionInput.dispatchEvent(new Event(evt, { bubbles: true }));
            });

            updatePercent();
        };

        // Eventy
        actionInput.addEventListener("blur", updatePercent);
        standardInput.addEventListener("blur", updatePercent);
        percentInput.addEventListener("blur", updateActionPrice);
        
        percentInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                e.preventDefault();
                updateActionPrice();
            }
        });

        updatePercent();
        actionInput.dataset.hasPercentInput = "true";
        
        // Vložení vedle původního inputu
        const container = actionInput.closest(".v2FormField__input");
        if(container) container.appendChild(percentInput);
    });
};

const observer = new MutationObserver(() => {
    injectPercentageInput();
});
observer.observe(document.body, { childList: true, subtree: true });
injectPercentageInput();


/* END procentuální sleva u akční ceny END */
/* vždy zobrazit přehled u objednávek a produktů */

const anchors = ["a.navigation__link.navigation__link--123", "a.navigation__link.navigation__link--155"];

anchors.forEach((anchorSelector) => {
    const anchor = document.querySelector(anchorSelector);
    if (anchor) {
        const liElement = anchor.closest("li");
        if (liElement) {
            const liClone = liElement.cloneNode(true);
            const newUl = document.createElement("ul");
            newUl.style.setProperty("display", "block", "important");
            newUl.appendChild(liClone);
            const ulElement = liElement.closest("ul");
            if (ulElement) {
                ulElement.parentNode.insertBefore(newUl, ulElement.nextSibling);
            } else {
                console.error("Rodičovský <ul> nenalezen.");
            }
        } else {
            console.error("Rodičovský <li> nenalezen.");
        }
    } else {
        console.error(`<a> s třídou ${anchorSelector} nenalezen.`);
    }
});

document.querySelector('.navigation__link--122')?.style.setProperty('margin-bottom','0','important');// roztažení prostoru pro vložení "přehledu"
document.querySelector('.navigation__link--153')?.style.setProperty('margin-bottom','0','important');// roztažení prostoru pro vložení "přehledu"
document.querySelector('.navigation__link--154')?.style.setProperty('margin-bottom','0','important');// roztažení prostoru pro vložení "přehledu"
document.querySelector('.navigation__link--1070')?.style.setProperty('margin-bottom','0','important');// roztažení prostoru pro vložení "přehledu"


/* END vždy zobrazit přehled u objednávek a produktů END */
/* označení více jak 1 ks v objednávce */

if (location.href.includes("/admin/prehled-objednavek/")) {
    setInterval(function () {
        var cells = document.querySelectorAll(".table__cell--number");
        cells.forEach(function (cell) {
            var text = cell.innerText.trim();

            if (text.includes("/")) {
                text = text.split("/").pop().trim();
            }

            if (text === "" || text === "Množství") {
                cell.style.backgroundColor = "";
                return;
            }

            var match = text.match(/\d+/);
            var qty = match ? parseInt(match[0], 10) : null;

            if (qty === null || qty <= 1) {
                cell.style.backgroundColor = "";
            } else {
                var t = qty * 20;
                var startHue = 350;
                var endHue = 0;
                var hue = startHue + (endHue - startHue) * t;

                cell.style.backgroundColor = `hsl(${hue.toFixed(1)},100%, 50%, 0.3)`;
                //cell.style.color: isDark ? "#fff" : "#000";
            }
        });
    }, 200);
}

/* END označení více jak 1 ks v objednávce END */
/* Kontrola Dobírek a přehození do vyřizuje se */

if (location.href.includes("/admin/prehled-objednavek/")) {
    var dropdownList = document.querySelectorAll("ul.dropdown-ready li");
    if (dropdownList[7].classList.contains("active")) {
        var divSelectElement = document.querySelectorAll("td div.v2FormField__select");
        if (divSelectElement.length > 0) {
            var tbody = document.querySelector("tbody");
            var trs = tbody.querySelectorAll("tr");
            var trsCount = trs.length;
            for (var i = 0; i < trsCount; i++) {
                var v2inlines = trs[i].querySelectorAll("div.v2inline.v2inline--justifyBetween");
                var spanElement = v2inlines[1].querySelector("span");
                if (spanElement && spanElement.textContent.trim() === "Dobírkou") {
                    var selectElement = divSelectElement[i].querySelector("select");
                    selectElement.value = "-2";
                    selectElement.style.backgroundColor = "#55995555";
                }
            }
        }
    }

 /* END Kontrola Dobírek a přehození do vyřizuje se END */
 /* Zaplaceno přehodit do Vyřizuje se */

    var dropdownList = document.querySelectorAll("ul.dropdown-ready li");
    if (dropdownList[6].classList.contains("active")) {
        var divSelectElement = document.querySelectorAll("td div.v2FormField__select");
        if (divSelectElement.length > 0) {
            var tbody = document.querySelector("tbody");
            var trs = tbody.querySelectorAll("tr");
            var trsCount = trs.length;
            for (var i = 0; i < trsCount; i++) {
                var selectElement = divSelectElement[i].querySelector("select");
                if (selectElement) selectElement.value = "-2";
                if (selectElement) selectElement.style.backgroundColor = "#55995555";
            }
        }
    }
}
/* END Zaplaceno přehodit do Vyřizuje se END */
/* počet dnů u datumu */

if (location.href.includes("/admin/prehled-objednavek/")) {
    var spans = document.querySelectorAll("span.grey.nowrap");
    if (spans.length > 0) {
        var currentDate = new Date();
        spans.forEach(function (span, index) {
            var dateString = span.textContent.trim();
            var dateParts = dateString.split(" ")[0].split(".");
            var timeParts = dateString.split(" ")[1].split(":");
            var dateObject = new Date(
                parseInt(dateParts[2]),
                parseInt(dateParts[1]) - 1,
                parseInt(dateParts[0]),
                parseInt(timeParts[0]),
                parseInt(timeParts[1])
            );
            var timeDiff = currentDate - dateObject;
            var daysDiff = Math.ceil(timeDiff / (1000 * 60 * 60 * 24)) - 1;
            const parentTr = span.closest("tr");
            const selectField1 = parentTr.querySelector('[data-testid="orderCode"]');
            if (selectField1.nextSibling) {
                let newSpan = document.createElement("span");
                newSpan.textContent += "\u00A0(" + daysDiff + ")\u00A0";
                selectField1.parentNode.insertBefore(newSpan, selectField1.nextSibling);

                var dropdownList = document.querySelectorAll("ul.dropdown-ready li");

                if (dropdownList[7].classList.contains("active")) {
                /* nevyřízeno */
                    if (daysDiff >= 3) {
                        newSpan.style.backgroundColor = "#cf000363";
                        newSpan.style.borderRadius = "10px";

                        /* přesunout dlouho nezaplacené objednávky do "Stále nezaplacené" */

                        var divSelectElement = document.querySelectorAll("td div.v2FormField__select");
                        var selectElement = divSelectElement[index].querySelector("select");
                        if (selectElement && selectElement.value != "-2") selectElement.value = "39";
                        if (selectElement && selectElement.value != "-2") selectElement.style.backgroundColor = "#55995555";

                        /* END přesunout dlouho nezaplacené objednávky do "Stále nezaplacené" END */
                    }
                }
                if (dropdownList[3].classList.contains("active")) {
                /* odesláno */
                    var previousMonth = currentDate.getMonth() - 1;
                    var previousMonthYear = currentDate.getFullYear();
                    if (previousMonth < 0) {
                        previousMonth = 11;
                        previousMonthYear -= 1;
                    }
                    var elementDobírky = document.querySelector(
                        `tr:nth-child(${index + 1}) td:nth-child(5) div.v2inline.v2inline--justifyBetween span`
                    );
                    if (elementDobírky && elementDobírky.textContent.trim() === "Dobírkou") {
                        if (dateObject.getMonth() === previousMonth && dateObject.getFullYear() === previousMonthYear) {
                            newSpan.style.backgroundColor = "#0000ff66";
                            newSpan.style.borderRadius = "10px";
                        }
                    }
                }
            }
        });
    }
}

/* END počet dnů u datumu END */
/* přepínání tabování mezi sloupci a řádky - další tlačítko u "uložit" */

    setTimeout(() => {
        initTabindexSwitcher();
    }, 2000);

function initTabindexSwitcher() {
    if (!document.querySelector("tbody")) return;
    
    let tabindexEnabled = localStorage.getItem("tabindexEnabled") === "true";
    
    // Nastavení stavu při startu
    if (tabindexEnabled) applyTabindex();
    else removeTabindex();

    // Seznam selektorů pro obě místa, kam chceme tlačítko vložit
    const containers = [
        ".content-buttons",           // Původní místo
        ".section__controlsHeader"    // Nové místo
    ];

    let targetContainer = null;
    for (let selector of containers) {
        targetContainer = document.querySelector(selector);
        if (targetContainer) break; // Pokud našel první platný, použijeme ho
    }

    // Pokud jsme nic nenašli nebo už tlačítko existuje, končíme
    if (!targetContainer || document.getElementById("toggleTabindex")) return;

    const buttonA = document.createElement("a");
    buttonA.id = "toggleTabindex";
    buttonA.className = "btn btn-sm btn-primary"; // Styl tlačítka
    buttonA.textContent = "column tab";
    buttonA.title = "tabování po sloupcích";
    buttonA.style.marginRight = "10px"; // Mezera od tlačítka Uložit
    buttonA.style.backgroundColor = tabindexEnabled ? "#14b1ef" : "#00000055";
    buttonA.style.cursor = "pointer";

    // Vložení na začátek kontejneru (vlevo od ostatních prvků)
    targetContainer.insertBefore(buttonA, targetContainer.firstChild);

    buttonA.addEventListener("click", () => {
        tabindexEnabled = !tabindexEnabled;
        localStorage.setItem("tabindexEnabled", tabindexEnabled);
        
        buttonA.style.backgroundColor = tabindexEnabled ? "#14b1ef" : "#00000055";

        if (tabindexEnabled) {
            applyTabindex();
        } else {
            removeTabindex();
        }
    });
}

function applyTabindex() {
    document.querySelectorAll("tbody").forEach((tbody) => {
        const rows = Array.from(tbody.querySelectorAll("tr"));
        if (!rows.length) return;

        const colsCount = rows[0].querySelectorAll("td").length;
        let tabIndex = 1;

        for (let col = 0; col < colsCount; col++) {
            const cells = rows.map((row) => row.querySelectorAll("td")[col]).filter(Boolean);

            // zjistíme maximální počet inputů v buňkách sloupce
            const maxInputs = Math.max(...cells.map((cell) => cell.querySelectorAll("input, select, a").length));

            // PRVNÍ inputy, DRUHÉ inputy, TŘETÍ inputy...
            for (let inputIndex = 0; inputIndex < maxInputs; inputIndex++) {
                cells.forEach((cell) => {
                    const inputs = cell.querySelectorAll("input, select, a");
                    const input = inputs[inputIndex];
                    if (!input) return;

                    input.setAttribute("tabindex", tabIndex++);
                });
            }
        }
    });
}

function removeTabindex() {
    document.querySelectorAll("tbody").forEach((tbody) => {
        tbody.querySelectorAll("input, select, a").forEach((input) => {
            input.removeAttribute("tabindex");
        });
    });
}

(function() {
    const selector = "span[role='spinbutton']";

    document.addEventListener('keydown', function(e) {
                if (localStorage.getItem("tabindexEnabled") !== "true" || e.key !== 'Tab') return;

        const target = e.target;
        const tbody = target.closest('tbody');
        if (!tbody) return;

        const currentRow = target.closest('tr');
        const allRows = Array.from(tbody.querySelectorAll('tr'));
        const rowIndex = allRows.indexOf(currentRow);
        const cell = target.closest('td');
        const allCellsInRow = Array.from(currentRow.querySelectorAll('td'));
        const colIndex = allCellsInRow.indexOf(cell);

        let nextRowIndex, nextColIndex;

        if (e.shiftKey) {
            // LOGIKA PRO SHIFT + TAB (zpět)
            nextRowIndex = rowIndex - 1;
            nextColIndex = colIndex;

            if (nextRowIndex < 0) {
                nextRowIndex = allRows.length - 1;
                nextColIndex = colIndex - 1;
            }
        } else {
            // LOGIKA PRO TAB (vpřed)
            nextRowIndex = rowIndex + 1;
            nextColIndex = colIndex;

            if (nextRowIndex >= allRows.length) {
                nextRowIndex = 0;
                nextColIndex = colIndex + 1;
            }
        }

        // Validace indexů a posun fokusu
        if (nextColIndex >= 0 && nextColIndex < allCellsInRow.length) {
            const nextRow = allRows[nextRowIndex];
            const nextCell = nextRow.querySelectorAll('td')[nextColIndex];
            
            if (nextCell) {
                const nextFocusable = nextCell.querySelectorAll(selector);
                if (nextFocusable.length > 0) {
                    e.preventDefault();
                    // Pokud jdeme zpět (Shift+Tab), fokusujeme poslední prvek v buňce
                    const indexToFocus = e.shiftKey ? nextFocusable.length - 1 : 0;
                    nextFocusable[indexToFocus].focus();
                }
                // ... v rámci bloku if (nextCell) { ...

if (nextFocusable.length > 0) {
    e.preventDefault();
    const elementToFocus = nextFocusable[0];
    elementToFocus.focus();

    setTimeout(() => {
        // Simulace Ctrl+A pro označení všeho uvnitř elementu
        const ctrlA = new KeyboardEvent('keydown', {
            key: 'a',
            code: 'KeyA',
            ctrlKey: true,
            metaKey: true, // pro Mac uživatele
            bubbles: true,
            cancelable: true
        });
        elementToFocus.dispatchEvent(ctrlA);
    }, 50); // Mírné prodloužení pro jistotu, že focus proběhl
}
            }
        }
    });
})();


/* END přepínání tabování mezi sloupci a řádky - další tlačítko u "uložit" END */
/* zvýraznění přehazování objednávek do odesláno a tisk */

if (location.href.includes("/admin/prehled-objednavek/")) {
    var dropdownLists = document.querySelectorAll("ul.dropdown-ready li");
    if (dropdownLists[5].classList.contains("active")) {
        var originalButton1 = document.querySelectorAll('a[data-custom-action="openCreateAndPrintShipmentsModal"]')[1];
        if (originalButton1) {
            if (originalButton1) {
                originalButton1.style.backgroundColor = "#55995555";
                var newButtonTisk = document.createElement("button");
                newButtonTisk.className = "btn btn-sm btn-secondary";
                newButtonTisk.style.backgroundColor = "#55995555";
                newButtonTisk.innerText = "Tisk";
                newButtonTisk.addEventListener("click", function (event) {
                    originalButton1.click();
                });
                var dropdownMenu = document.querySelector(".massAction");
                dropdownMenu.appendChild(newButtonTisk);
            }
        }
        var originalButton2 = document.querySelector('a[rel="massStatusChange|2"]');
        if (originalButton2) {
            var parentSpan = originalButton2
                .closest(".massAction__submenuTrigger")
                .querySelector(".massAction__submenuHeader");
            originalButton2.style.backgroundColor = "#55995555";
            if (
                originalButton2 &&
                originalButton2.textContent.includes("Odeslaná") &&
                parentSpan &&
                parentSpan.textContent.includes("Stav")
            ) {
                var newButtonOdeslana = document.createElement("button");
                newButtonOdeslana.className = "btn btn-sm btn-secondary";
                newButtonOdeslana.style.backgroundColor = "#55995555";
                newButtonOdeslana.innerText = "Odeslaná";
                newButtonOdeslana.addEventListener("click", function (event) {
                    originalButton2.click();
                });
                var dropdownMenu = document.querySelector(".massAction");
                dropdownMenu.appendChild(newButtonOdeslana);
            }
        }
    }
    if (dropdownLists[4].classList.contains("active")) {
        if (document.querySelector('a[rel="massStatusChange|-3"]')) {
            var originalButton = document.querySelector('a[rel="massStatusChange|-3"]');
            var parentSpan = originalButton
                .closest(".massAction__submenuTrigger")
                .querySelector(".massAction__submenuHeader");

            originalButton.style.backgroundColor = "#55995555";

            if (
                originalButton &&
                originalButton.textContent.includes("Vyřízena") &&
                parentSpan &&
                parentSpan.textContent.includes("Stav")
            ) {
                var newButtonVyrizena = document.createElement("button");
                newButtonVyrizena.className = "btn btn-sm btn-secondary";
                newButtonVyrizena.style.marginBottom = "10px";
                newButtonVyrizena.style.backgroundColor = "#55995555";
                newButtonVyrizena.innerText = "Vyřízena";

                newButtonVyrizena.addEventListener("click", function (event) {
                    originalButton.click();
                });

                var dropdownMenu = document.querySelector(".massAction");
                dropdownMenu.appendChild(newButtonVyrizena);
            }
        }
    }
    if (dropdownLists[6].classList.contains("active")) {
        if (document.querySelector('a[rel="massStatusChange|-2"]')) {
            var originalButton = document.querySelector('a[rel="massStatusChange|-2"]');
            var parentSpan = originalButton
                .closest(".massAction__submenuTrigger")
                .querySelector(".massAction__submenuHeader");

            originalButton.style.backgroundColor = "#55995555";

            if (
                originalButton &&
                originalButton.textContent.includes("Vyřizuje se") &&
                parentSpan &&
                parentSpan.textContent.includes("Stav")
            ) {
                var newButtonVyrizujese = document.createElement("button");
                newButtonVyrizujese.className = "btn btn-sm btn-secondary";
                newButtonVyrizujese.style.marginBottom = "10px";
                newButtonVyrizujese.style.backgroundColor = "#55995555";
                newButtonVyrizujese.innerText = "Vyřizuje se";

                newButtonVyrizujese.addEventListener("click", function (event) {
                    originalButton.click();
                });

                var dropdownMenu = document.querySelector(".massAction");
                dropdownMenu.appendChild(newButtonVyrizujese);
            }
        }
    }
}

/* END zvýraznění přehazování objednávek do odesláno a tisk END */
/* zobrazení skladových zásob produktů na /admin/ */

const csvUrl = "https://www.artyrium.cz/export/products.csv?patternId=11&partnerId=14&hash=fb37ca04338a033910bb58806735dfd92f8abe968e8d7c8f83c3bbc2ed58f6b2";
const categoriesCsvUrl = "https://www.artyrium.cz/export/categories.csv?partnerId=14&patternId=-31&hash=c1031038e1fa0ffcaede5010caad03c7cde041497b08e5f932acbe5e81a91268";
const googleSheetCsvUrl = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSOYwXz84zk8UYO1e_pqkyXQPpYLDIJ9b1V6BURnysGQNEuerZpCoFL8BvxySqMS2qgTmvIANF85AZx/pub?gid=1452505840&single=true&output=csv";

// --- 1️⃣ Pomocná funkce pro načtení obalů z Google Sheets ---
async function nactiObalyzGoogleSheets() {
    const obalyData = [];
    const sledovaneNazvy = ["zápisník obal", "diář obal", "šanon obal", "krabice"];

    if (!googleSheetCsvUrl) {
        console.warn("Není nastaven platný odkaz pro Google Sheets.");
        return obalyData;
    }

    try {
        const response = await fetch(googleSheetCsvUrl);
        if (!response.ok) throw new Error("Google Sheets HTTP " + response.status);
        const text = await response.text();
        
        const delimiter = text.includes(";") ? ";" : ",";
        const rows = text.trim().split("\n").map(r => r.split(delimiter));

        rows.forEach(row => {
            if (row.length < 2) return;
            const nazev = row[0].replace(/^"|"$/g, "").trim();
            const hodnotaText = row[1].replace(/^"|"$/g, "").trim();

            if (sledovaneNazvy.includes(nazev)) {
                const hodnota = parseFloat(hodnotaText.replace(",", "."));
                obalyData.push({
                    name: nazev,
                    value: isNaN(hodnota) ? 0 : hodnota,
                    image: null,
                    isNegative: false
                });
            }
        });
    } catch (err) {
        console.error("Chyba při načítání dat z Google Sheets:", err);
    }
    return obalyData;
}

// --- 1b️⃣ Pomocná funkce pro načtení mapy kódů kategorií z categories.csv ---
async function nactiKodyKategorii() {
    const categoryCodeMap = {};

    try {
        const response = await fetch(categoriesCsvUrl);
        if (!response.ok) throw new Error("Categories CSV HTTP " + response.status);
        const text = await response.text();

        const delimiter = text.includes(";") ? ";" : ",";
        const rows = text.trim().split(/\r?\n/).map(r => r.split(delimiter));

        for (let i = 1; i < rows.length; i++) {
            const cols = rows[i].map(c => c.replace(/^"|"$/g, "").trim());
            const code = cols[0]; // sloupec A: kód kategorie
            const name = cols[7]; // sloupec H: název kategorie

            if (code && name) {
                const normalizedName = name.toLowerCase();
                if (!categoryCodeMap[normalizedName]) {
                    categoryCodeMap[normalizedName] = code;
                }
            }
        }
    } catch (err) {
        console.error("Chyba při načítání kódů kategorií:", err);
    }

    return categoryCodeMap;
}

// --- 2️⃣ Funkce pro vložení a zobrazení produktů na /admin/ ---
let renderCategoriesFn = null;

async function zobrazProduktyNaDashboardu() {
    const path = window.location.pathname;
    if (path !== "/admin/" && path !== "/admin") return;

    const targetSection = document.querySelector(".section.section-1.section--no-space");
    if (!targetSection) return;

    if (document.getElementById("produktyDashboardSection")) return;

    const wrapperSection = document.createElement("div");
    wrapperSection.id = "produktyDashboardSection";
    wrapperSection.className = "section section--no-space";
    wrapperSection.style.marginBottom = "20px";

    const widgetBox = document.createElement("div");
    widgetBox.className = "ui-widget ui-widget-content ui-corner-all";
    wrapperSection.appendChild(widgetBox);

    const heading = document.createElement("h2");
    heading.textContent = "Produkty pod minimem";
    Object.assign(heading.style, {
        margin: "0 0 15px 0",
        fontSize: "16px",
        fontWeight: "600",
        color: isDark ? "#fff" : "#222"
    });

    widgetBox.appendChild(heading);

    const outputDiv = document.createElement("div");
    outputDiv.id = "produktyLoading";
    outputDiv.textContent = "Načítám skladové zásoby...";
    outputDiv.style.fontSize = "13px";
    outputDiv.style.color = "#666";
    widgetBox.appendChild(outputDiv);

    targetSection.parentNode.insertBefore(wrapperSection, targetSection);

    try {
        const [responseEshop, dataObaly, categoryCodeMap] = await Promise.all([
            fetch(csvUrl),
            nactiObalyzGoogleSheets(),
            nactiKodyKategorii()
        ]);

        if (!responseEshop.ok) throw new Error("HTTP " + responseEshop.status);
        const text = await responseEshop.text();
        const delimiter = text.includes(";") ? ";" : ",";
        const rows = text.trim().split(/\r?\n/).map((r) => r.split(delimiter));

        const categories = {};

        if (dataObaly.length > 0) {
            categories["Obaly"] = dataObaly;
        }

        const headers = rows[0].map((h) => h.replace(/^"|"$/g, "").trim());

        const idxImage = headers.indexOf("image");
        const idxName = headers.indexOf("name");
        const idxCategory = headers.indexOf("defaultCategory");
        const idxStock = headers.indexOf("stock");
        const idxStockMin = headers.indexOf("stockMinSupply");
        const idxNegativeAmount = headers.indexOf("negativeAmount");
        const variantIndexes = headers.map((h, i) => (h.startsWith("variant:") ? i : -1)).filter((i) => i !== -1);

        for (let i = 1; i < rows.length; i++) {
            const cols = rows[i].map((c) => c.replace(/^"|"$/g, "").trim());
            const colC = cols[idxName];
            const colD = cols[idxCategory];
            const colE = parseFloat(cols[idxStock]?.replace(",", "."));
            const colF = parseFloat(cols[idxStockMin]?.replace(",", "."));
            const isNegativeAmount = cols[idxNegativeAmount] === "1";

            if (!isNaN(colF) && !isNaN(colE) && colF > colE) {
                const parts = colD.split(">");
                const categoryName = parts[parts.length - 1].trim();

                const variants = variantIndexes
                    .map((idx) => cols[idx])
                    .filter((v) => v && v !== "")
                    .join(", ");

                const displayName = variants ? `${colC} (${variants})` : colC;

                if (!categories[categoryName]) categories[categoryName] = [];
                let imageUrl = cols[idxImage];

                if (imageUrl && imageUrl.includes("/orig/")) {
                    imageUrl = imageUrl.replace("/orig/", "/detail/");
                }

                categories[categoryName].push({
                    name: displayName,
                    value: colE,
                    image: imageUrl,
                    isNegative: isNegativeAmount
                });
            }
        }

        const container = document.createElement("div");
        container.id = "produktyContainer";
        container.style.position = "relative";
        widgetBox.appendChild(container);

        function renderCategories() {
            container.innerHTML = "";

            const columnWidth = 260;
            const gap = 20;

            const containerWidth = container.clientWidth || widgetBox.clientWidth - 40;
            const columnCount = Math.max(1, Math.floor((containerWidth + gap) / (columnWidth + gap)));

            const columnHeights = new Array(columnCount).fill(0);

            const sortedCategoryNames = Object.keys(categories).sort((a, b) => {
                const ar = localStorage.getItem("cat_" + a) === "red";
                const br = localStorage.getItem("cat_" + b) === "red";
                return Number(br) - Number(ar);
            });

            sortedCategoryNames.forEach((cat) => {
                const catDiv = document.createElement("div");
                catDiv.className = "produkty-category";
                catDiv.style.position = "absolute";
                catDiv.style.width = columnWidth + "px";

                let catState = localStorage.getItem("cat_" + cat) || "";
                if (catState === "red") catDiv.classList.add("red");

                // Hlavička kategorie: název vlevo + tlačítko/odkaz na kategorii vpravo
                const headerRow = document.createElement("div");
                headerRow.className = "produkty-category-header";
                Object.assign(headerRow.style, {
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "8px"
                });

                const catHeading = document.createElement("h3");
                catHeading.textContent = cat;
                catHeading.style.margin = "0";
                catHeading.style.cursor = "pointer";
                catHeading.style.color = "black";
                catHeading.onclick = () => {
                    catState = catState === "red" ? "" : "red";
                    localStorage.setItem("cat_" + cat, catState);
                    renderCategories();
                };

                headerRow.appendChild(catHeading);

                const categoryCode = categoryCodeMap[cat.toLowerCase()];
                if (categoryCode) {
                    const catLink = document.createElement("a");
                    catLink.href = `/admin/produkty/${encodeURIComponent(categoryCode)}/`;
                    catLink.className = "produkty-category-link";
                    catLink.textContent = "↗";
                    catLink.title = `Otevřít kategorii ${cat} (${categoryCode})`;
                    catLink.target = "_blank";
                    Object.assign(catLink.style, {
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: "2px 6px",
                        fontSize: "12px",
                        lineHeight: "1.2",
                        textDecoration: "none",
                        border: "1px solid #cfd6de",
                        borderRadius: "3px",
                        background: "#f6f8fa",
                        color: "#222",
                        flexShrink: "0"
                    });
                    headerRow.appendChild(catLink);
                }

                catDiv.appendChild(headerRow);

                categories[cat]
                    .sort((a, b) => {
                        if (cat === "Obaly") return 0;
                        return a.value - b.value;
                    })
                    .forEach((item) => {
                        const row = document.createElement("div");
                        row.className = "produkty-row";

                        const states = ["", "!", "✓"];
                        let prodState = localStorage.getItem("prod_" + cat + "_" + item.name) || "";

                        if (prodState === "!") row.classList.add("state-alert");
                        if (prodState === "✓") row.classList.add("state-ok");

                        const btn = document.createElement("button");
                        btn.className = "produkty-state-btn";
                        btn.textContent = prodState;

                        btn.onclick = () => {
                            const i = states.indexOf(prodState);
                            prodState = states[(i + 1) % states.length];
                            localStorage.setItem("prod_" + cat + "_" + item.name, prodState);
                            renderCategories();
                        };

                        row.appendChild(btn);

                        if (item.image) {
                            const img = document.createElement("img");
                            img.src = item.image;
                            img.alt = item.name;
                            row.appendChild(img);
                        }

                        const link = document.createElement("a");
                        link.href = "https://www.artyrium.cz/admin/vyhledavani/?string=" + encodeURIComponent(item.name);
                        link.textContent = `${item.name}: ${item.value}`;
                        link.target = "_blank";

                        if (item.isNegative) {
                            link.style.color = "#888";
                        }

                        row.appendChild(link);
                        catDiv.appendChild(row);
                    });

                container.appendChild(catDiv);

                const col = columnHeights.indexOf(Math.min(...columnHeights));
                const x = col * (columnWidth + gap);
                const y = columnHeights[col];

                catDiv.style.transform = `translate(${x}px, ${y}px)`;
                columnHeights[col] += catDiv.offsetHeight + gap;
            });

            container.style.height = Math.max(...columnHeights, 0) + "px";
            const loading = document.getElementById("produktyLoading");
            if (loading) loading.style.display = "none";
        }

        renderCategoriesFn = renderCategories;
        renderCategories();
    } catch (err) {
        const loading = document.getElementById("produktyLoading");
        if (loading) loading.textContent = "Chyba při načítání dat: " + err.message;
        console.error(err);
    }
}

// --- 3️⃣ Automatické spuštění ---
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", zobrazProduktyNaDashboardu);
} else {
    zobrazProduktyNaDashboardu();
}

window.addEventListener("resize", () => {
    if (typeof renderCategoriesFn === "function") {
        renderCategoriesFn();
    }
});

/* END zobrazení skladových zásob produktů na /admin/ END */
/* tlačítka kopírování ve statistikách */

if (location.href.includes("/admin/statistika-produktu/")) {
    const table = document.querySelector("table.table.checkbox-table tbody");

    let globalSumNumber = 0;
    let globalSumPrice = 0;

    if (table) {
        const rows = table.querySelectorAll("tr");

        rows.forEach((row, rowIndex) => {
            const numbers = row.querySelectorAll(".table__cell--number");
            const prices = row.querySelectorAll(".table__cell--price");

            if (numbers.length >= 2 && prices.length >= 1) {
                const priceEl = prices[0]; // 1. výskyt price
                const numberEl = numbers[1]; // 2. výskyt number
                const buttonContainer = numbers[0]; // kam vložíme tlačítka

                const cleanPrice = Number(priceEl.innerText.replace(/\s/g, "").replace("Kč", "").trim());
                const cleanNumber = Number(numberEl.innerText.trim());

                // vymažeme obsah containeru
                buttonContainer.innerHTML = "";

                // tlačítko: KOPÍROVAT (reset globálního součtu)
                const copyBtn = document.createElement("button");
                copyBtn.textContent = "📋";
                copyBtn.style.marginRight = "6px";
                copyBtn.style.cursor = "pointer";

                // tlačítko: PŘIČÍST k předchozímu globálnímu součtu
                const addBtn = document.createElement("button");
                addBtn.textContent = "➕";
                addBtn.style.cursor = "pointer";

                // event: 📋 tlačítko
                copyBtn.addEventListener("click", () => {
                    globalSumPrice = cleanPrice;
                    globalSumNumber = cleanNumber;

                    const textToCopy = `${globalSumNumber}\t${globalSumPrice}`;
                    navigator.clipboard.writeText(textToCopy);

                    // vizuálně označí aktivní tlačítko
                    copyBtn.classList.add("active-btn");
                    addBtn.classList.remove("active-btn");

                    // reset ostatních řádků
                    rows.forEach((otherRow) => {
                        if (otherRow !== row) {
                            const otherButtons = otherRow.querySelectorAll("button");
                            otherButtons.forEach((btn) => btn.classList.remove("active-btn"));
                        }
                    });
                });

                // event: ➕ tlačítko
                addBtn.addEventListener("click", () => {
                    globalSumPrice += cleanPrice;
                    globalSumNumber += cleanNumber;

                    const textToCopy = `${globalSumNumber}\t${globalSumPrice}`;
                    navigator.clipboard.writeText(textToCopy);

                    // vizuálně označí samo, ostatní necháme
                    addBtn.classList.add("active-btn");
                });

                // vložíme tlačítka
                buttonContainer.appendChild(copyBtn);
                buttonContainer.appendChild(addBtn);
            }
        });
    }
}

/* END tlačítka kopírování ve statistikách END */
/* neuhrazená dobírka generování QR kódů */

if (location.href.includes("/admin/objednavky-detail")) {
    document.addEventListener("click", function (event) {
        const link = event.target.closest('a[href*="/admin/zaslat-zakaznikovi-email/"]');

        if (!link) return;

        if (!link.textContent.includes("nevyzvednutá dobírka")) return;

        console.log("Kliknuto na email 'nevyzvednutá dobírka - upozornění'");

        setTimeout(function () {
            var iframe = document.getElementById("description_ifr");

            if (!iframe) {
                console.error("iframe nenalezen");
                return;
            }

            var doc = iframe.contentDocument || iframe.contentWindow.document;

            var paragraphs = doc.getElementsByTagName("p");

            var accountRaw = null;
            var vs = null;
            var amountFromText = null;

            for (var i = 0; i < paragraphs.length; i++) {
                var p = paragraphs[i];

                if (p.innerText.includes("Číslo účtu")) {
                    console.log("Platební údaje nalezeny");

                    var accMatch = p.innerText.match(/Číslo účtu:\s*([0-9\/\-]+)/);
                    var vsMatch = p.innerText.match(/Variabilní symbol platby:\s*([0-9]+)/);
                    var amountMatch = p.innerText.match(/Částka:\s*([0-9]+)/);

                    if (accMatch) accountRaw = accMatch[1];
                    if (vsMatch) vs = vsMatch[1];
                    if (amountMatch) amountFromText = amountMatch[1];

                    break;
                }
            }

            if (!accountRaw || !vs) {
                console.error("Účet nebo VS nenalezen");
                return;
            }

            if (!amountFromText) {
                console.error("Částka nenalezena");
                return;
            }

            console.log("Účet:", accountRaw);
            console.log("VS:", vs);
            console.log("Částka z textu:", amountFromText);

            // převod na IBAN
            function accountToIBAN(account) {
                let parts = account.split("/");
                let accountNumber = parts[0];
                let bankCode = parts[1];

                let prefix = "";
                let number = accountNumber;

                if (accountNumber.includes("-")) {
                    let split = accountNumber.split("-");
                    prefix = split[0];
                    number = split[1];
                }

                prefix = prefix.padStart(6, "0");
                number = number.padStart(10, "0");

                let bban = bankCode + prefix + number;

                let country = "CZ";
                let converted = bban + country + "00";

                let numeric = converted.replace(/[A-Z]/g, function (char) {
                    return char.charCodeAt(0) - 55;
                });

                let mod = BigInt(numeric) % 97n;

                let check = (98n - mod).toString();

                if (check.length === 1) check = "0" + check;

                return country + check + bban;
            }

            var iban = accountToIBAN(accountRaw);

            console.log("Vypočtený IBAN:", iban);

            var expectedIBAN = "CZ2420100000002802963940";

            if (iban !== expectedIBAN) {
                console.error("IBAN se neshoduje!");
                console.error("Očekávaný IBAN:", expectedIBAN);
                console.error("Vypočtený IBAN:", iban);

                return;
            }

            console.log("IBAN kontrola OK");

            // QR generátor
            function generateQR(amount) {
                return "SPD*1.0*" + "ACC:" + iban + "*AM:" + amount + "*CC:CZK" + "*X-VS:" + vs + "*X-PER:7";
            }

            var qrURL1 =
                "https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=" +
                encodeURIComponent(generateQR(amountFromText));

            var qrURL2 =
                "https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=" + encodeURIComponent(generateQR(100));

            var qrTarget1 = doc.getElementById("QRkod1");
            var qrTarget2 = doc.getElementById("QRkod2");

            if (!qrTarget1) {
                console.error("QRkod1 nenalezen");
            }

            if (!qrTarget2) {
                console.error("QRkod2 nenalezen");
            }

            if (qrTarget1) {
                qrTarget1.innerHTML =
                    '<img src="' + qrURL1 + '" style="padding:15px;background:white;width:105px;height:105px;">';
            }

            if (qrTarget2) {
                qrTarget2.innerHTML =
                    '<img src="' + qrURL2 + '" style="padding:15px;background:white;width:105px;height:105px;">';
            }

            console.log("QR kódy vloženy");
        }, 1000);
    });
}

/* END neuhrazená dobírka generování QR kódů END */
/* doplatek generování QR kódů */

if (location.href.includes("/admin/objednavky-detail")) {
    document.addEventListener("click", function (event) {
        const link = event.target.closest('a[href*="/admin/zaslat-zakaznikovi-email/"]');

        if (!link) return;

        if (!link.textContent.includes("Doplatek objednávky")) return;

        console.log("Kliknuto na email 'Doplatek objednávky'");

        setTimeout(function () {
            var iframe = document.getElementById("description_ifr");

            if (!iframe) {
                console.error("iframe nenalezen");
                return;
            }

            var doc = iframe.contentDocument || iframe.contentWindow.document;

            var paragraphs = doc.getElementsByTagName("p");

            var accountRaw = null;
            var vs = null;
            var amountFromText = null;

            for (var i = 0; i < paragraphs.length; i++) {
                var p = paragraphs[i];

                if (p.innerText.includes("Číslo účtu")) {
                    console.log("Platební údaje nalezeny");

                    var accMatch = p.innerText.match(/Číslo účtu:\s*([0-9\/\-]+)/);
                    var vsMatch = p.innerText.match(/Variabilní symbol platby:\s*([0-9]+)/);
                    var amountMatch = p.innerText.match(/Částka:\s*([0-9]+)/);

                    if (accMatch) accountRaw = accMatch[1];
                    if (vsMatch) vs = vsMatch[1];
                    if (amountMatch) amountFromText = amountMatch[1];

                    break;
                }
            }

            if (!accountRaw || !vs) {
                console.error("Účet nebo VS nenalezen");
                return;
            }

            if (!amountFromText) {
                console.error("Částka nenalezena");
                return;
            }

            console.log("Účet:", accountRaw);
            console.log("VS:", vs);
            console.log("Částka z textu:", amountFromText);

            // převod na IBAN
            function accountToIBAN(account) {
                let parts = account.split("/");
                let accountNumber = parts[0];
                let bankCode = parts[1];

                let prefix = "";
                let number = accountNumber;

                if (accountNumber.includes("-")) {
                    let split = accountNumber.split("-");
                    prefix = split[0];
                    number = split[1];
                }

                prefix = prefix.padStart(6, "0");
                number = number.padStart(10, "0");

                let bban = bankCode + prefix + number;

                let country = "CZ";
                let converted = bban + country + "00";

                let numeric = converted.replace(/[A-Z]/g, function (char) {
                    return char.charCodeAt(0) - 55;
                });

                let mod = BigInt(numeric) % 97n;

                let check = (98n - mod).toString();

                if (check.length === 1) check = "0" + check;

                return country + check + bban;
            }

            var iban = accountToIBAN(accountRaw);

            console.log("Vypočtený IBAN:", iban);

            var expectedIBAN = "CZ2420100000002802963940";

            if (iban !== expectedIBAN) {
                console.error("IBAN se neshoduje!");
                console.error("Očekávaný IBAN:", expectedIBAN);
                console.error("Vypočtený IBAN:", iban);

                return;
            }

            console.log("IBAN kontrola OK");

            // QR generátor
            function generateQR(amount) {
                return "SPD*1.0*" + "ACC:" + iban + "*AM:" + amount + "*CC:CZK" + "*X-VS:" + vs + "*X-PER:7";
            }

            var qrURL1 =
                "https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=" +
                encodeURIComponent(generateQR(amountFromText));

            var qrTarget1 = doc.getElementById("QRkod1");

            if (!qrTarget1) {
                console.error("QRkod1 nenalezen");
            } else {
                qrTarget1.innerHTML =
                    '<img src="' + qrURL1 + '" style="padding:15px;background:white;width:105px;height:105px;">';
                console.log("QR kód vložen");
            }
        }, 1000);
    });
}

/* END doplatek generování QR kódů END */
/* tlačítko pro admin notifikace */

(() => {
    const sourceItem = document.querySelector(".headerNavigation__item--notifications");
    const targetItem = document.querySelector(".headerNavigation__item--university");

    if (!sourceItem || !targetItem) {
        console.log("není");
        return;
    }

    // Zkopírování původního <li> prvku
    const clonedItem = sourceItem.cloneNode(true);
    clonedItem.classList.add("headerNavigation__item--adminNotifications");

    // Úprava vnitřního odkazu/tlačítka (odebrání tříd a atributů, které by otevíraly původní dropdown)
    const adminNotifButton = clonedItem.querySelector("a");
    if (adminNotifButton) {
        adminNotifButton.classList.remove("js-getDropdownContent", "js-drawer-toggle");
        adminNotifButton.removeAttribute("data-drawer-toggle");
        adminNotifButton.removeAttribute("data-drawer-initialized");
        adminNotifButton.removeAttribute("aria-controls");
        adminNotifButton.removeAttribute("aria-expanded");
        adminNotifButton.setAttribute("href", "#");
        adminNotifButton.setAttribute("aria-label", "Admin notifikace");
        adminNotifButton.style.color = "black";

         const counter = adminNotifButton.querySelector(".js-notificationsCounter");
         if (counter) counter.remove();

        // Tvůj event listener
        adminNotifButton.addEventListener("click", (e) => {
            e.preventDefault(); // Zabrání přesměrování na původní href

            let firstName = "";
            const userElement = document.querySelector(".headerNavigation__userName");

            if (userElement) {
                const fullName = userElement.textContent.trim();
                firstName = fullName.split(" ")[0];
            }

            window.location.href = `https://admin.artyrium.cz/?user=${encodeURIComponent(firstName)}`;
        });
    }

    // Odstranění zkopírovaného dropdownu, aby nevzniklo duplicitní ID #headerDropdown--notifications
    const dropdown = clonedItem.querySelector(".headerDropdown");
    if (dropdown) {
        dropdown.remove();
    }

    // Vložení před .headerNavigation__item--university
    targetItem.parentNode.insertBefore(clonedItem, targetItem);
})();

/* END tlačítko pro admin notifikace END */
/* progress bar */

window.addEventListener("message", function (e) {
    if (e.origin !== "https://admin.artyrium.cz") return;
    if (!e.data || e.data.typ !== "progress-vyska") return;

    var iframe = document.querySelector("#progress-vyroby iframe");
    if (iframe) iframe.style.height = (e.data.vyska + 20) + "px";
    console.log(e.data);
});
(function () {
    function vlozProgress() {
        if (document.getElementById("progress-vyroby")) return;

        var target = document.querySelector("#produktyDashboardSection");
        if (!target) return;

        var sekce = document.createElement("div");
        sekce.id = "progress-vyroby";
        sekce.className = "section section--no-space";
        sekce.style.marginBottom = "20px";

        var okno = document.createElement("div");
        okno.className = "ui-widget ui-widget-content ui-corner-all";
        okno.style.cssText = "padding:10px;";

        var iframe = document.createElement("iframe");
        iframe.src = "https://admin.artyrium.cz/";
        iframe.title = "Průběh výroby";
        iframe.style.cssText = "display:block;width:100%;height:650px;border:0;";

        okno.appendChild(iframe);
        sekce.appendChild(okno);
        target.parentNode.insertBefore(sekce, target);
    }
        vlozProgress();
})();

/* END progress bar END */
