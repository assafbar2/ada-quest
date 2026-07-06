const missions = [
    {
        id: "packet-guard",
        title: "Packet Guard",
        file: "packet_guard.adb",
        level: "Beginner",
        time: "10 min",
        summary: "Stop a parser from trusting an unbounded packet length.",
        problem: "A telemetry frame says how many bytes follow. In C, one unchecked length can become a read past the buffer.",
        idea: "Constrained subtypes and explicit preconditions make the unsafe state visible at the boundary.",
        goal: "Add a bounded length subtype and require the packet to contain the promised bytes before reading.",
        checks: [
            { label: "Defines a constrained Packet_Length subtype", token: /subtype\s+Packet_Length\s+is\s+Natural\s+range\s+0\s+\.\.\s+Payload'Length/i },
            { label: "Requires a present length byte and bounded payload", token: /Pre\s*=>[\s\S]*Packet'Length\s*>=\s*1[\s\S]*Natural\s*\(\s*Packet\s*\(\s*Packet'First\s*\)\s*\)\s*<=\s*Payload'Length/i },
            { label: "Requires the packet to contain the promised bytes", token: /Packet'Length\s*>=\s*1\s*\+\s*Natural\s*\(\s*Packet\s*\(\s*Packet'First\s*\)\s*\)/i },
            { label: "Converts the raw byte into the safe subtype", token: /Len\s*:\s*constant\s+Packet_Length\s*:=\s*Packet_Length\s*\(\s*Packet\s*\(\s*Packet'First\s*\)\s*\)/i }
        ],
        hint: "Start by making the length byte impossible to treat as an arbitrary integer. Then make the read contract state the needed packet size.",
        code: `with Interfaces; use Interfaces;

procedure Packet_Guard is
   type Byte_Array is array (Positive range <>) of Unsigned_8;
   Payload : Byte_Array (1 .. 64);

   -- TODO: create Packet_Length as Natural range 0 .. Payload'Length

   procedure Decode (Packet : Byte_Array) is
      Len : constant Natural := Natural (Packet (Packet'First));
   begin
      for I in 1 .. Len loop
         Payload (I) := Packet (Packet'First + I);
      end loop;
   end Decode;
begin
   null;
end Packet_Guard;`,
        solution: `with Interfaces; use Interfaces;

procedure Packet_Guard is
   type Byte_Array is array (Positive range <>) of Unsigned_8;
   Payload : Byte_Array (1 .. 64);

   subtype Packet_Length is Natural range 0 .. Payload'Length;

   procedure Decode (Packet : Byte_Array)
      with Pre => Packet'Length >= 1
         and then Natural (Packet (Packet'First)) <= Payload'Length
         and then Packet'Length >= 1 + Natural (Packet (Packet'First))
   is
      Len : constant Packet_Length := Packet_Length (Packet (Packet'First));
   begin
      for I in 1 .. Len loop
         Payload (I) := Packet (Packet'First + I);
      end loop;
   end Decode;
begin
   null;
end Packet_Guard;`
    },
    {
        id: "unit-safe",
        title: "Unit-Safe Navigation",
        file: "unit_safe_navigation.ads",
        level: "Beginner",
        time: "8 min",
        summary: "Prevent meters and milliseconds from quietly mixing.",
        problem: "A drone update path accepts plain Float values. A caller can pass milliseconds where meters belong.",
        idea: "Ada's distinct types keep values meaningful even when the runtime representation is the same.",
        goal: "Introduce separate Distance_Meters and Time_Milliseconds types and update the API to use them.",
        checks: [
            { label: "Declares a Distance_Meters type", token: /type\s+Distance_Meters\s+is\s+new\s+Float/i },
            { label: "Declares a Time_Milliseconds type", token: /type\s+Time_Milliseconds\s+is\s+new\s+Float/i },
            { label: "Uses the distinct types in Navigate", token: /procedure\s+Navigate\s*\(\s*Distance\s*:\s*Distance_Meters\s*;\s*Duration\s*:\s*Time_Milliseconds/i }
        ],
        hint: "Use Ada's `is new` type declaration. Two values can both be floats and still be incompatible at compile time.",
        code: `package Unit_Safe_Navigation is
   -- TODO: make these distinct Ada types, not comments.
   -- Distance is measured in meters.
   -- Duration is measured in milliseconds.

   procedure Navigate (Distance : Float; Duration : Float);
end Unit_Safe_Navigation;`,
        solution: `package Unit_Safe_Navigation is
   type Distance_Meters is new Float;
   type Time_Milliseconds is new Float;

   procedure Navigate
      (Distance : Distance_Meters;
       Duration : Time_Milliseconds);
end Unit_Safe_Navigation;`
    },
    {
        id: "protected-counter",
        title: "Protected Counter",
        file: "protected_counter.ads",
        level: "Intermediate",
        time: "12 min",
        summary: "Make shared state explicit instead of hoping tasks behave.",
        problem: "Two tasks increment the same counter. A plain global integer makes the race easy to write and hard to see.",
        idea: "Protected objects give Ada a language-level monitor for coordinated shared state.",
        goal: "Wrap the counter in a protected type with Increment and Value operations.",
        checks: [
            { label: "Creates a protected type", token: /protected\s+type\s+Safe_Counter/i },
            { label: "Exposes Increment as a protected procedure", token: /procedure\s+Increment/i },
            { label: "Exposes Value as a protected function", token: /function\s+Value\s+return\s+Natural/i }
        ],
        hint: "A protected type has a public operation area and a private data area. Keep Count inside the protected object.",
        code: `package Protected_Counter is
   Count : Natural := 0;

   procedure Increment;
   function Value return Natural;
end Protected_Counter;`,
        solution: `package Protected_Counter is
   protected type Safe_Counter is
      procedure Increment;
      function Value return Natural;
   private
      Count : Natural := 0;
   end Safe_Counter;
end Protected_Counter;`
    },
    {
        id: "spark-stack",
        title: "SPARK Stack",
        file: "bounded_stack.ads",
        level: "Advanced",
        time: "15 min",
        summary: "Prove a push never writes outside the stack.",
        problem: "A bounded stack can overflow if callers push after it is full. Tests only catch the cases we remembered.",
        idea: "SPARK contracts turn the valid calling conditions and state transition into proof obligations.",
        goal: "Add a precondition for Push and a postcondition that the count increases exactly once.",
        checks: [
            { label: "Requires Push only when not full", token: /Pre\s*=>\s*Count\s*<\s*Capacity/i },
            { label: "States Count increases by one", token: /Post\s*=>\s*Count\s*=\s*Count'Old\s*\+\s*1/i },
            { label: "Keeps Count constrained by Capacity", token: /subtype\s+Stack_Index\s+is\s+Natural\s+range\s+0\s+\.\.\s+Capacity/i }
        ],
        hint: "Write the contract first. In SPARK, the interesting part is making the caller and callee agree about the legal state.",
        code: `package Bounded_Stack
   with SPARK_Mode
is
   Capacity : constant := 32;
   type Item is new Integer;

   Count : Natural := 0;
   Data  : array (Positive range 1 .. Capacity) of Item;

   procedure Push (X : Item);
end Bounded_Stack;`,
        solution: `package Bounded_Stack
   with SPARK_Mode
is
   Capacity : constant := 32;
   subtype Stack_Index is Natural range 0 .. Capacity;
   type Item is new Integer;

   Count : Stack_Index := 0;
   Data  : array (Positive range 1 .. Capacity) of Item;

   procedure Push (X : Item)
      with Pre  => Count < Capacity,
           Post => Count = Count'Old + 1;
end Bounded_Stack;`
    }
];

const kits = [
    {
        title: "Protocol Parser",
        text: "A tiny binary parser with range checks, fuzz cases, and a SPARK upgrade path.",
        command: "alr init --bin packet_guard\ncd packet_guard\nalr build"
    },
    {
        title: "Embedded Blink",
        text: "A board-first starter for learning Ada where constraints, timing, and hardware registers are visible.",
        command: "adaquest new embedded-blink --board rp2040\ncd embedded-blink\nalr build"
    },
    {
        title: "Proof-Backed Library",
        text: "A small bounded container package with contracts, tests, and proof checkpoints.",
        command: "adaquest new spark-library bounded_stack\ncd bounded_stack\nalr build"
    }
];

const state = {
    activeMissionId: missions[0].id,
    toastTimer: null
};

const elements = {
    missionList: document.getElementById("mission-list"),
    missionTitle: document.getElementById("mission-title"),
    missionLevel: document.getElementById("mission-level"),
    missionTime: document.getElementById("mission-time"),
    missionProblem: document.getElementById("mission-problem"),
    missionIdea: document.getElementById("mission-idea"),
    missionGoal: document.getElementById("mission-goal"),
    fileName: document.getElementById("file-name"),
    editor: document.getElementById("code-editor"),
    checklist: document.getElementById("checklist"),
    output: document.getElementById("verifier-output"),
    kitGrid: document.getElementById("kit-grid"),
    toast: document.getElementById("toast")
};

function activeMission() {
    return missions.find((mission) => mission.id === state.activeMissionId) || missions[0];
}

function renderMissions() {
    elements.missionList.innerHTML = "";

    missions.forEach((mission) => {
        const button = document.createElement("button");
        button.className = `mission-card${mission.id === state.activeMissionId ? " is-active" : ""}`;
        button.type = "button";
        button.setAttribute("aria-pressed", mission.id === state.activeMissionId ? "true" : "false");
        button.setAttribute("aria-label", `Open ${mission.title} mission`);
        button.innerHTML = `<strong>${mission.title}</strong><span>${mission.summary}</span>`;
        button.addEventListener("click", () => selectMission(mission.id));
        elements.missionList.appendChild(button);
    });
}

function renderMission() {
    const mission = activeMission();

    elements.missionTitle.textContent = mission.title;
    elements.missionLevel.textContent = mission.level;
    elements.missionTime.textContent = mission.time;
    elements.missionProblem.textContent = mission.problem;
    elements.missionIdea.textContent = mission.idea;
    elements.missionGoal.textContent = mission.goal;
    elements.fileName.textContent = mission.file;
    elements.editor.value = mission.code;

    renderChecklist(mission, []);
    elements.output.textContent = `Ready.

Run checks to see what Ada would make explicit before this code ships.`;
}

function renderChecklist(mission, results) {
    elements.checklist.innerHTML = "";

    mission.checks.forEach((check, index) => {
        const row = document.createElement("div");
        const result = results[index];
        row.className = `check-row${result === true ? " pass" : result === false ? " fail" : ""}`;
        row.textContent = check.label;
        elements.checklist.appendChild(row);
    });
}

function selectMission(id) {
    state.activeMissionId = id;
    renderMissions();
    renderMission();
}

function evaluateMission() {
    const mission = activeMission();
    const code = elements.editor.value;
    const results = mission.checks.map((check) => check.token.test(code));
    const passed = results.filter(Boolean).length;
    const total = results.length;

    renderChecklist(mission, results);

    if (passed === total) {
        elements.output.textContent = `[gnatprove] ${mission.file}
info: flow analysis completed
info: proof obligations discharged
info: ${total}/${total} Ada Quest checks passed

Result: this design states its safety boundary in the code.`;
        showToast("All checks passed. That is the Ada feeling.");
        return;
    }

    const missing = mission.checks
        .filter((_, index) => !results[index])
        .map((check) => `- ${check.label}`)
        .join("\n");

    elements.output.textContent = `[gnat] ${mission.file}
error: safety intent is still implicit

Missing:
${missing}

Hint: ${mission.hint}`;
}

function showHint() {
    const mission = activeMission();
    elements.output.textContent = `Hint for ${mission.title}

${mission.hint}`;
    showToast("Hint loaded in the verifier output.");
}

function solveMission() {
    const mission = activeMission();
    elements.editor.value = mission.solution;
    evaluateMission();
}

function resetMissionCode() {
    elements.editor.value = activeMission().code;
    renderChecklist(activeMission(), []);
    elements.output.textContent = "Reset to the starting code.";
}

function renderKits() {
    elements.kitGrid.innerHTML = "";

    kits.forEach((kit) => {
        const article = document.createElement("article");
        article.className = "kit-card";
        article.innerHTML = `
            <h3>${kit.title}</h3>
            <p>${kit.text}</p>
            <code>${kit.command}</code>
            <button type="button">Copy command</button>
        `;

        article.querySelector("button").addEventListener("click", () => {
            copyText(kit.command, `${kit.title} command copied.`);
        });

        elements.kitGrid.appendChild(article);
    });
}

function copyText(text, message) {
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(
            () => showToast(message),
            () => fallbackCopy(text, message)
        );
        return;
    }

    fallbackCopy(text, message);
}

function fallbackCopy(text, message) {
    const scratch = document.createElement("textarea");
    scratch.value = text;
    scratch.setAttribute("readonly", "");
    scratch.style.position = "fixed";
    scratch.style.left = "-9999px";
    document.body.appendChild(scratch);
    scratch.select();
    document.execCommand("copy");
    scratch.remove();
    showToast(message);
}

function showToast(message) {
    clearTimeout(state.toastTimer);
    elements.toast.textContent = message;
    elements.toast.classList.add("is-visible");
    state.toastTimer = setTimeout(() => {
        elements.toast.classList.remove("is-visible");
    }, 2400);
}

function bindEvents() {
    document.getElementById("run-checks-btn").addEventListener("click", evaluateMission);
    document.getElementById("hint-btn").addEventListener("click", showHint);
    document.getElementById("solve-btn").addEventListener("click", solveMission);
    document.getElementById("reset-code-btn").addEventListener("click", resetMissionCode);
    document.getElementById("copy-launch-btn").addEventListener("click", () => {
        copyText("Ada Quest: learn Ada by fixing bugs that C would let ship.", "Launch line copied.");
    });

    elements.editor.addEventListener("keydown", (event) => {
        if (event.key === "Tab") {
            event.preventDefault();
            const start = elements.editor.selectionStart;
            const end = elements.editor.selectionEnd;
            elements.editor.value = `${elements.editor.value.substring(0, start)}   ${elements.editor.value.substring(end)}`;
            elements.editor.selectionStart = elements.editor.selectionEnd = start + 3;
        }

        if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
            event.preventDefault();
            evaluateMission();
        }
    });
}

renderMissions();
renderMission();
renderKits();
bindEvents();
