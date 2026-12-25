// Run: node src/lib/uploads.test.mjs
import assert from "node:assert/strict";
import { alreadySent } from "./uploads.js";

const queue = [{ id: 1, file: { name: "Unit 1.pdf" } }, { id: 2, file: { name: "Unit 2.pdf" } }];
const doc = (extra) => ({ fileName: "unit 1.pdf", subject: "QCE", subjectCode: "CS236AT", docType: "Notes", status: "pending", contributedTo: null, ...extra });
const details = { subjectName: "QCE", subjectCode: "CS236AT", docType: "Notes" };
const sent = (d, form = details) => [...alreadySent(queue, [{ documents: [doc(d)] }], form)];

assert.deepEqual(sent({}), [1]);
assert.deepEqual(sent({ status: "approved" }), [1]);
assert.deepEqual(sent({ status: "rejected" }), []); // may be sent again
assert.deepEqual(sent({ docType: "QP" }), []);
assert.deepEqual(sent({ subjectCode: "CS1" }), []);
const na = { ...details, subjectCode: "NA" };
assert.deepEqual(sent({ subjectCode: "NA" }, na), [1]);
assert.deepEqual(sent({ subjectCode: "NA", subject: "Maths" }, na), []);
assert.deepEqual([...alreadySent(queue, [], details)], []);
console.log("ok");
