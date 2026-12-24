import React from "react";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";

const fieldBaseClass =
  "w-full rounded-lg border border-border/70 bg-background/85 px-3 py-2.5 text-sm text-foreground shadow-sm transition focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20";

const NOT_LISTED = "other";
const NO_SUBJECT = { subjectId: "", subjectCode: "", subjectName: "" };

const FormFields = ({ formData, subjectGroups, loading, onChange }) => {
  const showTextBoxes =
    subjectGroups?.length === 0 || formData.subjectId === NOT_LISTED;

  const handleSubject = (subjectId) => {
    const subject = subjectGroups
      .flatMap((group) => group.subjects)
      .find((s) => s.id === subjectId);
    onChange({
      ...NO_SUBJECT,
      subjectId,
      ...(subject && {
        subjectCode: subject.subjectCode,
        subjectName: subject.subjectName,
      }),
    });
  };

  const branchOptions = [
    "CSE",
    "ISE",
    "ECE",
    "EEE",
    "CV",
    "AIML",
    "BT",
    "CD",
    "CY",
    "ET",
    "AS",
    "CH",
    "IM",
    "ME",
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="grid grid-cols-1 gap-3 sm:grid-cols-2"
    >
      <div className="space-y-1.5">
        <label className="text-sm font-medium text-muted-foreground">
          Semester
        </label>
        <div className="relative">
          <select
            value={formData.semester}
            onChange={(e) => onChange({ ...NO_SUBJECT, semester: e.target.value })}
            className={`${fieldBaseClass} appearance-none pr-9`}
          >
            <option value="">Select Semester</option>
            {Array.from({ length: 8 }, (_, i) => (
              <option key={i + 1} value={String(i + 1)}>
                {i === 0
                  ? "Chemistry Cycle"
                  : i === 1
                    ? "Physics Cycle"
                    : `Semester ${i + 1}`}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium text-muted-foreground">
          Branch
        </label>
        <div className="relative">
          <select
            value={formData.branch}
            onChange={(e) => onChange({ ...NO_SUBJECT, branch: e.target.value })}
            className={`${fieldBaseClass} appearance-none pr-9`}
          >
            <option value="">Select Branch</option>
            {branchOptions.map((branch) => (
              <option key={branch} value={branch}>
                {branch}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        </div>
      </div>

      {subjectGroups?.length !== 0 && (
        <div className="space-y-1.5 sm:col-span-2">
          <label
            htmlFor="upload-subject"
            className="text-sm font-medium text-muted-foreground"
          >
            Subject
          </label>
          <div className="relative">
            <select
              id="upload-subject"
              value={formData.subjectId}
              onChange={(e) => handleSubject(e.target.value)}
              disabled={!subjectGroups}
              className={`${fieldBaseClass} appearance-none pr-9 disabled:opacity-60`}
            >
              <option value="">
                {subjectGroups
                  ? "Select Subject"
                  : loading
                    ? "Loading subjects..."
                    : "Choose semester and branch first"}
              </option>
              {subjectGroups?.map((group) => (
                <optgroup key={group.subjects[0].id} label={group.label}>
                  {group.subjects.map((subject) => (
                    <option key={subject.id} value={subject.id}>
                      {subject.name}
                    </option>
                  ))}
                </optgroup>
              ))}
              {subjectGroups && (
                <option value={NOT_LISTED}>My subject isn&apos;t listed</option>
              )}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          </div>
        </div>
      )}

      {showTextBoxes && (
        <>
          <div className="space-y-1.5">
            <label htmlFor="upload-code" className="text-sm font-medium text-muted-foreground">
              Subject Code
            </label>
            <input
              id="upload-code"
              type="text"
              placeholder="Example: CS222IA"
              value={formData.subjectCode}
              onChange={(e) => {
                if (e.target.value.length <= 10) {
                  onChange({ subjectCode: e.target.value.toUpperCase() });
                }
              }}
              className={fieldBaseClass}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="upload-name" className="text-sm font-medium text-muted-foreground">
              Subject Name
            </label>
            <input
              id="upload-name"
              type="text"
              placeholder="Example: C Programming"
              value={formData.subjectName}
              onChange={(e) => {
                if (e.target.value.length <= 50) {
                  onChange({ subjectName: e.target.value });
                }
              }}
              className={fieldBaseClass}
            />
          </div>
        </>
      )}

      <div className="space-y-1.5 sm:col-span-2">
        <label className="text-sm font-medium text-muted-foreground">
          Document Type
        </label>
        <div className="relative max-w-sm">
          <select
            value={formData.docType}
            onChange={(e) => onChange({ docType: e.target.value })}
            className={`${fieldBaseClass} appearance-none pr-9`}
          >
            <option value="">Select Type</option>
            <option value="Notes">Notes</option>
            <option value="QP">Question Paper</option>
            <option value="Textbook">Textbook</option>
            <option value="Lab">Lab</option>
            <option value="Other">Other</option>
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        </div>
      </div>
    </motion.div>
  );
};

export default FormFields;
