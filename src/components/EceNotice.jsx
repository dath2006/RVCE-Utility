import { ArrowRight, GraduationCap } from "@/lib/icons";

const EceNotice = () => (
  <a
    href="https://namma-notes-ece.netlify.app/"
    target="_blank"
    rel="noreferrer"
    className="ece-notice"
  >
    <span className="ece-notice-icon">
      <GraduationCap className="h-5 w-5" />
    </span>
    <span className="min-w-0">
      <strong>In ECE? Check out Namma Notes ECE</strong>
      <span>Made only for ECE. Sign in with your @rvce.edu.in account.</span>
    </span>
    <ArrowRight className="h-5 w-5 shrink-0" />
  </a>
);

export default EceNotice;
