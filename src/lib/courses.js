// Everything about years, semesters, subjects and electives is read from the
// published folder tree: year / semester / subject. A folder with `choose` is a
// group of electives; one with `link` is a shortcut to a folder elsewhere.

const isFolder = (n) => n.mimeType === "application/vnd.google-apps.folder";
const isHelp = (n) => n.name.toLowerCase().startsWith("_which");

export const foldersIn = (node) => (node?.children || []).filter(isFolder);
export const electiveGroups = (semester) =>
  foldersIn(semester).filter((n) => n.choose);
export const helpFileIn = (group) => (group.children || []).find(isHelp);

/** Fills shortcut folders with the contents of the folder they point to. */
export const resolveLinks = (tree) => {
  const byId = new Map();
  const index = (nodes) =>
    nodes.forEach((n) => {
      byId.set(n.id, n);
      index(n.children || []);
    });
  index(tree);

  const walk = (nodes) =>
    nodes.flatMap((n) => {
      if (!n.link) return [{ ...n, children: walk(n.children || []) }];
      const target = byId.get(n.link);
      if (!target || target.link) return [];
      return [
        {
          ...n,
          choose: n.choose || target.choose,
          children: target.children || [],
        },
      ];
    });
  return walk(tree);
};

/**
 * Turns the saved filters into { year, semester, choices, missing }, or null if
 * the semester no longer exists. Also reads filters saved before courses came
 * from the tree: { cycle: "P - Cycle", selectedESC: "...", ... }.
 */
export const readSelection = (saved, tree) => {
  if (!saved) return null;
  const all = tree.flatMap((year) =>
    foldersIn(year).map((semester) => ({ year, semester })),
  );
  const match =
    all.find(({ semester }) => semester.id === saved.semesterId) ||
    (saved.cycle &&
      (all.find(({ semester }) => semester.name === saved.cycle) ||
        all.find(({ semester }) => saved.cycle.startsWith(semester.name))));
  if (!match) return null;

  const oldNames = new Set(
    Object.entries(saved)
      .filter(([key]) => key.startsWith("selected"))
      .map(([, value]) => value),
  );
  const choices = {};
  const missing = [];
  for (const group of electiveGroups(match.semester)) {
    const options = foldersIn(group);
    const option =
      options.find((o) => o.id === saved.choices?.[group.id]) ||
      options.find((o) => oldNames.has(o.name));
    if (option) choices[group.id] = option.id;
    else if (options.length) missing.push(group);
  }
  return { ...match, choices, missing };
};

/** What a student sees at the top level: subjects plus their chosen electives. */
export const subjectsFor = ({ semester, choices }) =>
  semester.children
    .filter((n) => !isHelp(n))
    .map(
      (n) =>
        (n.choose && foldersIn(n).find((o) => o.id === choices[n.id])) || n,
    );

const ordinal = (n) => `${n}${["st", "nd", "rd"][n - 1] || "th"}`;

/** "1 Year" -> "1st Year", "3-Sem-CSE" -> "3rd Sem CSE", "C - Cycle" -> "C Cycle" */
export const courseLabel = (name) =>
  name
    .replace(/\s*-\s*/g, " ")
    .replace(/^(\d+)(?= (Year|Sem)\b)/i, (n) => ordinal(Number(n)));

/** "DBMS (CS235AI)" -> { subjectName: "DBMS", subjectCode: "CS235AI" } */
const parseSubject = ({ id, name }) => {
  const code = name.match(/\b(?=\w*\d)(?=\w*[A-Z])[A-Z0-9]{5,}\b/)?.[0];
  if (!code)
    return {
      id,
      name,
      subjectName: name.replace(/\(.*?\)/g, "").trim() || name,
      subjectCode: "NA",
    };
  const rest = name
    .replace(new RegExp(`\\(?${code}\\)?`), "")
    .replace(/^[\s-]+|[\s-]+$/g, "")
    .replace(/^\((.*)\)$/, "$1");
  return { id, name, subjectName: rest || code, subjectCode: code };
};

/**
 * Subjects to offer on the upload form, as [{ label, subjects }]. A branch
 * without its own folders sees the semester's other branches, which is also
 * where the admin panel looks for a matching folder.
 */
export const uploadSubjects = (tree, semester, branch) => {
  const cycle = { 1: /^c\b.*cycle/i, 2: /^p\b.*cycle/i }[semester];
  const all = tree
    .flatMap(foldersIn)
    .filter((s) =>
      cycle ? cycle.test(s.name) : s.name.startsWith(`${semester}-Sem`),
    );
  const own = all.filter((s) =>
    s.name.toUpperCase().split("-").includes(branch),
  );
  return (own.length ? own : all)
    .flatMap((s) => [
      {
        label: courseLabel(s.name),
        subjects: foldersIn(s).filter((n) => !n.choose),
      },
      ...electiveGroups(s).map((g) => ({
        label: g.name,
        subjects: foldersIn(g),
      })),
    ])
    .filter((g) => g.subjects.length)
    .map((g) => ({ ...g, subjects: g.subjects.map(parseSubject) }));
};
