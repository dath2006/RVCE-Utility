/* eslint-disable react/prop-types */

import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  CircleHelp,
  GraduationCap,
  Layers3,
} from "lucide-react";

import WaveLoader from "./Loading";
import FileViewer from "./FileViewer";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import {
  courseLabel,
  electiveGroups,
  foldersIn,
  helpFileIn,
  readSelection,
  resolveLinks,
} from "@/lib/courses";
import { useOverlay } from "../contexts/NavigationContext";

function ChoiceCard({
  title,
  description,
  selected,
  onClick,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className="s-choice"
    >
      <span className="s-title">{title}</span>
      {description && <span className="s-choice-note">{description}</span>}
    </button>
  );
}

function CourseSelect({ label, value, onValueChange, options, onHelp }) {
  return (
    <div className="s-surface rounded-lg">
      <div className="space-y-3 p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-medium">{label}</p>
          {onHelp && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onHelp}
              aria-label={`Help choosing ${label}`}
            >
              <CircleHelp className="h-4 w-4" />
            </Button>
          )}
        </div>
        <Select value={value} onValueChange={onValueChange}>
          <SelectTrigger>
            <SelectValue placeholder={"Select a course"} />
          </SelectTrigger>
          <SelectContent>
            {options.map((course) => (
              <SelectItem key={course.id} value={course.id}>
                {course.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

function SelectionPopup({ filters, onClose, onSubmit }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [selection, setSelection] = useState({
    yearId: "",
    semesterId: "",
    choices: {},
  });
  const [showHelp, setShowHelp] = useState([false, ""]);
  const [tree, setTree] = useState([]);
  const [loading, setLoading] = useState(true);
  const isHelpOpen = showHelp[0];

  useOverlay("selectionHelpViewer", isHelpOpen);

  useEffect(() => {
    async function getFiles() {
      try {
        const response = await axios.get(import.meta.env.VITE_FILES_URL);
        const data = resolveLinks(response.data);
        setTree(data);

        // Only an elective is missing: keep the rest and jump to that step.
        const saved = readSelection(filters, data);
        if (saved?.missing.length) {
          setSelection({
            yearId: saved.year.id,
            semesterId: saved.semester.id,
            choices: saved.choices,
          });
          setCurrentStep(2);
        }
      } catch (error) {
        console.error("Error fetching files:", error);
      } finally {
        setLoading(false);
      }
    }

    getFiles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const years = foldersIn({ children: tree });
  const semesters = foldersIn(years.find((y) => y.id === selection.yearId));
  const semester = semesters.find((s) => s.id === selection.semesterId);
  const groups = electiveGroups(semester).filter((g) => foldersIn(g).length);

  const steps = useMemo(
    () => [
      {
        title: "Choose your year",
        description: "Pick your current academic year.",
      },
      {
        title: "Choose your semester or cycle",
        description: "Select your cycle/semester.",
      },
      {
        title: "Choose your course filters",
        description: "Set required course filters.",
      },
    ],
    [],
  );

  const isStepComplete = () => {
    if (currentStep === 0) return Boolean(selection.yearId);
    if (currentStep === 1) return Boolean(semester);
    return Boolean(semester) && groups.every((g) => selection.choices[g.id]);
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1);
      return;
    }

    onSubmit({
      semesterId: selection.semesterId,
      choices: selection.choices,
    });
    onClose();
  };

  const renderStepContent = () => {
    if (years.length === 0) {
      return (
        <p className="s-surface rounded-lg p-5 text-sm leading-6 text-muted-foreground">
          Courses could not be loaded. Check your connection and try again.
        </p>
      );
    }

    if (currentStep === 0) {
      return (
        <div className="grid gap-3 sm:grid-cols-2">
          {years.map((year) => (
            <ChoiceCard
              key={year.id}
              title={courseLabel(year.name)}
              description={foldersIn(year)
                .map((s) => courseLabel(s.name))
                .join(", ")}
              selected={selection.yearId === year.id}
              onClick={() =>
                setSelection({ yearId: year.id, semesterId: "", choices: {} })
              }
            />
          ))}
        </div>
      );
    }

    if (currentStep === 1) {
      return (
        <div className="grid gap-3 sm:grid-cols-2">
          {semesters.map((item) => {
            const electives = electiveGroups(item);
            return (
              <ChoiceCard
                key={item.id}
                title={courseLabel(item.name)}
                description={
                  electives.length
                    ? `Choose ${electives.map((g) => g.name).join(", ")}`
                    : "No extra selection"
                }
                selected={selection.semesterId === item.id}
                onClick={() =>
                  setSelection((prev) => ({
                    ...prev,
                    semesterId: item.id,
                    choices: {},
                  }))
                }
              />
            );
          })}
        </div>
      );
    }

    if (groups.length === 0) {
      return (
        <p className="s-surface rounded-lg p-5 text-sm leading-6 text-muted-foreground">
          {semester
            ? `No extra course filter is needed for ${courseLabel(semester.name)}.`
            : "Choose your semester first."}
        </p>
      );
    }

    return (
      <div className="space-y-4">
        {groups.map((group) => {
          const help = helpFileIn(group);
          return (
            <CourseSelect
              key={group.id}
              label={group.name}
              value={selection.choices[group.id] || ""}
              onValueChange={(value) =>
                setSelection((prev) => ({
                  ...prev,
                  choices: { ...prev.choices, [group.id]: value },
                }))
              }
              options={foldersIn(group)}
              onHelp={help && (() => setShowHelp([true, help.webViewLink]))}
            />
          );
        })}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="fixed inset-0 z-[110] flex items-center justify-center bg-background/85 backdrop-blur-sm">
        <WaveLoader
          size="7em"
          primaryColor="hsl(var(--primary))"
          secondaryColor="hsl(var(--sage))"
        />
      </div>
    );
  }

  return (
    <>
      <Dialog
        open={!isHelpOpen}
        onOpenChange={(open) => {
          if (!open && !isHelpOpen) {
            onClose();
          }
        }}
      >
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-hidden p-0 sm:max-h-[88vh]">
          <div className="grid max-h-[90vh] overflow-hidden lg:grid-cols-[0.78fr_1.22fr]">
            <div className="hidden border-r border-border/70 bg-secondary/50 p-6 lg:block">
              <p className="s-title">Set up your resources</p>
              <div className="mt-5">
                {steps.map((step, index) => {
                  const Icon = [GraduationCap, Layers3, BookOpenCheck][index];

                  return (
                    <button
                      key={step.title}
                      type="button"
                      onClick={() => setCurrentStep(index)}
                      aria-current={index === currentStep ? "step" : undefined}
                      className="s-step"
                    >
                      <span className="s-tile-icon">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span>
                        <span className="block text-sm text-muted-foreground">
                          Step {index + 1}
                        </span>
                        <span className="mt-1 block font-medium">
                          {step.title}
                        </span>
                        <span className="mt-1 block text-sm text-muted-foreground">
                          {step.description}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex max-h-[90vh] flex-col overflow-hidden">
              <DialogHeader className="space-y-3 border-b border-border/70 px-6 py-5 text-left">
                <p className="s-label">
                  Step {currentStep + 1} of {steps.length}
                </p>
                <DialogTitle className="s-h2">
                  {steps[currentStep].title}
                </DialogTitle>
                <DialogDescription className="max-w-xl leading-6">
                  {steps[currentStep].description}
                </DialogDescription>
              </DialogHeader>

              <div className="flex-1 overflow-y-auto px-6 py-5">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentStep}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -14 }}
                    transition={{ duration: 0.2 }}
                  >
                    {renderStepContent()}
                  </motion.div>
                </AnimatePresence>
              </div>

              <Separator />

              <div className="flex items-center justify-between gap-3 px-6 py-5">
                <Button
                  variant="outline"
                  onClick={() =>
                    setCurrentStep((prev) => Math.max(0, prev - 1))
                  }
                  disabled={currentStep === 0}
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </Button>
                <div className="flex items-center gap-2">
                  {steps.map((step, index) => (
                    <button
                      key={step.title}
                      type="button"
                      onClick={() => setCurrentStep(index)}
                      className={cn(
                        "h-1.5 rounded-sm transition-colors",
                        index === currentStep
                          ? "w-8 bg-primary"
                          : "w-2.5 bg-border",
                      )}
                      aria-label={`Go to step ${index + 1}`}
                    />
                  ))}
                </div>
                <Button onClick={handleNext} disabled={!isStepComplete()}>
                  {currentStep === steps.length - 1 ? "Finish" : "Next"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {showHelp[0] && (
        <FileViewer
          key={showHelp[1]}
          url={showHelp[1]}
          onClose={() => setShowHelp([false, ""])}
        />
      )}
    </>
  );
}

export default SelectionPopup;
