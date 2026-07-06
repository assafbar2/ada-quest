const fs = require("fs");
const vm = require("vm");

function makeElement(id = "") {
    const element = {
        id,
        children: [],
        value: "",
        textContent: "",
        className: "",
        style: {},
        setAttribute() {},
        appendChild(child) {
            this.children.push(child);
        },
        addEventListener() {},
        remove() {},
        select() {},
        classList: {
            add() {},
            remove() {}
        },
        querySelector(selector) {
            return makeElement(`${id}:${selector}`);
        }
    };

    Object.defineProperty(element, "innerHTML", {
        get() {
            return this._innerHTML || "";
        },
        set(value) {
            this._innerHTML = value;
        }
    });

    return element;
}

const elementMap = new Map();
const document = {
    body: makeElement("body"),
    getElementById(id) {
        if (!elementMap.has(id)) {
            elementMap.set(id, makeElement(id));
        }
        return elementMap.get(id);
    },
    createElement(tag) {
        return makeElement(tag);
    },
    execCommand() {
        return true;
    }
};

const context = {
    document,
    navigator: {},
    window: { isSecureContext: false },
    setTimeout() {
        return 0;
    },
    clearTimeout() {}
};
context.globalThis = context;

const source = fs.readFileSync("game.js", "utf8");
const exported = vm.runInNewContext(
    `${source}\n({ missions, state, elements, renderMission, evaluateMission });`,
    context
);
const failures = [];

for (const mission of exported.missions) {
    exported.state.activeMissionId = mission.id;
    exported.renderMission();
    exported.elements.editor.value = mission.solution;
    exported.evaluateMission();

    const expected = `${mission.checks.length}/${mission.checks.length} Ada Quest checks passed`;
    if (!exported.elements.output.textContent.includes(expected)) {
        failures.push(mission.title);
    }
}

if (failures.length > 0) {
    console.error(`Mission solution checks failed: ${failures.join(", ")}`);
    process.exit(1);
}

console.log("All mission solutions pass simulated checks.");
