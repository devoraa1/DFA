
(() => {
    "use strict";

    // ==========================================
    // 1. INITIAL SETUP
    // ==========================================

    const $ = (id) => document.getElementById(id);

    const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-";
    const DEAD = "Dead state";

    const transitions = new Map();
    const acceptingStates = new Set();


    // ==========================================
    // 2. DFA HELPER FUNCTIONS
    // ==========================================

    function addTransition(from, characters, to) {
        if (!transitions.has(from)) {
            transitions.set(from, new Map());
        }

        for (const character of characters) {
            transitions.get(from).set(character, to);
        }
    }

    function connect(from, character, to) {
        addTransition(from, character, to);
        return to;
    }

    function digitPath(from, count, label, accepting = false) {
        let current = from;

        for (let i = 1; i <= count; i++) {
            const next = `${label}: digit ${i}`;

            connect(current, "0123456789", next);
            current = next;
        }

        if (accepting) {
            acceptingStates.add(current);
        }

        return current;
    }

    function yearPath(from, label) {
        connect(from, "-", `${label}: separator after prefix`);

        const first = `${label}: year digit 1`;

        connect(
            `${label}: separator after prefix`,
            "0123456789",
            first
        );

        let current = first;

        for (let i = 2; i <= 4; i++) {
            const next = `${label}: year digit ${i}`;

            connect(current, "0123456789", next);
            current = next;
        }

        const afterYear = `${label}: separator after year`;

        connect(current, "-", afterYear);

        return afterYear;
    }


    // ==========================================
    // 3. ELECTRONICS PRODUCT CODE
    // Format: EL-YYYY-NNNNN
    // ==========================================

    connect("Start", "E", "Electronics: E");
    connect("Electronics: E", "L", "Electronics: EL prefix");

    let state = yearPath(
        "Electronics: EL prefix",
        "Electronics"
    );

    digitPath(state, 5, "Electronics: serial", true);


    // ==========================================
    // 4. CLOTHING PRODUCT CODE
    // Format: CL-YYYY-NNNNN-SIZE
    // Sizes: XS, S, M, L, XL, 2XL, 3XL
    // ==========================================

    connect("Start", "C", "Clothing: C");
    connect("Clothing: C", "L", "Clothing: CL prefix");

    state = yearPath(
        "Clothing: CL prefix",
        "Clothing"
    );

    state = digitPath(
        state,
        5,
        "Clothing: serial"
    );

    connect(state, "-", "Clothing: separator before size");

    connect(
        "Clothing: separator before size",
        "S",
        "Clothing: size S"
    );

    connect(
        "Clothing: separator before size",
        "M",
        "Clothing: size M"
    );

    connect(
        "Clothing: separator before size",
        "L",
        "Clothing: size L"
    );

    acceptingStates.add("Clothing: size S");
    acceptingStates.add("Clothing: size M");
    acceptingStates.add("Clothing: size L");

    connect(
        "Clothing: separator before size",
        "X",
        "Clothing: size X"
    );

    connect(
        "Clothing: size X",
        "S",
        "Clothing: size XS"
    );

    connect(
        "Clothing: size X",
        "L",
        "Clothing: size XL"
    );

    acceptingStates.add("Clothing: size XS");
    acceptingStates.add("Clothing: size XL");

    // 2XL size

    connect(
        "Clothing: separator before size",
        "2",
        "Clothing: size 2"
    );

    connect(
        "Clothing: size 2",
        "X",
        "Clothing: size 2X"
    );

    connect(
        "Clothing: size 2X",
        "L",
        "Clothing: size 2XL"
    );

    // 3XL size

    connect(
        "Clothing: separator before size",
        "3",
        "Clothing: size 3"
    );

    connect(
        "Clothing: size 3",
        "X",
        "Clothing: size 3X"
    );

    connect(
        "Clothing: size 3X",
        "L",
        "Clothing: size 3XL"
    );

    acceptingStates.add("Clothing: size 2XL");
    acceptingStates.add("Clothing: size 3XL");


    // ==========================================
    // 5. FOOD PRODUCT CODE
    // Format: FD-YYYY-MM-NNNN
    // Month: 01–12
    // ==========================================

    connect("Start", "F", "F: category prefix");
    connect("F: category prefix", "D", "Food: FD prefix");

    state = yearPath(
        "Food: FD prefix",
        "Food"
    );

    connect(
        state,
        "0",
        "Food: month starts with 0"
    );

    connect(
        state,
        "1",
        "Food: month starts with 1"
    );

    connect(
        "Food: month starts with 0",
        "123456789",
        "Food: valid month 01–09"
    );

    connect(
        "Food: month starts with 1",
        "012",
        "Food: valid month 10–12"
    );

    connect(
        "Food: valid month 01–09",
        "-",
        "Food: separator after month"
    );

    connect(
        "Food: valid month 10–12",
        "-",
        "Food: separator after month"
    );

    digitPath(
        "Food: separator after month",
        4,
        "Food: batch",
        true
    );


    // ==========================================
    // 6. BOOKS PRODUCT CODE
    // Format: BK-YYYY-NNNN-ED
    // Edition: PB or HC
    // ==========================================

    connect("Start", "B", "Books: B");
    connect("Books: B", "K", "Books: BK prefix");

    state = yearPath(
        "Books: BK prefix",
        "Books"
    );

    state = digitPath(
        state,
        4,
        "Books: identifier"
    );

    connect(
        state,
        "-",
        "Books: separator before edition"
    );

    connect(
        "Books: separator before edition",
        "P",
        "Books: edition P"
    );

    connect(
        "Books: edition P",
        "B",
        "Books: paperback PB"
    );

    connect(
        "Books: separator before edition",
        "H",
        "Books: edition H"
    );

    connect(
        "Books: edition H",
        "C",
        "Books: hardcover HC"
    );

    acceptingStates.add("Books: paperback PB");
    acceptingStates.add("Books: hardcover HC");


    // ==========================================
    // 7. FURNITURE PRODUCT CODE
    // Format: FU-YYYY-NNNN-MAT
    // Material: WD, MT, or PL
    // ==========================================

    connect(
        "F: category prefix",
        "U",
        "Furniture: FU prefix"
    );

    state = yearPath(
        "Furniture: FU prefix",
        "Furniture"
    );

    state = digitPath(
        state,
        4,
        "Furniture: identifier"
    );

    connect(
        state,
        "-",
        "Furniture: separator before material"
    );

    connect(
        "Furniture: separator before material",
        "W",
        "Furniture: material W"
    );

    connect(
        "Furniture: material W",
        "D",
        "Furniture: wood WD"
    );

    connect(
        "Furniture: separator before material",
        "M",
        "Furniture: material M"
    );

    connect(
        "Furniture: material M",
        "T",
        "Furniture: metal MT"
    );

    connect(
        "Furniture: separator before material",
        "P",
        "Furniture: material P"
    );

    connect(
        "Furniture: material P",
        "L",
        "Furniture: plastic PL"
    );

    acceptingStates.add("Furniture: wood WD");
    acceptingStates.add("Furniture: metal MT");
    acceptingStates.add("Furniture: plastic PL");


    // ==========================================
    // 8. DFA VALIDATION
    // ==========================================

    function runDFA(input) {
        let current = "Start";

        const trace = [];

        for (const character of input) {
            const from = current;

            current = current === DEAD
                ? DEAD
                : (transitions.get(current)?.get(character) || DEAD);

            trace.push({
                character,
                from,
                to: current,
                dead: current === DEAD
            });
        }

        return {
            accepted: acceptingStates.has(current),
            finalState: current,
            trace
        };
    }


    // ==========================================
    // 9. PRODUCT CATEGORY IDENTIFICATION
    // ==========================================

    function productType(input) {
        return ({
            EL: "Electronics",
            CL: "Clothing",
            FD: "Food",
            BK: "Books",
            FU: "Furniture"
        })[input.slice(0, 2)] || "Unknown";
    }


    // ==========================================
    // 10. REJECTION REASONS
    // ==========================================

    function rejectionReason(input) {
        if (!input) {
            return "Enter a product code to begin validation.";
        }

        if (input !== input.toUpperCase()) {
            return "Use uppercase letters only.";
        }

        if ([...input].some(character => !ALPHABET.includes(character))) {
            return "Only uppercase letters, digits, and hyphens are allowed.";
        }

        if (!/^(EL|CL|FD|BK|FU)-/.test(input)) {
            return "Unknown prefix. Use EL, CL, FD, BK, or FU.";
        }

        if (
            input.startsWith("FD-") &&
            /^FD-\d{4}-(00|1[3-9]|[2-9]\d)/.test(input)
        ) {
            return "Food month must be from 01 through 12.";
        }

        const clothingSize = input.split("-").pop();

        if (
            input.startsWith("CL-") &&
            /-[A-Z0-9]+$/.test(input) &&
            !["XS", "S", "M", "L", "XL", "2XL", "3XL"].includes(clothingSize)
        ) {
            return "Clothing size must be XS, S, M, L, XL, 2XL, or 3XL.";
        }

        if (
            input.startsWith("BK-") &&
            /-([A-Z]+)$/.test(input) &&
            !/(PB|HC)$/.test(input)
        ) {
            return "Book edition must be PB or HC.";
        }

        if (
            input.startsWith("FU-") &&
            /-([A-Z]+)$/.test(input) &&
            !/(WD|MT|PL)$/.test(input)
        ) {
            return "Furniture material must be WD, MT, or PL.";
        }

        return "The code does not match the required format or number of characters.";
    }


    // ==========================================
    // 11. HTML ESCAPING
    // ==========================================

    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[character]);
    }


    // ==========================================
    // 12. CHECK AND DISPLAY PRODUCT CODE
    // ==========================================

    function checkCode(value = $("codeInput").value) {
        const result = runDFA(value);
        const valid = result.accepted;

        const box = $("result");

        box.className = `result ${valid ? "valid" : "invalid"}`;

        $("icon").textContent = valid ? "✓" : "×";

        $("status").textContent = valid
            ? "Valid input"
            : "Invalid input";

        $("message").textContent = valid
            ? `Accepted as a ${productType(value)} product code.`
            : rejectionReason(value);

        $("token").textContent = valid
            ? `TOKEN_${value.slice(0, 2)}`
            : "REJECTED";


        // Display product information

        $("info").hidden = false;

        $("type").textContent = productType(value);
        $("final").textContent = result.finalState;
        $("length").textContent = `${value.length} characters`;


        // Reset DFA details

        $("toggle").hidden = false;
        $("details").hidden = true;

        $("toggle").innerHTML =
            'View DFA details <span>＋</span>';


        // Display DFA transition trace

        $("trace").innerHTML = result.trace.map((item, index) =>
            `<span class="${item.dead ? "dead" : ""}">${index + 1}. '${escapeHTML(item.character)}' : ${escapeHTML(item.from)} → ${escapeHTML(item.to)}</span>`
        ).join("");


        // Display DFA acceptance proof

        $("proof").textContent = valid
            ? `Accepted because the complete input ended in the accepting state "${result.finalState}" after ${result.trace.length} transitions.`
            : `Rejected because the input did not end in an accepting state. The DFA finished at "${result.finalState}".`;


        // Display validation rules

        const checks = [
            [
                /^(EL|CL|FD|BK|FU)-/.test(value),
                "The prefix identifies one of the five product categories."
            ],
            [
                value === value.toUpperCase() &&
                [...value].every(character => ALPHABET.includes(character)),
                "All characters belong to the defined alphabet."
            ],
            [
                valid,
                "The required fields, digit counts, and suffix rules are satisfied."
            ]
        ];

        $("rules").innerHTML = checks.map(([passed, description]) =>
            `<li class="${passed ? "" : "bad"}">${passed ? "✓" : "×"} &nbsp;${description}</li>`
        ).join("");
    }


    // ==========================================
    // 13. EVENT LISTENERS
    // ==========================================

    // Check button

    $("checkBtn").addEventListener("click", () => {
        checkCode();
    });


    // Enter key

    $("codeInput").addEventListener("keydown", event => {
        if (event.key === "Enter") {
            checkCode();
        }
    });


    // Sample product code buttons

    document.querySelectorAll("[data-code]").forEach(button => {
        button.addEventListener("click", () => {
            $("codeInput").value = button.dataset.code;
            checkCode(button.dataset.code);
        });
    });


    // Toggle DFA details

    $("toggle").addEventListener("click", () => {
        const opening = $("details").hidden;

        $("details").hidden = !opening;

        $("toggle").innerHTML = opening
            ? 'Hide DFA details <span>−</span>'
            : 'View DFA details <span>＋</span>';
    });


    // ==========================================
    // 14. PUBLIC DFA OBJECT
    // ==========================================

    window.ProductCodeDFA = {
        run: runDFA,
        transitions,
        acceptingStates,
        alphabet: ALPHABET
    };

})();
