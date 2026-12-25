const norm = (value) =>
  String(value ?? "")
    .trim()
    .toLowerCase();
// Subjects without a code are all sent as "NA", so tell them apart by name.
const subjectKey = (code, name) => (norm(code) === "na" ? norm(name) : norm(code));

/** Ids of queued files this student already sent for the same subject and type. */
export const alreadySent = (queue, resources, details) => {
  const subject = subjectKey(details.subjectCode, details.subjectName);
  const names = new Set(
    resources
      .flatMap((r) => r.documents || [])
      .filter(
        (d) =>
          d.status !== "rejected" &&
          !d.contributedTo &&
          norm(d.docType) === norm(details.docType) &&
          subjectKey(d.subjectCode, d.subject) === subject,
      )
      .map((d) => norm(d.fileName)),
  );
  return new Set(
    queue.filter((f) => names.has(norm(f.file.name))).map((f) => f.id),
  );
};
