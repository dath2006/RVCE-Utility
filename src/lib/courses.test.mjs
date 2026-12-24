// Run: node src/lib/courses.test.mjs
import assert from "node:assert/strict";
import { courseLabel, readSelection, resolveLinks, subjectsFor, uploadSubjects } from "./courses.js";

const dir = (id, name, children = [], extra = {}) => ({ id, name, mimeType: "application/vnd.google-apps.folder", children, ...extra });
const file = (id, name) => ({ id, name, mimeType: "text/plain", children: [] });
const tree = resolveLinks([
  dir("y1", "1 Year", [
    dir("c", "C - Cycle", [
      dir("esc", "ESC", [file("h", "_which esc to choose.txt"), dir("escC", "C Programming"), dir("escE", "Electronics")], { choose: true }),
      dir("chem", "Chemistry"),
    ]),
    dir("p", "P - Cycle", [dir("phy", "Physics"), dir("escLink", "ESC", [], { link: "esc" }), dir("dead", "Gone", [], { link: "nope" })]),
  ]),
  dir("y3", "3 Year", [dir("s6", "6-Sem-AIML-CS", [dir("nlp", "NLP")])]),
]);
const names = (saved) => subjectsFor(readSelection(saved, tree)).map((n) => n.name);

assert.deepEqual(names({ cycle: "P - Cycle", selectedESC: "Electronics", selectedPLC: "" }), ["Physics", "Electronics"]); // old format, via shortcut
assert.deepEqual(names({ cycle: "6-Sem-AIML-CSE" }), ["NLP"]); // old name differs from the folder
assert.deepEqual(names({ semesterId: "c", choices: { esc: "escC" } }), ["C Programming", "Chemistry"]);
assert.deepEqual(names({ semesterId: "c", choices: { esc: "deleted" } }), ["ESC", "Chemistry"]); // never hidden
assert.equal(readSelection({ semesterId: "c", choices: {} }, tree).missing.length, 1);
assert.equal(readSelection({ semesterId: "deleted" }, tree), null);
assert.equal(readSelection(null, tree), null);
assert.deepEqual(["1 Year", "3-Sem-CSE", "C - Cycle", "4 Year"].map(courseLabel), ["1st Year", "3rd Sem CSE", "C Cycle", "4th Year"]);

const offered = (sem, branch) => uploadSubjects(tree, sem, branch).map((g) => [g.label, ...g.subjects.map((s) => s.name)]);
assert.deepEqual(offered("2", "ME"), [["P Cycle", "Physics"], ["ESC", "C Programming", "Electronics"]]); // shared elective
assert.deepEqual(offered("6", "CY"), [["6th Sem AIML CS", "NLP"]]); // no folder for the branch
assert.deepEqual(offered("7", "CSE"), []); // nothing yet: the form shows the text boxes
const parsed = (name) => {
  const [g] = uploadSubjects([dir("y", "y", [dir("s", "5-Sem-CSE", [dir("x", name)])])], "5", "CSE");
  return [g.subjects[0].subjectName, g.subjects[0].subjectCode];
};
assert.deepEqual(parsed("DBMS (CS235AI)"), ["DBMS", "CS235AI"]);
assert.deepEqual(parsed("AI362IA-(BDT)"), ["BDT", "AI362IA"]);
assert.deepEqual(parsed("Physics for Engineer(2025) (PY211IA)"), ["Physics for Engineer(2025)", "PY211IA"]);
assert.deepEqual(parsed("TL & EMW"), ["TL & EMW", "NA"]);
console.log("ok");
